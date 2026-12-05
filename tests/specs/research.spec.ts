import { test, expect } from '@playwright/test';
import { injectState } from '../helpers/army';
import { ResearchPage } from '../pages/ResearchPage';
import { ResourceHUDPage } from '../pages/ResourceHUDPage';

const BUILDINGS = ['castle', 'farm', 'sawmill', 'mine', 'market', 'barracks', 'prefeitura'];

function buildingsWith(prefeitura: number) {
  return Object.fromEntries(
    BUILDINGS.map((id) => [
      id,
      { id, level: id === 'castle' ? 1 : id === 'prefeitura' ? prefeitura : 0 },
    ])
  );
}

test.describe('Pesquisa', () => {
  test('sem Prefeitura, as pesquisas ficam bloqueadas', async ({ page }) => {
    const research = new ResearchPage(page);
    await injectState(page, { buildings: buildingsWith(0) });
    await research.navigate();
    await expect(research.root).toBeVisible();
    await expect(research.card('crop-rotation')).toContainText('Requer Prefeitura nível 1');
    await expect(research.startButton('crop-rotation')).toHaveCount(0);
  });

  test('pesquisa começa, cobra o custo e ocupa a fila', async ({ page }) => {
    const research = new ResearchPage(page);
    const hud = new ResourceHUDPage(page);
    await injectState(page, { buildings: buildingsWith(1) });
    await research.navigate();
    await expect(research.card('granaries')).toContainText('Requer Prefeitura nível 2');

    const woodBefore = await hud.getResourceValue('wood');
    await research.startButton('crop-rotation').click();
    await expect(research.card('crop-rotation')).toHaveAttribute('data-status', 'in_progress');
    await expect.poll(() => hud.getResourceValue('wood')).toBeLessThan(woodBefore);
    // Fila única: as outras esperam.
    await expect(research.startButton('scaffolding')).toBeDisabled();
  });

  test('pesquisa em andamento conclui e entra no registro', async ({ page }) => {
    const research = new ResearchPage(page);
    const now = Date.now();
    await injectState(page, {
      buildings: buildingsWith(1),
      research: {
        completed: [],
        queue: [{ researchId: 'formation', startedAt: now, completesAt: now + 1500 }],
      },
    });
    await research.navigate();
    await expect(research.card('formation')).toHaveAttribute('data-status', 'completed', {
      timeout: 10_000,
    });
    await expect(research.card('formation')).toContainText('concluída');
    await expect(page.getByTestId('summary-panel')).toContainText('Pesquisa concluída: Formação');
  });
});
