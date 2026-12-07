import { PanelSection } from '@/features/game/components/PanelSection';

export function PrivacyNotice() {
  return (
    <PanelSection title="Privacidade">
      <div data-testid="privacy-notice" className="flex flex-col gap-2 text-sm text-ink-soft">
        <p>O jogo não usa cookies e não tem contas. O progresso fica salvo só neste navegador.</p>
        <p>
          Para entender como o jogo é usado, o site usa o Microsoft Clarity, que registra cliques,
          rolagem e uma gravação da navegação. Esses dados vão para a Microsoft.
        </p>
      </div>
    </PanelSection>
  );
}
