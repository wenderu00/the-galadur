import { RESEARCH_DEFINITIONS } from '@/config/research';
import { RESOURCE_KINDS } from './math';
import type { GameState, Modifiers } from './types';

/** Bônus permanentes de cada Nova Era. */
export const ERA_PRODUCTION_BONUS = 0.2;
export const ERA_ARMY_POWER_BONUS = 0.1;

const MIN_TIME_MULTIPLIER = 0.1;

export function neutralModifiers(): Modifiers {
  return {
    production: { wood: 1, stone: 1, food: 1, gold: 1 },
    storage: 1,
    constructionTime: 1,
    trainingTime: 1,
    armyPower: 1,
  };
}

/** Soma os efeitos das pesquisas concluídas com os bônus da era. */
export function getModifiers(state: Pick<GameState, 'research' | 'era'>): Modifiers {
  const m = neutralModifiers();
  const era = state.era ?? 0;
  for (const kind of RESOURCE_KINDS) m.production[kind] += era * ERA_PRODUCTION_BONUS;
  m.armyPower += era * ERA_ARMY_POWER_BONUS;

  let construction = 0;
  let training = 0;
  for (const id of state.research?.completed ?? []) {
    const effects = RESEARCH_DEFINITIONS[id]?.effects;
    if (!effects) continue;
    for (const kind of RESOURCE_KINDS) m.production[kind] += effects.production?.[kind] ?? 0;
    m.storage += effects.storage ?? 0;
    m.armyPower += effects.armyPower ?? 0;
    construction += effects.construction ?? 0;
    training += effects.training ?? 0;
  }
  m.constructionTime = Math.max(MIN_TIME_MULTIPLIER, 1 - construction);
  m.trainingTime = Math.max(MIN_TIME_MULTIPLIER, 1 - training);
  return m;
}
