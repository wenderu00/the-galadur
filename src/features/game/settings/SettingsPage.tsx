import { useRef, useState } from 'react';
import { useAtom } from 'jotai';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PageHeader } from '@/components/ui/page-header';
import { toast } from '@/components/ui/toast';
import { createInitialGameState } from '@/features/game-engine/engine';
import { PanelSection } from '@/features/game/components/PanelSection';
import { gameStateAtom } from '@/store/gameAtoms';
import { parseSave, saveFileName, serializeSave } from '@/store/saveStorage';
import { downloadText } from './download';
import { PrivacyNotice } from './PrivacyNotice';

export function SettingsPage() {
  const [state, setState] = useAtom(gameStateAtom);
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  async function importFile(file: File) {
    const imported = parseSave(await file.text());
    if (!imported) {
      toast({
        tone: 'danger',
        title: 'Arquivo não reconhecido',
        description: 'Escolha um arquivo exportado pelo Galadur.',
      });
      return;
    }
    setState(imported);
    toast({ tone: 'success', title: 'Jogo importado' });
  }

  return (
    <section data-testid="settings-page" className="flex flex-col gap-8">
      <PageHeader
        title="Configurações"
        description="O jogo fica salvo só neste navegador. Exporte para guardar uma cópia ou para continuar em outro aparelho."
      />
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2">
        <PanelSection title="Jogo salvo">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              data-testid="export-save"
              onClick={() => downloadText(saveFileName(), serializeSave(state))}
            >
              <Download aria-hidden="true" /> Exportar
            </Button>
            <Button
              variant="secondary"
              data-testid="import-save"
              onClick={() => fileInput.current?.click()}
            >
              <Upload aria-hidden="true" /> Importar
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              data-testid="import-save-input"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void importFile(file);
              }}
            />
          </div>
          <p className="text-sm text-ink-soft">Importar substitui o jogo atual pelo do arquivo.</p>
        </PanelSection>
        <PanelSection title="Recomeçar">
          <p className="text-sm text-ink-soft">
            Apaga o progresso deste navegador e começa do zero, sem os bônus de Nova Era. Exporte
            antes se quiser guardar.
          </p>
          <div>
            <Button variant="danger" data-testid="reset-save" onClick={() => setConfirmReset(true)}>
              <RotateCcw aria-hidden="true" /> Recomeçar do zero
            </Button>
          </div>
        </PanelSection>
        <PrivacyNotice />
      </div>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Recomeçar do zero?</DialogTitle>
            <DialogDescription>
              Todo o progresso deste navegador será apagado. Não dá para desfazer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancelar</Button>
            </DialogClose>
            <Button
              variant="danger"
              data-testid="confirm-reset"
              onClick={() => {
                setState(createInitialGameState());
                setConfirmReset(false);
                toast({ title: 'Jogo recomeçado' });
              }}
            >
              Apagar e recomeçar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
