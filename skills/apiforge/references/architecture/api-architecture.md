# API architecture

Choose boundaries that make the current behavior understandable and testable. A small API can use route modules, a few service functions, models, and shared middleware. Add repositories, domain modules, queues, or separate deployables when they solve demonstrated complexity, isolation, scaling, or ownership needs.

## Request path

Keep a visible request path such as:

`HTTP route → transport validation/auth → controller → business operation → data access → response`

- Routes compose HTTP method, path, and middleware. Keep route declarations free of database orchestration.
- Controllers translate validated HTTP input and authenticated identity into an application operation, then choose status and response shape.
- Services own reusable business rules and coordination. Avoid a service layer that only renames one model call unless it establishes a useful boundary.
- Models/repositories own persistence-specific queries and schema constraints. Do not duplicate ownership checks across unreviewed client code.
- Middleware handles cross-cutting request concerns. Register parsers and security policy before routes and the error handler last.

## Example layouts

Small project:

```text
src/
  app.js
  server.js
  routes/
  models/
  middleware/
  config/
```

Growing project:

```text
src/
  app.js
  server.js
  modules/<resource>/{routes,controller,service,model,validation}.js
  middleware/
  config/
```

The first minimizes navigation and is adequate for a few stable resources. The second groups cohesive behavior and can scale with team ownership. Both are examples. Retain an existing project structure when it is working.

## Dependency direction

Transport code may depend on application services. Application rules should not depend on Express request/response objects. Database-specific code stays behind the model/repository boundary when an alternate store or isolated unit tests are realistic. Avoid abstractions that create more indirection than the project needs.

## Lifecycle and failure behavior

Construct the app separately from opening a listener so tests can create requests without a fixed port. Validate configuration at startup. Open one reusable database connection per process before accepting traffic. On startup failure, log a safe diagnostic and exit non-zero. On graceful shutdown, stop accepting requests and close the database connection within a bounded deadline.

## Sources

- [Express application API](https://expressjs.com/en/5x/api.html#app)
- [MongoDB Node.js client](https://www.mongodb.com/docs/drivers/node/current/connect/mongoclient/)
- [Node.js process signals](https://nodejs.org/api/process.html#signal-events)
