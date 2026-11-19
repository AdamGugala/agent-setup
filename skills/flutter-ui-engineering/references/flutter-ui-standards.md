# Flutter UI standards reference

Use this reference as decision support for the active UI scope. Prefer the current project's explicit requirements and conventions where they do not violate a required accessibility outcome.

## 1. Constraints, adaptive layout, and composition

- Flutter layout follows: constraints go down, sizes go up, parents set positions. Diagnose the relevant ancestry and actual constraints before changing leaf dimensions. Source: [Understanding constraints](https://docs.flutter.dev/ui/layout/constraints).
- For adaptive UI, abstract reusable pieces, measure available space, then branch only where composition genuinely changes. Use `LayoutBuilder` for local constraints and `MediaQuery.sizeOf` for the app window. Source: [General approach to adaptive apps](https://docs.flutter.dev/ui/adaptive-responsive/general).
- Choose layouts using available space, not device labels, platform checks, or orientation. Avoid locking orientation. Support touch, mouse, and keyboard where relevant, and preserve app state across layout changes. Source: [Best practices for adaptive design](https://docs.flutter.dev/ui/adaptive-responsive/best-practices).
- A Material control's effective visual and hit geometry can be changed by its theme, padding, minimum constraints, `VisualDensity`, and `MaterialTapTargetSize`. Inspect the composed widget and semantics rather than assuming `iconSize` equals the button or tap-target size.
- On large screens, constrain content that should remain readable or task-focused. Derive grid density and layout from available width instead of assuming a tablet or desktop category. Source: [Large screens and foldables](https://docs.flutter.dev/ui/adaptive-responsive/large-screens).
- Use `SafeArea` for system intrusions and `MediaQuery` for window and accessibility properties, placing them at the correct ownership boundary. Source: [SafeArea and MediaQuery](https://docs.flutter.dev/ui/adaptive-responsive/safearea-mediaquery).
- Avoid expensive intrinsic layout passes, especially in lists and grids, unless the behavior requires them and their cost is bounded. Split excessively large widgets along coherent rebuild and responsibility boundaries. Source: [Flutter performance best practices](https://docs.flutter.dev/perf/best-practices).
- When diagnosing a layout exception, find the first constraint failure rather than treating later layout errors as independent causes. The Flutter team's task workflow catalogs common signatures such as unbounded viewports, unbounded `InputDecorator`, `RenderFlex` overflow, invalid `ParentDataWidget`, and cascading `RenderBox was not laid out`. Source: [Flutter `flutter-fix-layout-issues` skill](https://github.com/flutter/agent-plugins/blob/main/skills/flutter-fix-layout-issues/SKILL.md).

## 2. Text, scaling, localization, and directionality

- Flutter replaced scalar `textScaleFactor` assumptions with `TextScaler` to support nonlinear text scaling. Layouts must tolerate different words scaling by different effective factors. Sources: [TextScaler migration](https://docs.flutter.dev/release/breaking-changes/deprecate-textscalefactor) and [Android 14 nonlinear scaling migration](https://docs.flutter.dev/release/breaking-changes/android-14-nonlinear-text-scaling-migration).
- Internationalized UI must adapt both messages and layout to locale differences, including longer strings and LTR/RTL directionality. Source: [Internationalizing Flutter apps](https://docs.flutter.dev/ui/internationalization).
- Do not make critical text dependent on a fixed box, a single line, or viewport-driven scale. Reflow is preferable to shrinking when the design does not explicitly require truncation.

## 3. Semantics, focus, input, and Flutter checks

- Flutter's standard widgets populate the semantics tree. Custom widgets and custom-painted controls may need `Semantics`, `MergeSemantics`, or `ExcludeSemantics`; the resulting semantics tree must reflect the control users actually perceive. Sources: [Assistive technologies](https://docs.flutter.dev/ui/accessibility/assistive-technologies) and [`Semantics` API](https://api.flutter.dev/flutter/widgets/Semantics-class.html).
- Support TalkBack, VoiceOver, switch access, voice control, keyboard traversal, and pointer input as appropriate to the platforms in scope. Prefer built-in controls; custom interactive regions may need explicit focus, actions, shortcuts, and hover handling. Sources: [Input and accessibility](https://docs.flutter.dev/ui/adaptive-responsive/input) and [Focus and text fields](https://docs.flutter.dev/ui/interactivity/focus).
- Flutter's accessibility release checklist calls for active controls to work, screen-reader testing, at least 4.5:1 contrast for normal text, minimum 48 by 48 tappable targets, clear error correction, non-color-only communication, and testing with large text/display scaling. Source: [Accessibility](https://docs.flutter.dev/ui/accessibility).
- Flutter test matchers include `androidTapTargetGuideline` at 48 by 48 logical pixels, `iOSTapTargetGuideline` at 44 by 44, `labeledTapTargetGuideline`, and `textContrastGuideline`. Sources: [Accessibility testing](https://docs.flutter.dev/ui/accessibility/accessibility-testing) and [`AccessibilityGuideline` API](https://api.flutter.dev/flutter/flutter_test/AccessibilityGuideline-class.html).

## 4. WCAG 2.2 AA mapping

WCAG is written for web content. Use the following success criteria as an engineering baseline for Flutter semantics and interaction, not as a claim that a native application has completed a formal conformance assessment. Source: [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

- **Text alternatives and structure:** 1.1.1 Non-text Content; 1.3.1 Info and Relationships; 1.3.2 Meaningful Sequence; 1.3.3 Sensory Characteristics.
- **Adaptation:** 1.3.4 Orientation; 1.4.4 Resize Text up to 200%; 1.4.10 Reflow at 320 CSS pixels without two-dimensional scrolling except where two-dimensional layout is essential; 1.4.12 Text Spacing.
- **Color and contrast:** 1.4.1 Use of Color; 1.4.3 Contrast (Minimum)—4.5:1 for normal text and 3:1 for large text; 1.4.11 Non-text Contrast—3:1 for essential controls, states, and graphical objects.
- **Keyboard and focus:** 2.1.1 Keyboard; 2.4.3 Focus Order; 2.4.7 Focus Visible; 2.4.11 Focus Not Obscured (Minimum).
- **Pointer and touch:** 2.5.1 Pointer Gestures; 2.5.3 Label in Name; 2.5.7 Dragging Movements; 2.5.8 Target Size (Minimum)—24 by 24 CSS pixels at Level AA with listed exceptions. Prefer Flutter's stricter 48 by 48 logical-pixel target baseline for changed mobile controls.
- **Predictability and errors:** 3.2.1 On Focus; 3.2.2 On Input; 3.3.1 Error Identification; 3.3.2 Labels or Instructions; 3.3.3 Error Suggestion.
- **Programmatic meaning and status:** 4.1.2 Name, Role, Value; 4.1.3 Status Messages.

## 5. Evidence and verification

- Widget tests verify focused UI behavior in a controlled tree; integration tests verify the complete app on a device or emulator. Sources: [Testing overview](https://docs.flutter.dev/testing/overview) and [Integration testing](https://docs.flutter.dev/cookbook/testing/integration/introduction).
- Golden tests compare rendering with an approved master image and can vary with fonts and platforms. They are regression evidence only after visual review, not a semantic or accessibility proof. Sources: [Golden testing cookbook](https://docs.flutter.dev/cookbook/testing/widget/introduction) and [`matchesGoldenFile`](https://api.flutter.dev/flutter/flutter_test/matchesGoldenFile.html).
- Use Android Accessibility Scanner, iOS Accessibility Inspector, and the web accessibility tree when those platforms are in scope. Screen-reader and keyboard operation must still be exercised for controls whose behavior cannot be proven statically. Source: [Accessibility testing](https://docs.flutter.dev/ui/accessibility/accessibility-testing).
- Keep independent evidence independent: do not rewrite tests or goldens to bless a render before deciding that it satisfies the requirement. A passing analyzer or test suite proves only the properties those checks cover.
- Flutter's Widget Previewer can provide fast isolated evidence across size, brightness, text scale, locale, theme, and component-state variants. It runs as Flutter Web and therefore does not prove native plugins, platform views, native semantics, or device behavior. Source: [Flutter Widget Previewer](https://docs.flutter.dev/tools/widget-previewer).
