'use client';

import { useEffect, useRef } from 'react';
import { destinationAfterLink, LINK_ERROR_PATH, parseAuthHash } from '@/lib/auth/link';
import { browserDb } from '@/lib/supabase/browser';

/** Abre a sessão com os dados do "#" e segue para o painel (ou para o login, se o link não valer). */
export function OpenSessionFromLink() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const result = parseAuthHash(window.location.hash);
    // Tira os dados de acesso da barra de endereço e do histórico antes de qualquer outra coisa.
    // Também evita que o cliente do Supabase, criado logo abaixo, tente ler o "#" por conta própria.
    window.history.replaceState(null, '', window.location.pathname);

    if (result?.kind !== 'session') {
      window.location.replace(LINK_ERROR_PATH);
      return;
    }

    // setSession confere o token no Supabase antes de gravar a sessão nos cookies.
    browserDb()
      .auth.setSession({ access_token: result.accessToken, refresh_token: result.refreshToken })
      .then(({ error }) => window.location.replace(error ? LINK_ERROR_PATH : destinationAfterLink(result.type)))
      .catch(() => window.location.replace(LINK_ERROR_PATH));
  }, []);

  return null;
}
