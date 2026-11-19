---
name: flutter-freezed-modeling
description: Design, change, or review immutable Dart and Flutter models implemented with Freezed. Use for value equality, copy semantics, sealed variants, and JSON models; do not use Freezed automatically for simple scalars, enums, or trivial local types.
---

# Freezed modeling

Use generated value semantics only where they serve the model's actual contract.

## 1. Decide whether Freezed fits the model

**When:** adding or reviewing an immutable model or sealed state type.

1. Inspect the project's Freezed and JSON conventions before adding or changing a model.
2. Use Freezed when immutable value semantics, `copyWith`, exhaustive variants, or generated serialization provide concrete value.
3. Prefer a plain immutable class, record, enum, or scalar when generation adds no meaningful behavior.
4. Do not introduce Freezed into a project that deliberately uses another modeling style unless asked.

**Done:** the modeling choice has a concrete purpose and fits the project's conventions.

## 2. Declare the model at its contract boundary

**When:** editing a Freezed model or its serialization declarations.

1. Keep DTO, persistence, domain, and UI-state types separate when their contracts or lifecycles differ.
2. Model mutually exclusive states as explicit variants instead of unrelated nullable fields.
3. Keep state sufficient to render a consistent snapshot; do not hide render-critical values in mutable side fields.
4. Put JSON concerns at transport boundaries and preserve the project's field-name, default, and unknown-value policy.
5. Treat generated equality and collections as immutable contracts.
6. Edit source declarations only and keep `part` files consistent with the configured generators.

**Done:** declarations express valid snapshots and variants without mixing differing transport, persistence or UI contracts.

## 3. Check value semantics and generated output

**When:** verifying or reviewing the model's behavior.

1. Cover construction, equality, copying, and every meaningful union branch.
2. For serialized types, test representative round trips and backward-compatible defaults.
3. Run the configured generator, `flutter analyze`, and targeted tests.

**Done:** report the checked value/serialization behavior and any remaining generation or test gaps.
