# UML Backend

This backend exposes a single API that converts natural-language requirements into Umbrello-style UML JSON for Class, Use Case, and Sequence diagrams.

Run:

```bash
cd backend
npm install
npm start
```

Endpoint:

POST /api/uml/generate

Request body:

```json
{ "requirements": "Customer browses products, adds to cart, system calculates tax, customer pays via gateway." }
```

Response body contains `classDiagram`, `useCaseDiagram`, `sequenceDiagram`, and `meta`.

Example response is provided in `example-response.json`.
