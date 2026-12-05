import type { UnitId, MilitaryUnits, TrainingQueueEntry } from './military-types';
import type { EnemyId } from './combat-types';

export type ResourceKind = 'wood' | 'stone' | 'food' | 'gold';

export interface ResourceAmount {
  wood: number;
  stone: number;
  food: number;
  gold: number;
}

export interface ResourceStore {
  current: ResourceAmount;
  max: ResourceAmount;
}

export type BuildingId =
  | 'castle'
  | 'farm'
  | 'sawmill'
  | 'mine'
  | 'market'
  | 'barracks'
  | 'prefeitura';

export type BuildingLevel = 0 | 1 | 2 | 3;

export interface BuildingState {
  id: BuildingId;
  level: BuildingLevel;
}

export interface BuildQueueEntry {
  buildingId: BuildingId;
  targetLevel: Exclude<BuildingLevel, 0>;
  startedAt: number;
  completesAt: number;
}

export interface GameState {
  resources: ResourceStore;
  buildings: Record<BuildingId, BuildingState>;
  buildQueue: BuildQueueEntry[];
  trainingQueue: TrainingQueueEntry[];
  militaryUnits: MilitaryUnits;
  defeatedEnemies: EnemyId[];
  lastSavedAt: number;
  version: number;
  castleGoldRate: number;
  research: ResearchState;
  /** Eras concluídas (Nova Era). 0 é a primeira era. */
  era: number;
}

export type ResearchId =
  | 'crop-rotation'
  | 'water-sawmill'
  | 'iron-tools'
  | 'coinage'
  | 'scaffolding'
  | 'granaries'
  | 'engineering'
  | 'formation'
  | 'tempered-steel'
  | 'strategy';

export type ResearchBranch = 'economia' | 'construcao' | 'militar';

export interface ResearchQueueEntry {
  researchId: ResearchId;
  startedAt: number;
  completesAt: number;
}

export interface ResearchState {
  completed: ResearchId[];
  queue: ResearchQueueEntry[];
}

/** Bônus em fração: production.food 0.25 é +25% de comida; construction 0.15 é −15% de tempo. */
export interface ResearchEffects {
  production?: Partial<ResourceAmount>;
  storage?: number;
  construction?: number;
  training?: number;
  armyPower?: number;
}

export interface ResearchDefinition {
  id: ResearchId;
  name: string;
  description: string;
  branch: ResearchBranch;
  /** Nível mínimo da Prefeitura. */
  tier: 1 | 2 | 3;
  cost: ResourceAmount;
  researchSeconds: number;
  requires: ResearchId[];
  effects: ResearchEffects;
}

/** Multiplicadores somados das pesquisas concluídas e da era. */
export interface Modifiers {
  production: ResourceAmount;
  storage: number;
  constructionTime: number;
  trainingTime: number;
  armyPower: number;
}

export type { UnitId, MilitaryUnits, TrainingQueueEntry, EnemyId };

export interface BuildingLevelEffects {
  productionPerTick: Partial<ResourceAmount>;
  storageBonus: Partial<ResourceAmount>;
  constructionSpeedBonus?: number;
}

export interface BuildingLevelDefinition {
  level: Exclude<BuildingLevel, 0>;
  cost: ResourceAmount;
  buildTimeSeconds: number;
  effects: BuildingLevelEffects;
}

export interface BuildingDefinition {
  id: BuildingId;
  name: string;
  description: string;
  category: 'headquarters' | 'producer' | 'military';
  maxLevel: 3;
  levels: [BuildingLevelDefinition, BuildingLevelDefinition, BuildingLevelDefinition];
}
