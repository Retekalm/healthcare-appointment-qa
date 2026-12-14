import { test, expect } from '../../src/fixtures/test-fixtures';
import { uniquePatientName, futureDate, DEFAULT_TIME } from '../../src/utils/testData';

test.describe('Appointment API', () => {
  test('creates an appointment and returns it with a scheduled status', async ({ api }) => {
    const providersRes = await api.providers();
    const { providers } = await providersRes.json();

    const res = await api.create({
      patient_name: uniquePatientName(),
      provider: providers[0],
      date: futureDate(),
      time: DEFAULT_TIME,
      reason: 'Follow-up',
    });

    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.id).toBeGreaterThan(0);
    expect(body.status).toBe('scheduled');
  });

  test('retrieves a created appointment by id', async ({ api }) => {
    const { providers } = await (await api.providers()).json();
    const created = await (
      await api.create({
        patient_name: uniquePatientName(),
        provider: providers[1],
        date: futureDate(),
        time: DEFAULT_TIME,
      })
    ).json();

    const res = await api.get(created.id);
    expect(res.status()).toBe(200);
    expect((await res.json()).id).toBe(created.id);
  });

  test('filters the list by patient name', async ({ api }) => {
    const { providers } = await (await api.providers()).json();
    const patient = uniquePatientName();
    await api.create({
      patient_name: patient,
      provider: providers[0],
      date: futureDate(),
      time: DEFAULT_TIME,
    });

    const res = await api.list(patient);
    const { appointments } = await res.json();
    expect(appointments.length).toBe(1);
    expect(appointments[0].patient_name).toBe(patient);
  });

  test('rejects a request that is missing required fields', async ({ api }) => {
    const res = await api.create({ patient_name: 'Missing Fields' });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(Array.isArray(body.errors)).toBe(true);
    expect(body.errors.length).toBeGreaterThan(0);
  });

  test('returns 404 for an unknown appointment id', async ({ api }) => {
    const res = await api.get(999999);
    expect(res.status()).toBe(404);
  });

  test('deletes an appointment', async ({ api }) => {
    const { providers } = await (await api.providers()).json();
    const created = await (
      await api.create({
        patient_name: uniquePatientName(),
        provider: providers[0],
        date: futureDate(),
        time: DEFAULT_TIME,
      })
    ).json();

    const del = await api.remove(created.id);
    expect(del.status()).toBe(204);

    const after = await api.get(created.id);
    expect(after.status()).toBe(404);
  });
});
