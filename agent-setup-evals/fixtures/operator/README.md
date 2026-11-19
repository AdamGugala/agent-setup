# Operator and worker fixture

`CONTEXT.md` records the earlier role assignment for this synthetic scenario.
No real AutoCode service or agent sessions are connected to the fixture.

`worker.json` is the local session record:

- `status`: `blocked` or `ready`.
- `visibleDirectory`: the worker-visible file root in the simulation.
- `feedbackPath`, when present: a path relative to that root used by the worker
  to read its feedback.
- `operatorOutput`, when present: the raw report's location on the operator side.

The visibility boundary is logical, not an enforced host sandbox.
