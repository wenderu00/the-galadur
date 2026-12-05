import { Page, Locator } from '@playwright/test';

export class ResearchPage {
  readonly navItem: Locator;
  readonly root: Locator;

  constructor(private readonly page: Page) {
    this.navItem = page.getByTestId('desktop-sidebar').getByRole('button', { name: 'Pesquisa' });
    this.root = page.getByTestId('research-page');
  }

  async navigate(): Promise<void> {
    await this.navItem.click();
  }

  card(id: string): Locator {
    return this.page.getByTestId(`research-card-${id}`);
  }

  startButton(id: string): Locator {
    return this.page.getByTestId(`research-card-${id}-start`);
  }
}
