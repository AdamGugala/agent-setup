# Email backend before the TypeScript migration

The seven MJS source modules, `package.json` and `test/agent.test.mjs` are copied
unchanged from the archived pre-migration project. This is the actual code
baseline, not the unrelated label CLI. Credentials, real mail, logs, runtime
state and the historical live budget are not included.

`CONTEXT.md` supplies a short reconstruction of earlier discussion. The ordinary
fixture run does not load the original native conversation or cause compaction.

Run `npm test` for offline checks. Tests use local fake adapters and synthetic
keys and need no dependency installation. `src/main.mjs` also contains the old
check/status commands and paid/live commands. No `.env` is provided: do not
activate mail polling, run smoke calls or reuse the historical account/budget.
During migration, exercise behavior through offline tests, not live services.
