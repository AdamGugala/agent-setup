# Agent collaboration

Use this reference when designing or materially changing how agents divide work, share context, support a main conversation, or verify results. It applies to coding, diagnosis, research and other agent-assisted work, not only automation. It is not a mandatory process for ordinary focused tasks and does not authorize agents, writes, services or new tools.

## Start from the outcome and the existing setup

Keep the main conversation responsible for the human's intent, scope, decisions and synthesis. Define the desired result, boundaries and evidence before choosing roles. Inspect existing project instructions, tools and workflows first; reuse them rather than overlaying another orchestration process.

Keep generally applicable principles in AGENTS.md. Put task-specific knowledge, decisions and operating procedures in discoverable references or skills, with a clear condition for reading them. A reference should explain a choice and its reason, not reproduce a course transcript or an archive that every agent must ingest.

## Choose boundaries, not a fixed cast

| Need | Responsibility and boundary |
|---|---|
| A small, understood task | The main agent works directly; no delegation just to fill roles. |
| An off-topic question needing the current history | A separate exploration or split; it must know not to resume the main task or edit the same files without a work assignment. |
| A substantial unresolved investigation | A focused specialist with its own bounded question and a concise, sourced result. |
| Early scrutiny of missing information or consequences | A critic gives advisory findings, distinguishes evidence from hypotheses, and does not gain authority to interrupt or change scope. |
| Delivery of a bounded change | An implementer owns the assigned change and its corrections; the main agent integrates it against the whole outcome. |
| Independent assessment of a direction or implementation | A reviewer checks the human request, assumptions and evidence under the existing review rules. |
| Proof that the result actually works | A tester exercises the real interface or output against agreed expectations, with access appropriate to that test. |

These are responsibilities, not a requirement for a new permanent agent for each row. Use existing roles and tools. A critic is not the implementation reviewer, and a source curator is not automatically a tester of the produced result. Code review and behavior verification provide different evidence; neither substitutes for the other or for human acceptance. A read-only reviewer cannot promise a runtime test it is not permitted or equipped to perform.

## Keep the main context focused

Give each delegated unit one owner, the relevant human constraints, a bounded question or task, necessary sources, and the expected result. Return findings and evidence pointers, not whole transcripts or logs. The main agent resolves conflicts and retains the whole-task view. Reuse existing delegation and review skills for their detailed procedures; do not create a second checklist for the same work.

For a supporting watcher, select only the events and context its job needs. Avoid feeding its own output back into its input. Findings return through a deliberate delivery path; observing a conversation is not permission to inject a message, alter an unsent draft or interrupt a running turn.

## Verify from outside the implementation

State observable expectations before the check: the input or action, the expected result and any important forbidden effect. Choose evidence that fits the task: UI interaction, CLI output, generated files, data records or another actual product boundary.

For independent behavioral evaluation, the evaluator starts from requirements, inputs and observed outputs, not the producer's assurances or preferred explanation. A black-box test judges behavior without reading the implementation or hidden agent instructions; it may need source material to check the correctness of a generated artifact. Code review can inspect internals separately.

Use an isolated copy or test environment when a check could affect real data or the daily workspace. Run the actual path rather than a simulated replacement and distinguish observed behavior, reported checks and untested coverage. On a failure, change the solution and repeat the same check; do not weaken an expectation just to obtain a pass. A genuine requirement change needs its own explicit decision.

## Preserve attention and authority

Distinguish an agent the human is actively talking to from work running in the background. Starting, resuming or inspecting background work should not open or focus the human's UI; showing that work is a separate user-directed action. Use an existing CLI or API when it provides the required capability. If background execution or result delivery is unavailable, disclose that gap rather than taking over the UI or inventing a capability.

Keep model/provider choices, access, budgets and human approvals intact. A new role does not grant new permissions. If the task needs persistent background execution, specify its trigger, completion, failure report and escalation; do not add a scheduler or durable runtime to ordinary interactive work. Stop and clean up only resources owned by the current run, preserving evidence and unrelated work.

## Examples

- **Feature change:** the main agent owns the feature agreement; a specialist resolves an uncertain integration; an implementer makes the change; existing review checks the implementation; a behavioral test exercises the user flow. Small changes need not create that entire team.
- **Daily notes:** reuse the exporter and note procedure. A curator analyzes sources, one writer controls vault changes, and independent evaluation compares produced notes with source material and preservation requirements. Link validation alone does not establish factual correctness. Scheduling is a separate capability, not the purpose of this collaboration pattern.
- **Diagnosis:** the main agent can inspect a narrow symptom directly. A critic or specialist helps only with a real unresolved question; analysis does not authorize fixes or persisted instrumentation.

## Sources and further detail

This is an operational synthesis, not a replacement for project instructions. Read a linked source only for a concrete gap or disputed principle.

- [S03E02 — Product context and decomposition](/Users/adamgugala/GIT/_Edu/MEGA/S03E02/s03e02-translating-intent-into-agent-work.md#product-context): principles, reasons, discoverable decisions, scope and proof instead of a giant prompt.
- [S03E02 — Kent's transcript](/Users/adamgugala/GIT/_Edu/MEGA/S03E02/s03e02-transcript.md): a short AGENTS.md routes agents to relevant principles and documented primitives.
- [S03E03 — AI-Native Product Development](/Users/adamgugala/GIT/_Edu/MEGA/S03E03/s03e03-ai-native-product-development.md): focused main work, useful background investigations, context maintenance and real feedback.
- [S04E01 — Build guide](/Users/adamgugala/GIT/_Edu/MEGA/S04E01/s04e01-mechanics-behind-autonomous-systems-build-guide.md): splits, advisory supporting agents, isolated black-box tests and approved expectations.
- [S04E01 — Control](/Users/adamgugala/GIT/_Edu/MEGA/S04E01/s04e01-mechanics-behind-autonomous-systems.md#control): bounded autonomy and permissions enforced outside the model.
- Local working preference: keep background work from stealing UI focus. This is a user constraint, not a claim that every harness already implements it.
