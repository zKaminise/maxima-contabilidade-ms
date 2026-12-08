/**
 * Regras da senha do painel. Além do tamanho, recusa o que um invasor testa primeiro:
 * o nome da empresa com o ano, "senha", "admin", sequências de teclado
 * e o próprio e-mail. Troca de letras por símbolos (M@xima, Max1ma) não engana a regra.
 */
const COMMON_PARTS = ['maxima', 'contabil', 'senha', 'password', 'admin', 'qwert', 'asdfg', '123456', 'abcdef'];

const LEET: Record<string, string> = { '@': 'a', '4': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '$': 's', '5': 's', '7': 't' };

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[@4310!$57]/g, (c) => LEET[c] ?? c);
}

export const PASSWORD_HINT =
  'Use pelo menos 12 caracteres, com letras e números. Não use o nome da empresa, o seu e-mail, “senha”, “admin” ' +
  'nem sequências como 123456. O mais seguro é uma senha gerada pelo gerenciador de senhas do navegador.';

/** Devolve o motivo da recusa, ou null se a senha serve. */
export function passwordProblem(password: string, email = ''): string | null {
  if (password.length < 12) return 'A senha precisa ter pelo menos 12 caracteres.';
  if (password.length > 128) return 'Senha muito longa.';
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) return 'Use letras e números na senha.';
  const plain = normalize(password);
  // Sequências de dígitos são checadas no texto original: a troca de símbolos transformaria 123456 em "iz3456".
  if (COMMON_PARTS.some((part) => plain.includes(part) || password.includes(part))) {
    return 'Essa senha é fácil de adivinhar: não use o nome da empresa, “senha”, “admin” nem sequências como 123456.';
  }
  const local = normalize(email.split('@')[0] ?? '').replace(/[^a-z0-9]/g, '');
  if (local.length >= 4 && plain.replace(/[^a-z0-9]/g, '').includes(local)) return 'Não use o seu e-mail na senha.';
  if (/(.)\1{3,}/.test(password)) return 'Evite repetir o mesmo caractere quatro vezes ou mais seguidas.';
  return null;
}
