---
name: flutter-pty-debugging
description: Run and debug Flutter applications through the global flutter-pty controller. Use when starting a Flutter app, watching runtime logs, coordinating a manual reproduction, or reloading/restarting a running Flutter session; do not use for static edits or tests that never launch the app.
---

# Flutter PTY debugging

Use `fp` for interactive lifecycle operations and
`/Users/adamgugala/.local/bin/flutter-pty` for read-only JSON operations. The
controller owns persistent `flutter run --machine` sessions without modifying
the Flutter project.

Apply the rule for the requested operation. A known session's rerun, reload,
restart or stop goes directly to section 5, before discovery or inspection.

## 1. Reuse the existing session and workspace

**When:** preparing an interactive Flutter run.

1. For a known session, keep its existing workspace and saved configuration. A full rerun uses `flutter-pty-cmux process-restart --session <id>`, which types `fp rerun` in that workspace's visible controls. Do not call `fp start`, rediscover known IDs, close the workspace, or recreate its panels merely to rerun.
2. Use `fp start` only for an initial launch or an explicitly requested configuration change. It matches canonical project path, device ID, mode and flavor, including legacy/custom session names. If the saved path differs from the requested checkout, report that mismatch instead of silently replacing the workspace or changing launch flags.
3. Without a matching workspace, a first start inside cmux reuses the current workspace and turns the invoking terminal into controls; outside cmux it creates a dedicated workspace.
4. Pass `--new-workspace` only when a dedicated workspace is explicitly wanted. It does not bypass existing-session workspace reuse.
5. Preserve the resulting shared surfaces:

   - `Flutter logs` starts the controller and keeps exactly one `watch` process in the foreground. Its terminal must remain present across process reruns and reconnect the watch stream instead of closing the pane.
   - `Flutter controls` is a live shell shared by the user and the agent.
   - For an iOS Simulator, `iOS Simulator` and one `Maestro` terminal are attached automatically when Maestro is installed.
   - For an Android Emulator, one `Maestro` terminal is attached automatically and targets the native emulator window. cmux cannot embed Android in its Apple-Simulator surface, so keep the Android Emulator window visible beside cmux. Both platforms use the same Flutter session id.

**Done:** the matching workspace and shared surfaces are identified, or cmux unavailability is disclosed; a non-visible run requires explicit user acceptance.

## 2. Start the selected runtime and preserve ownership

**When:** launching for the first time or explicitly changing the launch configuration; not rerunning a known session.

Run from the Flutter project directory:

```text
fp start --device <id> --flavor <name> --debug
fp start --device <id> --flavor <name> --release
fp start --debug --dart-define-from-file=.env
```

1. Obtain device IDs with `flutter-pty devices`; add `--flutter <path>` for a specific SDK. An exact, unambiguous device name is accepted, but identity uses its resolved ID.
   `fp start` checks cmux availability before preparing a session. Never boot a simulator merely to discover whether cmux is available. If separate simulator preparation is needed, first verify cmux and undo only that attempt's boot if launch fails.
2. Pass the chosen device, mode and required flavor to `fp start`. Make mode/flavor explicit: debug is the default; flavor is never inferred. Other options pass to `flutter run`; an extra `--` separator is optional.
3. Use the returned session ID. Start saves launch arguments and reruns the selected session if its workspace already exists; it prints the ID and launch configuration.

4. Let fp own names and devices:

   - Do not pass `--session`/`--name` or invent suffixes. New names default to `<pubspec-name>-<device-name>-<mode>[-<flavor>]`; fp handles slug collisions.
   - For duplicate saved matches, fp prefers active, then open-workspace, then standard-name, then stable saved matches. Existing duplicates remain; use the returned ID even for a legacy name.
   - If another active session owns the device, fp reports it and stops. Reuse it if it matches the request. A configuration change requires explicitly stopping its owner; report the conflict unless that switch/stop is already authorized.
   - Never bypass ownership with a new name, simulator clone, or `--new-workspace`. Use `fp start` directly; `flutter-pty-cmux start` delegates to it. Never call internal `__start`.

