---
name: flutter-firebase-initialization
description: Design, change, or review Firebase initialization and startup integration in Flutter. Use for FlutterFire configuration, initialization order, required versus optional Firebase services, and background handlers; do not use for general app architecture unrelated to Firebase startup.
---

# Flutter Firebase initialization

Keep Firebase readiness explicit without making optional services block a usable application.

## 1. Identify initialization ownership and dependencies

**When:** designing, changing, or reviewing Flutter Firebase startup.

1. Inspect the existing bootstrap, generated Firebase options, platform configuration, and enabled Firebase products first.
2. Keep one owner and one shared result for Firebase initialization; consumers must not initialize it independently.
3. Classify each Firebase-dependent service as required before use or optional and deferrable.

**Done:** initialization has one owner, and each consumer's readiness requirement is known.

## 2. Initialize before required consumers

**When:** editing bootstrap, platform configuration, or background entry points.

1. Call `WidgetsFlutterBinding.ensureInitialized()` before plugin initialization.
2. Initialize the default app with the repository's generated platform options before starting required consumers. Do not initialize Firebase or dependent SDKs from widget `build` methods.
3. Let optional services fail or start later without blocking the first usable frame when product behavior permits.
4. Give required failures an explicit user-visible or recoverable startup path; do not leave a permanent blank screen.
5. Remember that a timeout stops waiting but does not cancel underlying initialization; late completion must remain safe and idempotent.
6. Keep background entry points top-level and preserve required entry-point annotations.
7. Re-run the project's FlutterFire configuration workflow when adding a platform or Firebase product that changes configuration.

**Done:** required consumers wait for readiness, and required and optional failures follow the intended startup paths.

## 3. Check readiness and failure paths

**When:** verifying or assessing the affected startup paths.

1. Exercise success, required-service failure, optional-service failure, and repeated initialization paths.
2. Confirm no consumer races Firebase readiness and no uncaught startup Future escapes.
3. Run `flutter analyze` and targeted startup tests on affected platforms.

**Done:** report the checked platforms and startup outcomes, with missing coverage explicit.
