# Testing and verification

This reference uses Node.js's built-in `node:test` runner and Supertest for HTTP integration tests, plus `mongodb-memory-server-core` for a disposable local MongoDB process. Check current package engine requirements and the installed project toolchain before adopting it.

## Test layers

- Unit-test pure business rules without Express or MongoDB.
- Integration-test Mongoose schemas, indexes, and service behavior against a dedicated test database.
- Exercise HTTP routes with Supertest against the exported Express app. This can start an ephemeral HTTP server without selecting a public port.
- Keep production and test credentials/databases separate. Never point tests that delete data at a shared or production URI.

## Minimum endpoint matrix

For a protected user-owned resource, cover successful create/list/read/update/delete; malformed body/query/ID; missing or invalid auth; cross-user object access; role-restricted function access; not-found behavior; database constraint errors; pagination bounds and stable sorting; and response serialization without secrets.

## Disposable MongoDB

`mongodb-memory-server-core` downloads a MongoDB binary if one is not already cached, then runs a disposable local instance. It is not a production database and does not remove the need for a test environment. Pin the binary/version in CI for reproducibility. In offline environments, the fixture supports `MONGODB_TEST_URI` only for a local `mongodb://` host and creates a random database name that it drops on teardown. A test must refuse an unisolated or remote target. Clearly mark integration checks blocked when neither local option is available.

Make cleanup explicit. Prefer a fresh database/server per test suite or isolated collection. Do not run broad collection/database drops against a URI sourced from production configuration.

## Evidence labels

Report exact commands, pass/fail counts, and whether the test connected to MongoDB. A passing unit or mocked test does not prove database integration. A successfully started app does not prove auth or persistence. Use the core skill's exact `VERIFIED`, `PARTIALLY VERIFIED`, `BLOCKED`, and `FAILED` meanings.

## Sources

- [Node.js test runner](https://nodejs.org/api/test.html)
- [Supertest](https://github.com/ladjs/supertest)
- [mongodb-memory-server](https://github.com/typegoose/mongodb-memory-server)
- [Mongoose testing guidance](https://mongoosejs.com/docs/faq.html)
