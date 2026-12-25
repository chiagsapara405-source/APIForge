# Technology selection

Select a stack from repository evidence and requirements. Existing compatible architecture takes priority, followed by explicit developer requirements, dependency compatibility, complexity, security, and maintainability. Document the reason and trade-offs for any new framework, auth system, database, or major dependency. Level 1 review applies to consequential changes.

## Node and Express baseline

- Prefer an actively supported Node.js LTS line for a new deployment. Check the current [Node.js release schedule](https://nodejs.org/en/about/previous-releases) and dependency engine requirements when selecting versions.
- Express 5 is the current major documented here. It requires Node.js 18 or newer, but that minimum is not a lifecycle recommendation. Express 5 automatically forwards rejected handler promises. Express 4 does not provide that behavior, so inspect the installed major before changing error wrappers or upgrading.
- Mongoose 9 requires Node.js 20.19 or newer. Verify its [current Node and MongoDB compatibility table](https://mongoosejs.com/docs/compatibility.html) against the target server before selecting it. Existing apps may need the latest supported compatible Mongoose 8 instead.
- Use the MongoDB Node.js driver directly when driver APIs are sufficient and the team prefers explicit persistence operations. Use Mongoose when schemas, casting, model validation, middleware, and its query/model abstraction match the project. ODM validation does not replace HTTP validation or MongoDB constraints.

## Validation and authentication choices

Choose a maintained validator compatible with project module type and runtime. Zod is used by the fixture for typed schemas at HTTP boundaries. Existing Joi, Valibot, express-validator, or framework validation may be retained if already established and maintained. Avoid parallel validation libraries.

Sessions and bearer tokens solve different transport and revocation needs. Prefer a server-managed session for a browser application when immediate revocation and secure cookie transport fit the architecture. JWT is useful when stateless verification across services is a real requirement, but expiration, key rotation, revocation, audience, issuer, and storage/transport still need design. Never store bearer tokens in URLs. Do not introduce JWT merely because an API is REST.

## Decision checklist

1. Can the existing framework and data platform satisfy the requirements?
2. Is the proposed dependency supported on the repository's Node version and package manager?
3. Does the choice change contracts, auth, persistence, deployment, or operational ownership?
4. Is the new abstraction proportional to current complexity?
5. Can the project test the behavior in its available environment?

## Sources

- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
- [Express 5 support](https://expressjs.com/en/support.html)
- [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html)
- [Mongoose version support](https://mongoosejs.com/docs/version-support.html)
- [Mongoose compatibility](https://mongoosejs.com/docs/compatibility.html)
