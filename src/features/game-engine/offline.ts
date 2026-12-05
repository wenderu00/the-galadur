import type { GameState } from './types';
import { addAmounts, clampToMax, scaleAmount } from './math';
import { getModifiers } from './modifiers';
import { calculateProduction } from './production';
import { processCompletedResearch } from './research';
import { processCompletedBuildings } from './tick';

export const MAX_OFFLINE_SECONDS = 8 * 60 * 60;

function produceFor(state: GameState, seconds: number): GameState {
  if (seconds <= 0) return state;
  const production = calculateProduction(
    state.buildings,
    state.castleGoldRate,
    getModifiers(state)
  );
  const newCurrent = clampToMax(
    addAmounts(state.resources.current, scaleAmount(production, seconds)),
    state.resources.max
  );
  return { ...state, resources: { ...state.resources, current: newCurrent } };
}

/**
 * Simula o tempo ausente em segmentos: entre uma conclusão e outra (obra ou pesquisa), a
 * produção é constante. Cada conclusão pode mudar produção e armazenamento dali em diante.
 */
export function calculateOfflineProgress(state: GameState, now: number): GameState {
  const elapsedSeconds = Math.floor((now - state.lastSavedAt) / 1000);

  if (elapsedSeconds <= 0) return state;

  const cappedSeconds = Math.min(elapsedSeconds, MAX_OFFLINE_SECONDS);
  const simulationEnd = state.lastSavedAt + cappedSeconds * 1000;

  const completionTimes = [
    ...state.buildQueue.map((e) => e.completesAt),
    ...state.research.queue.map((e) => e.completesAt),
  ]
    .filter((t) => t <= simulationEnd)
    .sort((a, b) => a - b);

  let currentState = state;
  let cursor = state.lastSavedAt;

  for (const completesAt of completionTimes) {
    const segmentSeconds = Math.max(0, Math.floor((completesAt - cursor) / 1000));
    currentState = produceFor(currentState, segmentSeconds);
    currentState = processCompletedBuildings(currentState, completesAt);
    currentState = processCompletedResearch(currentState, completesAt).state;
    cursor = Math.max(cursor, completesAt);
  }

  const remainingSeconds = Math.max(0, Math.floor((simulationEnd - cursor) / 1000));
  currentState = produceFor(currentState, remainingSeconds);

  return {
    ...currentState,
    lastSavedAt: now,
  };
}
