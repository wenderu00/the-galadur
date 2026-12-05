import { useState } from 'react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ERA_ARMY_POWER_BONUS, ERA_PRODUCTION_BONUS } from '@/features/game-engine/modifiers';
import { ERA_ENEMY_POWER_GROWTH, formatEra } from '@/features/game-engine/prestige';
import { useNewEra } from '../hooks/useNewEra';

const pct = (fraction: number) => `${Math.round(fraction * 100)}%`;

export function NewEraCard() {
  const { available, era, begin } = useNewEra();
  const [confirming, setConfirming] = useState(false);
  if (!available) return null;

  const next = era + 1;

  return (
    <>
      <Alert
        tone="success"
        title="O Exército Imperial caiu"
        data-testid="new-era-card"
        action={
          <Button size="sm" data-testid="new-era-open" onClick={() => setConfirming(true)}>
            Começar a {formatEra(next)}
          </Button>
        }
      >
        Comece uma Nova Era: o reino recomeça do zero, mas com bônus permanentes.
      </Alert>
      {confirming && (
        <Dialog open onOpenChange={(open) => !open && setConfirming(false)}>
          <DialogContent size="sm" closeLabel="Cancelar">
            <DialogHeader>
              <DialogTitle>Começar a {formatEra(next)}?</DialogTitle>
              <DialogDescription>
                Edifícios, recursos, tropas, pesquisas e inimigos vencidos voltam ao início.
              </DialogDescription>
            </DialogHeader>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
              <li>Produção +{pct(next * ERA_PRODUCTION_BONUS)} em todos os recursos.</li>
              <li>Poder do exército +{pct(next * ERA_ARMY_POWER_BONUS)}.</li>
              <li>
                Inimigos {String(ERA_ENEMY_POWER_GROWTH).replace('.', ',')}× mais fortes que na era
                anterior, com mais saque.
              </li>
            </ul>
            <DialogFooter>
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Cancelar
              </Button>
              <Button
                data-testid="new-era-confirm"
                onClick={() => {
                  begin();
                  setConfirming(false);
                }}
              >
                Começar a {formatEra(next)}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
