---
name: flutter-localization
description: Add, change, or review user-facing localization in Flutter projects. Use for ARB messages, generated localization APIs, placeholders, plurals, and locale-aware UI; do not use for developer-only logs or identifiers.
---

# Flutter localization

Localize user-facing meaning through the repository's existing generation workflow.

## 1. Identify the localization source and message meaning

**When:** adding, changing, or reviewing user-facing copy or locale behavior.

1. Inspect `pubspec.yaml`, `l10n.yaml`, ARB files, and existing accessors before editing.
2. Preserve the project's configured workflow, such as `gen_l10n`, `intl_utils`, or another established generator; do not migrate it incidentally.
3. Localize user-visible copy. Do not localize logs, analytics keys, protocol values, or test-only labels unless requested.
4. Reuse a key only when its semantic meaning matches; prefer semantic names over names tied to layout or appearance.

**Done:** the message's meaning, source files and accessor convention are identified.

## 2. Write complete messages in the source files

**When:** implementing localized copy, placeholders, plurals, or selects.

1. Edit source localization files, never generated Dart files.
2. Follow the repository's source-locale and supported-locale policy.
3. Model dynamic values as typed placeholders with metadata.
4. Use plural or select messages when grammar changes; do not assemble translated sentences from fragments.
5. Read translations through the project's established accessor and pass context explicitly where needed.
6. Keep domain values separate from their localized presentation.

**Done:** source messages express complete grammatical units and UI code uses the established accessor.

## 3. Generate and check locale-dependent output

**When:** verifying or reviewing the affected messages.

1. Run the repository's localization generator and ensure generated output is current.
2. Run `flutter analyze` and targeted widget tests.
3. Check at least one non-default locale when the project supports multiple locales, including interpolation and plural branches.

**Done:** report generation status and the locales/branches checked, with missing coverage explicit.
