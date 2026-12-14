# Test Strategy

## Objective

Validate that the appointment-scheduling system lets a patient book a visit
and that the booking is stored and retrievable correctly — verified
independently at the UI, API, and database layers, and screened for
accessibility barriers.

## Risk-based prioritization

The suite concentrates effort where failure is most costly to a clinic:

1. **Booking succeeds and persists.** A confirmation with no stored record,
   or a stored record with wrong data, is the highest-impact failure. This is
   covered redundantly at the API layer and re-verified directly in the
   database.
2. **Invalid input is rejected cleanly.** Missing required fields must be
   caught at both the client and the server, and the user must see why.
3. **The interface is accessible.** In healthcare, accessibility is both an
   ethical baseline and a regulatory concern (ADA / Section 508 / WCAG).

## Coverage by layer

| Layer | Focus | Examples |
| --- | --- | --- |
| **UI** | The path a patient actually takes | Book an appointment and see a confirmation number; incomplete form shows a validation message |
| **API** | The service contract | Create returns `201` with a default `scheduled` status; retrieve by id; filter by patient; `400` on missing fields; `404` on unknown id; delete returns `204` |
| **Database** | Persistence correctness | A created appointment is stored with the expected values and default status; a deleted appointment is gone |
| **Accessibility** | WCAG 2 A/AA | No serious or critical `axe-core` violations on the booking page |

Testing across layers catches a class of bugs a single layer hides — for
example, an API that returns `201 Created` but writes the wrong provider to
the database. The DB specs assert on the stored row via raw SQL to close
that gap.

## Design decisions

**Page Object Model.** UI interactions live in `AppointmentPage`, so specs
express intent (`book(...)`) and are insulated from markup changes.

**Stable selectors.** Elements are targeted by `data-testid` rather than
CSS/text, which survives styling and copy changes.

**Typed API client.** HTTP details are centralized in
`AppointmentApiClient`, keeping API specs focused on behavior and status
codes.

**Test-data isolation.** Each test generates a unique patient name, so
specs run in parallel without cross-contaminating each other's rows.

**Web-first assertions.** UI checks use Playwright's auto-waiting assertions
(`toContainText`) instead of manual sleeps, eliminating a common source of
flakiness on async operations.

**Self-contained SUT.** A demo Express + SQLite app is bundled so the suite
runs green out of the box and in CI. `BASE_URL` re-points the same tests at a
real environment.

## Continuous integration

GitHub Actions runs on every push and pull request to `main`: dependency
install, TypeScript type-check, Chromium install, and the full suite. The
HTML report is uploaded as an artifact (including traces and failure
screenshots) for 14 days.

## What a production version would add next

- Authentication / authorization flows and role-based access checks.
- Contract tests against the real backend schema (e.g. OpenAPI validation).
- Visual regression snapshots for the booking UI.
- Broader browser matrix (Firefox, WebKit) and mobile viewports.
- Performance smoke checks on the booking endpoint under load.
- Test data seeded and torn down via API rather than shared state.
