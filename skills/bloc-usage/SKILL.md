---
name: bloc-usage
description: Design, change, or review Flutter state flows implemented with bloc or flutter_bloc. Use for Cubits, Blocs, state ownership, rebuild selection, and one-off UI effects; do not use for other state-management libraries.
---

# BLoC usage

Keep state ownership, rendering and one-off effects explicit in the existing BLoC flow.

## 1. Choose the state owner and UI binding

**When:** adding or changing a Cubit, Bloc, or widget's state subscription.

1. Prefer `Cubit` for direct commands and simple state transitions; use `Bloc` when explicit events or event concurrency matter.
2. Use `BlocBuilder` when a widget subtree depends on the whole state.
3. Use `BlocSelector` for a stable immutable projection of a larger state; wrap the smallest dependent subtree and never use an identity selector.
4. Do not use `context.select` or `context.watch` in widget builds; use the explicit BLoC widgets.
5. Use `BlocListener` for one-off effects such as navigation, dialogs, snackbars, and external commands. Use `BlocConsumer` only when the same subtree genuinely needs both rebuilding and effects.
6. Use `context.read` for callbacks and other non-reactive calls. Treat `buildWhen` and `listenWhen` only as optimizations, never as correctness mechanisms.

**Done:** each dependent subtree has an explicit binding, and effects are separate from rendering.

## 2. Implement the state flow and lifetime

**When:** creating or changing the feature's state transitions or provider boundary.

1. Follow `UI event -> Cubit/Bloc -> repository or use case -> emit immutable state -> UI`.
2. Keep every value needed to render consistent UI in the emitted state, not in mutable private Cubit fields.
3. Inject dependencies through the constructor; resolve them where the Cubit or Bloc is created.
4. Create feature-scoped instances with `BlocProvider(create:)` at the route or page boundary. Place an instance higher only when its state must live across those routes.
5. Use `BlocProvider.value` only to expose an existing instance; its original owner remains responsible for closing it.
6. Start initial loading once during creation or lifecycle, never from `build`.
7. Guard asynchronous work against stale results when newer requests can finish first.

**Done:** emitted state is a consistent UI snapshot, and creation, loading and disposal have clear owners.

## 3. Check state sequences and visible effects

**When:** verifying a change or assessing an existing state flow.

1. Test emitted state sequences and error paths with bloc tests.
2. Widget-test important rendering and one-off effects.
3. Run `flutter analyze` and the targeted Flutter tests after changes.

**Done:** report the checked sequences and effects, with any verification gaps explicit.
