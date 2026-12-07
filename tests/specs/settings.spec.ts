import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { SettingsPage } from '../pages/SettingsPage';
import { injectState, makeState } from '../helpers/army';

test.describe('Configurações — jogo salvo', () => {
  test('exportar baixa o jogo atual e importar o traz de volta', async ({ page }) => {
    await injectState(page, { era: 2 });
    const settings = new SettingsPage(page);
    await settings.navigate();
    await expect(settings.root).toBeVisible();

    const download = page.waitForEvent('download');
    await settings.exportButton.click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^galadur-save-\d{4}-\d{2}-\d{2}\.json$/);
    const exported = JSON.parse(await readFile((await file.path())!, 'utf8'));
    expect(exported.era).toBe(2);

    await settings.importInput.setInputFiles({
      name: 'outro.json',
      mimeType: 'application/json',
      buffer: Buffer.from(makeState({ era: 5 })),
    });
    await expect(page.getByText('Jogo importado', { exact: true })).toBeVisible();
    await expect.poll(async () => (await settings.savedState())?.era).toBe(5);
  });

  test('arquivo que não é save é recusado sem mexer no jogo', async ({ page }) => {
    await injectState(page, { era: 2 });
    const settings = new SettingsPage(page);
    await settings.navigate();
    await settings.importInput.setInputFiles({
      name: 'lixo.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"nada": true}'),
    });
    await expect(page.getByText('Arquivo não reconhecido', { exact: true })).toBeVisible();
    expect((await settings.savedState())?.era).toBe(2);
  });

  test('recomeçar pede confirmação e zera o jogo', async ({ page }) => {
    await injectState(page, { era: 3 });
    const settings = new SettingsPage(page);
    await settings.navigate();
    await settings.resetButton.click();
    await settings.confirmReset.click();
    await expect(page.getByText('Jogo recomeçado', { exact: true })).toBeVisible();
    await expect.poll(async () => (await settings.savedState())?.era).toBe(0);
  });

  test('save ilegível vira cópia de segurança e o jogador é avisado', async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem('semeado')) return;
      sessionStorage.setItem('semeado', '1');
      localStorage.setItem('galadur-state', '{"version": 999}');
    });
    await page.goto('/');
    await expect(
      page.getByText('Não foi possível carregar o seu jogo', { exact: true })
    ).toBeVisible();
    const backups = await page.evaluate(() =>
      Object.keys(localStorage)
        .filter((key) => key.startsWith('galadur-state-backup-'))
        .map((key) => localStorage.getItem(key))
    );
    expect(backups).toEqual(['{"version": 999}']);

    await page.reload();
    await expect(page.getByTestId('game-hud')).toBeVisible();
    await expect(
      page.getByText('Não foi possível carregar o seu jogo', { exact: true })
    ).toHaveCount(0);
  });

  test('a seção de privacidade conta que o jogo usa o Microsoft Clarity', async ({ page }) => {
    await injectState(page, {});
    const settings = new SettingsPage(page);
    await settings.navigate();
    await expect(settings.privacyNotice).toContainText('não usa cookies');
    await expect(settings.privacyNotice).toContainText('Microsoft Clarity');
    await expect(settings.privacyNotice).toContainText('vão para a Microsoft');
  });
});
