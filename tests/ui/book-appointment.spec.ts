import { test, expect } from '../../src/fixtures/test-fixtures';
import { uniquePatientName, futureDate, DEFAULT_TIME } from '../../src/utils/testData';

test.describe('Appointment booking — UI', () => {
  test('a patient can book an appointment and see a confirmation number', async ({
    appointmentPage,
  }) => {
    const patient = uniquePatientName();
    await appointmentPage.open();

    await appointmentPage.book({
      patientName: patient,
      date: futureDate(),
      time: DEFAULT_TIME,
      reason: 'Annual physical',
    });

    // The confirmation arrives after an async POST, so use a web-first
    // assertion that polls until the status region updates.
    await expect(appointmentPage.status).toContainText('Appointment confirmed');
    await expect(appointmentPage.status).toContainText(/Confirmation #\d+/);
  });

  test('submitting an incomplete form surfaces a validation message', async ({
    appointmentPage,
  }) => {
    await appointmentPage.open();

    // Only fill the name, leave required fields blank.
    await appointmentPage.patientName.fill(uniquePatientName());
    await appointmentPage.submit.click();

    const status = await appointmentPage.statusText();
    expect(status).toContain('complete all required fields');
  });
});
