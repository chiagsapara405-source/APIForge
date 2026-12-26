# APIForge

**A project-aware API engineering skill for AI coding agents.**

APIForge helps developers understand, design, build, test, verify, and document APIs inside existing projects. It adapts to the repository's architecture instead of forcing a preferred stack, and keeps consequential decisions under the developer's control.

> APIForge is an agent skill, not a standalone API generator, framework, or hosted service.

## What it does

APIForge coordinates ten engineering workstreams:

1. **Orchestration** — selects the right workflow, tracks scope, and applies approval gates.
2. **Project intelligence** — inspects the repository, runtime, dependencies, conventions, API surface, data layer, authentication, and tests.
3. **API architecture** — plans contracts, routes, data flow, error behavior, and compatibility.
4. **Implementation** — builds handlers, business logic, validation, and integrations within the existing project.
5. **Database engineering** — reviews data access and integrity, and handles approved schema or query work.
6. **Authentication and security** — evaluates identity, authorization, input handling, and common API risks.
7. **Testing** — selects proportionate static, unit, integration, endpoint, negative, and regression checks.
8. **Verification** — reports what was actually executed and what remains unverified.
9. **Documentation** — documents implemented API behavior and usage.
10. **Delivery reporting** — summarizes files, dependencies, data changes, test evidence, limitations, and remaining work.

## Operating modes

Choose the mode that matches the request. APIForge defaults to the least consequential mode that can make progress.

| Mode | Use it to | Default behavior |
| --- | --- | --- |
| **Analyze** | Understand an existing API or backend | Read-only inspection and findings |
| **Design** | Plan endpoints, contracts, or architecture | Design and recommendations; no implementation |
| **Build** | Add or change API behavior | Scoped implementation and relevant tests |
| **Test & Verify** | Check existing API behavior | Run safe, relevant checks without changing implementation |
| **Full Lifecycle** | Deliver end-to-end API work | Analyze, design, implement, test, verify, document, and report |

## Quick start

1. Use an AI coding agent that supports the Agent Skills format.
2. Install or copy the `skills/apiforge/` directory into that agent's supported skills location. Keep the directory structure intact so the skill can resolve its relative references.
3. Open your application repository in the coding agent.
4. Ask for a specific API task. For example:

**Analyze an existing API**
```text
Use APIForge in Analyze mode. Inspect this project's API, authentication,
database integration, conventions, and tests. Report risks and gaps.
Do not modify files.
```

**Design an endpoint**
```text
Use APIForge in Design mode. Propose a REST endpoint for creating
a resource in this project. Include request/response shapes,
validation, authorization, errors, and a test plan.
Do not implement it yet.
```

**Build and verify**
```text
Use APIForge in Build mode to add the approved endpoint.
Follow the existing architecture, add relevant tests, run the
appropriate checks, and report exactly what was verified.
```

The skill's own instructions and the coding agent's installation conventions take precedence over these illustrative prompts.

## Technology coverage and validation

APIForge is designed to inspect the project before selecting tools or recommending changes. It does not assume every project should use Express, MongoDB, or a particular API style.

The first reference-and-fixture target is:

- Node.js
- Express.js
- MongoDB / Mongoose
- REST

This is the only stack with a dedicated validation fixture in the repository. Even for this stack, validation is deliberately limited to the checks recorded in the traceability report.

Other technologies and combinations—including PostgreSQL, Supabase, Firebase, Next.js, GraphQL, and alternate authentication or testing systems—must not be treated as equally validated until their references and evidence are added.

### Current validation evidence

The reference fixture is in [`validation/node-express-mongodb-rest/`](validation/node-express-mongodb-rest/). Its [traceability report](validation/TRACEABILITY.md) records the evidence and limitations for individual references.

At the time of this README:

- The HTTP-boundary suite passed **10/10** tests.
- The MongoDB-backed integration suite was **blocked** because the environment could not download the disposable MongoDB binary.
- Database persistence, successful registration/login, cross-owner data access, and the full CRUD flow therefore remain unverified.

Do not interpret a passing HTTP-boundary suite as proof that database-backed behavior or production deployment has been verified.

## Safety and developer control

APIForge uses operation-specific approval levels:

| Level | Meaning |
| --- | --- |
| **Level 0 — Autonomous** | Routine, reversible work within the explicitly requested scope, such as ordinary implementation, documentation, and non-destructive tests. |
| **Level 1 — Review required** | Pause for review before consequential decisions such as major dependencies, architecture or authentication changes, API contract changes, or significant database design changes. |
| **Level 2 — Explicit authorization required** | Never perform destructive or production-impacting operations—such as dropping tables, deleting production records, destructive migrations, or changing production infrastructure—without explicit authorization for that exact operation. |

A previous approval applies only to the operation and scope it covered. APIForge must preserve existing work, avoid exposing secrets, and never claim that an API is completely secure.

## Verification statuses

Every completion report uses one of these exact statuses:

- **VERIFIED** — relevant checks were executed and passed with supporting evidence.
- **PARTIALLY VERIFIED** — some checks passed, but material coverage remains incomplete.
- **FAILED** — an executed check failed.
- **BLOCKED** — testing could not proceed because required access, dependencies, permissions, or environment support was unavailable.

APIForge distinguishes tests written from tests executed, successful test execution from behavior verified, and observed evidence from assumptions.

## Repository structure

```text
APIForge/
├── skills/
│   └── apiforge/
│       ├── SKILL.md
│       └── references/
│           ├── api-styles/
│           ├── architecture/
│           ├── node-express/
│           └── quality/
└── validation/
    ├── TRACEABILITY.md
    └── node-express-mongodb-rest/
        ├── README.md
        ├── package.json
        ├── src/
        └── tests/
```

- [Core skill instructions](skills/apiforge/SKILL.md)
- [Reference library](skills/apiforge/references/)
- [Validation fixture guide](validation/node-express-mongodb-rest/README.md)
- [Reference-to-fixture traceability](validation/TRACEABILITY.md)

## Project principles

- Inspect before deciding; preserve existing project conventions.
- Prefer the smallest complete change that fits the requested scope.
- Do not add tools, dependencies, services, or frameworks without a reason.
- Treat authentication, authorization, validation, and data integrity as first-class concerns.
- Never expose secrets or fabricate test results.
- State limitations and unverified behavior clearly.

## Contributing

When improving APIForge, keep the core skill, reference guidance, validation fixture, and traceability evidence consistent. Changes to technology support should include relevant references and validation evidence; documentation alone does not establish that a stack is verified.

For implementation details and workflow rules, start with [`skills/apiforge/SKILL.md`](skills/apiforge/SKILL.md).
