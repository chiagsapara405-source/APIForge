# API security review checklist

Use this checklist against the actual threat model. Record which controls were inspected, tested, not applicable, or blocked. A checklist is not a security certification.

- Identity: password hashing, login abuse controls, token/session expiration, revocation/rotation plan, secure cookie and CSRF decisions.
- Authorization: function, object ownership, and property-level checks on every route; admin boundaries; cross-user negative tests.
- Input/data: bounded request body/query sizes, schema validation, allowlisted filter/sort/update fields, safe MongoDB query construction, database constraints.
- HTTP: TLS at ingress, appropriate headers, exact CORS allowlist, rate/resource limits, correct proxy trust, safe status/error behavior.
- Data exposure: response projections, serialization, logs, analytics, error paths, and docs exclude secrets, hashes, tokens, and unnecessary personal data.
- Operations: validated environment config, least-privilege DB credentials, secure network access, backups, dependency updates/advisories, monitoring and secret rotation.
- Third parties: validate outbound response data, constrain destinations/timeouts, and consider SSRF for user-controlled URLs.

Prioritize OWASP API risks including broken object/function authorization, broken authentication, property-level authorization, unrestricted resource consumption, security misconfiguration, and unsafe third-party API consumption. Explain residual risk and test evidence.

## Sources

- [OWASP API Security Top 10 2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
