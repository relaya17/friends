# FRIENDS Dependency Map

Status: DRAFT FOR REVIEW

## 1. Architectural Principles

- FRIENDS uses one pnpm monorepo.
- FRIENDS uses one central server with a Modular Monolith architecture.
- Domain modules are independently developed and tested.
- Production integration remains centrally governed.
- Circular dependencies are prohibited.
- All module boundaries use explicit public contracts.
- No application accesses the database directly.
- No domain module imports another domain's private implementation.
- Security, privacy, parental controls, and audit requirements apply across all modules.

## 2. Foundation Packages

Packages:
- @friends/contracts
- @friends/core
- @friends/config

Responsibilities:
- Contracts: shared schemas, API contracts, events, and interfaces.
- Core: framework-independent primitives and shared types.
- Config: validated configuration definitions and environment schemas.

Rules:
- Foundation packages must not depend on applications.
- Foundation packages must not depend on domain modules.
- Core must remain independent of infrastructure implementations.
- Shared contracts must not contain private domain implementation logic.

## 3. Infrastructure Packages

Packages:
- @friends/database
- @friends/security
- @friends/observability
- @friends/notifications

Responsibilities:
- Database: persistence adapters and database access.
- Security: shared security capabilities and protections.
- Observability: logging, metrics, tracing, and diagnostics.
- Notifications: notification delivery adapters and services.

Rules:
- Infrastructure implementations expose explicit interfaces.
- Infrastructure adapters may depend on foundation contracts.
- Domain modules must not access database implementation details.
- Security controls cannot be bypassed by domain modules.
- Infrastructure packages must not depend on application source code.

## 4. Identity and Access Domains

Packages:
- @friends/identity
- @friends/auth
- @friends/permissions
- @friends/parental-controls

Responsibilities:
- Identity: parent accounts, child profiles, and identity lifecycle.
- Auth: authentication and session workflows.
- Permissions: authorization decisions and role boundaries.
- Parental Controls: parent-managed child safety policies.

Rules:
- Parent and Admin permissions remain separate.
- Authentication and authorization remain distinct responsibilities.
- Modules communicate through public contracts.
- No module imports another module's private implementation.

## 5. Product Domains

Packages:
- @friends/content
- @friends/music
- @friends/video
- @friends/streaming
- @friends/games

Responsibilities:
- Each module owns its domain logic and data rules.
- Streaming coordinates approved media delivery interfaces.
- Content owns catalog and content metadata responsibilities.
- Music, Video, and Games own their respective product logic.

Rules:
- Product domains depend only on approved foundation contracts,
  core primitives, and explicitly defined capability interfaces.
- Product domains must not import one another's private source code.
- Cross-domain communication uses contracts, events, or application services.
- Domain modules must not depend on client applications.

## 6. Commerce Domains

Packages:
- @friends/payments
- @friends/subscriptions
- @friends/billing

Responsibilities:
- Payments: payment-provider integrations and payment operations.
- Subscriptions: subscription lifecycle and entitlement rules.
- Billing: coordination of billing workflows.

Rules:
- Each module owns its responsibilities.
- Billing coordinates through public interfaces.
- No circular dependency between commerce modules.
- Sensitive operations require authorization, audit, and appropriate human approval.
- Payment-provider secrets remain server-side.

## 7. Platform and Supporting Services

Packages:
- @friends/localization
- @friends/analytics
- @friends/automation
- @friends/ai-agents
- @friends/ai-orchestrator

Responsibilities:
- Localization: languages, regional formats, RTL/LTR.
- Analytics: privacy-aware product and operational analytics.
- Automation: approved operational workflows.
- AI Agents: independently scoped agents and their capabilities.
- AI Orchestrator: coordination of authorized agent workflows.

Rules:
- AI agents operate only through approved capabilities.
- AI Orchestrator coordinates agents through explicit interfaces.
- Agents cannot grant themselves permissions.
- Sensitive actions require the configured approval process.
- Analytics follows data minimization and privacy policies.
- Automation cannot bypass authorization or audit requirements.

## 8. Development and Testing Support

Package:
- @friends/testing

Rules:
- Testing contains shared test utilities and fixtures.
- Testing is a development and verification dependency.
- Production packages must not depend on testing.
- Test utilities must not introduce production runtime dependencies.

## 9. API Gateway Boundary

Package:
- @friends/gateway

Rules:
- Gateway defines and implements approved API entry boundaries.
- Gateway validates incoming requests and applies appropriate protections.
- Gateway does not own product-domain business logic.
- Gateway is integrated by the central server.
- Client applications communicate with server APIs, not private domain modules.

## 10. Applications

Applications:
- @friends/web
- @friends/parents
- @friends/admin
- @friends/mobile
- @friends/desktop
- @friends/server
- @friends/cli

Rules:
- Parents and Admin remain separate applications and interfaces.
- Client applications consume approved APIs and public contracts.
- No client application accesses the database directly.
- No application imports another application's private source code.
- The central server assembles the domain modules.
- The server is the production composition root.

## 11. Dependency Direction

The intended dependency direction is:

Client Applications
    -> Server API / Gateway
    -> Central Server Composition
    -> Domain Modules and Application Services
    -> Foundation Contracts and Core

Infrastructure adapters implement explicit interfaces and are connected
by the central server composition root.

Important:
- Domain modules do not depend on client applications.
- Domain modules do not depend on other domains' private implementations.
- Infrastructure implementations do not control domain business rules.
- The composition root may connect modules without creating circular dependencies.

## 12. Dependency Restrictions

Prohibited:
- Circular package dependencies.
- Direct database access from client applications.
- Private source imports across domain boundaries.
- Production dependencies on testing utilities.
- AI agents bypassing permissions or approval policies.
- Payment operations bypassing security and audit controls.
- Applications importing another application's internal source code.

## 13. Verification Requirements

Before implementation is considered verified:
- Validate every package manifest.
- Validate declared workspace dependencies.
- Detect circular dependencies.
- Validate TypeScript project references.
- Run package-level type checks and tests.
- Run workspace-level checks.
- Build all applicable applications.
- Verify API and contract compatibility.
- Record evidence, failures, and blocked checks.

## 14. Implementation Status

This document is a technical dependency proposal.
It does not claim that package dependencies, integrations,
or application functionality have been implemented.