import { describe, test, expect } from 'vitest';
import { ENEMIES } from '@/config/enemies';
import { resolveBattle } from '../combat-engine';
import { calculateProduction, createInitialGameState, getModifiers } from '../engine';
import { canStartNewEra, formatEra, scaleEnemy, startNewEra } from '../prestige';
import type { GameState } from '../types';

const NOW = 1_000_000;

function endgame(): GameState {
  const base = createInitialGameState(NOW);
  return {
    ...base,
    buildings: { ...base.buildings, farm: { id: 'farm', level: 3 } },
    militaryUnits: { warrior: 30, archer: 10, lancer: 5 },
    defeatedEnemies: ['bandits', 'raiders', 'warband', 'militia', 'army'],
    research: { completed: ['crop-rotation'], queue: [] },
    era: 1,
  };
}

describe('Nova Era', () => {
  test('is available only after the Exército Imperial falls', () => {
    expect(canStartNewEra(createInitialGameState(NOW))).toBe(false);
    expect(startNewEra(createInitialGameState(NOW), NOW)).toBeNull();
    expect(canStartNewEra(endgame())).toBe(true);
  });

  test('resets the kingdom and keeps only the era', () => {
    const next = startNewEra(endgame(), NOW + 5);
    expect(next).toEqual({ ...createInitialGameState(NOW + 5), era: 2 });
  });

  test('each era adds production and army power', () => {
    const state = { ...createInitialGameState(NOW), era: 2 };
    const m = getModifiers(state);
    expect(m.production.food).toBeCloseTo(1.4);
    expect(m.armyPower).toBeCloseTo(1.2);
    const base = calculateProduction(state.buildings, 0);
    expect(calculateProduction(state.buildings, 0, m).wood).toBeCloseTo(base.wood * 1.4);
  });

  test('enemies grow stronger and richer each era', () => {
    expect(scaleEnemy(ENEMIES.army, 0)).toBe(ENEMIES.army);
    const scaled = scaleEnemy(ENEMIES.army, 2);
    expect(scaled.power).toBe(Math.round(100 * 1.6 ** 2));
    expect(scaled.loot.gold).toBe(Math.round(100 * 1.5 ** 2));
    expect(scaled.requiredDefeats).toBe(ENEMIES.army.requiredDefeats);
  });

  test('battles use the scaled enemy and the army power bonus', () => {
    // 11 guerreiros: 11 de poder contra 5 dos Bandidos na 1ª era, 8 na 2ª.
    const state = {
      ...createInitialGameState(NOW),
      militaryUnits: { warrior: 11, archer: 0, lancer: 0 },
    };
    const rng = () => 0; // poder × 0,8
    expect(resolveBattle(state, { warrior: 11 }, ENEMIES.bandits, rng).result.won).toBe(true);
    const era2 = { ...state, era: 2 }; // bandidos: 5 × 1,6² ≈ 13; tropa: 11 × 1,2 × 0,8 ≈ 10,6
    expect(resolveBattle(era2, { warrior: 11 }, ENEMIES.bandits, rng).result.won).toBe(false);
    const withStrategy = {
      ...era2,
      research: { completed: ['formation', 'tempered-steel', 'strategy'] as const, queue: [] },
    } as GameState; // 11 × 1,7 × 0,8 ≈ 15
    expect(resolveBattle(withStrategy, { warrior: 11 }, ENEMIES.bandits, rng).result.won).toBe(
      true
    );
  });

  test('formats the era for people', () => {
    expect(formatEra(0)).toBe('1ª Era');
    expect(formatEra(1)).toBe('2ª Era');
  });
});
