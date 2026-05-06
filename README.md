# Playwright Quality Gates Lab

[![Playwright](https://img.shields.io/badge/Playwright-Quality%20Gates-2ea44f)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6)](https://www.typescriptlang.org/)
[![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-CI-2088ff)](https://github.com/features/actions)
[![Accessibility Smoke](https://img.shields.io/badge/a11y-Smoke%20Checks-007c72)](https://www.deque.com/axe/)
[![API Tests](https://img.shields.io/badge/API-Contract%20Checks-b42318)](#quality-gate-overview)

**Playwright Quality Gates Lab** is a portfolio-grade SDET project built around a local demo banking app named **QA Bank**.

This is a portfolio lab designed to demonstrate quality engineering practices in a controlled demo application. It does not claim production-grade banking security, full WCAG compliance, or complete performance/load testing.

## Recommended GitHub Metadata

Description:

```text
Portfolio-grade Playwright + TypeScript QA lab with UI, API, accessibility, performance smoke tests and CI quality gates.
```

Topics:

```text
playwright, typescript, test-automation, qa-automation, sdet, quality-engineering, api-testing, accessibility-testing, performance-testing, github-actions
```

## Why I Built This

Modern SDET work is not just clicking buttons in a browser. A strong quality engineer designs release confidence across several layers: API contracts, UI journeys, deterministic fixtures, test data, accessibility smoke checks, performance signals, CI quality gates, and useful debugging artifacts.

QA Bank gives those practices a realistic finance-flavored workflow without using real company names, real banking data, real credentials, or private information.

## What This Repo Demonstrates

- Playwright Test with TypeScript.
- Local self-contained app under test.
- API validation beyond status codes.
- Page Object Model for maintainable UI tests.
- Deterministic in-memory test data and reset endpoint.
- Custom fixtures for isolation and authenticated flows.
- Accessibility smoke checks with `@axe-core/playwright`.
- Stable performance smoke checks without fragile timing budgets.
- Playwright HTML report, traces, screenshots, and videos.
- GitHub Actions CI quality gates with artifact uploads.
- Portfolio-ready documentation and interview explanation.

## Tech Stack

- Node.js and TypeScript.
- Express for the local demo API/server.
- Static frontend served by Express.
- Browser client source in `src/app/client/app.ts`, bundled to `src/app/public/app.js`.
- Playwright Test for UI, API, accessibility, and performance smoke checks.
- `@axe-core/playwright` for accessibility scans.
- ESLint and Prettier for code quality.
- GitHub Actions for CI.

## Architecture Overview

QA Bank has a small Express server with deterministic in-memory data. The API provides login/session, account, transfer, transaction, health, and reset endpoints. The frontend is a simple responsive banking dashboard with accessible labels, stable `data-testid` selectors, and user-visible validation messages.

The test suite is organized by quality layer:

- `tests/api` validates service contracts and business rules.
- `tests/ui` validates critical browser workflows.
- `tests/a11y` runs accessibility smoke scans.
- `tests/performance` checks clean dashboard readiness.
- `tests/fixtures`, `tests/pages`, and `tests/utils` keep tests maintainable.

## Quality Gate Overview

`npm run test:all` is the main local and CI quality gate. It runs:

1. TypeScript typecheck.
2. ESLint.
3. Playwright tests on Chromium.

Playwright is configured for HTML, list, JSON, and JUnit reporting. Traces are captured on first retry, while screenshots and videos are retained on failure.

| Gate                | Command             | Purpose                                                                                | Artifact / Output                                       |
| ------------------- | ------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Typecheck           | `npm run typecheck` | Catch TypeScript contract and compile-time issues.                                     | Terminal output                                         |
| Lint                | `npm run lint`      | Enforce maintainable TypeScript style.                                                 | Terminal output                                         |
| API tests           | `npm run test:api`  | Validate API contracts, auth protection, validation errors, and business side effects. | Playwright report, JSON, JUnit                          |
| UI tests            | `npm run test:ui`   | Validate login, dashboard, transfer, and visible validation flows.                     | Playwright report, traces/videos/screenshots on failure |
| Accessibility smoke | `npm run test:a11y` | Fail serious or critical axe violations on key pages.                                  | Playwright report with axe assertion details            |
| Performance smoke   | `npm run test:perf` | Check dashboard readiness, console errors, and important failed requests.              | Playwright report                                       |
| Full CI gate        | `npm run test:all`  | Run typecheck, lint, client build, and full Chromium Playwright suite.                 | HTML report and `test-results` artifacts                |

## How To Run Locally

```bash
npm install
npm run install:browsers
npm run typecheck
npm run lint
npm run test
```

`npm run install:browsers` installs the Chromium browser used by the default Playwright gate. CI uses `npm run install:browsers:ci` so browser system dependencies are installed on a clean GitHub runner.

Start the local QA Bank app:

```bash
npm run dev
```

or:

```bash
npm run start:app
```

Then open `http://127.0.0.1:3000`.

Demo credentials:

- Username: `test.user`
- Password: `Password123!`

## Run Each Test Layer

```bash
npm run test:api
npm run test:ui
npm run test:a11y
npm run test:perf
npm run test:all
```

Optional future-facing cross-browser command:

```bash
npm run test:cross-browser
```

The default CI gate intentionally runs Chromium only for speed and stability. To use the optional cross-browser command locally, install the additional browsers with `npx playwright install firefox webkit`.

## View The Playwright HTML Report

After a test run:

```bash
npm run report
```

The report shows test outcomes, attachments, traces, screenshots, and videos where available.

## Trace And Video Debugging

The Playwright config keeps:

- Trace files on first retry.
- Screenshots only on failure.
- Videos retained on failure.
- JSON and JUnit results under `test-results`.

This gives a reviewer enough evidence to debug a CI failure without rerunning the test locally first.

## Test Strategy

The API layer validates most business rules because it is fast and direct. UI tests focus on user-visible journeys: login, dashboard, transfers, validation messages, and transaction visibility. Accessibility and performance checks are smoke-level gates that catch obvious regressions early.

Every test resets in-memory data through `/api/test/reset`, so scenarios are deterministic and independently runnable.

The browser client source lives in TypeScript under `src/app/client/app.ts`. Test scripts rebuild the generated `src/app/public/app.js` bundle before execution so local tests do not depend on stale static JavaScript.

`src/app/public/app.js` is intentionally ignored because it is generated from TypeScript. Static source assets such as `index.html` and `styles.css` remain tracked.

## Example Test Cases

- Successful login shows the dashboard.
- Invalid login shows a meaningful error.
- Dashboard displays owner, account number, and balance.
- Valid transfer decreases balance and creates a transaction.
- Empty recipient returns a validation error.
- Zero amount returns a validation error.
- Insufficient balance returns a meaningful business error.
- API reset restores original balance and transaction list.
- Login, dashboard, and transfer views pass serious/critical axe smoke checks.
- Dashboard loads without console errors or failed important requests.

## Accessibility Check Explanation

The accessibility suite uses `@axe-core/playwright` and fails on serious or critical violations. This is a smoke-level automated check. It is not a full manual WCAG audit and does not claim complete accessibility compliance.

## Performance Check Explanation

The performance smoke test avoids fragile millisecond thresholds that can fail randomly on shared CI runners. Instead, it checks that the dashboard reaches a usable state, key elements are visible, no important API/static requests fail, and the browser console has no errors.

Lighthouse CI is documented as a future improvement because score-based budgets can be useful, but they should be tuned carefully before becoming a blocking gate.

## CI/CD Workflow

`.github/workflows/quality-gates.yml` runs on push and pull request to `main` or `master`.

The job:

1. Checks out the repository.
2. Sets up Node.js.
3. Installs dependencies with `npm ci`.
4. Installs Playwright Chromium with `npm run install:browsers:ci`.
5. Runs `npm run test:all`.
6. Uploads Playwright reports and test results as artifacts.

No secrets are required.

## Known CI Tradeoffs

- Default CI runs Chromium only for speed and stability.
- Firefox and WebKit are available through `npm run test:cross-browser` and can be promoted to an optional or scheduled gate later.
- Performance coverage is smoke-level and checks browser readiness signals, not load testing.
- Accessibility coverage is automated smoke-level and does not certify full WCAG compliance.

## Folder Structure

```text
playwright-quality-gates-lab/
  .github/workflows/quality-gates.yml
  docs/
  src/
    app/
      client/app.ts
      public/index.html
      public/styles.css
    server/
      routes/
      services/
      data/
      middleware/
      types/
      server.ts
  tests/
    fixtures/
    pages/
    api/
    ui/
    a11y/
    performance/
    utils/
  playwright.config.ts
  package.json
  tsconfig.json
  eslint.config.js
```

## Known Limitations

- Authentication is fake and demo-only.
- Data is in-memory and resets on server restart.
- The app is not a production banking system.
- Accessibility coverage is automated smoke coverage only.
- Performance coverage is smoke coverage only, not load testing.
- CI runs Chromium only by default.

## Future Improvements

- Add a nightly cross-browser workflow for Firefox and WebKit.
- Add Lighthouse CI after tuning stable score thresholds.
- Add visual regression snapshots for key screens.
- Add contract schema validation with a library such as Zod.
- Add mutation testing or coverage reporting for server-side validation.
- Add GitHub Pages publishing for Playwright reports.

## How I Would Explain This Project In An Interview

I built this as a controlled quality engineering lab, not as a production banking platform. The purpose is to show how I design confidence around a product workflow using layered quality gates.

The API tests validate the business rules directly, such as login responses, account lookup, balance changes, validation errors, and reset behavior. The UI tests cover the critical user journeys a customer would see: login, dashboard visibility, transfer creation, and error messaging. Fixtures reset the app state before tests so the suite is deterministic and does not depend on execution order.

I also included accessibility and performance smoke gates because modern SDET work should catch more than functional regressions. The a11y checks fail serious or critical axe violations, and the performance smoke verifies dashboard readiness, console cleanliness, and failed network requests without unstable timing thresholds.

In CI, `npm run test:all` becomes the quality gate: typecheck, lint, and Playwright tests. Reports, traces, screenshots, and videos are uploaded so failures are reviewable. This repo demonstrates quality gate design, test isolation, maintainable automation architecture, and practical CI feedback for an AI-era SDET role.
