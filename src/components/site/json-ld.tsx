import { serializeJsonLd } from '@/lib/site/json-ld';

/** Dados estruturados (schema.org) para o Google e assistentes de IA. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
