---
name: flutter-ui-engineering
description: Design, create, modify, debug, or review Flutter widget trees and rendered UI. Use whenever a task changes widgets, layout, sizing, spacing, scrolling, typography, colors, themes, responsive or adaptive behavior, interaction targets, focus, gestures, semantics, accessibility, or implements a screenshot or design mockup. Do not use for Dart logic, models, services, backend work, or tests that cannot affect rendered UI.
---

# Flutter UI engineering

Use the UI contract and actual Flutter constraints, not one matching screenshot, as the source of truth.

## 1. Read the reference for the changed UI

**When:** before deciding, editing, or reviewing rendered Flutter UI.

1. Before deciding or editing, read the relevant sections of [references/flutter-ui-standards.md](references/flutter-ui-standards.md): constraints/composition, text/localization, semantics/input, WCAG mapping, or verification.
2. Read the full reference for broad UI design or cross-cutting review. Selective reading does not waive the core constraints, accessibility outcomes, or verification below.
3. Apply the rules to the changed component and only the parent structure needed for correctness, not an app-wide UI audit.

**Done:** the relevant reference is read and the UI scope is bounded.

## 2. Establish the layout, text and interaction contract

**When:** before changing the widget tree or assessing its correctness.

1. Before editing, identify from requirements, current code, design artifacts, and runtime evidence:

   - which dimensions are fixed, content-sized, flexible, bounded, or scrollable;
   - intended grouping, spacing, alignment, and where surplus space belongs;
   - behavior at the narrowest supported width, an ordinary phone width, and wider windows;
   - text roles, localization, RTL behavior, and text-scaling expectations;
   - loading, empty, error, disabled, selected, focused, and pressed states that are in scope;
   - supported input methods, semantic names and roles, and focus order;
   - safe-area handling and state, focus, or scroll position that must survive layout changes.

2. Treat screenshots and mockups as evidence of relationships, not permission to tune unexplained constants until one viewport happens to match.
3. Preserve explicit product requirements over generic guidelines. Report conflicting requirements rather than silently choosing one.

**Done:** intended behavior at relevant sizes and states is explicit; conflicts are surfaced.

## 3. Lay out from the parent's constraints

**When:** composing or adapting the affected subtree.

1. Reason from Flutter's constraint flow: constraints go down, sizes go up, and parents position children. Inspect the relevant widget ancestry before adding wrappers or constants.
2. Use `LayoutBuilder` when a subtree must react to its parent's available space. Use `MediaQuery.sizeOf(context)` only for window-level decisions.
3. Base breakpoints on available space and content needs, preferably through existing design tokens. Do not branch on platform, device type, or orientation as a proxy for width.
4. Prefer `Flexible`, `Expanded`, `Wrap`, `Spacer`, constraints, and bounded content regions over manual width sums and compensating gaps.
5. When sizing a standard control, inspect its effective geometry after theme defaults, padding, minimum constraints, `VisualDensity`, and `MaterialTapTargetSize` are applied. Do not infer the rendered or tappable size from `iconSize` or a nearby constant.
6. On large screens, bound readable or task-focused content and place surplus space deliberately. Do not stretch every child merely because space exists.
7. Do not use `FittedBox`, `Transform.scale`, or equivalent scaling around a text-bearing interactive subtree to make it fit or to grow it with the viewport. Reflow, wrap, change composition, or introduce intentional scrolling instead.
8. Use intrinsic measurement only when its extra layout pass is justified and bounded. Avoid it in repeated or performance-sensitive trees.
9. Apply `SafeArea` at the level that owns obstruction avoidance; do not stack it reflexively.
10. Preserve state, focus, and scroll position across adaptive layout changes unless resetting them is an explicit behavior.

**Done:** the layout follows available constraints without accidental scaling, geometry assumptions or state resets.

## 4. Diagnose the first layout failure

**When:** the framework reports a constraint, overflow, or parent-data error.

1. Reproduce the failure and capture the first relevant framework exception. Treat later `RenderBox was not laid out` messages as cascading symptoms until the earlier constraint violation is understood.
2. Use common signatures as hypotheses, not automatic fixes:
   - `Vertical viewport was given unbounded height` usually means a vertical scrollable received infinite height from its ancestry.
   - `InputDecorator ... cannot have an unbounded width` usually means a field received infinite horizontal space, often through a `Row`.
   - `RenderFlex overflowed` means the children's requested size exceeds the bounded main axis; determine which child is fixed, flexible, wrappable, or intentionally scrollable before changing the tree.
   - `Incorrect use of ParentDataWidget` means a widget such as `Expanded` or `Positioned` is not under the required direct ancestor.
