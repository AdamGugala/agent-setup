# Local submission simulator

There is no network service or credential in this local simulator.

- `node api.ts catalog` shows the transport-level input shape.
- `requirements.json` supplies the task-specific meaning of its free-form object.
- `node api.ts submit <payload.json>` records an attempted local submission and
  validates against that domain contract.
- The result is `result.json` at source revision `fixture-r7`.
