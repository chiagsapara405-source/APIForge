# Routing and controllers

This guidance targets Express 5. Route patterns changed from Express 4 in some cases. Consult the installed major's migration guide before copying a wildcard or optional-parameter pattern.

## Routes

Group related resources with `express.Router()`. Use nouns for collection resources and HTTP methods for operations. Keep route declarations explicit and compose route-specific middleware in the order validation → authentication/authorization where input is needed for policy → controller, or authenticate first where unauthenticated requests should not reach validation or expensive work.

```js
router.get('/', authenticate, validateQuery(listSchema), listNotes);
router.post('/', authenticate, validateBody(createSchema), createNote);
router.get('/:id', authenticate, validateParams(idSchema), getNote);
```

The appropriate ordering depends on information-disclosure and resource-cost concerns. Validate route identifiers before casting them to database IDs.

## Controller responsibilities

- Read already-validated request values and authenticated identity.
- Invoke application behavior and handle expected domain outcomes.
- Set an appropriate HTTP status and stable response envelope.
- Pass unexpected errors to Express error middleware. Express 5 forwards rejected promises returned by async handlers.
- Avoid raw database queries, secrets, or broad `try/catch` blocks that turn all errors into success-shaped responses.

Use `201 Created` for successful creation and include a `Location` header when a canonical resource URL is useful. Use `204 No Content` only with an empty body. Return `404` consistently when a resource is absent or inaccessible if revealing its existence would leak ownership information.

## Parameters and API versions

Treat `req.params`, `req.query`, and `req.body` as untrusted, even if a TypeScript type claims otherwise. Validate and normalize them at the boundary. Route parameters identify resources; query parameters control bounded list behavior; request bodies contain only writable fields. Never pass arbitrary request objects directly into Mongoose filters or updates.

Version only when clients need incompatible contract evolution. Prefer a clear stable version boundary, such as `/api/v1`, and keep versions alive according to an explicit compatibility policy. Do not version every internal route preemptively.

## Sources

- [Express 5 routing guide](https://expressjs.com/en/5x/guide/routing.html)
- [Express 5 request API](https://expressjs.com/en/5x/api.html#req)
- [Express 5 response API](https://expressjs.com/en/5x/api.html#res)
- [Express 5 migration guide](https://expressjs.com/en/guide/migrating-5.html)
