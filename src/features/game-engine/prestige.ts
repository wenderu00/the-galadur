import { ENEMIES } from '@/config/enemies';
import type { EnemyDefinition } from './combat-types';
import { createInitialGameState } from './engine';
import { RESOURCE_KINDS } from './math';
import type { GameState } from './types';

/** Inimigos ficam mais fortes e dão mais saque a cada era. */
export const ERA_ENEMY_POWER_GROWTH = 1.6;
export const ERA_ENEMY_LOOT_GROWTH = 1.5;

/** A Nova Era fica disponível depois de vencer o último inimigo. */
export const FINAL_ENEMY_ID = 'army' as const;

export function canStartNewEra(state: GameState): boolean {
  return state.defeatedEnemies.includes(FINAL_ENEMY_ID);
}

/**
 * Recomeça o reino na era seguinte: zera edifícios, recursos, filas, tropas, inimigos e
 * pesquisas. Fica só o número da era, que dá os bônus permanentes (ver modifiers.ts).
 */
export function startNewEra(state: GameState, now: number): GameState | null {
  if (!canStartNewEra(state)) return null;
  return { ...createInitialGameState(now), era: state.era + 1 };
}

export function scaleEnemy(enemy: EnemyDefinition, era: number): EnemyDefinition {
  if (era <= 0) return enemy;
  const loot: EnemyDefinition['loot'] = {};
  for (const kind of RESOURCE_KINDS) {
    const amount = enemy.loot[kind];
    if (amount !== undefined) loot[kind] = Math.round(amount * ERA_ENEMY_LOOT_GROWTH ** era);
  }
  return { ...enemy, power: Math.round(enemy.power * ERA_ENEMY_POWER_GROWTH ** era), loot };
}

export function getEnemyForEra(id: keyof typeof ENEMIES, era: number): EnemyDefinition {
  return scaleEnemy(ENEMIES[id], era);
}

/** "1ª Era", "2ª Era"... (era 0 é a primeira). */
export function formatEra(era: number): string {
  return `${era + 1}ª Era`;
}