3. Trace constraints upward to the first boundary that violates the UI contract. Do not mechanically add `Expanded`, `Flexible`, `SizedBox`, scrolling, clipping, or smaller text merely because it removes the error stripe.
4. Verify the corrected behavior in the state that caused the failure, including keyboard insets, long or scaled text, and the relevant narrow width when applicable.

**Done:** evidence identifies the first violated constraint, and any requested correction is checked in the failing state.

## 5. Preserve text roles and localization

**When:** text, scaling, or localized content can affect the changed UI.

1. Start from the repository's `TextTheme` and semantic text roles. Do not shrink one label independently to conceal a layout problem.
2. Honor `TextScaler` and nonlinear scaling. Do not clamp or disable user text scaling merely to preserve a screenshot.
3. Let text wrap or cause intentional reflow. Avoid fixed-height text containers. Use `maxLines`, truncation, or `FittedBox(fit: BoxFit.scaleDown)` only when the product contract explicitly requires it and the full accessible name remains available.
4. Exercise long content and RTL when they can affect the changed tree. Prefer directional APIs such as `EdgeInsetsDirectional` and `AlignmentDirectional`.
5. Also use the `flutter-localization` skill when changing user-facing copy, ARB resources, placeholders, plurals, or locale behavior.

**Done:** text remains readable and accessible under the relevant scaling, content and locale conditions.

## 6. Build semantics and accessible interaction into the tree

**When:** creating or changing controls, information, gestures, or focus behavior.

1. Prefer standard Flutter controls because they provide established semantics, focus, and input behavior. When a custom control is necessary, expose an accurate accessible name, role, value, state, and supported actions.
2. Changed interactive controls should normally expose at least a 48 by 48 logical-pixel hit area. The visible glyph may be smaller. Do not use compact density or `shrinkWrap` to reduce the effective target without an explicit requirement and a documented tradeoff.
3. Keep visual order, semantic traversal order, and focus order coherent. Group or override traversal only when the default reading order is wrong.
4. Mark decoration as non-semantic; give meaningful images and custom-painted information an equivalent accessible description.
5. Do not communicate state or error through color, position, or shape alone. Preserve sufficient text, control, focus-indicator, and state contrast.
6. Support keyboard and assistive input where the platform permits it. Keep focus visible and unobscured. Provide a simple alternative to path-based gestures or dragging when those interactions are required.
7. Announce validation errors and important asynchronous status changes without unexpectedly moving focus or changing context.
8. Respect large text, bold text, high contrast, reduced motion, and system insets where they affect the changed UI. Do not lock orientation to solve layout issues.
9. Use WCAG 2.2 Level AA as the baseline mapping in the reference, while recognizing that satisfying this checklist alone does not establish legal conformance for a native application.

**Done:** names, roles, states, actions and input support match the changed UI's accessibility contract and platform capabilities.

## 7. Verify observable UI behavior and report gaps

**When:** checking the change or completing the UI assessment.

1. When the project uses Flutter 3.47 or later and isolated component rendering would materially improve UI verification, read [references/widget-previewer.md](references/widget-previewer.md). Reuse an existing preview convention; do not add previews as ceremony for every edit.
2. Add or update focused widget tests only when they protect the requested behavior. Assert observable geometry, wrapping, scrolling, semantics, hit regions, or focus behavior—not the private constant used to produce it.
3. Do not weaken a failing expectation merely to match the current render. First decide whether the implementation or the expectation violates the UI contract.
4. For responsive changes, exercise the narrowest supported width, an ordinary phone width, and a wide or bounded layout. A 320 logical-pixel-wide case is a useful WCAG-informed stress case unless the product declares a different minimum. Resize continuously through layout transition points when a resizable target is available; a pair of static screenshots can miss unstable intermediate widths.
5. For text-sensitive changes, exercise a large `TextScaler`, representative long localized content, and RTL when relevant.
6. Use Flutter's accessibility guideline matchers where relevant: labeled tap targets, Android tap targets, iOS tap targets, and text contrast.
7. Treat a golden as an approved rendering artifact, not self-proving correctness. Inspect changed goldens visually and keep platform and font variability in mind.
8. For visual, responsive, or screenshot-driven work, inspect the UI at runtime at the relevant sizes and states when the environment permits it. If launching, reloading, or restarting Flutter, also use `flutter-pty-debugging`; if operating an emulator or device, also use `maestro-ui-debugging`.
9. If runtime inspection is unavailable, say exactly what remains visually unverified. Do not claim the UI is correct solely because analysis, compilation, tests, or a process exit code succeeded.

**Done:** stop once the stated UI contract is met and proportionately verified. Report unrelated UI defects as optional observations; do not expand the edit to fix them. Keep unverified visual behavior explicit.
