# Express and MongoDB API security

Security controls must match the threat model and deployment. This is a review baseline, not proof of security or a replacement for a security assessment.

## HTTP and resource protections

- Set appropriate security headers with maintained middleware such as Helmet. Review CSP and cross-origin isolation settings against actual clients rather than copying a policy that breaks required behavior.
- Use an explicit CORS origin allowlist. CORS controls browser access to responses, not who can call the API. Never treat it as authentication. Avoid wildcard origins with credentials.
- Apply bounded JSON/body sizes and query limits. Rate-limit authentication and resource-intensive routes. In multi-instance production, configure a shared rate-limit store where process-local counters are insufficient.
- Trust forwarded proxy headers only behind known proxies and with framework configuration matching the deployment. Otherwise IP-based rate limits and secure-cookie decisions can be spoofed.
- Require TLS at the trusted ingress and use secure cookies when cookies carry credentials.

## Input, auth, database

- Validate parameters, queries, and body fields. Construct MongoDB filters from explicit allowlists; reject operator-shaped input such as unexpected `$` keys. Do not accept user-controlled field names or sort expressions without mapping to a fixed allowlist.
- Check function-, object-, and property-level authorization. Scope database reads and mutations so ownership rules cannot be bypassed between lookup and write.
- Use unique indexes and schema constraints for invariants where appropriate. Application validation provides clear errors; database constraints protect concurrent writes.
- Minimize sensitive properties returned by queries and serializers. Do not include password hashes or tokens in responses.

## Secrets and operations

Validate required configuration at startup. Store secrets in deployment secret management, not source or `.env` committed to version control. Keep `.env.example` fake and nonfunctional. Rotate credentials after exposure. Run dependency advisories and update supported dependencies.

Logs should support investigation while redacting tokens, cookies, passwords, connection strings, and sensitive body fields. Return stable generic 5xx errors. In production, disable stack traces in responses.

## Development versus production

Development may use local services, verbose server-side diagnostics, and relaxed local-origin CORS. Production needs TLS, real secret management, an explicit origin policy, a shared limiter when scaled, restricted database network/user privileges, backups, monitoring, and deployment-specific proxy configuration. Do not treat development defaults as a deployment checklist.

## Sources

- [Express production security best practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP REST Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html)
- [OWASP API Security Top 10 2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [MongoDB security checklist](https://www.mongodb.com/docs/manual/administration/security-checklist/)
- [Helmet documentation](https://helmetjs.github.io/)
