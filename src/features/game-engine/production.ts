import { ALL_BUILDING_IDS, getBuildingLevelDef } from '@/config/buildings';
import type { ResourceAmount, BuildingId, BuildingState, BuildingLevel, Modifiers } from './types';
import { zeroAmount, addAmounts, RESOURCE_KINDS } from './math';

function applyMultipliers(amount: ResourceAmount, multipliers: ResourceAmount): ResourceAmount {
  const result = zeroAmount();
  for (const kind of RESOURCE_KINDS) result[kind] = amount[kind] * multipliers[kind];
  return result;
}

export function calculateProduction(
  buildings: Record<BuildingId, BuildingState>,
  castleGoldRate: number = 0,
  modifiers?: Modifiers
): ResourceAmount {
  const base = ALL_BUILDING_IDS.reduce<ResourceAmount>((total, id) => {
    const { level } = buildings[id];
    if (level === 0) return total;

    const def = getBuildingLevelDef(id, level as Exclude<BuildingLevel, 0>);
    const prod =
      id === 'castle'
        ? { ...def.effects.productionPerTick, gold: castleGoldRate }
        : def.effects.productionPerTick;
    return addAmounts(total, prod);
  }, zeroAmount());
  return modifiers ? applyMultipliers(base, modifiers.production) : base;
}

export function calculateConstructionTimeMultiplier(
  buildings: Record<BuildingId, BuildingState>,
  modifiers?: Modifiers
): number {
  const totalBonus = ALL_BUILDING_IDS.reduce<number>((bonus, id) => {
    const { level } = buildings[id];
    if (level === 0) return bonus;
    const def = getBuildingLevelDef(id, level as Exclude<BuildingLevel, 0>);
    return bonus + (def.effects.constructionSpeedBonus ?? 0);
  }, 0);
  return Math.max(0.1, (1 - totalBonus) * (modifiers?.constructionTime ?? 1));
}

export function calculateStorageCaps(
  buildings: Record<BuildingId, BuildingState>,
  modifiers?: Modifiers
): ResourceAmount {
  const base = ALL_BUILDING_IDS.reduce<ResourceAmount>((total, id) => {
    const { level } = buildings[id];
    if (level === 0) return total;

    const def = getBuildingLevelDef(id, level as Exclude<BuildingLevel, 0>);
    return addAmounts(total, def.effects.storageBonus);
  }, zeroAmount());
  if (!modifiers || modifiers.storage === 1) return base;
  const result = zeroAmount();
  for (const kind of RESOURCE_KINDS) result[kind] = Math.round(base[kind] * modifiers.storage);
  return result;
}