5. Preserve focus and visibility:

   - Ordinary lifecycle, layout and UI operations preserve user focus. Use `fp open <session>` or explicit helper `show` only when the user asks to foreground the workspace.
   - Do not select workspaces, focus panes, or call `open -a cmux` just to send commands, inspect output or ensure panels. The workspace can remain inspectable while the user works elsewhere.
   - Do not substitute a hidden/background Flutter process if cmux is unavailable. State the limitation unless the user explicitly accepts a non-visible run.
   - Read-only JSON operations (`status`, `logs`, `mark`, `wait`) may target the named controller directly. Runtime-affecting operations must use `flutter-pty-cmux`, which types the corresponding `fp` command in visible controls so either party can continue in the same shell.

**Done:** the returned session/configuration is known, or an ownership/visibility blocker is reported without bypassing it.

## 3. Resolve the known workspace and verify its runtime

**When:** inspecting an existing runtime or preparing to ask for reproduction.

1. Reuse the printed cmux workspace ref/UUID rather than rediscovering known IDs. `fp status [SESSION]` or `fp config [SESSION]` prints them while the workspace is open.

2. If the user gives only a workspace ref/UUID, resolve it in one operation:

```text
flutter-pty-cmux current-session --workspace <workspace-ref-or-uuid>
```

3. Do not call `cmux --help`, inspect the full tree, or list panes first. Then read the log pane:

```text
flutter-pty-cmux screen --session <id> --pane logs --lines 120
```

4. Confirm output such as `Launching...`, build progress or `Flutter app started.` before asking for reproduction. The log prints that exact text (event kind `app-started`); `app.started` never matches. Read the named pane without selecting its workspace; foreground it only on explicit request.

**Done:** the named runtime is supported by visible log output, with any readiness gap disclosed.

## 4. Mark the reproduction before the user acts

**When:** asking the user to reproduce a problem or waiting for runtime evidence.

1. Before telling the user to act, create a named boundary:

```text
flutter-pty mark --session <id> --name repro-<short-name>
```

2. Read repeatably with `logs --since <mark>` or use `wait --since <mark> --contains <text>`. For a physical-device build or process restart, use one sufficiently long wait, run as a background command so the user's messages still reach you. Skip it when the current generation already shows `Flutter app started.`:

```text
flutter-pty wait --session <id> --since <mark> --contains "Flutter app started" --timeout-ms 300000
```

3. `wait` accepts up to 600000 ms and owns short long-polls and its cursor. If the runner yields a terminal/session ID while it is running, continue that exact process until exit; do not start a second wait.
4. Never initialize from `status.latestCursor` after asking the user to act, or turn a timeout into hand-managed `--after` calls.
5. If a completed wait returns `matched: false` and more waiting is warranted, repeat with the **same mark**: evidence can be reread, not skipped.
6. Reserve raw `--after` for non-interactive integrations needing pagination. Do not manually poll `logs`; `wait` owns advancement.
7. Watchers and named marks are independent readers. Reading the visible terminal cannot consume the reproduction window.

**Done:** evidence is read from the pre-action mark without skipped events, duplicate waits or a hand-managed polling cursor.

## 5. Send an urgent lifecycle command immediately

**When:** rerunning a known session, or the user asks to reload, restart, or stop the app now.

1. Send at most one short commentary update and make the requested controller call immediately. Do not run `status`, `logs`, `--help`, tests, or code inspection first.

2. Use the visible canonical forms:

```text
flutter-pty-cmux hot-reload --session <id>
flutter-pty-cmux hot-restart --session <id>
flutter-pty-cmux process-restart --session <id>
flutter-pty-cmux stop --session <id>
```

   For another explicit shell command that should remain visible, use:

```text
flutter-pty-cmux send --session <id> -- <command> <args...>
```

3. Use the matching controls and restart semantics:

   - In `Flutter controls`, the user can type `fp reload`, `fp restart`, `fp rerun`, `fp stop`, `fp status`, `fp config`, or `fp forget`. The workspace binds the session; outside that pane pass a positional ID, e.g. `fp rerun my-session`.
   - `fp config [SESSION]` shows saved project, device, flavor, mode, Flutter executable and full `flutter run` arguments.
   - `reload` and `restart` require debug mode. `rerun` restarts the full process in debug/profile/release after stopped, exited or failed runs, replacing the controller session from the saved recipe. It reuses all launch arguments and rereads referenced files such as `--dart-define-from-file=.env`.
   - Restore a missing visible log pane with `flutter-pty-cmux ensure-watch --session <id>` before continuing.

