import { test as base } from '@playwright/test';
import { AppointmentPage } from '../pages/AppointmentPage';
import { AppointmentApiClient } from '../api/appointmentApiClient';

/**
 * Extends the base test with ready-to-use domain objects, so specs get a
 * `appointmentPage` and `api` handed to them instead of constructing plumbing.
 */
export const test = base.extend<{
  appointmentPage: AppointmentPage;
  api: AppointmentApiClient;
}>({
  appointmentPage: async ({ page }, use) => {
    await use(new AppointmentPage(page));
  },
  api: async ({ request }, use) => {
    await use(new AppointmentApiClient(request));
  },
});

export { expect } from '@playwright/test';
