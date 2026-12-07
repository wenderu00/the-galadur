import { Page } from '@playwright/test';

const stub = 'window.__clarityStub = (window.__clarityStub || 0) + 1;';

export class ClarityProbe {
  readonly requests: string[] = [];

  constructor(private readonly page: Page) {}

  async answerWithStub(): Promise<void> {
    await this.page.route(/clarity\.ms/, (route) => {
      this.requests.push(route.request().url());
      return route.fulfill({ contentType: 'text/javascript', body: stub });
    });
  }

  async block(): Promise<void> {
    this.page.on('request', (request) => {
      if (/clarity\.ms/.test(request.url())) this.requests.push(request.url());
    });
    await this.page.route(/clarity\.ms/, (route) => route.abort());
  }

  loads(): Promise<number> {
    return this.page.evaluate(
      () => (window as Window & { __clarityStub?: number }).__clarityStub ?? 0
    );
  }
}