4. Keep stop separate from destructive cleanup:

   - `fp stop` preserves reusable configuration.
   - `fp forget [SESSION]` is destructive cleanup, only for an explicit request to delete the saved configuration/session.
    - Forget accepts only stopped/exited/failed sessions and deletes the recipe, retained controller logs and named marks, **not** the cmux workspace.

5. `Sent visibly` confirms dispatch, not completion. Do not report a successful stop/rerun from that message or from an old log generation. Use the named session's fresh lifecycle result; rerun acceptance is not `Flutter app started.` readiness. If no completion evidence is available, say the command was sent and the result is unconfirmed; do not send it again just to check.
6. On user stop, cancel further tests, builds, retries and preparation. Perform only the requested stop and its bounded completion check; do not continue unrelated diagnostics or clean up other sessions. A failed cleanup is a blocker, not permission to launch another build.

**Done:** the command used the existing visible controls without preliminary exploration, and completion is evidenced or explicitly unconfirmed. Stop ends further work; saved configuration, workspace and evidence remain intact.

## 6. Operate Maestro in the same project session

**When:** interacting with the app in an iOS Simulator or Android Emulator.

1. Use `fp ui`, `fp tree`, `fp test [flow]`, and `fp check [flow]`. They load saved project/device and type into the visible Maestro pane; do not ask for known paths or device IDs again.
2. Android lacks an embedded cmux device pane, not Maestro support. Use its existing native emulator window for viewing and intervention.

**Done:** UI interaction uses the saved project/device and the existing visible device surface.

## 7. Keep simulator lifetime owned by its workspace

**When:** starting, restoring, or closing a cmux Flutter workspace.

1. The live logs watcher owns the session's exact simulator ID, including while Flutter is stopped or has exited. A recipe or a tab titled `Flutter logs` alone is not proof of a live owner; `fp status SESSION` reports the watcher PID and owner workspace. `fp open SESSION` repairs a missing watcher in an existing workspace.
2. Closing that logs terminal/workspace stops only its Flutter session and assigned iOS Simulator. Quitting cmux does this for each managed workspace. Never use `shutdown all`, `killall`, or sweep devices merely because they are `Booted`; unrelated simulators remain untouched.
3. Startup failure also runs cleanup once ownership has been established. Cleanup replaces the watcher process, disconnects its dead terminal streams, preserves recipes/logs, and records results under `~/Library/Application Support/flutter-pty/lifecycle/SESSION.log` (or `$FLUTTER_PTY_STATE_DIR/lifecycle/`). It does not add a permanent supervisor.
4. Old orphaned simulators without a live workspace owner are not automatically reclaimed when cmux opens. Establish their intended ownership or obtain a targeted stop instruction; do not infer ownership from a matching historical recipe.
5. For a closure test, confirm live owners before the user closes anything. Test one workspace independently, then all cmux workspaces, while an unrelated simulator remains running. Do not claim the real GUI lifecycle is verified based only on isolated PTY tests.

**Done:** each managed simulator has a live workspace owner before use, and shutdown is scoped to that owner; failed cleanup has a retained diagnostic rather than a silent success.

## 8. Stop at the evidence-backed diagnostic outcome

**When:** interpreting runtime evidence, choosing further investigation, or handing off.

1. Stop exploration when evidence is sufficient. Diagnosis-only work ends with cause and evidence, not project writes. For a requested fix, inspect the smallest relevant flow, make the smallest complete change and verify proportionally.
2. Treat independent symptoms as out of scope unless the user expands the task. Do not retain temporary diagnostic logs, helper abstractions or extra tests beyond the requested contract.
3. Ordinary UI reproduction is allowed. Before attaching a debugger or another invasive diagnostic, summarize evidence and request direction unless deep investigation was explicitly requested. Never inject code/configuration into a running process during diagnosis-only work.
4. A logged branch proves that branch, not the visible failure. If compared values are identical, report partial confirmation and reproduce with meaningfully different values before claiming the end-to-end bug.
5. If the user changes launch/display requirements, stop the current setup and follow the latest instruction. Do not retry a rejected integration approach.

**Done:** conclusions match the evidence, task boundaries and latest launch/display instructions; unconfirmed behavior remains explicit.
