import { useCallback } from 'react';
import { useAtomCallback } from 'jotai/utils';
import { RESEARCH_DEFINITIONS } from '@/config/research';
import { startResearch, type ResearchResult } from '@/features/game-engine/engine';
import type { ResearchId } from '@/features/game-engine/types';
import { eventLogAtom } from '@/store/eventLogAtom';
import { gameSpeedAtom, gameStateAtom } from '@/store/gameAtoms';

export function useResearch(): (id: ResearchId) => ResearchResult {
  return useAtomCallback(
    useCallback((get, set, id: ResearchId): ResearchResult => {
      const now = Date.now();
      const result = startResearch(get(gameStateAtom), id, now, get(gameSpeedAtom));
      if (result.success) {
        set(gameStateAtom, result.state);
        set(eventLogAtom, (log) => [
          ...log,
          { timestamp: now, message: `Pesquisa de ${RESEARCH_DEFINITIONS[id].name} iniciada.` },
        ]);
      }
      return result;
    }, [])
  );
}
