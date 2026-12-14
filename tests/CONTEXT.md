# tests - add or change one test

One job: add or change a test in one layer without breaking the others.

## Inputs
- Working (this run): the spec you are changing, in `ui/`, `api/` or `db/`
- Reference (every run): `../src/fixtures/test-fixtures.ts` (the `api` and page fixtures every spec uses)
- Reference (every run): `../src/utils/testData.ts` (build test data here, never inline)
- Reference (by layer): `../src/pages/AppointmentPage.ts` (UI), `../src/api/appointmentApiClient.ts` (API), `../src/db/dbClient.ts` (database)
- Reference (every run): `../docs/test-strategy.md`

Do NOT load: `../server/` unless the test exposes an app bug, other layers' specs, `node_modules/`.

## Process
1. Put the test in the layer it checks: what a patient sees goes in `ui/`, the HTTP contract in `api/`, what was saved in `db/`, WCAG in `ui/accessibility.spec.ts`.
2. UI tests act through the Page Object only; add a method there rather than a raw selector in a spec. Prefer `data-testid` and role selectors.
3. Each test creates its own data and does not depend on another test's order.
4. Run `npm run typecheck`, then the layer (`npm run test:ui`, `test:api` or `test:db`), then `npm test`.

## Outputs
- the changed spec (and any Page Object, client or fixture method it needed)

## Check
`npm run typecheck && npm test` passes from a clean state (`rm -rf data test-results` first). A red suite stops the change; fix it or revert it.
