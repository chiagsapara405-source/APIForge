# Middleware and error handling

Express middleware runs in registration order. A middleware that neither sends a response nor calls `next()` leaves the request hanging. An error handler has four parameters `(err, req, res, next)` and must be registered after routes to receive their errors.

## Express 5 async behavior

Express 5 forwards a rejection or throw from a returned route-handler/middleware promise to `next(err)`. This differs from Express 4. Do not add redundant wrappers by habit, and do not forget to return promises from callback-style handlers. Callback APIs still need their callback errors passed to `next(err)`.

If headers were already sent, delegate with `next(err)` so the default handler can close the response safely. Avoid calling `next(err)` more than once for one failure.

## Error model

Use a small application error shape with an HTTP status, stable code, safe client message, and optional non-sensitive details. Convert known validation/cast/duplicate-key errors deliberately. Treat unknown errors as 500. Keep stack and raw database errors in controlled server logs, with redaction and request correlation, not client JSON.

Example client shape:

```json
{"error":{"code":"VALIDATION_ERROR","message":"Request validation failed","details":[{"path":"title","message":"Required"}]}}
```

Do not expose internal exception messages by default. Consider whether detail itself reveals personal, authorization, or schema information.

## Logging and asynchronous work

Log request ID, route template, status, duration, and safe error classification. Avoid logging authorization headers, cookies, passwords, full request bodies, and secret-bearing connection URIs. A background callback or timer is outside Express's promise chain unless errors are explicitly handled.

## Sources

- [Express 5 error handling](https://expressjs.com/en/5x/guide/error-handling.html)
- [Express production security](https://expressjs.com/en/advanced/best-practice-security.html)
