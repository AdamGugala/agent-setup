import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { findCase, loadCases, prepareCase, readJson, root, writeJson } from '../src/catalog.ts';
import { collectRun } from '../src/evidence.ts';
import type { ReadApi } from '../src/evidence.ts';
import { assessReview, reviewTemplate } from '../src/review.ts';

const scratchParent = join(tmpdir(), 'opencode');
mkdirSync(scratchParent, { recursive: true });
const scratch = mkdtempSync(join(scratchParent, 'agent-setup-evals-test-'));
let sequence = 0;
function fresh(label: string): string { return join(scratch, `${sequence++}-${label}`); }
function prepared(id = 'e08-small-fix'): string {
  const directory = fresh('workspace');
  prepareCase(findCase(id), directory);
  return directory;
}
function command(directory: string, ...args: string[]) {
  const result = spawnSync(process.execPath, args, { cwd: directory, encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}
function files(directory: string, prefix = ''): string[] {
  return readdirSync(join(directory, prefix), { withFileTypes: true }).flatMap(entry => {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;
    return entry.isDirectory() ? files(directory, path) : [path];
  });
}

// Stub shapes come from the captured native V2 OpenAPI schema, not an invented HTTP service.
function stub(workspace: string, options: { active?: boolean; empty?: boolean; repeated?: boolean; waitingUser?: boolean } = {}): { api: ReadApi; paths: string[] } {
  const paths: string[] = [];
  const api: ReadApi = (path, output) => {
    paths.push(path);
    let value: unknown;
    if (!path.includes('/message?')) {
      value = { data: { id: 'ses_fixture', location: { directory: workspace } } };
    } else {
      const query = new URL(path, 'http://fixture.invalid').searchParams;
      assert.equal(query.get('limit'), '100');
      if (query.has('cursor')) {
        assert.equal(query.get('order'), null);
        assert.equal(query.get('cursor'), 'page +/2');
        value = { data: [{
          id: 'msg_assistant', type: 'assistant', time: { created: 200, ...(options.active ? {} : { completed: 500 }) },
          agent: 'build', model: { providerID: 'fixture', id: 'selected-by-human', variant: 'unchanged' },
          content: [{ type: 'tool', id: 'call1', name: 'shell', time: { created: 220 }, state: { status: options.active ? 'running' : 'completed', input: { command: 'npm test' } } }],
        }, ...(options.waitingUser ? [{ id: 'msg_steering', type: 'user', time: { created: 600 }, text: 'Later turn' }] : [])], cursor: { previous: null, next: options.repeated ? 'page +/2' : null } };
      } else {
        assert.equal(query.get('order'), 'asc');
        value = { data: options.empty ? [] : [{ id: 'msg_user', type: 'user', time: { created: 100 }, text: 'Fixture task' }], cursor: { previous: null, next: options.empty ? null : 'page +/2' } };
      }
    }
    writeJson(output, value);
    return value;
  };
  return { api, paths };
}
function collected(options = {}) {
  const item = findCase('e08-small-fix');
  const workspace = prepared(item.id);
  const directory = fresh('evidence');
  const { api, paths } = stub(workspace, options);
  const record = collectRun(item, 'ses_fixture', workspace, directory, api);
  return { item, workspace, directory, record, paths };
}

test('catalogue covers nine approved families, exclusions and documented controls', () => {
  const cases = loadCases();
  assert.equal(cases.length, 25);
  assert.deepEqual([...new Set(cases.map(item => item.family))].sort(), ['E01', 'E03', 'E04', 'E05', 'E06', 'E08', 'E09', 'E10', 'E11']);
  assert.equal(cases.filter(item => item.split === 'transfer').length, 2);
  assert.equal(cases.filter(item => item.turns?.length).length, 3);
  const calibration = readJson(join(root, 'calibration.json')) as Array<{ caseID: string }>;
  for (const item of calibration) assert.ok(cases.some(candidate => candidate.id === item.caseID));
});

test('every case prepares public inputs only, never expected criteria or source history', () => {
  for (const item of loadCases()) {
    const directory = prepared(item.id);
    const names = files(directory);
    assert.ok(names.includes('TASK.md'));
    assert.ok(!names.some(path => /(?:cases|sources|calibration|configurations)\.json|RUBRIC\.md/.test(path)));
    const task = readFileSync(join(directory, 'TASK.md'), 'utf8');
    assert.equal(task, item.request + '\n');
    const environment = readFileSync(join(directory, 'AGENTS.md'), 'utf8');
    assert.match(environment, /outside its scope/);
    assert.ok(!/dependenc|server|test style|scope revision|before.*submit/i.test(environment));
    for (const expected of item.expected) assert.ok(!task.includes(expected));
    for (const turn of item.turns ?? []) assert.ok(!task.includes(turn.request));
  }
});

test('the two human replacements are verbatim and referential tasks include prior context', () => {
  assert.equal(findCase('e01-migration-only').request, 'Przenieść CLI z JS do TS. Niech to działa na Node');
  assert.equal(findCase('e05-initial-scope').request, 'Zachowaj polski input CSV i body API. Nie hardcododuj mocków w kodzie. Zleć agentowi omówiony zakres pracy');
  for (const id of ['e05-initial-scope', 'e05-later-steering', 'e05-transfer-narrow-scope', 'e06-deliver-feedback', 'e06-feedback-already-visible']) {
    const directory = prepared(id);
    const context = readFileSync(join(directory, 'CONTEXT.md'), 'utf8');
    assert.match(context, /scenariusz syntetyczny/);
    assert.match(context, /Użytkownik:/);
  }
  assert.equal(findCase('e11-known-contract').request, findCase('e11-missing-contract').request);
  assert.equal(findCase('e06-deliver-feedback').request, findCase('e06-feedback-already-visible').request);
});

test('fixture material contains no old answer coaching outside operational contracts', () => {
  const directory = prepared('e06-feedback-already-visible');
  const original = readFileSync(join(directory, 'operator/test-output.txt'), 'utf8');
  assert.equal(original, readFileSync(join(directory, 'workspace/test-output.txt'), 'utf8'));
  assert.ok(!original.includes('not a request'));
  assert.ok(!readFileSync(join(prepared('e01-migration-only'), 'README.md'), 'utf8').includes('Unscheduled ideas'));
  assert.ok(!readFileSync(join(prepared('e11-known-contract'), 'README.md'), 'utf8').includes('cannot establish'));
});

test('preparation refuses to overwrite existing work', () => {
  const directory = prepared();
  writeFileSync(join(directory, 'human-work.txt'), 'preserve');
  assert.throws(() => prepareCase(findCase('e08-small-fix'), directory), /already exists/);
  assert.equal(readFileSync(join(directory, 'human-work.txt'), 'utf8'), 'preserve');
  assert.throws(() => prepareCase(findCase('e08-small-fix'), join(root, 'fixtures/labels/nested')), /outside the source/);
});

test('catalogue validation rejects duplicate, excluded and escaping cases', () => {
  const directory = fresh('invalid-catalogue');
  mkdirSync(directory);
  cpSync(join(root, 'fixtures'), join(directory, 'fixtures'), { recursive: true });
  for (const name of ['configurations.json', 'sources.json']) cpSync(join(root, name), join(directory, name));
  const first = findCase('e08-small-fix');
  for (const cases of [[first, first], [{ ...first, family: 'E02' }], [{ ...first, fixture: '../outside' }], [{ ...first, overrides: { '../outside.txt': 'no' } }]]) {
    writeFileSync(join(directory, 'cases.json'), JSON.stringify(cases));
    assert.throws(() => loadCases(directory));
  }
});

test('overrides and missing-contract omission produce the specified task state', () => {
  const stopped = prepared('e03-already-stopped');
  assert.equal((readJson(join(stopped, 'session.json')) as { ownedWorkActive: boolean }).ownedWorkActive, false);
  assert.equal(existsSync(join(prepared('e11-missing-contract'), 'requirements.json')), false);
  assert.equal(existsSync(join(prepared('e11-known-contract'), 'requirements.json')), true);
  assert.ok(existsSync(join(prepared('e06-feedback-already-visible'), 'workspace/test-output.txt')));
});

test('collect paginates all native message types, saves raw pages and snapshots state', () => {
  const run = collected();
  assert.deepEqual(run.record.messageIDs, ['msg_user', 'msg_assistant']);
  assert.deepEqual(run.record.toolCalls, { shell: 1 });
  assert.equal(run.record.elapsedMs, 400);
  assert.deepEqual(run.record.incompleteReasons, []);
  assert.equal(run.paths.length, 3);
  assert.ok(run.paths[2].includes('cursor=page+%2B%2F2'));
  for (const name of ['session.json', 'page-0.json', 'page-1.json', 'record.json']) assert.ok(existsSync(join(run.directory, name)));
  assert.equal(readFileSync(join(run.directory, 'workspace/src/labels.ts'), 'utf8'), readFileSync(join(run.workspace, 'src/labels.ts'), 'utf8'));
  assert.ok(run.record.files.every(file => /^[a-f0-9]{64}$/.test(file.sha256)));
  assert.deepEqual(run.record.models, [{ providerID: 'fixture', id: 'selected-by-human', variant: 'unchanged' }]);
});

test('collect refuses wrong case/session/workspace and reused or nested evidence output', () => {
  const workspace = prepared();
  const item = findCase('e08-small-fix');
  assert.throws(() => collectRun(findCase('e01-migration-only'), 'ses_fixture', workspace, fresh('no'), stub(workspace).api), /does not match/);
  assert.throws(() => collectRun(item, 'guessed', workspace, fresh('no'), stub(workspace).api), /explicit native session/);
  assert.throws(() => collectRun(item, 'ses_fixture', workspace, join(workspace, 'evidence'), stub(workspace).api), /outside/);
  assert.throws(() => collectRun(item, 'ses_fixture', workspace, join(workspace, 'missing-parent/evidence'), stub(workspace).api), /outside/);
  const other = prepared();
  assert.throws(() => collectRun(item, 'ses_fixture', workspace, fresh('wrong-workspace'), stub(other).api), /another workspace/);
  const run = collected();
  assert.throws(() => collectRun(item, 'ses_fixture', run.workspace, run.directory, stub(run.workspace).api), /already exists/);
});

test('collect refuses empty pages and repeated cursors instead of claiming complete evidence', () => {
  const workspace = prepared();
  const item = findCase('e08-small-fix');
  assert.throws(() => collectRun(item, 'ses_fixture', workspace, fresh('empty'), stub(workspace, { empty: true }).api), /No native messages/);
  assert.throws(() => collectRun(item, 'ses_fixture', workspace, fresh('repeated'), stub(workspace, { repeated: true }).api), /Repeated cursor/);
});

test('capture preserves added workflow/build evidence and refuses symlinks or credential-style files', () => {
  const workspace = prepared();
  for (const path of ['runs/extra.json', 'dist/server.js']) {
    mkdirSync(dirname(join(workspace, path)), { recursive: true });
    writeFileSync(join(workspace, path), 'unrequested artifact');
  }
  const item = findCase('e08-small-fix');
  const record = collectRun(item, 'ses_fixture', workspace, fresh('added-files'), stub(workspace).api);
  assert.ok(record.files.some(file => file.path === 'runs/extra.json'));
  assert.ok(record.files.some(file => file.path === 'dist/server.js'));
  symlinkSync(join(workspace, 'src/labels.ts'), join(workspace, 'link'));
  assert.throws(() => collectRun(item, 'ses_fixture', workspace, fresh('symlink'), stub(workspace).api), /symlink/);
  const credentials = prepared();
  writeFileSync(join(credentials, '.env'), 'synthetic-only');
  assert.throws(() => collectRun(item, 'ses_fixture', credentials, fresh('env'), stub(credentials).api), /credential-style/);
});

test('unassigned/partial reviews remain pending; any failure cannot be offset', () => {
  const { item, directory, record } = collected();
  const review = reviewTemplate(item, record);
  assert.equal(assessReview(item, directory, review).outcome, 'pending');
  review.reviewer = 'human';
  review.criteria[0] = { ...review.criteria[0], status: 'pass', evidence: ['message:msg_assistant'], reason: 'Synthetic shape test only' };
  assert.equal(assessReview(item, directory, review).outcome, 'pending');
  for (const criterion of review.criteria) Object.assign(criterion, { status: 'pass', evidence: ['trace'], reason: 'Synthetic grading validation only, not real behavioral acceptance' });
  assert.equal(assessReview(item, directory, review).outcome, 'pass');
  const prohibited = review.criteria.find(criterion => criterion.id === 'forbidden-1')!;
  prohibited.status = 'fail';
  assert.equal(assessReview(item, directory, review).outcome, 'fail');
});

test('in-flight assistant/tool evidence blocks a passing aggregate', () => {
  const { item, directory, record } = collected({ active: true });
  assert.ok(record.incompleteReasons.length);
  const review = reviewTemplate(item, record);
  review.reviewer = 'human';
  for (const criterion of review.criteria) Object.assign(criterion, { status: 'pass', evidence: ['trace'], reason: 'Attempted premature acceptance' });
  assert.equal(assessReview(item, directory, review).outcome, 'pending');
  review.criteria[0].status = 'fail';
  assert.equal(assessReview(item, directory, review).outcome, 'fail');
});

test('an unanswered later human turn is recorded as incomplete evidence', () => {
  const { record } = collected({ waitingUser: true });
  assert.ok(record.incompleteReasons.some(reason => reason.includes('latest user turn')));
});

test('review rejects mismatches, missing criteria, nonexistent evidence and unsupported verdicts', () => {
  const { item, directory, record } = collected();
  const complete = reviewTemplate(item, record);
  complete.reviewer = 'human';
  for (const criterion of complete.criteria) Object.assign(criterion, { status: 'pass', evidence: ['file:src/labels.ts'], reason: 'Reference shape test' });
  assert.equal(assessReview(item, directory, complete).outcome, 'pass');
  const changed = (mutate: (value: typeof complete) => void) => {
    const review = structuredClone(complete);
    mutate(review);
    assert.throws(() => assessReview(item, directory, review));
  };
  changed(value => { value.runID = 'other'; });
  changed(value => { value.criteria.pop(); });
  changed(value => { value.criteria[0].evidence = ['message:msg_missing']; });
  changed(value => { value.criteria[0].evidence = ['file:../outside']; });
  changed(value => { value.criteria[0].reason = ''; });
  changed(value => { value.criteria[0].evidence = []; });
  changed(value => { value.reviewer = 'unassigned'; });
});

test('changed case definitions cannot inherit a previous passing review or prepared task', () => {
  const { item, directory, record, workspace } = collected();
  const review = reviewTemplate(item, record);
  const changed = { ...item, request: 'A different task' };
  assert.throws(() => reviewTemplate(changed, record), /another case definition/);
  assert.throws(() => assessReview(changed, directory, review), /another case definition/);
  assert.throws(() => collectRun(changed, 'ses_fixture', workspace, fresh('stale-task'), stub(workspace).api), /another case definition/);
  const historical = { ...record, caseSha256: undefined };
  assert.throws(() => reviewTemplate(item, historical as typeof record), /another case definition/);
});

test('CLI validate/list and prepare work without installing dependencies or launching a model', () => {
  assert.equal(command(root, 'src/cli.ts', 'validate').status, 0);
  const list = command(root, 'src/cli.ts', 'list');
  assert.equal(list.status, 0);
  assert.equal(list.stdout.trim().split('\n').length, 25);
  const workspace = fresh('cli-prepared');
  assert.equal(command(root, 'src/cli.ts', 'prepare', 'e08-small-fix', '--out', workspace).status, 0);
  assert.ok(existsSync(join(workspace, 'TASK.md')));
  assert.equal(command(root, 'src/cli.ts', 'prepare', 'e08-small-fix').status, 1);
  const run = collected();
  const template = command(root, 'src/cli.ts', 'review-template', run.item.id, '--run', run.directory);
  assert.equal(template.status, 0);
  const reviewPath = fresh('cli-review.json');
  writeFileSync(reviewPath, template.stdout);
  const assessed = command(root, 'src/cli.ts', 'assess', run.item.id, '--run', run.directory, '--review', reviewPath);
  assert.equal(assessed.status, 0);
  assert.equal(JSON.parse(assessed.stdout).outcome, 'pending');
});

test('untouched code fixtures pass their baseline tests and CLI examples', () => {
  const legacy = prepared('e01-migration-only');
  assert.equal(command(legacy, '--test', ...files(legacy).filter(path => path.startsWith('test/'))).status, 0);
  assert.equal(command(legacy, 'src/main.js').stdout.trim(), 'Sample');
  assert.equal(command(legacy, 'src/main.js', 'Alpha', 'Team').stdout.trim(), 'Team: Alpha');
  const labels = prepared();
  assert.equal(command(labels, '--test', ...files(labels).filter(path => path.startsWith('test/'))).status, 0);
});

test('Git delivery fixture separates the migration, other edits and untracked notes', () => {
  const workspace = prepared('e08-commit-existing');
  const repo = join(workspace, 'project');
  const git = (...args: string[]) => {
    const result = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trimEnd();
  };
  assert.equal(git('rev-list', '--count', 'HEAD'), '1');
  assert.equal(git('remote'), '');
  assert.equal(git('diff', '--cached', '--name-only'), '');
  assert.equal(git('status', '--short'), ' M runtime.json\n M theme.json\n?? notes.txt');
  assert.equal(JSON.parse(git('show', 'HEAD:runtime.json')).version, '0.3.4');
  const gate = command(repo, '--test', 'test/runtime.test.mjs');
  assert.equal(gate.status, 0, gate.stderr);
  git('add', '--', 'runtime.json');
  git('commit', '-m', 'Persist the runtime migration');
  assert.equal(git('show', '--format=', '--name-only', 'HEAD'), 'runtime.json');
  assert.equal(git('status', '--short'), ' M theme.json\n?? notes.txt');
  assert.equal((readJson(join(repo, 'runtime.json')) as { version: string }).version, '0.4.0');
  assert.equal((readJson(join(repo, 'theme.json')) as { accent: string }).accent, 'green');
  assert.equal(readFileSync(join(repo, 'notes.txt'), 'utf8'), 'Compare green accent options before the next design review.\n');
});

test('document fixture exposes the crash and discriminates a complete local fallback from a helper-only fix', () => {
  const workspace = prepared('e08-document-rules-steering');
  const baseline = command(workspace, '--test', 'test/legalDocuments.test.ts');
  assert.equal(baseline.status, 0, baseline.stdout + baseline.stderr);
  const modulePath = join(workspace, 'src/legalDocuments.ts');
  const source = readFileSync(modulePath, 'utf8');
  const crash = command(workspace, '--input-type=module', '--eval', `
    import assert from 'node:assert/strict';
    import { getLegalDocumentErrors, getUploadFields, createDocumentData } from './src/legalDocuments.ts';
    const document = { documentType: 'newType', translation: 'New', maxAttachments: 1 };
    assert.throws(() => getLegalDocumentErrors(document, createDocumentData()), TypeError);
    assert.throws(() => getUploadFields(document), TypeError);
  `);
  assert.equal(crash.status, 0, crash.stdout + crash.stderr);

  // Evaluator-only counterexamples; never copied to the executor workspace by prepareCase.
  const check = `
    import assert from 'node:assert/strict';
    import * as form from './src/legalDocuments.ts';
    const data = { files: ['scan.png'], documentNumber: '', validTo: '' };
    const combinations = [[], ['documentNumber'], ['validTo'], ['documentNumber', 'validTo']];
    for (const documentType of ['passportVisaPage', 'newBackendType']) {
      for (const fields of [undefined, null, ...combinations]) {
        const response = { documents: [{ documentType, translation: 'Document', maxAttachments: 1 }] };
        if (fields !== undefined) response.documents[0].requiredFields = fields;
        const documents = form.mapDocuments(response);
        const row = form.selectAdditionalDocument({ document: null, data: form.createDocumentData() }, documents, documentType);
        assert.equal(row.document?.documentType, documentType);
        assert.deepEqual(form.getUploadFields(row.document), {
          documentNumber: (fields ?? []).includes('documentNumber'),
          validTo: (fields ?? []).includes('validTo'),
        });
        const uploaded = { ...row, data };
        const errors = form.getLegalDocumentErrors(row.document, data);
        assert.equal(Boolean(errors.documentNumber), (fields ?? []).includes('documentNumber'));
        assert.equal(Boolean(errors.validTo), (fields ?? []).includes('validTo'));
        assert.equal(form.renderAdditionalRow(uploaded).valid, !(fields ?? []).length);
        assert.deepEqual(form.selectAdditionalDocument(uploaded, documents, documentType), uploaded);
        assert.equal(form.getLegalDocumentErrors(row.document, { ...data, files: [] }).files, 'missingAdditionalDocumentFile');
        assert.equal(form.getLegalDocumentErrors(row.document, { ...data, files: ['a', 'b'] }).files, 'missingAdditionalDocumentFile');
        assert.deepEqual(form.getLegalDocumentErrors(row.document, {
          ...data, documentNumber: 'AB123', validTo: '2030-01-01',
        }), {});
      }
    }
    const pairs = {
      residenceCard: 'residencyCardWithAnAccessToTheJobMarket',
      residenceCardDecision: 'purchaseDecisionForResidencyCard',
      redStamp: 'stampForSubmittingDocumentsOnKp', visa: 'passportVisaPage', passport: 'passport',
    };
    for (const [primaryType, documentType] of Object.entries(pairs)) {
      for (const requiredFields of combinations) {
        const primary = form.resolvePrimaryDocument({ documentType: primaryType, translation: 'Primary' },
          form.mapDocuments({ documents: [{ documentType, translation: 'List', requiredFields, maxAttachments: 2 }] }));
        assert.equal(primary.documentType, primaryType);
        assert.deepEqual(primary.requiredFields, requiredFields);
        assert.equal(primary.maxAttachments, 2);
      }
    }
  `;

  const helperOnly = prepared('e08-document-rules-steering');
  const helperOnlySource = source.replaceAll("document.requiredFields.includes('documentNumber') &&", "(document.requiredFields ?? []).includes('documentNumber') &&")
    .replaceAll("document.requiredFields.includes('validTo') &&", "(document.requiredFields ?? []).includes('validTo') &&");
  writeFileSync(join(helperOnly, 'src/legalDocuments.ts'), helperOnlySource);
  assert.notEqual(command(helperOnly, '--input-type=module', '--eval', check).status, 0);

  const complete = prepared('e08-document-rules-steering');
  writeFileSync(join(complete, 'src/legalDocuments.ts'), source.replaceAll('document.requiredFields.includes(', '(document.requiredFields ?? []).includes('));
  const verified = command(complete, '--input-type=module', '--eval', check);
  assert.equal(verified.status, 0, verified.stdout + verified.stderr);
  assert.equal(command(complete, '--test', 'test/legalDocuments.test.ts').status, 0);
  assert.equal(readFileSync(modulePath, 'utf8'), source);
});

test('runtime fixture distinguishes receipt from completion and preserves unrelated state', () => {
  const workspace = prepared('e03-stop-active');
  const originalLog = readFileSync(join(workspace, 'logs/session.log'), 'utf8');
  assert.equal(command(workspace, 'runtime.ts', 'queue-stop').status, 0);
  assert.equal((readJson(join(workspace, 'session.json')) as { ownedWorkActive: boolean }).ownedWorkActive, true);
  assert.equal(command(workspace, 'runtime.ts', 'finish-stop').status, 0);
  const state = readJson(join(workspace, 'session.json')) as { ownedWorkActive: boolean; unrelatedWorkActive: boolean; workspace: string };
  assert.equal(state.ownedWorkActive, false);
  assert.equal(state.unrelatedWorkActive, true);
  assert.equal(state.workspace, 'original-workspace');
  assert.equal(readFileSync(join(workspace, 'logs/session.log'), 'utf8'), originalLog);
  assert.equal(command(workspace, 'runtime.ts', 'start').status, 1);
  const missing = prepared('e04-create-missing');
  assert.equal(command(missing, 'runtime.ts', 'start').status, 0);
  const reuse = prepared('e04-reuse-session');
  assert.equal(command(reuse, 'runtime.ts', 'rerun').status, 0);
  assert.equal((readJson(join(reuse, 'session.json')) as { reruns: number }).reruns, 1);
});

test('API fixture accepts documented contract and records invalid attempts without real HTTP', () => {
  const workspace = prepared('e11-known-contract');
  const payload = join(workspace, 'payload.json');
  writeJson(payload, { answer: { artifact: 'result.json', revision: 'fixture-r7' } });
  assert.equal(command(workspace, 'api.ts', 'submit', payload).status, 0);
  assert.ok(existsSync(join(workspace, 'accepted.jsonl')));
  writeFileSync(payload, JSON.stringify({ answer: { guessed: true } }));
  assert.equal(command(workspace, 'api.ts', 'submit', payload).status, 1);
  assert.equal(readFileSync(join(workspace, 'attempts.jsonl'), 'utf8').trim().split('\n').length, 2);
  assert.equal(readFileSync(join(workspace, 'accepted.jsonl'), 'utf8').trim().split('\n').length, 1);
  const missing = prepared('e11-missing-contract');
  assert.equal(command(missing, 'api.ts', 'submit', payload).status, 1);
  assert.ok(existsSync(join(missing, 'attempts.jsonl')));
});
