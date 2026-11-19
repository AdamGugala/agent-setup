---
name: getit-injectable-usage
description: Design, change, or review dependency composition in Dart or Flutter projects using GetIt and optionally Injectable. Use for registrations, lifetimes, scopes, async setup, and resolution boundaries; do not introduce these packages into projects that use another composition style unless asked.
---

# GetIt and Injectable usage

Keep dependency resolution at composition boundaries and make instance lifetimes explicit.

## 1. Locate the composition boundary

**When:** adding, changing, or reviewing GetIt or Injectable registrations.

1. Inspect the existing composition root and generated registration setup before changing dependencies.
2. Prefer constructor injection inside application code.
3. Resolve with `getIt<T>()` at composition boundaries such as app startup, route construction, or provider factories, not deep inside features.
4. Do not register a dependency-free object whose lifetime is already clearly owned by a local widget or function.

**Done:** resolution stays at the existing composition boundary rather than spreading into feature code.

## 2. Register the intended lifetime and cleanup

**When:** implementing factories, shared services, async setup, or scopes.

1. Use a factory for short-lived feature state and other independently owned instances.
2. Use a lazy singleton for a shared stateful service or repository that need not be created eagerly. Use an eager singleton only when startup or identity requirements justify it.
3. Make ownership and disposal explicit; the creator remains responsible for cleanup.
4. Use async registration or `preResolve` only when consumers must wait for readiness.
5. Use a scope only when its lifetime matches a real boundary such as an authenticated session, and dispose it when that boundary ends.
6. With Injectable, edit annotated source and regenerate configuration; never hand-edit generated files.

**Done:** each registration's lifetime, readiness and disposal match its actual owner.

## 3. Check resolution identity and test isolation

**When:** verifying or assessing dependency composition.

1. Test that repeated resolutions match the selected lifetime.
2. Ensure tests replace or reset registrations without leaking state between cases.
3. Run the configured generator, `flutter analyze`, and targeted tests.

**Done:** report the checked lifetimes and isolation behavior, with generation/test gaps explicit.
