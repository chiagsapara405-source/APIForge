# Authentication and authorization

Authentication establishes identity. Authorization decides whether that identity may perform an action on a function, object, and property. Perform authorization on every protected request at the server/data boundary.

## Password lifecycle

- Store only an adaptive password hash produced by a maintained password-hashing library. Never encrypt passwords for later recovery or store plaintext.
- Prefer Argon2id where the operational environment supports a maintained implementation. bcrypt can be appropriate for compatibility, but enforce its input-byte limit and tune cost for the deployment. Benchmark on production-class hardware.
- Use generic login failures so account existence is not disclosed. Rate-limit registration and login, and consider breached-password controls and MFA according to risk.
- Never log password fields or include hashes in API responses. Mark password hash fields excluded from ordinary model selection and remove them in serialization as defense in depth.

## Sessions and JWTs

Use a server-managed session when browser-based stateful auth, immediate revocation, and secure `HttpOnly`, `Secure`, `SameSite` cookies suit the application. Define session storage, CSRF protection for cookie-authenticated state changes, idle/absolute expiration, and logout invalidation.

Use short-lived signed JWT access tokens when distributed stateless verification is a concrete requirement. Pin accepted algorithms and validate issuer, audience, expiry, and subject. Keep secrets/keys outside source control, plan rotation, and do not put tokens in URLs. A signed JWT is not encrypted. Logout does not revoke an already-issued self-contained token unless revocation or a short lifetime strategy exists. Refresh tokens need rotation, reuse detection, secure storage, and revocation design.

## Authorization checks

- Establish a minimal authenticated principal from a verified credential.
- Check function/role access for administrative actions.
- Scope object queries by the principal's ownership or explicit sharing policy. Do not fetch an arbitrary ID and assume a valid token grants access.
- Allowlist writable fields. Enforce property-level access when users must not set fields such as `owner`, `role`, or `isAdmin`.
- Prefer a consistent 404 for inaccessible objects when existence disclosure is a concern. Test cross-user read, update, and delete attempts.

## Sources

- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [RFC 7519 JSON Web Token](https://www.rfc-editor.org/rfc/rfc7519.html)
- [RFC 8725 JWT Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725.html)
- [OWASP API Security Top 10 2023](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
