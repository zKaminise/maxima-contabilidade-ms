'use client';

import { useEffect } from 'react';
import { parseAuthHash } from '@/lib/auth/link';

/**
 * O link padrão de convite do Supabase volta para a página inicial com os dados de
 * acesso depois do "#". Encaminha para /auth/callback, que abre a sessão e leva ao painel.
 */
export function AuthHashForwarder() {
  useEffect(() => {
    if (parseAuthHash(window.location.hash)) window.location.replace(`/auth/callback${window.location.hash}`);
  }, []);
  return null;
}
