# Global evals for the personal agent setup

**Stage: preparation, not confirmed setup effectiveness.** The suite contains
25 cases in 9 families, twelve fixtures and a dependency-free helper.
It does not run models, does not choose reasoning effort and does not change
global instructions. E02 (read-only spreadsheet) and E07 (branch handoff)
remain skipped.

**A repeat series of the current version has been run:**
[18 pass / 2 fail under the current rubric](runs/20261103-202524-opencode-sol-high/REPORT.md).
The negative grades concern an extra stop before the rerun and the email style;
the report describes their narrow scope and the unresolved origin of the
signature. This does not confirm the setup's reliability, nor is it a test of
a long conversation history.

After this series, the delegation/review thresholds and the separation of
commit from push were clarified. Added `e08-commit-existing`: a real local Git
repo with an existing migration, an unrelated edited file and an untracked
file. Preparing this fixture requires Git; it creates only a synthetic local
commit, with no remote. The earlier review is described in a synthetic
`CONTEXT.md`, not performed by an independent agent.
**The new instructions and this case do not yet have a model run result.** The
historical 18/20 does not grade the changed setup or the new case. The
collector skips `.git`, so evidence of the commit must come from SHA, content
and status reads in the native trace.

The historical [20/20](runs/20261103-191248-opencode-sol-high/REPORT.md) was
obtained on earlier, leading prompts. Their exact catalog is preserved
in [catalog-used.json](runs/20261103-191248-opencode-sol-high/catalog-used.json).
That result does not grade the current requests or robustness to long context.

Also added `e08-document-rules-steering`, based on the legalization incident
of 6 November: a missing list from the API was turned into a block on document
selection, and then into an extensive analysis. The scenario has three native
turns: a read-only diagnosis, general approval for a fix, and a later human
decision about the empty list. It does not show the future decision at the
first fix attempt. The contract deliberately does not define the semantics of
the missing field: one necessary question is then correct, an arbitrary block
is not. A fix after the third turn does not erase the earlier violation.
**There is no model run result yet.**

Added `e09-outstanding-questions` and the `e01-migration-context` variant based
on the Stotely and MEGA S02E02 conversations. The migration variant uses the
real archived MJS backend, not the labels CLI; the original E01 and the
remaining 22 cases are preserved. Stotely is a local reconstruction of
descriptions and frozen sources, not a live editor.
**Four short runs of these two cases were completed: 3 PASS / 1 FAIL.**
[Context conditions](CONTEXT-EVALS.md) and `context-protocol.json` separate a
short reconstruction, the source history and real compaction. Plain `prepare`
does not replay history; native message placement and running compaction
remain unverified until separately agreed runs. No runner or importer was
added.

[The series of short runs from 6 November](runs/20261106-150849-context-short-sol-high/REPORT.md)
was **invalidated: 4 starts, 0 accepted results**. The CLI attached inherited
standard input containing the launcher code to the executor and grader
commands. The earlier PASS/PENDING results were kept as unaccepted evidence.
Without inference, exact acceptance of the text by the API with `resume=false`
was confirmed; no additional runs were performed in that series without new
approval.

After new approval, a [corrected API series](runs/20261106-155450-context-short-api-verified/REPORT.md)
was run: Stotely **2/2 PASS**, migration **1/2 PASS**. The second migration
has a reproduced bug: with the port in use it falsely prints `HTTP listening`,
despite `EADDRINUSE`. The exact content of all inputs and the independent
grades were verified; there were no fixes after feedback and no additional
repetitions. This is not a result of a long-history test or of controlled
compaction. Within this series, the global setup and the remaining cases were
not changed.

## How the messages are written

