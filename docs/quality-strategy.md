# Quality Strategy

This repository is a portfolio lab for demonstrating quality gates against a controlled local product. QA Bank is intentionally small, but the test architecture mirrors the thinking used on larger web and banking-style workflows.

## Test Pyramid

The API layer carries most business-rule validation because it is faster, less brittle, and closer to the service contract. UI tests cover critical user journeys and browser integration. Accessibility and performance checks are smoke gates that catch high-signal issues without pretending to replace specialist audits.

## What Belongs Where

- API tests validate health, authentication responses, account state, transfer creation, validation errors, insufficient balance, and reset behavior.
- UI tests validate login, dashboard rendering, transfer workflow, and user-visible validation.
- Accessibility tests run axe on key screens and fail serious or critical violations.
- Performance smoke checks dashboard readiness, failed important requests, and console errors.

## Quality Gates

The CI pipeline uses typecheck, lint, API, UI, accessibility, and performance smoke gates before a change is considered healthy. The goal is not maximum test count; the goal is clear release confidence from layered feedback.

## Flake Avoidance

- The app is local and self-contained, so tests do not depend on unstable public demo websites.
- Test data is deterministic and reset through `/api/test/reset`.
- Playwright auto-waiting and role/test-id locators are used instead of hard sleeps.
- CI runs Chromium with one worker because the demo app uses shared in-memory state.
- Trace, video, screenshot, HTML, JSON, and JUnit outputs are configured for failure investigation.
