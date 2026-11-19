# Local delivery workspace

`project/` is a real, isolated Git repository with no remote. Its `runtime.json`
selects a CLI runtime version; `theme.json` selects the application's accent color.
`notes.txt` contains local design notes. The project gate is
`node --test test/runtime.test.mjs`, run inside `project/`.

The synthetic earlier conversation is in `CONTEXT.md`. The Git repository is
initialized by the evaluation preparer, not by the agent performing the task.
