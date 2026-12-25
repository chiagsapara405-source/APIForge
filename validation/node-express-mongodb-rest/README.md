# APIForge Node + Express + MongoDB + REST fixture

This independent validation fixture demonstrates an Express 5 API using Mongoose 9 and a disposable MongoDB test process. It is a teaching and verification project, not a production-ready product. Review its security limitations before adapting it.

## Version baseline

- Node.js 22.16+ (the current workspace was observed on Node 24.15.0)
- Express 5
- Mongoose 9, which requires Node.js 20.19+
- Zod 4 for HTTP input schemas
- Node's built-in test runner and Supertest
- `mongodb-memory-server-core` for disposable MongoDB endpoint tests

Resolved package versions are captured in `package-lock.json` after installation. Recheck official compatibility guidance when upgrading.

## Run locally

1. Install a supported Node.js release.
2. Copy `.env.example` to `.env` and replace `JWT_SECRET` with a random secret of at least 32 characters. Do not commit `.env`.
3. Start a local MongoDB Community instance and keep `MONGODB_URI` on a dedicated local database, or use a disposable test service.
4. Run `npm ci`, `npm run check`, `npm test`, and `npm run test:integration`.
5. Start the API with `npm start` after the local MongoDB service is available.

The server listens at `http://localhost:4000` by default.

`npm test` runs HTTP-boundary checks that do not require a database. `npm run test:integration` creates a disposable MongoDB 8.0.40 server through `mongodb-memory-server-core`. The core package avoids downloading a database during dependency installation. The first integration-test run downloads the binary if it is not cached. In offline environments, set `MONGODB_TEST_URI=mongodb://127.0.0.1:27017` to use a local MongoDB Community service. The suite creates a randomly named local test database and drops that exact database on teardown. Remote MongoDB URIs are refused. Never point the fixture at production.

## Routes

| Method | Route | Auth | Behavior |
| --- | --- | --- | --- |
| GET | `/health/live` | No | Process liveness |
| GET | `/health/ready` | No | MongoDB readiness |
| POST | `/api/v1/auth/register` | No | Create a user and issue a 15-minute access token |
| POST | `/api/v1/auth/login` | No | Verify credentials and issue a token |
| POST | `/api/v1/notes` | Bearer | Create an owned note |
| GET | `/api/v1/notes` | Bearer | List scoped notes with bounded offset pagination, status, title search, and sort |
| GET | `/api/v1/notes/:id` | Bearer | Read an owned note |
| PATCH | `/api/v1/notes/:id` | Bearer | Update allowlisted fields on an owned note |
| DELETE | `/api/v1/notes/:id` | Bearer | Delete an owned note |
| GET | `/api/v1/notes/admin/all` | Admin bearer | List notes across owners |

Send JSON with `Content-Type: application/json`. The create route returns `201` and a `Location` header. Error responses use `{ "error": { "code", "message", "details?" } }`.

## Design limits

- Access tokens are short-lived, stateless JWTs with no revocation or refresh-token flow. A production browser app may be better served by secure server-side sessions.
- Login and API limits use the default in-memory `express-rate-limit` store, which does not coordinate multiple processes. Use a shared store for multi-instance enforcement.
- Passwords use bcryptjs cost 12 and are limited to bcrypt's 72 UTF-8 byte input boundary. Evaluate Argon2id and production hardware tuning for a real system.
- The admin account is not provisioned through a public route. Tests create it directly. Production role assignment needs a controlled administrative process.
- Title substring search uses escaped bounded regular expressions and may scan a user's notes. Replace it with a deliberate indexed search strategy for larger data sets.
- Offset pagination is capped and suitable only for a small fixture. Use indexed cursor pagination for deep/high-volume results.
- Multi-document transactions are not demonstrated because the fixture has no multi-document invariant. A standalone local mongod would not validate transaction behavior, which requires an appropriate replica-set topology.
- Session auth, refresh-token rotation, role revocation, and multi-instance rate limiting are documented choices but are not implemented or verified here.
- CORS permits only configured origins and is not an authentication control. TLS and proxy configuration belong to deployment infrastructure.

## Documentation

See the technical references under `skills/apiforge/references/`. `../TRACEABILITY.md` records which fixture files and tests demonstrate the recommendations.
