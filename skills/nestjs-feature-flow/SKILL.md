---
name: nestjs-feature-flow
description: Design, change, or review feature flows in NestJS applications. Use for controllers, DTO validation, providers, modules, guards, interceptors, repositories, and feature tests; preserve the repository's established ORM and layering choices.
---

# NestJS feature flow

Build the feature through the repository's established transport, business and persistence boundaries.

## 1. Establish the module and architecture boundary

**When:** adding, changing, or reviewing a NestJS feature.

1. Inspect neighboring modules and the project's validation, persistence, error, and testing conventions before adding a feature.
2. Keep one module centered on a cohesive capability and export only the providers other modules genuinely consume.
3. Add use-case, domain, or repository abstractions only when existing architecture, reuse, or test boundaries justify them.

**Done:** the feature fits existing module boundaries without unnecessary layers or exports.

## 2. Implement the request and business flow

**When:** editing controllers, providers, persistence, or request handling.

1. Let controllers handle transport concerns: routing, decorators, request extraction, and response mapping.
2. Validate and transform untrusted input at the boundary with the project's DTO and pipe approach.
3. Put business decisions in injected providers, not controllers, guards, or persistence entities.
4. Use guards for authentication and authorization, pipes for validation or transformation, interceptors for cross-cutting request behavior, and filters for exception mapping.
5. Keep direct ORM or external-client access out of controllers; follow the repository's existing persistence boundary.
6. Make transaction ownership explicit around the complete business operation.
7. Separate transport DTOs, persistence records, and domain values when their contracts differ; do not add mechanical mappings when they are genuinely identical.

**Done:** transport, business decisions, authorization and persistence remain in their intended owners.

## 3. Check decisions and cross-layer contracts

**When:** verifying or reviewing the feature's behavior.

1. Unit-test provider decisions and failure paths with replaced dependencies.
2. Test controller validation, authorization, and response contracts; add focused e2e coverage for important cross-layer flows.
3. Run the repository's lint, typecheck, and targeted test commands.

**Done:** report the decisions and request contracts checked, with unverified paths explicit.
