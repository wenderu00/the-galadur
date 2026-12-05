import { test, expect } from '@playwright/test';
import { injectState } from '../helpers/army';
import { ArmyPage } from '../pages/ArmyPage';
import { NewEraPage } from '../pages/NewEraPage';

const ALL_ENEMIES = ['bandits', 'raiders', 'warband', 'militia', 'army'];

test.describe('Nova Era', () => {
  test('não aparece antes de vencer o Exército Imperial', async ({ page }) => {
    const army = new ArmyPage(page);
    const era = new NewEraPage(page);
    await injectState(page, { defeatedEnemies: ['bandits'] });
    await army.navigate();
    await expect(army.enemyCard('army')).toBeVisible();
    await expect(era.card()).toHaveCount(0);
  });

  test('recomeça o reino na 2ª Era com inimigos mais fortes', async ({ page }) => {
    const army = new ArmyPage(page);
    const era = new NewEraPage(page);
    await injectState(page, { defeatedEnemies: ALL_ENEMIES });
    await army.navigate();
    await expect(army.enemyCard('army')).toContainText('Poder 100');

    await era.openButton().click();
    await expect(page.getByRole('dialog')).toContainText('Produção +20%');
    await era.confirmButton().click();

    await expect(era.card()).toHaveCount(0);
    await expect(army.unitCount('warrior')).toHaveText('0');
    await expect(army.enemyCard('army')).toContainText('Poder 160');
    await expect(army.enemyCard('bandits')).not.toContainText('derrotado');
    await expect(page.getByTestId('summary-panel')).toContainText('2ª Era');

    // A nova era fica salva (o injectState semeia o estado de novo a cada recarga).
    await expect
      .poll(() =>
        page.evaluate(() => JSON.parse(localStorage.getItem('galadur-state') ?? '{}').era)
      )
      .toBe(1);
  });
});
