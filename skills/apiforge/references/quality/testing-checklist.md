# API testing checklist

Choose checks from the changed behavior and report evidence, not checklist completion alone.

- Build/static: syntax, lint/type checks where configured, dependency audit where available.
- Contracts: route/method, required auth, request schema, status, headers, response envelope, error code.
- AuthN/AuthZ: missing, malformed, expired credentials; wrong role; cross-owner read/update/delete; protected property injection.
- Data: valid create/read/update/delete; duplicate/index constraint; pagination/filter/sort bounds; persistence; failure behavior.
- Negative paths: malformed IDs, unknown fields, invalid enums, oversized body, not found, DB unavailable, rate limit.
- Cleanup: isolated test DB, deterministic fixtures, cleanup after tests, no production credentials or destructive commands.
- Evidence: exact command and outcome; separate unit, HTTP integration, database integration, and manual checks.

For this stack, [Node's built-in test runner](https://nodejs.org/api/test.html) and [Supertest](https://github.com/ladjs/supertest) are a small stack. Add another runner only when an existing project or actual feature requires it.
