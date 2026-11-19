---
name: flutter-auth-session-flow
description: Design, change, or review Flutter authentication and session lifecycles. Use for login, registration, verification, session restoration, token refresh, logout, and auth-driven routing; do not use for isolated form styling or generic navigation without an auth boundary.
---

# Flutter authentication session flow

Preserve the server's session contract and keep transient form state separate from authentication state.

## 1. Establish the session contract

**When:** designing, changing, or reviewing an authentication boundary.

1. Inspect the server protocol, token storage, refresh behavior, router, and existing auth owner before changing the flow.
2. Treat the session repository or manager as the source of truth; form state objects own only transient input and submission state.
3. Represent restoration, unauthenticated, authenticated, and temporarily unavailable states distinctly when the product can encounter them.

**Done:** the source of truth, server rules and reachable session states are identified.

## 2. Implement the session lifecycle

**When:** changing restoration, refresh, registration, verification, or session termination.

1. Restore credentials once at the application boundary and derive protected routing from the resulting auth state.
2. Store credentials in platform-secure storage; keep non-secret preferences separate.
3. Coordinate concurrent refresh attempts through one in-flight operation and follow the server's rotation and replay contract.
4. Clear the session on authoritative authentication rejection. Preserve it on offline errors, timeouts, malformed responses, and server failures unless the protocol proves invalidation.
5. Model registration and verification as explicit states; never manufacture an authenticated client state before the server grants a session.
6. On logout, password change, revocation, or account deletion, clear every locally owned credential and session-scoped dependency required by the server contract.
7. Keep navigation and one-off messages as UI effects, not hidden mutations of session state.

**Done:** transitions follow authoritative auth results without confusing temporary failures with invalid credentials.

## 3. Check client and server transitions together

**When:** verifying or reviewing the affected authentication paths.

1. Test cold start, valid and expired sessions, concurrent refresh, offline and 5xx failures, authoritative rejection, logout, and app restart.
2. Test registration resume, verification retries, and mismatched credentials when those flows exist.
3. Verify client and server behavior together before weakening compatibility or security checks.

**Done:** report the verified transitions and failures; identify any unverified client/server behavior.
