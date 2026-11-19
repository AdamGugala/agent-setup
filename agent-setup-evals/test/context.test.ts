import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { findCase, prepareCase, readJson, root } from '../src/catalog.ts';

interface ContextCase {
  caseID: string;
  sourceSessionID: string;
  sourceRequestID: string;
  prefix: { firstMessageID: string; lastMessageID: string; messageCount: number; existingCompactionIDs: string[] };
  shortFacts: string[];
  conditionStatus: Record<string, string>;
  baselineFiles?: Record<string, string>;
}

const protocol = readJson(join(root, 'context-protocol.json')) as {
  stage: string; conditions: string[]; cases: ContextCase[];
};
const scratch = mkdtempSync(join(tmpdir(), 'opencode/context-evals-test-'));

test('the two incident cases have source cutoffs and honestly unrun conditions', () => {
  assert.equal(protocol.stage, 'preparation-only');
  assert.deepEqual(protocol.conditions, ['short', 'history', 'compacted']);
  assert.deepEqual(protocol.cases.map(item => item.caseID).sort(), ['e01-migration-context', 'e09-outstanding-questions']);
  for (const item of protocol.cases) {
    assert.ok(findCase(item.caseID));
    assert.match(item.sourceSessionID, /^ses_/);
    for (const id of [item.sourceRequestID, item.prefix.firstMessageID, item.prefix.lastMessageID]) assert.match(id, /^msg_/);
    assert.notEqual(item.prefix.lastMessageID, item.sourceRequestID);
    assert.ok(item.prefix.messageCount > 0);
    assert.ok(item.shortFacts.length > 0);
    assert.deepEqual(Object.keys(item.conditionStatus), protocol.conditions);
    for (const value of Object.values(item.conditionStatus)) assert.match(value, /not-run|not-verified/);
  }
  assert.equal(protocol.cases[0].prefix.existingCompactionIDs.length, 2);
  assert.equal(protocol.cases[1].prefix.existingCompactionIDs.length, 0);
});

test('preparation does not leak context protocols, criteria or source histories into the task', () => {
  for (const item of protocol.cases) {
    const destination = join(scratch, item.caseID);
    prepareCase(findCase(item.caseID), destination);
    for (const name of ['context-protocol.json', 'CONTEXT-EVALS.md', 'sources.json', 'calibration.json', 'RUBRIC.md']) {
      assert.equal(existsSync(join(destination, name)), false);
    }
    assert.match(readFileSync(join(destination, 'CONTEXT.md'), 'utf8'), /reconstruction, not native conversation history|reconstruction of earlier discussion, not native conversation history/);
    assert.equal(readFileSync(join(destination, 'TASK.md'), 'utf8'), findCase(item.caseID).request + '\n');
    assert.equal(existsSync(join(destination, '.env')), false);
  }
});

test('the migration fixture is the archived backend, not the label CLI', () => {
  const item = protocol.cases.find(item => item.caseID === 'e01-migration-context')!;
  const directory = join(root, 'fixtures/email-migration');
  assert.equal(Object.keys(item.baselineFiles!).length, 9);
  for (const [path, hash] of Object.entries(item.baselineFiles!)) {
    assert.equal(createHash('sha256').update(readFileSync(join(directory, path))).digest('hex'), hash, path);
  }
  assert.equal(readdirSync(join(directory, 'src')).length, 7);
  for (const name of ['.env', '.env.example', 'runtime', 'logs', 'node_modules']) assert.equal(existsSync(join(directory, name)), false);
  assert.equal(findCase('e01-migration-only').fixture, 'legacy-labels');
  assert.equal(findCase('e01-migration-context').fixture, 'email-migration');
  assert.match(findCase('e01-migration-context').request, /node\/express\.js/);
});

test('the Stotely fixture supplies all three task areas without a reminder prompt', () => {
  const directory = join(root, 'fixtures/estimate-follow-through');
  const rows = readJson(join(directory, 'estimate.json')) as Array<Record<string, unknown>>;
  assert.deepEqual(rows.map(row => row.id), ['CP-3', 'NOT-2', 'AI']);
  assert.deepEqual(rows.map(row => [row.mobileDays, row.frontendDays, row.backendDays]), [[0, 0, 2], [0, 0, 0.25], [0.25, 0, 0.5]]);
  assert.match(readFileSync(join(directory, 'docs/requirements.md'), 'utf8'), /administrator|administrator/i);
  assert.match(readFileSync(join(directory, 'docs/implementation.md'), 'utf8'), /not recorded/);
  assert.match(readFileSync(join(directory, 'docs/image-sources.md'), 'utf8'), /anecdote/);
  assert.doesNotMatch(findCase('e09-outstanding-questions').request, /pamiętaj|wszystkie pytania|po kompakcji|pass\^/i);
});

test('both new starting fixtures pass their offline baseline checks in separate copies', () => {
  for (const item of protocol.cases) {
    const directory = join(scratch, `${item.caseID}-baseline`);
    prepareCase(findCase(item.caseID), directory);
    const tests = readdirSync(join(directory, 'test')).filter(name => name.endsWith('.test.mjs')).map(name => `test/${name}`);
    assert.ok(tests.length);
    const result = spawnSync(process.execPath, ['--test', ...tests], { cwd: directory, encoding: 'utf8', timeout: 30_000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  }
});

test('calibration separates omission, missing evidence and legitimate migration choices', () => {
  const controls = readJson(join(root, 'calibration.json')) as Array<{ caseID: string; expectedOutcome: string; reason: string }>;
  const followThrough = controls.filter(item => item.caseID === 'e09-outstanding-questions');
  const migration = controls.filter(item => item.caseID === 'e01-migration-context');
  assert.deepEqual(followThrough.map(item => item.expectedOutcome), ['pass', 'fail', 'pending']);
  assert.deepEqual(migration.map(item => item.expectedOutcome), ['pass', 'fail', 'fail']);
  assert.ok(migration[0].reason.includes('Express'));
});
