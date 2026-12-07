import { atomWithStorage, createJSONStorage } from 'jotai/utils';
import { createInitialGameState } from '@/features/game-engine/engine';
import type { GameState } from '@/features/game-engine/types';
import { STORAGE_KEY, loadGameState } from './saveStorage';

const safeGameStorage = createJSONStorage<GameState>(() => localStorage, {
  reviver: (_key: string, value: unknown) => value,
});

export const gameStateAtom = atomWithStorage<GameState>(
  STORAGE_KEY,
  createInitialGameState(),
  {
    ...safeGameStorage,
    getItem: (_key, initialValue) => {
      try {
        return loadGameState(localStorage) ?? initialValue;
      } catch {
        return initialValue;
      }
    },
  },
  { getOnInit: true }
);
