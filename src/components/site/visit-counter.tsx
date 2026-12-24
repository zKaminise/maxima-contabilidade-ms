'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { visitOrigin, type VisitKind } from '@/lib/site/visits';

function send(kind: VisitKind, detail: string) {
  void fetch('/api/contar', { method: 'POST', body: JSON.stringify({ kind, detail }), keepalive: true }).catch(() => undefined);
}

/**
 * Conta páginas abertas e cliques no WhatsApp e no telefone. Sem cookie: o navegador só guarda, até a aba fechar,
 * um aviso de que esta visita já foi contada.
 */
export function VisitCounter() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      if (!sessionStorage.getItem('visita')) {
        sessionStorage.setItem('visita', '1');
        send('visita', visitOrigin(document.referrer, location.hostname));
      }
    } catch {
      // Navegador sem armazenamento: conta só as páginas.
    }
    send('pagina', pathname);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a');
      const href = link?.getAttribute('href') ?? '';
      if (href.startsWith('https://wa.me/')) send('whatsapp', location.pathname);
      else if (href.startsWith('tel:')) send('telefone', location.pathname);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
