# MongoDB integration with Mongoose

This reference uses Mongoose 9 with a supported MongoDB server. Mongoose 9 requires Node 20.19 or newer. Verify server/driver compatibility for the project's actual versions. Use the native Node.js driver instead when an ODM's schema/casting/model behavior is unnecessary or conflicts with project conventions.

## Connection lifecycle

Read the URI from validated environment configuration. Keep one Mongoose connection per process and connect before listening. Do not connect/disconnect per request. Configure pool sizes from workload evidence rather than increasing defaults speculatively. On startup connection failure, do not claim readiness. Observe connection state and close the connection during graceful shutdown.

Never log a full URI. Use a least-privilege database account and network policy. Tests must use an isolated database name or disposable server.

## Schema and model behavior

- Define types, required fields, lengths/enums, timestamps, and indexes deliberately. Use explicit model projections for sensitive fields.
- Treat Mongoose validation as a persistence guard. Validate request shapes separately. The `unique` schema option creates an index request and is not a validator. Catch duplicate-key errors and translate them safely.
- `findOneAndUpdate`/`updateOne` validators have semantics distinct from document `save()`. Use explicit update allowlists and `runValidators` when it fits. Do not assume this applies every document-level invariant.
- References and `populate()` are convenient but do not enforce relational integrity or authorization. Check ownership and understand query count/data exposure. Embed bounded data that is read/updated together; reference data with independent lifecycle or unbounded growth.

## Indexes and query shape

Design indexes from real filter and sort patterns. A list scoped by owner and sorted by creation time may justify a compound `{ owner: 1, createdAt: -1, _id: -1 }` index after explaining the expected query. Unique email constraints need a unique index and an explicit duplicate error path. Index creation on an existing collection can fail when data violates uniqueness; inspect data before introducing it.

Use projections to return only needed fields. Use `.lean()` for read-only paths that do not need Mongoose document methods or getters, after confirming the serializer behavior. Bound pagination sizes. Offset pagination is convenient for small/moderate collections but becomes slower as offsets grow; use indexed keyset/range pagination for deep or high-volume browsing.

## Integrity and transactions

Prefer single-document atomic updates when the invariant fits one document. Multi-document transactions require a replica set or sharded cluster. They add latency and operational cost. Use transactions only for cross-document invariants that require all-or-nothing behavior, and keep transaction callbacks safe to retry because drivers may retry work.

## Sources

- [Mongoose compatibility](https://mongoosejs.com/docs/compatibility.html)
- [Mongoose schemas](https://mongoosejs.com/docs/guide.html)
- [Mongoose validation](https://mongoosejs.com/docs/validation.html)
- [Mongoose transactions](https://mongoosejs.com/docs/transactions.html)
- [MongoDB Node.js connection pools](https://www.mongodb.com/docs/drivers/node/current/connect/connection-options/connection-pools/)
- [MongoDB unique indexes](https://www.mongodb.com/docs/manual/core/index-unique/)
- [MongoDB skip and range-query pagination](https://www.mongodb.com/docs/manual/reference/method/cursor.skip/)
