---
name: hive-persistence
description: Design, change, migrate, or review local persistence implemented with Hive or Hive CE. Use for boxes, adapters, schema evolution, migrations, and compatibility tests; do not use for unrelated transient widget or BLoC state.
---

# Hive persistence

Preserve stored-data contracts and keep recovery possible when decoding or migration fails.

## 1. Identify the data contract and storage owner

**When:** designing, changing, or reviewing Hive persistence.

1. Classify the data as durable user data, reproducible cache, or transient state before persisting it.
2. Put box access behind one repository or storage owner; UI and BLoCs should not coordinate boxes directly.
3. Preserve the repository's choice of normal, lazy, or isolated boxes unless access patterns justify changing it.

**Done:** data durability and box ownership are explicit, without an incidental box-type change.

## 2. Evolve stored representations without losing data

**When:** editing adapters, schemas, encryption, or migrations.

1. Treat adapter `typeId` values, field indexes, and stored enum representations as durable contracts. Never reuse a retired type ID or field index for a different meaning.
2. Prefer additive fields with explicit defaults or nullable handling for compatible evolution.
3. Use an explicit, versioned, idempotent migration for breaking changes.
4. Record migration or snapshot completion only after every required write succeeds.
5. Do not clear durable data merely because decoding or migration failed; surface the failure and preserve recovery options.
6. Keep encryption keys outside the database and use platform-secure storage when encryption is required.

**Done:** schema changes preserve their compatibility or migration contract, and failures do not silently erase durable data.

## 3. Check clean installs and upgrades from stored bytes

**When:** verifying or assessing persistence compatibility.

1. Test a clean install and an in-place upgrade from representative legacy bytes or fixtures.
2. Verify interrupted or repeated migration behavior and repository error paths.
3. Run the configured generators, `flutter analyze`, and targeted persistence tests.

**Done:** report the legacy formats and failure paths checked, with any compatibility gaps explicit.
