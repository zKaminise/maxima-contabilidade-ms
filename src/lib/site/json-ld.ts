/**
 * Transforma os dados em texto seguro para ficar dentro de <script>. Troca `<`, `>`, `&`
 * e os separadores de linha U+2028/U+2029 pelas sequências `\uXXXX` (seis caracteres),
 * que o JSON lê como o mesmo caractere. Assim nenhum título ou texto vindo do banco
 * consegue fechar a tag com `</script>` e injetar código na página.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}
