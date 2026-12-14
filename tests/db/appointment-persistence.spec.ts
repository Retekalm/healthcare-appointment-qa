import { test, expect } from '../../src/fixtures/test-fixtures';
import { DbClient } from '../../src/db/dbClient';
import { uniquePatientName, futureDate, DEFAULT_TIME } from '../../src/utils/testData';

/**
 * Cross-layer validation: create through the API, then confirm the row was
 * actually persisted with the expected values by querying SQLite directly.
 * This catches bugs where an API returns 201 but stores the wrong data.
 */
test.describe('Appointment persistence — database validation', () => {
  test('an appointment created via the API is stored correctly in the database', async ({
    api,
  }) => {
    const { providers } = await (await api.providers()).json();
    const patient = uniquePatientName('DB Patient');
    const date = futureDate(21);

    const created = await (
      await api.create({
        patient_name: patient,
        provider: providers[2],
        date,
        time: DEFAULT_TIME,
        reason: 'Lab results review',
      })
    ).json();

    const db = new DbClient();
    try {
      const row = db.findById(created.id);
      expect(row, 'row should exist in the database').toBeDefined();
      expect(row!.patient_name).toBe(patient);
      expect(row!.provider).toBe(providers[2]);
      expect(row!.date).toBe(date);
      expect(row!.status).toBe('scheduled'); // default applied by the DB
      expect(row!.created_at).toBeTruthy();
    } finally {
      db.close();
    }
  });

  test('a deleted appointment is removed from the database', async ({ api }) => {
    const { providers } = await (await api.providers()).json();
    const created = await (
      await api.create({
        patient_name: uniquePatientName('DB Delete'),
        provider: providers[0],
        date: futureDate(),
        time: DEFAULT_TIME,
      })
    ).json();

    await api.remove(created.id);

    const db = new DbClient();
    try {
      expect(db.findById(created.id)).toBeUndefined();
    } finally {
      db.close();
    }
  });
});
