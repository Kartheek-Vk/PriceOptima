# PriceOptima Phase 0 Architecture

## Goals

- Establish the tenant model before any feature code.
- Lock down request and response contracts for all public endpoints.
- Define persistence schemas that support forecasting, optimization, chat, analytics, and async execution.
- Define the async job system and scheduled worker design.

## Tenant Model

- `organizationId` is the tenant boundary for the entire system.
- Every tenant-owned collection includes `organizationId`.
- JWT payload includes `sub`, `organizationId`, `role`, and `email`.
- All backend queries are scoped through auth middleware so users can only access their organization data.

## Core Collections

### organizations

- `_id`
- `name`
- `slug`
- `plan`
- `createdAt`
- `updatedAt`

### users

- `_id`
- `organizationId`
- `name`
- `email`
- `passwordHash`
- `role`
- `resetToken`
- `resetTokenExpiresAt`
- `createdAt`
- `updatedAt`

### products

- `_id`
- `organizationId`
- `name`
- `category`
- `sku`
- `costPrice`
- `sellingPrice`
- `stock`
- `reorderLevel`
- `expiryDate`
- `region`
- `createdAt`
- `updatedAt`

### sales_history

- `_id`
- `organizationId`
- `productId`
- `date`
- `unitsSold`
- `unitPrice`
- `region`
- `channel`
- `promotion`
- `revenue`

### inventory_movements

- `_id`
- `organizationId`
- `productId`
- `type`
- `quantity`
- `timestamp`

### competitor_prices

- `_id`
- `organizationId`
- `productId`
- `competitor`
- `price`
- `observedAt`
- `region`

### calendar_events

- `_id`
- `organizationId`
- `date`
- `eventName`
- `impactFactor`

### predictions

- `_id`
- `organizationId`
- `productId`
- `type`
- `input`
- `output`
- `confidence`
- `modelVersion`
- `inputSnapshot`
- `latencyMs`
- `reasoning`
- `createdBy`
- `createdAt`

### alerts

- `_id`
- `organizationId`
- `productId`
- `type`
- `severity`
- `message`
- `metadata`
- `dedupeKey`
- `escalationCount`
- `isRead`
- `lastTriggeredAt`
- `createdBy`
- `createdAt`
- `updatedAt`

### conversations

- `_id`
- `organizationId`
- `userId`
- `title`
- `lastMessageAt`
- `createdAt`
- `updatedAt`

### messages

- `_id`
- `organizationId`
- `conversationId`
- `userId`
- `senderRole`
- `content`
- `intent`
- `suggestions`
- `createdAt`

### settings

- `_id`
- `organizationId`
- `key`
- `value`
- `updatedAt`

### datasets

- `_id`
- `organizationId`
- `name`
- `rowCount`
- `storageKey`
- `mimeType`
- `format`
- `status`
- `createdBy`
- `createdAt`

### jobs

- `_id`
- `organizationId`
- `type`
- `status`
- `payload`
- `result`
- `error`
- `progress`
- `attempts`
- `lockedAt`
- `lockedBy`
- `createdBy`
- `startedAt`
- `completedAt`
- `createdAt`
- `updatedAt`

## Public API Contracts

### Success Response

- Single-resource response:

```json
{
  "status": "success",
  "data": {}
}
```

- Paginated response:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100
  }
}
```

### Error Response

```json
{
  "status": "error",
  "message": "string",
  "code": "VALIDATION_ERROR"
}
```

### AI Service Error Response

```json
{
  "success": false,
  "error": "string"
}
```

### Pagination Query Parameters

- `page=1`
- `limit=10`
- `sort=createdAt`

## Async Job System

### Supported Job Types

- `dataset_generation`
- `analytics_trends`
- `alerts_scan`

### Execution Model

- API creates a `jobs` document and immediately returns `jobId`.
- Worker process polls the jobs collection and claims the next pending job.
- Long-running operations persist progress, result metadata, and terminal state.
- Scheduled alert scanning enqueues `alerts_scan` jobs on a fixed interval.

### Job Contract

```json
{
  "status": "success",
  "data": {
    "jobId": "string",
    "status": "PENDING"
  }
}
```

## Alert Engine

- Severity values: `HIGH`, `MEDIUM`, `LOW`.
- Deduplication key: `organizationId + productId + type + normalizedMessage`.
- If the same dedupe key reappears while unread, increment `escalationCount`.
- Escalation rules:
  - Escalate to `MEDIUM` after 2 repeated triggers.
  - Escalate to `HIGH` after 4 repeated triggers.
- Scheduled worker scans each organization and creates alert jobs.

## Storage System

- Dataset persistence uses an abstract storage interface.
- Initial implementation is local filesystem storage.
- Stored dataset metadata uses `storageKey` instead of a hard-coded local path.
- Download endpoints resolve the `storageKey` through the storage driver.

## Build Order

1. Phase 0 contracts and schemas
2. Backend foundation and persistence
3. AI service and backend integration
4. Frontend SPA
5. Worker, storage, Docker, and verification
