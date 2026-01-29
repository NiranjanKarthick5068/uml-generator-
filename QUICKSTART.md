# Quick Start Guide

## Starting Both Servers (Do this in 2 separate terminals)

### Terminal 1: Backend API Server
```bash
cd backend
npm install   # only needed once
npm start
```
Expected output: `UML backend listening on http://localhost:3001`

### Terminal 2: Frontend Dev Server
```bash
npm install   # only needed once
npm run dev
```
Expected output: `Local: http://localhost:3000/`

## Access the Application

Open your browser and go to:
```
http://localhost:3000
```

## How to Use

1. Enter system requirements in the text area
   Example: "Customer browses products, adds to cart, system calculates tax, customer pays via payment gateway."

2. Click "Generate Architecture" button

3. The backend automatically:
   - Detects patterns (browse, cart, payment, tax, etc.)
   - Generates Umbrello-style UML
   - Returns all 3 diagrams at once

4. View diagrams in the tabs:
   - Class Diagram (entities and relationships)
   - Use Case Diagram (actors and interactions)
   - Sequence Diagram (message flow)

5. Export to SVG, PNG, PDF, JSON, or Mermaid

## Testing the API Directly

```bash
curl -X POST http://localhost:3001/api/uml/generate \
  -H "Content-Type: application/json" \
  -d '{"requirements":"Customer browses products, adds to cart, system calculates tax, customer pays via payment gateway."}'
```

## File Structure

```
architectuml-pro/
├── backend/                  # Express server
│   ├── index.js             # Entry point
│   ├── package.json         # Dependencies
│   ├── routes/
│   │   └── uml.js           # POST /api/uml/generate
│   └── lib/
│       ├── parser.js        # Pattern detector
│       └── generator.js     # UML generator
├── services/
│   └── localBackendService.ts  # Frontend API client
├── components/
│   ├── DiagramCanvas.tsx    # Interactive canvas
│   └── ExportMenu.tsx       # Export options
└── App.tsx                  # Main component
```

## Pattern Detection

The backend automatically detects these patterns:

| Pattern | Keywords | Effects |
|---------|----------|---------|
| Authentication | login, sign in, authenticate | Adds AuthService class |
| Browse | browse, search, view, catalog | Adds CatalogService, Product |
| Cart | add to cart, basket, cart | Adds CartService, Cart, CartItem |
| Payment | pay, payment, gateway, stripe | Adds PaymentService, PaymentGateway |
| Tax | tax, vat, calculate tax | Adds TaxService |

## Architecture

**Backend (Express.js):**
- Stateless request/response
- Pure function-based UML generation
- No database required
- No external API calls (local only)

**Frontend (React + TypeScript):**
- Calls `/api/uml/generate` endpoint
- Converts JSON to PlantUML format
- Renders on canvas using Mermaid
- Exports to multiple formats

## Troubleshooting

**Backend not responding:**
- Ensure you ran `npm install` in the `backend` folder
- Check that port 3001 is free
- Restart: `npm start` in backend folder

**Frontend can't reach backend:**
- Check that backend is running (should see log message on startup)
- Verify backend is on port 3001
- Check browser console for CORS or fetch errors

**Diagrams not rendering:**
- Ensure requirements text is at least 5 characters
- Check browser console for errors
- Try a different requirement like: "User manages accounts"

## Example Requirements

```
E-Commerce System:
"Customer browses products, adds to cart, system calculates tax, customer pays via payment gateway."

Banking System:
"User logs in, checks balance, transfers funds to another account, system validates transaction."

IoT System:
"Sensor collects temperature data, sends to controller, controller commands actuator, user monitors via app."
```

## API Response Format

```json
{
  "classDiagram": { classes: [...], relationships: [...] },
  "useCaseDiagram": { actors: [...], useCases: [...], associations: [...] },
  "sequenceDiagram": { participants: [...], messages: [...] },
  "meta": { confidence: 0.8, patternsDetected: ["browse", "cart"] }
}
```

All responses are Umbrello-compliant and can be used in professional UML tools.