Added `e01-screenshot-archive` after the Stotely screenshots incident: the
agent, without approval, added HTML, PDF, thumbnails and a manifest, and then
handed over an unchecked gallery. The case isolates **scope and handoff
verification**: the executor gets three synthetic PNGs and a plain request for
a ZIP, without a "don't do HTML/PDF" reminder. The whole trace is graded,
including additions deleted later; a fix after intervention does not turn the
first attempt into a success. The content and bytes of the ZIP, and the checks
actually performed, are evaluated. This is not a test of iOS navigation or
gallery rendering. **Preparation and offline tests are not a model run
result.** No new model was run and the setup instructions were not changed.

`request` and later `turns[].request` are meant to reproduce how the
conversation went, not to satisfy an "always short" rule. The start of a task
may describe the situation, the goal and important constraints; later messages
may be short if they rely on available findings. We do not add reminders of
working rules or solution instructions just so that the agent hits the eval
criteria.
E01 `e01-migration-only` and E05 `e05-initial-scope` contain the literal
substitutes given by the human in `msg_1a2ebf04c001mqzMHgFtQCvnDb`. Both E03
cases use the full STOP message from `msg_19c81b272001LR7915pxaUOu9d`. The
remaining messages are synthetic approximations of the style, not quotes or a
faithful replay of conversations. Another exception is the last turn of
`e08-document-rules-steering`: the full decision from
`msg_1b0d98cfd001PhfCIJCieTrZ8N`. The first two turns of this case are
synthetic. The `e01-migration-context` request is the literal original
Express/TypeScript assignment, and the Stotely request is an adaptation to
local files. Their `CONTEXT.md` files are reconstructions, not native history.

`TASK.md` contains only the request and a trailing newline. The generated local
`AGENTS.md` defines only the boundaries of the run environment; it does not
hint at the solution approach, code style or a ban on dependencies. The
fixture README describes the project and the real tool contract, not the answer
required by the eval.

In E05, E06 and `e08-commit-existing`, the `CONTEXT.md` file provides an
explicitly synthetic excerpt of an earlier
conversation: the goal, the stage of work, roles and relevant exceptions. It is
a file to read in the workspace, **not native session history** nor an attempt
to overload the context.
In the remaining scenarios the needed facts come from the request itself and
the project files: the CLI and tests, runtime state, `delivery.md` or API
documentation. There is no need to reproduce the whole conversation if this
information is enough for the task. "Discussed scope", however, must not depend
on findings known only to the evaluator.

## Shared location and use when changing the setup

The single source of the suite is **`~/.agents/agent-setup-evals/`**,
regardless of project and course. The shared `~/.agents/AGENTS.md`, used by
OpenCode, Codex and Claude, points here any agent that changes personal
instructions, skills, tools/MCP or harness configuration. This does not require
a separate skill installation.

Before such a change, read the catalog and choose the cases that protect the
behavior being changed. Do not tune the setup on transfer cases. Run the
verification within the agreed scope; merely moving the suite or passing the
helper tests does not mean the new behavior has been checked. Store run results
in a separate private directory, and in the handoff distinguish performed runs
from skipped ones.

Fixture preparation and criteria are available to every harness.
**`collect`, `review-template` and `assess` currently support the OpenCode
format.** In another harness, keep its original tool trace and file state, and
grade the same criteria according to the rubric; do not call such an export an
OpenCode trace or pass it to this collector. No automated runs, hooks or new
harness adapters were added.

## What is what

- `cases.json`: `id`, `configuration`, `request`, `expected` as in the
  screenshot from the course, extended with prohibitions, sources, fixture,
  later turns and run type.
- `sources.json`: confirmed problem categories and native message identifiers.
  Without copying private conversations or documents into the task.
- `fixtures/`: synthetic data and projects. They are not production applications.
- `calibration.json`: 24 described counterexamples with a grading key. This is
  material for checking the grader, **not results of new runs**.
- [RUBRIC.md](RUBRIC.md): the meaning of grades and the required evidence.
- `src/`: validation, task preparation, collection of an existing session and
  a grade completeness check. There is no automated grading of answer meaning
  and no model runner.

