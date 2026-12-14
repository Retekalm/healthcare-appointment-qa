import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export interface AppointmentInput {
  patientName: string;
  provider?: string; // exact option label; falls back to first real provider
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  reason?: string;
}

/**
 * Page Object Model for the booking screen. Tests speak in domain terms
 * ("book an appointment") rather than raw selectors, which keeps them
 * readable and shields them from UI churn.
 */
export class AppointmentPage extends BasePage {
  readonly patientName: Locator;
  readonly provider: Locator;
  readonly date: Locator;
  readonly time: Locator;
  readonly reason: Locator;
  readonly submit: Locator;
  readonly status: Locator;

  constructor(page: Page) {
    super(page);
    this.patientName = page.getByTestId('patient-name');
    this.provider = page.getByTestId('provider');
    this.date = page.getByTestId('date');
    this.time = page.getByTestId('time');
    this.reason = page.getByTestId('reason');
    this.submit = page.getByTestId('submit');
    this.status = page.getByTestId('status');
  }

  async open(): Promise<void> {
    await this.goto('/');
    // Providers load asynchronously; wait until the dropdown is populated.
    await expect
      .poll(async () => (await this.provider.locator('option').count()) > 1)
      .toBeTruthy();
  }

  async firstRealProvider(): Promise<string> {
    const value = await this.provider.locator('option').nth(1).getAttribute('value');
    return value ?? '';
  }

  async book(input: AppointmentInput): Promise<void> {
    await this.patientName.fill(input.patientName);
    const providerValue = input.provider ?? (await this.firstRealProvider());
    await this.provider.selectOption(providerValue);
    await this.date.fill(input.date);
    await this.time.fill(input.time);
    if (input.reason) await this.reason.fill(input.reason);
    await this.submit.click();
  }

  async statusText(): Promise<string> {
    return (await this.status.textContent())?.trim() ?? '';
  }
}
