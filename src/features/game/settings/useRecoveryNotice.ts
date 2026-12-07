import { useEffect } from 'react';
import { toast } from '@/components/ui/toast';
import { saveFileName, takeRecoveryNotice } from '@/store/saveStorage';
import { downloadText } from './download';

/** Avisa, uma vez, que o save não pôde ser lido e que uma cópia ficou guardada. */
export function useRecoveryNotice() {
  useEffect(() => {
    const backupKey = takeRecoveryNotice(localStorage);
    if (!backupKey) return;
    const backup = localStorage.getItem(backupKey);
    toast({
      tone: 'warning',
      title: 'Não foi possível carregar o seu jogo',
      description: 'Um jogo novo começou. O save antigo ficou guardado neste navegador.',
      duration: 20000,
      action: backup
        ? {
            label: 'Baixar a cópia',
            altText: 'Baixar a cópia do save antigo',
            onClick: () =>
              downloadText(saveFileName().replace('.json', '-recuperado.json'), backup),
          }
        : undefined,
    });
  }, []);
}
