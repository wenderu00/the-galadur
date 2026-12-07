import { test, expect } from '@playwright/test';
import { ClarityProbe } from '../pages/ClarityProbe';

test('no domínio de produção o Clarity do projeto carrega uma vez', async ({ page }) => {
  const clarity = new ClarityProbe(page);
  await clarity.answerWithStub();
  await page.goto('/');
  await expect(page.getByTestId('desktop-sidebar')).toBeVisible();
  await expect.poll(() => clarity.loads()).toBe(1);
  expect(clarity.requests).toEqual(['https://www.clarity.ms/tag/zpknulcokm']);
});
