# Express application architecture

This guide assumes Node.js 22 or 24 and Express 5. Check the app's actual versions before applying it. Express 5 supports Node 18+, while Mongoose 9 requires Node 20.19+. Prefer supported Node LTS releases for new services.

## Separate app construction and process startup

`app.js` should construct and export an Express app without opening a socket. `server.js` should validate runtime configuration, connect to MongoDB, then call `app.listen`. This makes endpoint tests deterministic and ensures the server does not accept requests before required persistence is ready.

```js
// src/server.js
import { app } from './app.js';
import { connectDatabase } from './config/database.js';
import { env } from './config/env.js';

await connectDatabase(env.MONGODB_URI);
const server = app.listen(env.PORT);
```

Add graceful shutdown if the deployment sends termination signals. Stop accepting new requests, allow in-flight requests a bounded interval, close Mongoose, then exit. Do not swallow startup failures.

## Layers and folder choices

For a small API, `app.js`, `server.js`, `routes/`, `models/`, `middleware/`, and `config/` may be enough. For a growing API, group `routes`, `controller`, `service`, `model`, and `validation` under resource modules. Add repository interfaces only when they provide an actual seam, such as alternate storage or focused unit testing.

Keep Express request/response handling at the transport edge. Reusable business rules should accept explicit values and return domain results/errors. Let database errors be mapped at a deliberate boundary rather than leaking raw driver messages to clients.

## Middleware ordering

Order middleware intentionally:

1. Request ID or safe request context.
2. Security headers and deliberate CORS policy.
3. Rate limits and body parsers with explicit size bounds.
4. Health routes that do not need authentication, when appropriate.
5. Routers with route-specific validation and authentication.
6. JSON 404 handler.
7. Four-argument error handler.

The exact sequence varies by application. CORS is a browser response policy, not authentication. If credentials are enabled, allow explicit origins rather than `*`.

## Sources

- [Express 5 API](https://expressjs.com/en/5x/api.html)
- [Express 5 error handling](https://expressjs.com/en/5x/guide/error-handling.html)
- [Express production security](https://expressjs.com/en/advanced/best-practice-security.html)
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases)
