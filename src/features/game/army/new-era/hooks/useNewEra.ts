import { useCallback } from 'react';
import { useAtomValue } from 'jotai';
import { useAtomCallback } from 'jotai/utils';
import { canStartNewEra, formatEra, startNewEra } from '@/features/game-engine/prestige';
import { eventLogAtom } from '@/store/eventLogAtom';
import { gameStateAtom } from '@/store/gameAtoms';

export function useNewEra() {
  const state = useAtomValue(gameStateAtom);

  const begin = useAtomCallback(
    useCallback((get, set) => {
      const now = Date.now();
      const next = startNewEra(get(gameStateAtom), now);
      if (!next) return;
      set(gameStateAtom, next);
      set(eventLogAtom, (log) => [
        ...log,
        {
          timestamp: now,
          message: `Começou a ${formatEra(next.era)}. O reino recomeça mais forte.`,
        },
      ]);
    }, [])
  );

  return { available: canStartNewEra(state), era: state.era, begin };
}
