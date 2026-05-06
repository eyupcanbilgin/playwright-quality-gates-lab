# Architecture

## Local App

QA Bank is a small Express + TypeScript application. Express serves both the API and a static frontend. The browser client source lives in `src/app/client/app.ts` and is bundled to the ignored generated file `src/app/public/app.js` by `npm run build:client`. Test scripts run that client build first, so browser tests use the current TypeScript source even if a local server is already running.

```mermaid
flowchart LR
  Client["Static QA Bank UI"]
  Express["Express TypeScript Server"]
  Routes["API Routes"]
  Store["Deterministic In-Memory Store"]
  Tests["Playwright Test Suite"]
  Reports["HTML / JSON / JUnit / Trace Artifacts"]

  Client --> Express
  Express --> Routes
  Routes --> Store
  Tests --> Client
  Tests --> Routes
  Tests --> Reports
```

## API Routes

- `GET /api/health`
- `POST /api/auth/login`
- `GET /api/accounts/me`
- `GET /api/transactions`
- `POST /api/transfers`
- `POST /api/test/reset`

The auth model is deliberately fake and explicit. It exists only to support quality engineering scenarios.

## In-Memory Data

The app uses deterministic in-memory seed data. Resetting the store restores the original users, accounts, recipients, sessions, transactions, and transfer sequence. No database is required.

## Why Reset Exists

Transfers mutate balance and transaction state. The reset endpoint makes tests independent, repeatable, and safe to run in any order.

## Test Architecture

Playwright tests use:

- Page objects for login, dashboard, and transfer interactions.
- A typed API client for service tests.
- Centralized test data and transfer factories.
- A base fixture that resets test data and provides authenticated clients/pages.

This structure keeps selectors, credentials, test data, and API mechanics out of individual tests.
