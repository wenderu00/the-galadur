import { atom } from 'jotai';

export type ActivePage = 'cidade' | 'exercito' | 'pesquisa' | 'configuracoes';

export const activePageAtom = atom<ActivePage>('cidade');
