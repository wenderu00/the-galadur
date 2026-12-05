import { useAtomValue } from 'jotai';
import { PageHeader } from '@/components/ui/page-header';
import { ALL_RESEARCH_IDS, RESEARCH_BRANCHES, RESEARCH_DEFINITIONS } from '@/config/research';
import { getResearchStatus } from '@/features/game-engine/engine';
import { PanelSection } from '@/features/game/components/PanelSection';
import { gameStateAtom } from '@/store/gameAtoms';
import { ResearchCard } from './components/ResearchCard';
import { useResearch } from './hooks/useResearch';

export function ResearchPage() {
  const state = useAtomValue(gameStateAtom);
  const research = useResearch();

  return (
    <section data-testid="research-page" className="flex flex-col gap-8">
      <PageHeader
        title="Pesquisa"
        description="Uma pesquisa por vez. A Prefeitura libera cada camada: nível 1, 2 e 3. As pesquisas recomeçam a cada Nova Era."
      />
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
        {RESEARCH_BRANCHES.map((branch) => (
          <PanelSection key={branch.id} title={branch.name}>
            <ul className="flex flex-col gap-4">
              {ALL_RESEARCH_IDS.filter((id) => RESEARCH_DEFINITIONS[id].branch === branch.id)
                .sort((a, b) => RESEARCH_DEFINITIONS[a].tier - RESEARCH_DEFINITIONS[b].tier)
                .map((id) => (
                  <ResearchCard
                    key={id}
                    def={RESEARCH_DEFINITIONS[id]}
                    status={getResearchStatus(state, id)}
                    activeEntry={state.research.queue.find((e) => e.researchId === id) ?? null}
                    onResearch={() => research(id)}
                  />
                ))}
            </ul>
          </PanelSection>
        ))}
      </div>
    </section>
  );
}
