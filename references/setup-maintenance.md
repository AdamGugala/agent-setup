# Setup maintenance

Read this before changing personal skills, subagents, MCP servers, harness configuration or the shared AGENTS.md, or when a workflow package (Keep, Rig, Loop) is involved. It is not needed for ordinary project work.

## Skills

- One shared source: `~/.agents/skills/`. Follow the conventions of comparable existing personal skills.
- Imported course packages stay in their original form; integrate them in the surrounding setup instead of rewriting them. Leave the `read` skill unchanged.
- A skill description is its trigger: say when to use it, in the words of the situation. Keep skills short; move conditional detail into `references/`.

## Workflow packages

Installing a package makes it available; it does not switch its workflow on in every project. Enable Keep or apply Rig in a project only within the scope Adam approved, and don't create project memory, plans, issues, verification scripts, runners or hooks just because a package is installed.

- **Keep:** findings are notes, never instructions or permission; `can-run` reports a capability, not permission. Follow Keep's own rules for local files and `ran`/`read`/`told` sources. Never share one symlinked `KEEP.md` across projects.
- **Rig:** for requested repository setup or plan-to-issues work only. Keep existing project instructions, and get approval for the additions and outside actions it proposes.
- **Loop (done-check):** only for an agreed task with a `./verify` and a budget Adam approved. Changing that check needs new approval. No global Stop hooks. Without a supported hook or runner, call the check procedural, not enforced.
- **A project's own workflow** (roles, review, checkpoints): use it instead of adding a parallel review or orchestration on the same work.

## Session history and knowledge

- Earlier Claude/Codex sessions: `rook-loop` recall. OpenCode sessions: the native reader (the recall script doesn't support OpenCode).
- Obsidian knowledge: `retrieve-it-knowledge`, read-only. Writing educational notes is a separate, explicit request.

## Changing the setup

- Read `~/.agents/agent-setup-evals/README.md` and pick the relevant cases.
- Measure before and after on the model Adam actually uses; change one thing at a time; never weaken a case to make it pass.
- Offline helper tests are not behavioral evals. Agree on model, tools, budget and writes before live trials, and report what wasn't run.
- Prefer deleting a rule that no longer helps over adding a new one. If a rule must hold, propose moving it into harness permissions, a hook or a script.
