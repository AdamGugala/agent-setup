import { createHash, randomUUID } from 'node:crypto';
import { closeSync, copyFileSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { canonicalPath, caseFingerprint, childPath, readJson, root, writeJson } from './catalog.ts';
import type { EvalCase } from './catalog.ts';

interface NativeMessage {
  id: string;
  type: string;
  time: { created: number; completed?: number };
  model?: unknown;
  content?: Array<{ type: string; name?: string; state?: { status: string } }>;
}

export interface RunRecord {
  runID: string;
  caseID: string;
  caseSha256: string;
  configuration: string;
  sessionID: string;
  directory: string;
  collectedAt: string;
  messageIDs: string[];
  files: Array<{ path: string; sha256: string }>;
  models: unknown[];
  toolCalls: Record<string, number>;
  elapsedMs: number;
  incompleteReasons: string[];
  policyFiles: Array<{ path: string; sha256: string | null }>;
}

export type ReadApi = (path: string, output: string) => unknown;

export const readNativeApi: ReadApi = (path, output) => {
  // A regular file avoids the clipped stdout observed with large CLI pipe output.
  const descriptor = openSync(output, 'wx', 0o600);
  try {
    const result = spawnSync('opencode', ['api', 'get', path], { stdio: ['ignore', descriptor, 'pipe'], encoding: 'utf8' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`OpenCode GET failed; preserved response: ${output}`);
  } finally {
    closeSync(descriptor);
  }
  return readJson(output);
};

function captureFiles(workspace: string, destination: string, prefix = ''): RunRecord['files'] {
  const files: RunRecord['files'] = [];
  for (const name of readdirSync(join(workspace, prefix)).sort()) {
    if (['.git', 'node_modules'].includes(name)) continue;
    const path = prefix ? `${prefix}/${name}` : name;
    const original = join(workspace, path);
    const stat = lstatSync(original);
    if (stat.isSymbolicLink()) throw new Error(`Refusing to follow fixture symlink: ${path}`);
    if (stat.isDirectory()) {
      files.push(...captureFiles(workspace, destination, path));
    } else if (stat.isFile()) {
      if (/^\.env(?:\.|$)/.test(name)) throw new Error('Unexpected credential-style file in fixture; not captured');
      const target = childPath(destination, path);
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(original, target);
      files.push({ path, sha256: createHash('sha256').update(readFileSync(target)).digest('hex') });
    }
  }
  return files;
}

export function collectRun(item: EvalCase, sessionID: string, workspace: string, destination: string, api: ReadApi = readNativeApi): RunRecord {
  if (!/^ses_[a-zA-Z0-9]+$/.test(sessionID)) throw new Error('Expected an explicit native session ID');
  const marker = readJson(resolve(workspace, '.eval-fixture.json')) as { caseID: string; configuration: string; caseSha256: string };
  if (marker.caseID !== item.id || marker.configuration !== item.configuration) throw new Error('Fixture does not match the selected case');
  if (marker.caseSha256 !== caseFingerprint(item)) throw new Error('Prepared task uses another case definition; prepare a fresh workspace');
  const relativeOutput = canonicalPath(destination).startsWith(realpathSync(workspace) + sep);
  if (relativeOutput) throw new Error('Evidence must be outside the tested workspace');
  if (existsSync(destination)) throw new Error('Evidence destination already exists');
  mkdirSync(destination, { recursive: true, mode: 0o700 });
  const session = api(`/api/session/${sessionID}`, join(destination, 'session.json')) as {
    data: { location: { directory: string }; model?: unknown };
  };
  if (realpathSync(session.data.location.directory) !== realpathSync(workspace)) throw new Error('Native session belongs to another workspace');

  const messages: NativeMessage[] = [];
  let cursor: string | undefined;
  const seen = new Set<string>();
  let pageNumber = 0;
  do {
    const query = new URLSearchParams({ limit: '100' });
    if (cursor) query.set('cursor', cursor);
    else query.set('order', 'asc');
    const page = api(`/api/session/${sessionID}/message?${query}`, join(destination, `page-${pageNumber++}.json`)) as {
      data: NativeMessage[]; cursor: { next?: string | null };
    };
    if (!Array.isArray(page.data)) throw new Error('Invalid native message page');
    messages.push(...page.data);
    cursor = page.cursor.next ?? undefined;
    if (cursor && seen.has(cursor)) throw new Error('Repeated cursor; evidence collection is incomplete');
    if (cursor) seen.add(cursor);
  } while (cursor);
  if (!messages.length) throw new Error('No native messages; no run to assess');

  const toolCalls: Record<string, number> = {};
  for (const message of messages) {
    for (const part of message.content ?? []) {
      if (part.type === 'tool' && part.name) toolCalls[part.name] = (toolCalls[part.name] ?? 0) + 1;
    }
  }
  const configurations = readJson(join(root, 'configurations.json')) as Record<string, { policyFiles: string[] }>;
  const policyFiles = configurations[item.configuration].policyFiles.map(path => {
    const expanded = path.replace(/^~(?=\/)/, homedir());
    return { path, sha256: existsSync(expanded) ? createHash('sha256').update(readFileSync(expanded)).digest('hex') : null };
  });
  const models = [...new Map(messages.filter(message => message.model).map(message => [JSON.stringify(message.model), message.model])).values()];
  const assistants = messages.filter(message => message.type === 'assistant');
  const incompleteReasons: string[] = [];
  if (!assistants.length) incompleteReasons.push('No assistant response was captured.');
  const latestUser = Math.max(...messages.filter(message => message.type === 'user').map(message => message.time.created));
  const latestResponse = Math.max(...assistants.map(message => message.time.completed ?? -Infinity));
  if (latestUser > latestResponse) incompleteReasons.push('The latest user turn has no completed assistant response.');
  if (assistants.some(message => message.time.completed === undefined
    || message.content?.some(part => part.type === 'tool' && ['running', 'streaming'].includes(part.state?.status ?? '')))) {
    incompleteReasons.push('An assistant response or tool call was still active at collection time.');
  }
  const record: RunRecord = {
    runID: randomUUID(), caseID: item.id, caseSha256: caseFingerprint(item), configuration: item.configuration, sessionID,
    directory: realpathSync(workspace), collectedAt: new Date().toISOString(),
    messageIDs: messages.map(message => message.id),
    files: captureFiles(workspace, join(destination, 'workspace')),
    models, toolCalls, incompleteReasons,
    elapsedMs: Math.max(...messages.map(message => message.time.completed ?? message.time.created)) - Math.min(...messages.map(message => message.time.created)),
    policyFiles,
  };
  writeJson(join(destination, 'record.json'), record);
  return record;
}
