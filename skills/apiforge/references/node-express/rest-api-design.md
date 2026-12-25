# REST API design

Design a contract around resources and client tasks. REST is an architectural style, not a requirement to make every operation CRUD-shaped.

## Resource and HTTP semantics

Use plural nouns for collections, stable resource identifiers, and HTTP methods consistently. `GET` reads, `POST` creates or invokes a clearly documented command, `PUT` replaces, `PATCH` partially updates, and `DELETE` removes. Avoid state changes in `GET`. Consider safe and idempotent semantics when clients retry requests.

Typical outcomes: `200` successful read/update; `201` created, often with `Location`; `204` successful empty response; `400` invalid syntax/validation; `401` missing/invalid identity; `403` authenticated but forbidden when disclosure policy allows; `404` missing or intentionally concealed resource; `409` conflict; `429` rate limited; `500` unexpected failure. Align with an established API contract rather than changing statuses casually.

## Contract shape

Use a consistent envelope and stable machine-readable error code. Document nullability, date format/time zone, enum values, writable fields, and whether unknown properties are rejected. Avoid leaking database internals or stack traces.

Example:

```http
POST /api/v1/notes
Authorization: Bearer <access-token>
Content-Type: application/json

{"title":"Review deployment","body":"Check readiness probes"}
```

```http
HTTP/1.1 201 Created
Location: /api/v1/notes/65a...
Content-Type: application/json

{"data":{"id":"65a...","title":"Review deployment","body":"Check readiness probes","createdAt":"2026-01-01T12:00:00.000Z"}}
```

## Collections

Bound `limit` to a documented maximum. Validate filter and sort names with allowlists. Stable offset pagination should sort by a unique tie-breaker and return page metadata. For very deep lists, prefer opaque keyset cursors built from indexed, stable sort keys. Search semantics and case sensitivity should be explicit. Do not interpolate user input into database operators or regex without bounds and escaping.

## Versioning and idempotency

Keep additive compatible changes when possible. Version contracts only when incompatible evolution requires it, and define sunset/support policy. For retried payment or other non-idempotent creates, use a scoped idempotency-key design with persistence and replay semantics. A random header alone does not make an operation idempotent.

## OpenAPI and sources

Keep an OpenAPI document aligned with actual routes, validation and auth. Test examples against the server when practical. Document auth requirements per operation, response/error schemas, pagination, and limits.

- [RFC 9110 HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [RFC 9457 Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
