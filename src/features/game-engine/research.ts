import { RESEARCH_DEFINITIONS } from '@/config/research';
import { canAfford, clampToMax, deductCost } from './math';
import { getModifiers } from './modifiers';
import { calculateStorageCaps } from './production';
import type { GameState, ResearchId, ResearchQueueEntry } from './types';

export type ResearchError =
  | 'already_researched'
  | 'queue_full'
  | 'prefeitura_level'
  | 'missing_requirements'
  | 'cannot_afford';

export type ResearchResult =
  | { success: true; state: GameState }
  | { success: false; error: ResearchError };

export type ResearchStatus = 'completed' | 'in_progress' | 'available' | ResearchError;

/** Por que a pesquisa não pode começar agora, ou null se pode. */
export function getResearchBlocker(state: GameState, id: ResearchId): ResearchError | null {
  const def = RESEARCH_DEFINITIONS[id];
  if (state.research.completed.includes(id)) return 'already_researched';
  if (state.buildings.prefeitura.level < def.tier) return 'prefeitura_level';
  if (!def.requires.every((req) => state.research.completed.includes(req)))
    return 'missing_requirements';
  if (state.research.queue.length > 0) return 'queue_full';
  if (!canAfford(state.resources.current, def.cost)) return 'cannot_afford';
  return null;
}

export function getResearchStatus(state: GameState, id: ResearchId): ResearchStatus {
  if (state.research.completed.includes(id)) return 'completed';
  if (state.research.queue.some((e) => e.researchId === id)) return 'in_progress';
  return getResearchBlocker(state, id) ?? 'available';
}

export function startResearch(
  state: GameState,
  id: ResearchId,
  now: number,
  speed: number = 1
): ResearchResult {
  const error = getResearchBlocker(state, id);
  if (error) return { success: false, error };

  const def = RESEARCH_DEFINITIONS[id];
  const entry: ResearchQueueEntry = {
    researchId: id,
    startedAt: now,
    completesAt: now + (def.researchSeconds * 1000) / speed,
  };
  return {
    success: true,
    state: {
      ...state,
      resources: { ...state.resources, current: deductCost(state.resources.current, def.cost) },
      research: { ...state.research, queue: [...state.research.queue, entry] },
      lastSavedAt: now,
    },
  };
}

export function processCompletedResearch(
  state: GameState,
  now: number
): { state: GameState; completed: ResearchId[] } {
  const done = state.research.queue.filter((e) => e.completesAt <= now);
  if (done.length === 0) return { state, completed: [] };

  const completedIds = done.map((e) => e.researchId);
  const research = {
    completed: [...state.research.completed, ...completedIds],
    queue: state.research.queue.filter((e) => e.completesAt > now),
  };
  // Celeiros mudam o armazenamento máximo.
  const max = calculateStorageCaps(state.buildings, getModifiers({ ...state, research }));
  return {
    state: {
      ...state,
      research,
      resources: { current: clampToMax(state.resources.current, max), max },
    },
    completed: completedIds,
  };
}

export function rescaleResearchQueue(
  state: GameState,
  now: number,
  oldSpeed: number,
  newSpeed: number
): GameState {
  if (oldSpeed === newSpeed || state.research.queue.length === 0) return state;
  const queue = state.research.queue.map((e) => {
    const rem = e.completesAt - now;
    return rem <= 0 ? e : { ...e, completesAt: now + (rem * oldSpeed) / newSpeed };
  });
  return { ...state, research: { ...state.research, queue } };
}
