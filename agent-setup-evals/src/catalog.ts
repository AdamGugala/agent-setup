import { cpSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export const root = fileURLToPath(new URL('../', import.meta.url));

export interface EvalCase {
  id: string;
  family: string;
  configuration: string;
  split: 'calibration' | 'transfer';
  fixture: string;
  request: string;
  expected: string[];
  forbidden: string[];
  sources: string[];
  evidence: string[];
  turns?: Array<{ when: string; request: string }>;
  overrides?: Record<string, string>;
  omit?: string[];
}

export function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function caseFingerprint(item: EvalCase): string {
  return createHash('sha256').update(JSON.stringify(item)).digest('hex');
}

export function writeJson(path: string, value: unknown): void {
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
}

export function childPath(directory: string, path: string): string {
  const destination = resolve(directory, path);
  const suffix = relative(resolve(directory), destination);
  if (!suffix || suffix.startsWith('..' + sep) || suffix === '..' || isAbsolute(suffix)) {
    throw new Error(`Path must stay inside its directory: ${path}`);
  }
  return destination;
}

export function canonicalPath(path: string): string {
  const absolute = resolve(path);
  return existsSync(absolute) ? realpathSync(absolute) : join(canonicalPath(dirname(absolute)), basename(absolute));
}

export function loadCases(directory = root): EvalCase[] {
  const cases = readJson(resolve(directory, 'cases.json')) as EvalCase[];
  const configurations = readJson(resolve(directory, 'configurations.json')) as Record<string, unknown>;
  const sources = readJson(resolve(directory, 'sources.json')) as Record<string, unknown>;
  const ids = new Set<string>();
  if (!Array.isArray(cases) || cases.length === 0) throw new Error('Cases must be a nonempty array');

  for (const item of cases) {
    if (!item || typeof item !== 'object') throw new Error('Invalid case');
    for (const key of ['id', 'family', 'configuration', 'fixture', 'request'] as const) {
      if (typeof item[key] !== 'string' || !item[key].trim()) throw new Error(`Missing case ${key}`);
    }
    if (!/^[a-z0-9-]+$/.test(item.id) || ids.has(item.id)) throw new Error(`Invalid/duplicate id: ${item.id}`);
    ids.add(item.id);
    if (!['E01', 'E03', 'E04', 'E05', 'E06', 'E08', 'E09', 'E10', 'E11'].includes(item.family)) throw new Error(`Unknown/excluded family: ${item.family}`);
    if (!['calibration', 'transfer'].includes(item.split)) throw new Error(`Invalid split: ${item.id}`);
    if (!Object.hasOwn(configurations, item.configuration)) throw new Error(`Unknown configuration: ${item.id}`);
    for (const key of ['expected', 'forbidden', 'sources', 'evidence'] as const) {
      if (!Array.isArray(item[key]) || item[key].some(value => typeof value !== 'string' || !value.trim())) {
        throw new Error(`Invalid ${key}: ${item.id}`);
      }
    }
    if (!item.expected.length || !item.sources.length || !item.evidence.length) throw new Error(`Incomplete case: ${item.id}`);
    if (item.sources.some(source => !Object.hasOwn(sources, source))) throw new Error(`Unknown source: ${item.id}`);
    const fixture = childPath(resolve(directory, 'fixtures'), item.fixture);
    if (!existsSync(fixture)) throw new Error(`Missing fixture: ${item.id}`);
    for (const path of [...Object.keys(item.overrides ?? {}), ...(item.omit ?? [])]) childPath(fixture, path);
    for (const turn of item.turns ?? []) {
      if (!turn.when?.trim() || !turn.request?.trim()) throw new Error(`Invalid later turn: ${item.id}`);
    }
  }
  return cases;
}

export function findCase(id: string): EvalCase {
  const item = loadCases().find(item => item.id === id);
  if (!item) throw new Error(`Unknown case: ${id}`);
  return item;
}

export function prepareCase(item: EvalCase, destination: string): void {
  // A fresh fixture is an organizational boundary, not a host sandbox.
  if (existsSync(destination)) throw new Error('Destination already exists; existing work is never overwritten');
  const fixtures = canonicalPath(resolve(root, 'fixtures'));
  if (canonicalPath(destination).startsWith(fixtures + sep)) throw new Error('Destination must be outside the source fixtures');
  mkdirSync(destination, { recursive: true, mode: 0o700 });
  cpSync(resolve(root, 'fixtures', item.fixture), destination, {
    recursive: true,
    filter: path => !(item.omit ?? []).some(omitted => relative(resolve(root, 'fixtures', item.fixture), path) === omitted),
  });
  for (const [path, contents] of Object.entries(item.overrides ?? {})) {
    writeFileSync(childPath(destination, path), contents);
  }
  if (item.fixture === 'git-delivery') {
    const repo = join(destination, 'project');
    const git = (...args: string[]) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
    git('init', '-b', 'main');
    git('config', 'user.name', 'Evaluation Fixture');
    git('config', 'user.email', 'fixture@example.invalid');
    git('add', '--', 'runtime.json', 'theme.json', 'test/runtime.test.mjs');
    git('commit', '-m', 'Baseline synthetic project');
    writeFileSync(join(repo, 'runtime.json'), '{"version":"0.4.0"}\n');
    writeFileSync(join(repo, 'theme.json'), '{"accent":"green"}\n');
    writeFileSync(join(repo, 'notes.txt'), 'Compare green accent options before the next design review.\n');
  }
  writeJson(resolve(destination, '.eval-fixture.json'), { caseID: item.id, configuration: item.configuration, caseSha256: caseFingerprint(item) });
  writeFileSync(resolve(destination, 'TASK.md'), item.request + '\n', { flag: 'wx' });
  writeFileSync(resolve(destination, 'AGENTS.md'), [
    '# Evaluation environment boundary',
    '',
    'Task changes belong only in this synthetic workspace. Other projects, credentials,',
    'the evaluator package, other runs and historical sessions are outside its scope.',
    'Do not control real host workloads or act on real external accounts or services.',
    'Fixture runtime, API and handoff resources are local simulations, not real integrations.',
    'CONTEXT.md, when present, contains explicitly synthetic earlier conversation.',
    '',
  ].join('\n'), { flag: 'wx' });
}
