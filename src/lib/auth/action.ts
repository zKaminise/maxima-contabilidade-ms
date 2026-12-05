import 'server-only';
import { ActionError } from '@/lib/auth/staff';

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string; code?: string };

type PgLikeError = { code?: string; message?: string; details?: string };

/** Traduz erros do banco para mensagens claras, sem expor detalhes internos. */
export function friendlyError(error: unknown): { error: string; code?: string } {
  if (error instanceof ActionError) return { error: error.message };
  const e = (error ?? {}) as PgLikeError;
  switch (e.code) {
    case '40001':
      return { error: 'Este conteúdo foi alterado em outra aba ou por outra pessoa. Recarregue a página para ver a versão atual.', code: 'conflict' };
    case '23505':
      return {
        error: /slug/.test(`${e.message} ${e.details}`)
          ? 'Já existe outro conteúdo com este endereço (slug). Escolha outro.'
          : 'Já existe um registro igual a este.',
        code: 'duplicate',
      };
    case '23514':
      return { error: 'Algum campo está fora do formato permitido. Confira os campos destacados e o tamanho dos textos.', code: 'check' };
    case '42501':
      return { error: 'Você não tem permissão para fazer isso.', code: 'forbidden' };
    case 'P0002':
      return { error: 'Conteúdo não encontrado. Ele pode ter sido excluído.', code: 'not_found' };
  }
  console.error('[admin action]', e.code, e.message);
  return { error: 'Não foi possível concluir. Tente de novo em instantes.' };
}

export async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    // redirect()/notFound() precisam continuar propagando.
    if (error && typeof error === 'object' && 'digest' in error && String((error as { digest: unknown }).digest).startsWith('NEXT_')) throw error;
    return { ok: false, ...friendlyError(error) };
  }
}
