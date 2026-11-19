---
name: maestro-ui-debugging
description: Inspect, control, and test a running mobile application with Maestro. Use when reproducing a mobile UI scenario, tapping or typing in an iOS Simulator or Android Emulator, verifying visible behavior, or creating repeatable Maestro flows; do not use for widget tests or static UI edits that never launch an app.
---

# Maestro UI debugging

Use Maestro for observable mobile UI interaction and end-to-end flows. For a
Flutter app, also use `flutter-pty-debugging`: Flutter owns the process and
runtime logs; Maestro owns UI inspection and interaction.

## 1. Choose the UI interface and keep it visible

**When:** beginning mobile UI exploration or a repeatable end-to-end check.

1. Prefer Maestro MCP inspection and interaction tools for exploratory work when available.
2. Keep the iOS Simulator or Android Emulator visible so the user can observe and intervene.
3. Use Maestro CLI flows for repeatable checks that should live with the application.

**Done:** the interface fits the task and the user can observe and intervene.

## 2. Reuse the attached Flutter session without ending it

**When:** Maestro operates on a Flutter process managed by `fp`.

1. Use the same session and workspace. An
iOS Simulator pane and one Maestro terminal are normally attached
automatically. For Android Emulator, the same Maestro terminal is attached but
the interactive device stays in its native window because cmux's simulator
surface is iOS-only. Ensure the supported UI surfaces explicitly, when needed,
with:

```text
fp ui [session-id]
```

2. Run operations through that shared terminal. Inside the bound controls pane the
session id and project paths are unnecessary:

```text
fp tree
fp test
fp test <flow-name-or-relative-path>
fp check
```

3. `fp test` and `fp check` default to `.maestro`; a bare flow filename is resolved
there. Outside the workspace use `--session <id>`. Reserve `maestro-cmux` for
low-level integrations, not routine human or agent interaction.

4. For a flow against the attached debug process, use `launchApp: {stopApp: false}`. Default `launchApp` stops the app and ends the owning `flutter run` connection; it cannot be repaired as the same flutter-pty session.
5. Use a fresh Flutter session when the test genuinely requires clearing or reinstalling the app.

6. The user may also type `ui-tree`, `ui-test <flow-or-folder>`, or
`ui-check <flow-or-folder>` directly in the Maestro pane. Do not create a
separate Maestro workspace or hidden process during supervised debugging.

**Done:** interaction uses the existing workspace/device and preserves the attached process unless the test requires a fresh session.

## 3. Inspect the current screen before choosing selectors

**When:** discovering or reproducing mobile UI behavior.

1. Inspect the current accessibility hierarchy before choosing selectors; prefer stable accessibility text or identifiers over coordinates.
2. Use direct interaction for discovery and reproduction. During diagnosis-only work, keep exploration ephemeral and do not create project files.
3. Promote a useful scenario to a project-owned YAML flow only when the user requested implementation, a regression test, or persistence of the flow.

**Done:** selectors come from the observed screen, and diagnosis has not created unauthorized project files.

## 4. Write a flow only within its authorized boundary

**When:** implementation, a regression test, or a persisted Maestro flow was requested.

1. Use the real application ID, explicit initial-state handling and user-visible assertions.
2. Handle legitimate first-run dialogs conditionally rather than assuming one simulator state.
3. Avoid real credentials, destructive account actions, purchases, production mutations and private user data unless the user explicitly authorizes that exact operation.

**Done:** the flow expresses the intended behavior without unapproved sensitive operations.

## 5. Verify the visible result, not just the interaction

**When:** checking a reproduction or preparing the final regression flow.

1. Do not treat a successful tap as proof of the result. Verify the resulting UI and correlate failures with Flutter logs from the same named session.
2. Keep diagnostic exploration separate from the final regression flow: version only the stable path and assertions that express the intended behavior.

**Done:** the observed UI supports the result, and any persisted flow contains only the intended stable scenario.
