import 'server-only';
import { createHash, createHmac } from 'node:crypto';

/**
 * Segredo que autoriza o robô a gravar no banco. Sai da própria ANTHROPIC_API_KEY, para
 * haver uma única chave a configurar. É de mão única: nem o segredo nem o hash gravado no
 * banco revelam a chave. Se a chave mudar, basta salvar as regras de novo no painel.
 */
export function robotSecret(): string | null {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  return key ? createHmac('sha256', key).update('maxima:robo-do-blog:v1').digest('hex') : null;
}

export function robotSecretHash(): string | null {
  const secret = robotSecret();
  return secret ? createHash('sha256').update(secret).digest('hex') : null;
}
