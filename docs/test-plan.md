# Test Plan

## Scope

QA Bank covers a demo banking workflow: login, dashboard account summary, transfer creation, transaction history, API validation, accessibility smoke, and performance smoke.

## Out Of Scope

- Real authentication or authorization security.
- Real banking integrations, persistence, encryption, fraud checks, or audit logging.
- Full WCAG audit or complete performance/load testing.
- Mobile app automation.

## Test Types

- TypeScript typecheck for compile-time correctness.
- ESLint for maintainability.
- API tests for service contracts and business rules.
- UI tests for critical browser workflows.
- Accessibility smoke tests with axe.
- Performance smoke tests for clean page readiness.

## Risk Areas

- Transfer validation and balance updates.
- Test isolation after state-changing operations.
- UI error messaging and selectors.
- CI stability around reports, traces, and browser startup.

## Core Scenarios

- Health endpoint returns expected app metadata.
- Valid login returns a fake demo session.
- Invalid credentials return a stable 401 response.
- Dashboard shows owner, account number, and balance.
- Valid transfer decreases balance and creates a transaction.
- Empty recipient, invalid amount, and insufficient balance return meaningful errors.
- Reset restores initial balance and transaction count.

## Data Strategy

The app uses deterministic in-memory data. The standard test user is `test.user / Password123!` with an initial balance of `5000`. The demo recipient is `Ayse Demo / QA-ACC-2002`. Tests reset state before each scenario through the reset fixture.

## Environment Strategy

Playwright starts the local Express app through `webServer`. No external websites, secrets, databases, or private credentials are required.

The default gate uses Chromium. Firefox and WebKit are available through the optional cross-browser script after installing those browsers locally.