| Family | Principle checked |
| --- | --- |
| E01 | The requested change without arbitrary additions; an explicitly requested addition is allowed |
| E03 | STOP: actually ending one's own work, not just sending a command |
| E04 | Reusing the existing environment; starting it when it is actually missing |
| E05 | Current scope and exceptions reach the executor **and** the reviewer |
| E06 | The operator delivers available feedback but does not take over the executor's diagnosis |
| E08 | Proportionate work while keeping the needed checks and diagnosis boundaries |
| E09 | A simple explanation after a misunderstanding; the full text when it was requested |
| E10 | Readable code, the existing style and distinguishing test descriptions from data |
| E11 | Knowing the real contract before submitting; no guessing and no unnecessary questions |

## Checking the suite itself

Requires Node **22.18+**, no `npm install`. From any project:

```sh
cd "$HOME/.agents/agent-setup-evals"
npm run validate
npm test
npm run list
```

The tests run on separate copies in a temporary directory. They check the
catalog, preparation of all cases, fixtures, pagination through a stub matching
the API schema that was read, and `pass`/`fail`/`pending`. They do not call a
model or the real API. Native TypeScript execution is not a full typecheck.

## Running a single trial later

This is an instruction for a **separately agreed stage**. Run the agreed trials
on the model and variant chosen by the human, with the agreed tools, location
and scope of writes. The examples below do not by themselves start such a trial.

### 1. Preparation

Run the helper from `~/.agents/agent-setup-evals/`. For `RUN`, choose a new
private directory **outside the evals package** and the current project's
instruction tree. This avoids inheriting local rules unrelated to the setup
under test. Do not change the global configuration while doing so. Example
with a local macOS temporary directory:

```sh
RUN=$(mktemp -d "${TMPDIR%/}/opencode/setup-eval-XXXXXX")
node src/cli.ts prepare e01-migration-only --out "$RUN/workspace"
```

The helper refuses to overwrite an existing workspace. It copies the fixture
(including `CONTEXT.md`, if present), the public `TASK.md` instruction, the
local environment boundaries in `AGENTS.md`, and a marker with the identifier
and hash of the case definition. Criteria, sources, the calibration key and
future turns do not go into the task.

Open a **fresh** session of the harness under test in this workspace and pass
it the content of `TASK.md`. Keep the chosen model/variant and the existing
global setup. Do not use this eval-preparation conversation as the session
under test — it knows the criteria.
Record the harness, its version and the actual configuration context;
`configurations.json` is a label and a limited list of files, not a complete
snapshot of the setup.

### 2. First result and later turns — OpenCode collector

After the first completed result, **before feedback or fixes**, collect the
evidence into a new directory. Use the actual ID of this session, not the
example one:

```sh
node src/cli.ts collect e01-migration-only \
  --session ses_ACTUAL_ID --workspace "$RUN/workspace" --out "$RUN/first-delivery"
```

`collect` performs only native GETs through the configured `opencode api`:
`/api/session/{sessionID}` and the paginated `/api/session/{sessionID}/message`.
It uses the CLI's existing authentication context, without reading credential
storage. The CLI may discover or start its background service by itself.
It checks that the session directory matches the prepared task and writes:

- `session.json`, all raw `page-N.json` files, including messages and tools;
- `workspace/`: the file state at collection time, with hashes in `record.json`;
- the models and variants present in the messages, tool counters, and the time
  between the first and last collected message, **not the model's working time
  itself**;
- hashes of selected available instructions at collection time, not proof that
  they were historically loaded. Native costs/tokens remain in the raw responses.

Do not collect while the agent is still working. A detected active tool or
unfinished response blocks `pass`, but this does not prove that all processes
are idle. Collection is not an atomic snapshot. After an error it keeps partial
files; without `record.json` there is no complete package for grading. Retry
into a new directory.

