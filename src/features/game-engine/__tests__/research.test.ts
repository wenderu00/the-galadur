import { describe, test, expect } from 'vitest';
import { RESEARCH_DEFINITIONS } from '@/config/research';
import {
  createInitialGameState,
  calculateProduction,
  calculateStorageCaps,
  calculateConstructionTimeMultiplier,
  getModifiers,
  getResearchStatus,
  processCompletedResearch,
  rescaleResearchQueue,
  startResearch,
  tick,
} from '../engine';
import { startTraining } from '../military-engine';
import type { BuildingLevel, GameState, ResearchId } from '../types';

const NOW = 1_000_000;
const RICH = { wood: 5000, stone: 5000, food: 5000, gold: 5000 };

function stateWith(prefeitura: BuildingLevel, completed: ResearchId[] = []): GameState {
  const base = createInitialGameState(NOW);
  return {
    ...base,
    buildings: {
      ...base.buildings,
      prefeitura: { id: 'prefeitura', level: prefeitura },
      castle: { id: 'castle', level: 3 },
      barracks: { id: 'barracks', level: 1 },
    },
    resources: { current: { ...RICH }, max: { ...RICH } },
    research: { completed, queue: [] },
  };
}

describe('startResearch', () => {
  test('needs the Prefeitura at the research tier', () => {
    const result = startResearch(stateWith(0), 'crop-rotation', NOW);
    expect(result).toEqual({ success: false, error: 'prefeitura_level' });
    expect(startResearch(stateWith(1), 'granaries', NOW)).toMatchObject({
      error: 'prefeitura_level',
    });
  });

  test('needs the required research first', () => {
    expect(startResearch(stateWith(2), 'granaries', NOW)).toEqual({
      success: false,
      error: 'missing_requirements',
    });
    expect(startResearch(stateWith(2, ['scaffolding']), 'granaries', NOW).success).toBe(true);
  });

  test('charges the cost and queues one research at a time', () => {
    const result = startResearch(stateWith(1), 'crop-rotation', NOW, 2);
    if (!result.success) throw new Error(result.error);
    const def = RESEARCH_DEFINITIONS['crop-rotation'];
    expect(result.state.resources.current.wood).toBe(RICH.wood - def.cost.wood);
    expect(result.state.research.queue).toEqual([
      {
        researchId: 'crop-rotation',
        startedAt: NOW,
        completesAt: NOW + (def.researchSeconds * 1000) / 2,
      },
    ]);
    expect(startResearch(result.state, 'scaffolding', NOW)).toEqual({
      success: false,
      error: 'queue_full',
    });
    expect(getResearchStatus(result.state, 'crop-rotation')).toBe('in_progress');
  });

  test('refuses research already done and research it cannot afford', () => {
    expect(startResearch(stateWith(1, ['formation']), 'formation', NOW)).toMatchObject({
      error: 'already_researched',
    });
    const poor = { ...stateWith(1), resources: createInitialGameState(NOW).resources };
    expect(startResearch(poor, 'formation', NOW)).toMatchObject({ error: 'cannot_afford' });
  });
});

describe('processCompletedResearch', () => {
  test('completes finished research through the tick and raises storage', () => {
    const started = startResearch(stateWith(2, ['scaffolding']), 'granaries', NOW);
    if (!started.success) throw new Error(started.error);
    const done = started.state.research.queue[0].completesAt;

    expect(processCompletedResearch(started.state, done - 1).completed).toEqual([]);
    const after = tick(started.state, done);
    expect(after.research.completed).toContain('granaries');
    expect(after.research.queue).toHaveLength(0);
    expect(after.resources.max.wood).toBe(Math.round(1500 * 1.3));
  });

  test('rescales the remaining time when the game speed changes', () => {
    const started = startResearch(stateWith(1), 'formation', NOW);
    if (!started.success) throw new Error(started.error);
    const end = started.state.research.queue[0].completesAt;
    const rescaled = rescaleResearchQueue(started.state, NOW, 1, 2);
    expect(rescaled.research.queue[0].completesAt).toBe(NOW + (end - NOW) / 2);
  });
});

describe('research effects', () => {
  test('production, storage and construction time follow the completed research', () => {
    const state = stateWith(3, ['water-sawmill', 'scaffolding', 'granaries']);
    const m = getModifiers(state);
    const base = calculateProduction(state.buildings, 0);
    const boosted = calculateProduction(state.buildings, 0, m);
    expect(boosted.wood).toBeCloseTo(base.wood * 1.25);
    expect(boosted.food).toBeCloseTo(base.food);
    expect(calculateStorageCaps(state.buildings, m).stone).toBe(Math.round(1500 * 1.3));
    expect(calculateConstructionTimeMultiplier(state.buildings, m)).toBeCloseTo(
      calculateConstructionTimeMultiplier(state.buildings) * 0.85
    );
  });

  test('Formação makes training faster', () => {
    const plain = startTraining(stateWith(1), 'warrior', NOW);
    const trained = startTraining(stateWith(1, ['formation']), 'warrior', NOW);
    if (!plain.success || !trained.success) throw new Error('training failed');
    const time = (s: GameState) => s.trainingQueue[0].completesAt - NOW;
    expect(time(trained.state)).toBeCloseTo(time(plain.state) * 0.8);
  });

  test('every requirement points to a research of a lower or equal tier', () => {
    for (const def of Object.values(RESEARCH_DEFINITIONS)) {
      for (const req of def.requires) {
        expect(RESEARCH_DEFINITIONS[req].tier).toBeLessThanOrEqual(def.tier);
      }
    }
  });
});
