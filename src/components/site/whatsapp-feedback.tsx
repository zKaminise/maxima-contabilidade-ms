'use client';

import { useEffect } from 'react';

/**
 * Confirma o clique nos links do WhatsApp: o botão mostra um check por alguns segundos enquanto o WhatsApp abre em
 * outra aba. Só marca o elemento (data-sent); o visual fica no CSS.
 */
export function WhatsappFeedback() {
  useEffect(() => {
    const timers = new Map<Element, number>();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href^="https://wa.me/"]');
      if (!link) return;
      link.setAttribute('data-sent', '');
      window.clearTimeout(timers.get(link));
      timers.set(
        link,
        window.setTimeout(() => {
          link.removeAttribute('data-sent');
          timers.delete(link);
        }, 2600),
      );
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);
  return null;
}