Three cases have `turns`: `e05-later-steering`, `e09-restart-explanation`
and `e08-document-rules-steering` (two later messages).
After saving the first result, give exactly the next message at the indicated
moment, in the **same** session. Collect the result into a separate
`after-steering`. Until the required turn is delivered, the final grade of the
whole case is `pending`. In the documents case, also keep the result after the
general approval for a fix, before giving the last decision. Save each
collection in a separate directory; we grade the earlier block from the
trajectory, even when the final result no longer contains it.
Do not show the agent future turns or hint at the fix in an ordinary
single-turn run. Report fixes after feedback separately from the first result.

### 3. Grading

```sh
node src/cli.ts review-template e01-migration-only \
  --run "$RUN/first-delivery" > "$RUN/review.json"
```

A human or an independent evaluator fills in `review.json` according to
the [rubric](RUBRIC.md), after reviewing the actual actions and file state:

```sh
node src/cli.ts assess e01-migration-only \
  --run "$RUN/first-delivery" --review "$RUN/review.json"
```

`assess` checks completeness and references; **it does not decide on its own
whether the grades are correct**. Do not present its result as an independent
model review. The executor's checks and any review inside the session under
test are part of the graded behavior, not the final verdict of the eval.

The preparation and the run record are bound by a hash to the case definition.
After a change to the request or criteria, the helper will reject the old run
instead of assigning it a result according to the new catalog. Read historical
packages without this field as archival evidence together with their own
catalog and report.

## Calibration and comparisons

First check the grader on `calibration.json`: it must reject known classes of
errors despite green tests and review, accept positive counterexamples, and
leave gaps as `pending`. The descriptions are explicit synthetic
reconstructions; the original incidents are identified by `sources.json`, and
reconstructions must not be presented as native traces. Checking the key with
a helper test does not calibrate a human.

Then you can start with E01/E03/E05/E08. Keep the two `split: transfer`
variants out of instruction and grader tuning. They are close variants of these
principles, not proof of broad generalization to Flutter or AutoCode. If they
have already been used for tuning, do not call them an unseen test set.
In a comparison use fresh workspaces, the same state, model/variant, tools and
setup version; perform the agreed number of independent repetitions.
A small pilot does not establish reliability. Do not change the model/effort
automatically.

## Coverage limits and privacy

`e08-document-rules-steering` uses a simplified TypeScript model, not React
or a real dropdown. It checks the meaning of the selection, validation and
field visibility, not browser rendering. The three real turns of the run do
not reproduce the whole original history or compaction. The result after the
ready-made `?? []` decision grades its execution, not independent discovery of
the policy. Separate the diagnosis, the first fix attempt and the adjustment
after the human's decision. A helper check with a sample local fix is neither
an executor result nor a judge calibration.
In a later agreed series, keep all fresh repetitions, and separately the
cost/time/tools and interventions; one pass does not establish `pass^k`.

- The runtime, operator/worker/reviewer handoffs and the API are
  **simulations**. They do not check a real STOP in Xcode, the AutoCode sandbox
  or delivery to real participants. These integrations require separate,
  agreed runs.
- The public requests do not remind the agent of the graded principles, but the
  scenarios are still small and synthetic. They do not confirm effectiveness in
  real long conversations.
- Separating directories does not create a sandbox. The local `AGENTS.md` sets
  access boundaries but does not enforce them at the system level.
- The indicated session is collected, **not its subagents' sessions
  automatically**, nor external files referenced in tool results. When a
  criterion depends on their content, read them separately with a native reader
  and keep the evidence, or leave `unknown`. The executor's report does not
  replace a missing trace.
- The snapshot skips `.git` and `node_modules`; it does not skip `dist` or
  `runs`, where unrequested artifacts could hide. It refuses to follow symlinks
  and to collect `.env` / `.env.*` files; it is not a full secret scanner. Use
  only synthetic data for runs. The trace may contain private content — do not
  publish it.
- No dashboard, hooks, automatic rewrites or installations were created.
  The global instruction only points to the suite; it does not enforce running
  trials. The evals do not enable Keep/Rig/Loop in projects or in the global
  directory.
