# Healthcare Appointment QA - layered Playwright framework

A Playwright + TypeScript test suite for a demo clinic-scheduling app (Express + SQLite) that ships in this repo. Portfolio piece by Ralph Valcin: anyone must be able to clone it and run it green with one command.

## Where things live

| Folder | What it holds |
|---|---|
| `server/` | the system under test: API in `server.js`, booking UI in `public/` |
| `src/pages/` | Page Objects for the UI |
| `src/api/` | typed API client |
| `src/db/` | SQLite helper for database assertions |
| `src/fixtures/`, `src/utils/` | shared fixtures and test data |
| [tests/](tests/CONTEXT.md) | the specs: `ui/` (incl. accessibility), `api/`, `db/` |
| `docs/` | [test strategy](docs/test-strategy.md) and screenshots |
| `.github/workflows/ci.yml` | CI: runs the suite and uploads the report |

## Route by task

| If | Go to |
|---|---|
| adding or changing a test | [tests/CONTEXT.md](tests/CONTEXT.md) |
| changing the app's behaviour | `server/`, then rerun the whole suite: tests describe the app's contract |
| explaining what's tested and why | [docs/test-strategy.md](docs/test-strategy.md) |
| asked for status | run `npm run typecheck && npm test` and report the result |

## Commands

`npm ci` · `npx playwright install --with-deps chromium` · `npm test` (also `test:ui`, `test:api`, `test:db`) · `npm run typecheck` · `npm start` (app on port 3000)

## Do not

- Do not add outside services or accounts: the suite must run offline from a clean checkout.
- Do not import from `ai-qa-harness`; that repo is separate on purpose.
