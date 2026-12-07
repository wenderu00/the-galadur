import { describe, expect, test } from 'vitest';
import { createInitialGameState } from '@/features/game-engine/engine';
import {
  RECOVERY_KEY,
  STORAGE_KEY,
  loadGameState,
  parseSave,
  saveFileName,
  serializeSave,
  takeRecoveryNotice,
  type KeyValueStorage,
} from './saveStorage';

const NOW = Date.UTC(2026, 11, 7, 12, 0, 0);

function memoryStorage(
  initial: Record<string, string> = {}
): KeyValueStorage & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe('loadGameState', () => {
  test('sem save, retorna null', () => {
    expect(loadGameState(memoryStorage(), NOW)).toBeNull();
  });

  test('save válido volta como estava, sem backup', () => {
    const state = createInitialGameState(NOW - 5000);
    const storage = memoryStorage({ [STORAGE_KEY]: serializeSave(state) });
    expect(loadGameState(storage, NOW)).toEqual(state);
    expect(storage.data.size).toBe(1);
  });

  test.each([
    ['JSON quebrado', '{"version": 3, "resou'],
    ['versão desconhecida', JSON.stringify({ version: 999 })],
    ['formato errado', JSON.stringify(['não', 'é', 'um', 'jogo'])],
  ])('%s: guarda uma cópia, marca o aviso e começa um jogo novo', (_caso, raw) => {
    const storage = memoryStorage({ [STORAGE_KEY]: raw });
    const state = loadGameState(storage, NOW);

    expect(state).toEqual(createInitialGameState(NOW));
    const backupKey = `${STORAGE_KEY}-backup-2026-12-07T12:00:00.000Z`;
    expect(storage.data.get(backupKey)).toBe(raw);
    expect(storage.data.get(RECOVERY_KEY)).toBe(backupKey);
  });

  test('sem espaço para o backup, ainda abre o jogo', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: 'lixo' });
    storage.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    expect(loadGameState(storage, NOW)).toEqual(createInitialGameState(NOW));
  });
});

describe('takeRecoveryNotice', () => {
  test('avisa uma vez só', () => {
    const storage = memoryStorage({ [RECOVERY_KEY]: 'galadur-state-backup-x' });
    expect(takeRecoveryNotice(storage)).toBe('galadur-state-backup-x');
    expect(takeRecoveryNotice(storage)).toBeNull();
  });
});

describe('exportar e importar', () => {
  test('o arquivo exportado volta igual na importação', () => {
    const state = createInitialGameState(NOW);
    expect(parseSave(serializeSave(state))).toEqual(state);
  });

  test('arquivo que não é save é recusado', () => {
    expect(parseSave('olá')).toBeNull();
    expect(parseSave(JSON.stringify({ version: 999 }))).toBeNull();
  });

  test('nome do arquivo leva a data', () => {
    expect(saveFileName(NOW)).toBe('galadur-save-2026-12-07.json');
  });
});
