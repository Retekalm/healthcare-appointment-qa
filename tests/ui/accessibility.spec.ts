import { test, expect } from '../../src/fixtures/test-fixtures';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility — WCAG checks', () => {
  test('the booking page has no serious or critical a11y violations', async ({
    page,
    appointmentPage,
  }) => {
    await appointmentPage.open();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    const blocking = results.violations.filter((v) =>
      ['serious', 'critical'].includes(v.impact ?? '')
    );

    // Attach a readable summary to the report when something fails.
    if (blocking.length) {
      const summary = blocking
        .map((v) => `${v.id} (${v.impact}): ${v.help}`)
        .join('\n');
      test.info().annotations.push({ type: 'a11y-violations', description: summary });
    }

    expect(blocking).toEqual([]);
  });
});
