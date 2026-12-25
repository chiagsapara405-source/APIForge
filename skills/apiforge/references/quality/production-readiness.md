# Production readiness review

Review deployability and failure behavior without claiming this list establishes production safety.

## Startup and runtime

- Required environment variables fail fast with safe messages. Secrets are supplied through the deployment's secret manager.
- The process connects to required dependencies before readiness. Liveness and readiness represent different conditions where the platform uses both.
- Shutdown stops accepting work and closes database clients within the platform termination window.
- Proxy trust, TLS termination, health endpoints, timeouts, body limits, and resource limits match deployment topology.

## Data and security

- DB credentials are least privilege, network access is restricted, indexes are planned, backups and restore are tested, and migrations/index creation are operationally understood.
- Auth and object/property authorization are enforced in the server. CORS is explicit. Errors and logs do not expose sensitive values.
- Rate limiting uses an appropriate shared store when multiple processes must enforce a shared quota.
- Dependency versions and security advisories are reviewed. No secrets are committed.

## API contract and observability

- OpenAPI and examples reflect the deployed API. Pagination and request limits are bounded. Clients understand errors, retries, idempotency, and compatibility policy.
- Logs and metrics support diagnosis without recording credentials or sensitive bodies. Alerts and capacity assumptions are known.
- Test evidence distinguishes local disposable MongoDB checks from staging/production behavior.

## Sources

- [Express production security](https://expressjs.com/en/advanced/best-practice-security.html)
- [MongoDB security checklist](https://www.mongodb.com/docs/manual/administration/security-checklist/)
- [Node.js diagnostics](https://nodejs.org/en/learn/diagnostics)
