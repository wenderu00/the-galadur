import { Page, Locator } from '@playwright/test';

export class NewEraPage {
  constructor(private readonly page: Page) {}

  card(): Locator {
    return this.page.getByTestId('new-era-card');
  }

  openButton(): Locator {
    return this.page.getByTestId('new-era-open');
  }

  confirmButton(): Locator {
    return this.page.getByTestId('new-era-confirm');
  }
}
