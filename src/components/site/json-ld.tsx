/**
 * Dados estruturados (schema.org). O JSON é serializado com `<`, `>` e `&`
 * escapados, o que impede fechar a tag <script> a partir do conteúdo.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, '\u003c').replace(/>/g, '\u003e').replace(/&/g, '\u0026');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
