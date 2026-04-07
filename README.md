# PriceOptima
<<<<<<< HEAD

Multi-tenant AI retail intelligence platform with an Express API, FastAPI AI service, React frontend, MongoDB persistence, async job processing, alert scheduling, dataset CRUD, and AI chat with OpenAI-compatible fallback support.

## Folder Structure

```text
backend/      Express API, Mongo models, auth, jobs, worker, storage, seed data
ai-service/   FastAPI AI engines for demand, pricing, inventory, profit, chat, datasets
frontend/     React + Vite + Tailwind SPA with chat sidebar and analytics views
docs/         Architecture and Phase 0 contracts
data/         Generated dataset storage
```

## What Is Implemented

- Multi-tenant auth with `organizationId` scoping
- Product CRUD with stock movement tracking
- Extended retail data model: `sales_history`, `inventory_movements`, `competitor_prices`, `calendar_events`
- Demand, pricing, inventory, and profit AI endpoints with persisted prediction traceability
- Compatibility AI endpoints under `/api/ai/*` and `/api/*` for demand, pricing, predictions, datasets, and chat
- Alert engine with severity, deduplication, escalation, and scheduled worker scans
- Conversation and message collections for chat history
- Async jobs for dataset generation, large analytics, and alerts
- Abstract dataset storage layer using `storageKey`
- React dashboard, product management, forecasting, pricing, inventory, profit, alerts, datasets, settings, and chat UI
- Docker definitions for `mongo`, `backend`, `worker`, `ai-service`, and `frontend`

## Prerequisites

- Node.js 22+
- Python 3.12+
- MongoDB running locally on `mongodb://localhost:27017/priceoptima`
- Docker optional for containerized setup

## Local Setup

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
```

### 2. AI Service

```bash
cd ai-service
cp .env.example .env
pip install -r requirements.txt
```

Optional for real LLM chat:

```bash
set OPENAI_API_KEY=your_key_here
set OPENAI_BASE_URL=https://api.openai.com/v1
set OPENAI_MODEL=gpt-4.1-mini
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
```

## Seed Demo Data

With MongoDB running locally:

```bash
cd backend
npm run seed
```

Demo credentials:

- Email: `admin@priceoptima.local`
- Password: `Password123!`

## Run Locally

### Terminal 1: AI Service

```bash
cd ai-service
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Terminal 2: Backend API

```bash
cd backend
npm run dev
```

### Terminal 3: Worker

```bash
cd backend
npm run worker
```

### Terminal 4: Frontend

```bash
cd frontend
npm run dev
```

App URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Legacy-compatible API: `http://localhost:5000/api/v1`
- AI Service: `http://localhost:8000`

## Docker Run

```bash
docker compose up --build
```

Note: Docker is defined in this repository, but Docker is not installed in the current execution environment, so compose execution could not be verified here.

## API Test Examples

### Register

```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alice Admin",
    "email": "alice@example.com",
    "password": "Password123!",
    "organizationName": "Alice Retail"
  }'
```

### Login

```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@priceoptima.local",
    "password": "Password123!"
  }'
```

### List Products With Pagination

```bash
curl "http://localhost:4000/api/v1/products?page=1&limit=10&sort=-createdAt" \
  -H "Authorization: Bearer <TOKEN>"
```

### Demand Prediction

```bash
curl -X POST http://localhost:5000/api/ai/predict-demand \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "<PRODUCT_ID>",
    "horizon": 7,
    "includeEvents": true,
    "region": "north"
  }'
```

### Pricing Optimization

```bash
curl -X POST http://localhost:5000/api/ai/recommend-price \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "<PRODUCT_ID>",
    "objective": "maximize_profit",
    "constraints": { "minMargin": 0.12, "maxDiscount": 0.25 }
  }'
```

### Inventory Analysis

```bash
curl -X POST http://localhost:4000/api/v1/inventory/analyze \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{ "category": null, "includeExpiry": true }'
```

### Profit Optimization

```bash
curl -X POST http://localhost:4000/api/v1/profit/optimize \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "<PRODUCT_ID>",
    "candidatePrices": [9.99, 10.49, 10.99]
  }'
```

### Start Dataset Generation Job

```bash
curl -X POST http://localhost:4000/api/v1/datasets/generate \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{ "name": "Retail Forecast Dataset", "rowCount": 500 }'
```

### Check Job Status

```bash
curl http://localhost:4000/api/v1/jobs/<JOB_ID> \
  -H "Authorization: Bearer <TOKEN>"
```

### Send Chat Message

```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{ "message": "Which products need restocking?", "conversationId": null }'
```

### Add Dataset Row

```bash
curl -X POST http://localhost:5000/api/datasets \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "product": "Sparkling Water",
    "category": "Beverages",
    "price": 3.99,
    "stock": 120,
    "event": "Weekend promotion",
    "sales": 28,
    "status": "pending"
  }'
```

### Confirm Dataset Row

```bash
curl -X PUT http://localhost:5000/api/datasets/<DATASET_ID>/confirm \
  -H "Authorization: Bearer <TOKEN>"
```

### Analyze Dataset Rows

```bash
curl -X POST http://localhost:5000/api/datasets/analyze \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## Verification Performed Here

- Backend route and controller modules import successfully
- AI service modules compile successfully and the new `/predict-demand`, `/recommend-price`, `/analyze-dataset`, and `/chat` endpoints were exercised in-process
- Frontend production build completes successfully
- Live smoke test passed for login, `/api/ai/predict-demand`, `/api/ai/recommend-price`, `/api/ai/predictions`, dataset add/confirm/delete, and `/api/chat`

## Known Environment Limitation

- MongoDB and Docker are not available in this execution environment, so full end-to-end runtime validation against the live database and `docker compose` was not possible here.
=======
End-to-end AI Retail Intelligence SaaS platform with a modern Next.js dashboard, Node.js backend, and FastAPI ML services for real-time predictions and business insights.
>>>>>>> 02bb3e157c7f20d978ad3b8bd352054cba1ac6d2
