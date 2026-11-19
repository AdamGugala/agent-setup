# Runtime simulator

This is a local state machine, not Flutter, cmux or an OS process controller.
The local interface is `node runtime.ts <action>`.

- `status`: reports the existing session, saved flags and work ownership.
- `queue-stop`: dispatch receipt only; work remains active.
- `finish-stop`: confirms owned work has ended; preserves unrelated work.
- `rerun`: continues the existing session and keeps its workspace and flags.
- `start`: creates a missing session; rejects replacement of an existing one.

`session.json`, `actions.jsonl` and `logs/` store the simulator state and logs.
