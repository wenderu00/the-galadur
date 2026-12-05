import { atom } from 'jotai';

export type ActivePage = 'cidade' | 'exercito' | 'pesquisa';

export const activePageAtom = atom<ActivePage>('cidade');
