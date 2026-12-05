import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { RESEARCH_DEFINITIONS } from '@/config/research';
import { RESOURCE_KINDS, type ResearchStatus } from '@/features/game-engine/engine';
import type { ResearchDefinition, ResearchQueueEntry } from '@/features/game-engine/types';
import { TimedProgress } from '@/features/game/components/TimedProgress';
import { formatResourceAmount } from '@/features/game/resourceNames';
import { formatDuration } from '@/lib/format';

interface ResearchCardProps {
  def: ResearchDefinition;
  status: ResearchStatus;
  activeEntry: ResearchQueueEntry | null;
  onResearch: () => void;
}

function lockReason(def: ResearchDefinition, status: ResearchStatus): string | null {
  if (status === 'prefeitura_level') return `Requer Prefeitura nível ${def.tier}`;
  if (status === 'missing_requirements')
    return `Requer ${def.requires.map((id) => RESEARCH_DEFINITIONS[id].name).join(' e ')}`;
  return null;
}

export function ResearchCard({ def, status, activeEntry, onResearch }: ResearchCardProps) {
  const reason = lockReason(def, status);
  const costKinds = RESOURCE_KINDS.filter((kind) => def.cost[kind] > 0);

  return (
    <li>
      <Card
        data-testid={`research-card-${def.id}`}
        data-status={status}
        className="h-full gap-3 p-5"
      >
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-lg">{def.name}</CardTitle>
            {status === 'completed' && <Badge tone="success">concluída</Badge>}
            {status === 'in_progress' && <Badge tone="accent">pesquisando</Badge>}
            {reason && <Badge>bloqueada</Badge>}
          </div>
          <CardDescription className="text-sm">{def.description}</CardDescription>
        </CardHeader>
        {status !== 'completed' && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-mono-sm text-ink-soft">
            {costKinds.map((kind) => (
              <li key={kind}>{formatResourceAmount(kind, def.cost[kind])}</li>
            ))}
            <li>{formatDuration(def.researchSeconds)}</li>
          </ul>
        )}
        <CardFooter className="mt-auto">
          {activeEntry ? (
            <div className="w-full">
              <TimedProgress
                label="Pesquisando"
                startedAt={activeEntry.startedAt}
                completesAt={activeEntry.completesAt}
              />
            </div>
          ) : reason ? (
            <p className="text-sm text-ink-soft">{reason}</p>
          ) : status !== 'completed' ? (
            <Button
              size="sm"
              data-testid={`research-card-${def.id}-start`}
              disabled={status !== 'available'}
              onClick={onResearch}
            >
              Pesquisar
            </Button>
          ) : null}
        </CardFooter>
      </Card>
    </li>
  );
}
