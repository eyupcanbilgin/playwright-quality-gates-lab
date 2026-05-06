# CI Quality Gates

The GitHub Actions workflow is intentionally simple and portfolio-readable.

## Gates

- Typecheck gate: `npm run typecheck` verifies strict TypeScript.
- Lint gate: `npm run lint` enforces maintainable code style.
- API gate: Playwright API tests validate service contracts and business behavior.
- UI gate: Playwright UI tests validate critical user journeys.
- Accessibility smoke gate: axe scans fail serious or critical violations.
- Performance smoke gate: dashboard readiness is checked without fragile timing thresholds.
- Artifact gate: Playwright HTML report and test results are uploaded for debugging.

## Workflow Efficiency

The workflow installs dependencies with `npm ci`, installs Chromium system dependencies with `npm run install:browsers:ci`, then runs `npm run test:all`. That script already includes typecheck, lint, client build, and tests, so the workflow does not duplicate expensive checks as separate steps.

## Reports And Debugging

Playwright HTML reports, JSON results, JUnit output, screenshots, videos, and traces make failures reviewable from GitHub Actions artifacts.

## Future Improvements

- Add a nightly cross-browser workflow for Chromium, Firefox, and WebKit.
- Add Lighthouse CI as a separate non-blocking audit once thresholds are tuned for runner variance.
- Publish reports to GitHub Pages or a static artifact dashboard.
