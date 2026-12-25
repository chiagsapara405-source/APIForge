# Project inspection

Use this reference before proposing a stack or API boundary. Inspection is evidence gathering. Do not infer that an absent manifest, route, or variable means the whole application is absent.

## Inspect in layers

1. Read repository instructions (`AGENTS.md` and equivalent), README, package manifests and lockfiles, and the working-tree state.
2. Find executable entry points, framework configuration, route registration, and deployed/runtime boundaries.
3. Trace one representative request from route through middleware, business logic, data access, and response. Search existing tests and API documentation for contracts.
4. Identify database/provider, connection lifecycle, schema or collection ownership, auth/session model, environment variable names, and test setup. Never print secret values.
5. Record runtime and package-manager versions and whether existing checks can run.

Classify the repository using the categories in the core skill. A monorepo or serverless application may fit multiple categories. Distinguish observed facts, reasonable inferences, and unknowns in the report.

## Decision record

For each proposed change, record the affected boundary, existing convention, user requirement, alternatives, compatibility concerns, and test evidence. If architecture or auth must change, use Level 1 review. Reserve Level 2 for the exact destructive or production-impacting operations listed by the core skill.

## Practical inspection signals

- Node projects: package manager lockfile, `engines`, scripts, module type, framework dependencies, serverless adapters, and tests.
- MongoDB projects: driver or Mongoose version, model/query ownership, indexes, migration/index deployment conventions, and environment variable names.
- Auth: where identity is established, where authorization is enforced, cookie/token transport, expiration/revocation, role source, and resource ownership filters.
- API contract: routes, OpenAPI/GraphQL schema, clients, status codes, response/error shapes, pagination, and versioning.

Do not add files to make the repository match a sample architecture. Extend the discovered design, or explain and obtain review for a consequential redesign.

## Sources

- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [Express 5 API](https://expressjs.com/en/5x/api.html)
- [MongoDB Node.js driver connection](https://www.mongodb.com/docs/drivers/node/current/connect/mongoclient/)
