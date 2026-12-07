import { Page, Locator } from '@playwright/test';

export class SettingsPage {
  readonly navItem: Locator;
  readonly root: Locator;
  readonly exportButton: Locator;
  readonly importInput: Locator;
  readonly resetButton: Locator;
  readonly confirmReset: Locator;
  readonly privacyNotice: Locator;

  constructor(private readonly page: Page) {
    this.navItem = page
      .getByTestId('desktop-sidebar')
      .getByRole('button', { name: 'configurações' });
    this.root = page.getByTestId('settings-page');
    this.exportButton = page.getByTestId('export-save');
    this.importInput = page.getByTestId('import-save-input');
    this.resetButton = page.getByTestId('reset-save');
    this.confirmReset = page.getByTestId('confirm-reset');
    this.privacyNotice = page.getByTestId('privacy-notice');
  }

  async navigate(): Promise<void> {
    await this.navItem.click();
  }

  savedState(): Promise<Record<string, unknown> | null> {
    return this.page.evaluate(() => {
      const raw = localStorage.getItem('galadur-state');
      return raw ? JSON.parse(raw) : null;
    });
  }
}
