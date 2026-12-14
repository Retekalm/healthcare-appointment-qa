/**
 * Test-data helpers. Unique patient names keep parallel tests isolated so
 * one spec never sees another spec's rows.
 */
export function uniquePatientName(prefix = 'Test Patient'): string {
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return `${prefix} ${stamp}`;
}

export function futureDate(daysAhead = 14): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

export const DEFAULT_TIME = '09:30';
