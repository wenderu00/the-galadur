import type {
  ResearchBranch,
  ResearchDefinition,
  ResearchId,
  ResourceAmount,
} from '@/features/game-engine/types';

export type { ResearchDefinition };

// Custos por camada cabem no armazenamento do Castelo do mesmo nível (200 / 500 / 1500).
const TIER_COST: Record<1 | 2 | 3, ResourceAmount> = {
  1: { wood: 120, stone: 80, food: 60, gold: 20 },
  2: { wood: 300, stone: 250, food: 150, gold: 80 },
  3: { wood: 800, stone: 700, food: 400, gold: 250 },
};

const TIER_SECONDS: Record<1 | 2 | 3, number> = { 1: 90, 2: 240, 3: 600 };

function research(def: Omit<ResearchDefinition, 'cost' | 'researchSeconds'>): ResearchDefinition {
  return { ...def, cost: TIER_COST[def.tier], researchSeconds: TIER_SECONDS[def.tier] };
}

export const RESEARCH_DEFINITIONS: Record<ResearchId, ResearchDefinition> = {
  'crop-rotation': research({
    id: 'crop-rotation',
    name: 'Rotação de culturas',
    description: 'Alternar o plantio descansa a terra. Comida +25%.',
    branch: 'economia',
    tier: 1,
    requires: [],
    effects: { production: { food: 0.25 } },
  }),
  'water-sawmill': research({
    id: 'water-sawmill',
    name: 'Serraria hidráulica',
    description: 'A roda d’água move as serras. Madeira +25%.',
    branch: 'economia',
    tier: 1,
    requires: [],
    effects: { production: { wood: 0.25 } },
  }),
  'iron-tools': research({
    id: 'iron-tools',
    name: 'Ferramentas de ferro',
    description: 'Picaretas de ferro rendem mais na mina. Pedra +25%.',
    branch: 'economia',
    tier: 2,
    requires: ['water-sawmill'],
    effects: { production: { stone: 0.25 } },
  }),
  coinage: research({
    id: 'coinage',
    name: 'Cunhagem',
    description: 'Moedas próprias facilitam o comércio e os impostos. Ouro +25%.',
    branch: 'economia',
    tier: 3,
    requires: ['iron-tools', 'crop-rotation'],
    effects: { production: { gold: 0.25 } },
  }),
  scaffolding: research({
    id: 'scaffolding',
    name: 'Andaimes',
    description: 'Obras mais altas sem desmontar nada. Construção 15% mais rápida.',
    branch: 'construcao',
    tier: 1,
    requires: [],
    effects: { construction: 0.15 },
  }),
  granaries: research({
    id: 'granaries',
    name: 'Celeiros',
    description: 'Depósitos maiores para tudo o que o reino produz. Armazenamento +30%.',
    branch: 'construcao',
    tier: 2,
    requires: ['scaffolding'],
    effects: { storage: 0.3 },
  }),
  engineering: research({
    id: 'engineering',
    name: 'Engenharia',
    description: 'Guindastes e plantas de obra. Construção mais 15% mais rápida.',
    branch: 'construcao',
    tier: 3,
    requires: ['granaries'],
    effects: { construction: 0.15 },
  }),
  formation: research({
    id: 'formation',
    name: 'Formação',
    description: 'Treino em fileiras, com instrutores. Treinamento 20% mais rápido.',
    branch: 'militar',
    tier: 1,
    requires: [],
    effects: { training: 0.2 },
  }),
  'tempered-steel': research({
    id: 'tempered-steel',
    name: 'Aço temperado',
    description: 'Lâminas que não quebram no primeiro golpe. Poder do exército +20%.',
    branch: 'militar',
    tier: 2,
    requires: ['formation'],
    effects: { armyPower: 0.2 },
  }),
  strategy: research({
    id: 'strategy',
    name: 'Estratégia',
    description: 'Batedores e mapas antes de cada ataque. Poder do exército +30%.',
    branch: 'militar',
    tier: 3,
    requires: ['tempered-steel'],
    effects: { armyPower: 0.3 },
  }),
};

export const ALL_RESEARCH_IDS = Object.keys(RESEARCH_DEFINITIONS) as ResearchId[];

export const RESEARCH_BRANCHES: { id: ResearchBranch; name: string }[] = [
  { id: 'economia', name: 'Economia' },
  { id: 'construcao', name: 'Construção' },
  { id: 'militar', name: 'Militar' },
];
