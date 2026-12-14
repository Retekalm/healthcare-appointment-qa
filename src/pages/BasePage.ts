import { Page } from '@playwright/test';

/**
 * Base class for all page objects. Centralizes navigation and common
 * conveniences so individual pages stay focused on their own behavior.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(pathname = '/'): Promise<void> {
    await this.page.goto(pathname);
  }
}
