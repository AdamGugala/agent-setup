# Widget Previewer workflow

Use this workflow only when isolated rendering will materially improve the active UI task and the project uses Flutter 3.47 or later. Prefer the project's existing preview conventions. Do not introduce previews solely because this reference exists.

Source guidance: [Flutter Widget Previewer](https://docs.flutter.dev/tools/widget-previewer) and the Flutter team's [`flutter-add-widget-preview` skill](https://github.com/flutter/agent-plugins/blob/main/skills/flutter-add-widget-preview/SKILL.md).

## Decide whether a preview fits

Use a preview when the component can be isolated with small, representative inputs and the task benefits from comparing multiple visual states. Prefer the running application or a device-level scenario when navigation, platform views, native plugins, system UI, real scrolling ownership, or integration state determines the result.

Check the project's Flutter constraint and existing `package:flutter/widget_previews.dart` usage before adding anything. Do not upgrade Flutter, add unrelated dependencies, or refactor production APIs just to make a preview possible.

## Build the smallest useful matrix

- Expose the preview through a top-level function, static method, or public no-required-argument widget constructor supported by `@Preview`.
- Use a wrapper to supply only the inherited theme, localization, directionality, or state dependencies the component genuinely requires.
- Select variants that can change the decision: narrow and ordinary sizes, light and dark brightness, a large text scale, a long-string locale or RTL locale, and relevant loading, empty, error, disabled, selected, focused, or pressed states.
- Do not generate the Cartesian product of every variant. Choose the smallest matrix that covers the risks of the change.
- Give unconstrained components an explicit preview `size`; otherwise the previewer's approximate half-viewport constraint can create misleading geometry.
- Reuse project fixtures and design tokens instead of duplicating production content or theme values in the preview.

## Respect the preview boundary

The previewer runs as Flutter Web. Calls into native plugins, `dart:io`, or `dart:ffi` are unsupported. Asset behavior and platform rendering can differ from the target application. Use existing fakes or conditional boundaries only when they already match the component contract; do not redesign dependencies merely to satisfy the previewer.

Inspect the resulting variants visually and resize across transition widths where possible. A preview supplements widget tests, accessibility checks, goldens, and runtime inspection; it does not replace them and does not establish correctness on Android, iOS, desktop, or embedded targets.
