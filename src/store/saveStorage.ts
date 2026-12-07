import { createInitialGameState, safeParseGameState } from '@/features/game-engine/engine';
import type { GameState } from '@/features/game-engine/types';

export const STORAGE_KEY = 'galadur-state';
/** Guarda a chave do backup quando um save não pôde ser lido, para avisar o jogador uma vez. */
export const RECOVERY_KEY = 'galadur-save-recuperado';

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Lê o jogo salvo. Um save que não passa na validação não é descartado: vai para
 * `galadur-state-backup-<data>` e o jogo recomeça, com o aviso marcado em RECOVERY_KEY.
 * Retorna null quando não há save.
 */
export function loadGameState(
  storage: KeyValueStorage,
  now: number = Date.now()
): GameState | null {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return null;

  const valid = parseSave(raw);
  if (valid) return valid;

  const backupKey = `${STORAGE_KEY}-backup-${new Date(now).toISOString()}`;
  try {
    storage.setItem(backupKey, raw);
    storage.setItem(RECOVERY_KEY, backupKey);
  } catch {
    // Sem espaço no navegador: segue com o jogo novo mesmo assim.
  }
  return createInitialGameState(now);
}

/** Chave do backup a avisar, se houver; o aviso só aparece uma vez. */
export function takeRecoveryNotice(storage: KeyValueStorage): string | null {
  const backupKey = storage.getItem(RECOVERY_KEY);
  if (backupKey !== null) storage.removeItem(RECOVERY_KEY);
  return backupKey;
}

/** Valida um save em texto (o que está no navegador ou um arquivo importado). */
export function parseSave(text: string): GameState | null {
  try {
    return safeParseGameState(JSON.parse(text));
  } catch {
    return null;
  }
}

export function serializeSave(state: GameState): string {
  return JSON.stringify(state);
}

export function saveFileName(now: number = Date.now()): string {
  return `galadur-save-${new Date(now).toISOString().slice(0, 10)}.json`;
}
