import { useCallback, useEffect, useRef } from 'react';
import { useAtom } from 'jotai';
import { useAtomCallback } from 'jotai/utils';
import { gameStateAtom, tickCountAtom, gameSpeedAtom } from '@/store/gameAtoms';
import { eventLogAtom } from '@/store/eventLogAtom';
import { tick, rescaleQueueForSpeedChange } from '@/features/game-engine/engine';
import { processCompletedResearch, rescaleResearchQueue } from '@/features/game-engine/research';
import {
  processCompletedTraining,
  rescaleTrainingQueue,
} from '@/features/game-engine/military-engine';
import { BUILDING_DEFINITIONS } from '@/config/buildings';
import { UNIT_DEFINITIONS } from '@/config/units';
import { RESEARCH_DEFINITIONS } from '@/config/research';

const TICK_INTERVAL_MS = 1_000;

export function useTickEngine(): void {
  const prevSpeedRef = useRef<number>(1);
  const [speed] = useAtom(gameSpeedAtom);

  const runTick = useAtomCallback(
    useCallback((get, set) => {
      const now = Date.now();
      const prev = get(gameStateAtom);
      const completedBuildings = prev.buildQueue.filter((e) => e.completesAt <= now);
      const completedTraining = prev.trainingQueue.filter((e) => e.completesAt <= now);
      // O tick conclui as pesquisas; aqui só descobrimos quais, para o registro de eventos.
      const { completed: completedResearch } = processCompletedResearch(prev, now);
      const afterTick = tick(prev, now);
      const { state: afterTraining } = processCompletedTraining(afterTick, now);
      set(gameStateAtom, afterTraining);
      set(tickCountAtom, (n) => n + 1);
      if (completedBuildings.length > 0) {
        set(eventLogAtom, (log) => [
          ...log,
          ...completedBuildings.map((e) => ({
            timestamp: now,
            message: `${BUILDING_DEFINITIONS[e.buildingId].name} chegou ao nível ${e.targetLevel}.`,
          })),
        ]);
      }
      if (completedResearch.length > 0) {
        set(eventLogAtom, (log) => [
          ...log,
          ...completedResearch.map((id) => ({
            timestamp: now,
            message: `Pesquisa concluída: ${RESEARCH_DEFINITIONS[id].name}.`,
          })),
        ]);
      }
      if (completedTraining.length > 0) {
        set(eventLogAtom, (log) => [
          ...log,
          ...completedTraining.map((e) => ({
            timestamp: now,
            message: `${UNIT_DEFINITIONS[e.unitId].name} treinado.`,
          })),
        ]);
      }
    }, [])
  );

  const applySpeedChange = useAtomCallback(
    useCallback((get, set, oldSpeed: number, newSpeed: number) => {
      const now = Date.now();
      const after = rescaleQueueForSpeedChange(get(gameStateAtom), now, oldSpeed, newSpeed);
      const afterTraining = rescaleTrainingQueue(after, now, oldSpeed, newSpeed);
      set(gameStateAtom, rescaleResearchQueue(afterTraining, now, oldSpeed, newSpeed));
    }, [])
  );

  useEffect(() => {
    const oldSpeed = prevSpeedRef.current;
    if (oldSpeed !== speed) {
      if (oldSpeed > 0 && speed > 0) applySpeedChange(oldSpeed, speed);
      prevSpeedRef.current = speed;
    }
  }, [speed, applySpeedChange]);

  useEffect(() => {
    if (speed === 0) return;
    const intervalId = setInterval(runTick, TICK_INTERVAL_MS / speed);
    return () => clearInterval(intervalId);
  }, [runTick, speed]);
}
