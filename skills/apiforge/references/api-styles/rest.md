# REST API routing

For the detailed endpoint contract, HTTP semantics, pagination, error shapes, versioning, and examples, read [REST API design](../node-express/rest-api-design.md). For an existing project, inspect its OpenAPI document and current behavior before changing contracts.

REST guidance is not a mandate to add Express. Apply the contract principles in the project's actual transport framework. Use resource-oriented URLs where they fit the domain, HTTP semantics consistently, bounded inputs, authorization on every operation, and documented error behavior. Load the Express-specific references only for an Express project.

## Sources

- [RFC 9110 HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
