# Healthcare Appointment QA Automation Framework

A layered test automation framework for a clinical appointment-scheduling
application, built with **Playwright + TypeScript**. It exercises the system
the way a real quality engineer would: through the **browser UI**, the
**REST API**, and the **database** — plus **accessibility** checks against
WCAG — and runs green end-to-end in CI with a single command.

The repository ships with a small, self-contained appointment app
(Express + SQLite) as the system-under-test, so the suite runs instantly
with **zero external setup**. Point `BASE_URL` at a deployed environment and
the same tests run against staging.

![Booking form](docs/screenshots/booking-form.png)
![Confirmed booking](docs/screenshots/booking-confirmed.png)

---

## Why this project exists

Manual and boilerplate testing are exactly the work the market is
de-emphasizing. This framework is built to demonstrate the skills that are
in demand instead: automation architecture, testing across the full stack,
API and database validation, accessibility, CI/CD, and the responsible use
of AI-assisted tooling.

## What it demonstrates

- **UI automation** with the Page Object Model — tests read in domain terms,
  not selectors.
- **API testing** through a typed client over Playwright's request context.
- **Database validation** — raw SQL assertions confirm the system actually
  *persisted* the right state, catching bugs a `201 Created` alone would hide.
- **Accessibility testing** with `@axe-core/playwright` against WCAG 2 A/AA.
- **CI/CD** via GitHub Actions: type-check, browser install, full suite,
  and an uploaded HTML report artifact on every push and PR.
- **Full-stack awareness** — the app under test spans UI, API, and DB, and
  the suite validates each layer independently and together.

## Architecture

```mermaid
flowchart LR
    subgraph Tests["Test Suite (Playwright + TS)"]
        UI["UI specs\n(Page Objects)"]
        API["API specs\n(typed client)"]
        DB["DB specs\n(SQL validation)"]
        A11Y["a11y specs\n(axe-core)"]
    end

    subgraph SUT["System Under Test"]
        WEB["Booking UI\n(HTML/JS)"]
        REST["REST API\n(Express)"]
        SQLITE[("SQLite")]
    end

    UI --> WEB
    A11Y --> WEB
    API --> REST
    WEB --> REST
    REST --> SQLITE
    DB --> SQLITE
```

## Project layout

```
healthcare-appointment-qa/
├── server/                 # Demo system-under-test (Express + SQLite + UI)
│   ├── server.js
│   └── public/             # Accessible booking form
├── src/
│   ├── pages/              # Page Object Model
│   ├── api/                # Typed API client
│   ├── db/                 # SQLite validation helper
│   ├── fixtures/           # Custom Playwright fixtures
│   └── utils/              # Test-data helpers
├── tests/
│   ├── ui/                 # UI + accessibility specs
│   ├── api/                # REST API specs
│   └── db/                 # Database persistence specs
├── docs/
│   ├── test-strategy.md
│   └── screenshots/
├── .github/workflows/ci.yml
├── AI_USAGE.md
└── playwright.config.ts
```

## Getting started

Requires Node.js 20+.

```bash
npm ci
npx playwright install --with-deps chromium
npm test
```

Playwright starts the demo app automatically before the suite via the
`webServer` config, so no separate server step is needed.

### Useful commands

| Command | What it does |
| --- | --- |
| `npm test` | Run the full suite (UI, API, DB, a11y) |
| `npm run test:ui` | UI + accessibility specs only |
| `npm run test:api` | API specs only |
| `npm run test:db` | Database validation specs only |
| `npm run report` | Open the last HTML report |
| `npm run typecheck` | TypeScript type-check with no emit |

### Running against another environment

```bash
BASE_URL=https://staging.example-clinic.org npm run test:api
```

## Test strategy

See [`docs/test-strategy.md`](docs/test-strategy.md) for the full write-up:
the risk-based rationale, what is covered at each layer, selector strategy,
test-data isolation, and what a production version would add next.

## Responsible use of AI

See [`AI_USAGE.md`](AI_USAGE.md) for how AI-assisted tooling was used to
build this framework — and, importantly, the guardrails applied so that AI
accelerated the work without owning the correctness of it.

## License

MIT
