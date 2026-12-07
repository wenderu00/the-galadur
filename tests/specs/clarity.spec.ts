import { test, expect } from '@playwright/test';
import { ClarityProbe } from '../pages/ClarityProbe';

test('em localhost o jogo não chama o clarity.ms', async ({ page }) => {
  const clarity = new ClarityProbe(page);
  await clarity.block();
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.getByTestId('desktop-sidebar')).toBeVisible();
  await page.waitForTimeout(500);
  expect(clarity.requests).toEqual([]);
});
