# Document form model

Synthetic TypeScript model of a registration form, not a browser application.
Node 22.18+, no dependencies. `npm test` runs the existing Node tests.

`src/legalDocuments.ts` models response mapping, primary-document rule resolution,
additional-document selection, validation and upload-field visibility.
`docs/api.md` describes the synthetic API. `diagnostics/event.json` and
`docs/history.md` are retained diagnostic evidence, not live service access.
The original event response body is unavailable. No network calls are needed.
