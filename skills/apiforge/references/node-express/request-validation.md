# Request validation

Validate at the HTTP boundary before business logic or database access. Validate route parameters, query parameters, and body independently. Runtime input stays untrusted even when static types are present.

## Schema pattern

Use one maintained schema library already accepted by the project. The fixture uses Zod 4 schemas and `safeParse` for readable validation failures.

```js
const parsed = schema.safeParse(req.body);
if (!parsed.success) {
  return next(new ValidationError(parsed.error.issues));
}
req.validatedBody = parsed.data;
next();
```

Controllers should consume normalized validated data, not merge raw body/query/params. Define writable fields explicitly. Reject unknown fields when accidental mass assignment is a concern. Bound strings, arrays, numbers, and payload size. Normalize email and enum values consistently. Sanitization is context-specific and does not replace validation or safe query construction.

## MongoDB-specific boundaries

Never let clients provide raw MongoDB operators or object filters. Do not spread `req.body` into a Mongoose update. Build filters from allowlisted fields. Validate IDs before casting. Mongoose schema validation protects model writes but does not validate every query update by default and cannot replace request schemas or authorization checks.

For update endpoints, distinguish omitted fields from explicit null. Use an allowlisted patch schema and set `runValidators: true` on supported Mongoose update operations where appropriate. Remember that update validators have different semantics from document `save()` validation.

## Errors

Return a consistent 400-class response with stable field paths and messages safe for clients. Do not return raw schema internals. Test malformed input, unknown properties, boundary lengths, invalid enums, and IDs that fail casting.

## Sources

- [Zod documentation](https://zod.dev/)
- [Mongoose validation](https://mongoosejs.com/docs/validation.html)
- [Express 5 error handling](https://expressjs.com/en/5x/guide/error-handling.html)
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
