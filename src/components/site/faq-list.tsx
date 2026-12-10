import { Plus } from 'lucide-react';
import { JsonLd } from '@/components/site/json-ld';
import { faqJsonLd } from '@/lib/site/seo';

export function FaqList({ items, withJsonLd = true }: { items: { id: string; question: string; answer: string }[]; withJsonLd?: boolean }) {
  if (!items.length) return null;
  return (
    <>
      <div className="divide-y divide-ink/15 border-b border-ink/15 border-t-[3px] border-t-ink">
        {items.map((item) => (
          <details key={item.id} className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-5 text-left font-display text-[1.15rem] leading-snug text-ink transition-colors hover:text-navy [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <span aria-hidden className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink text-ink transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-open:rotate-45 group-open:bg-sun group-open:border-sun"><Plus size={18} /></span>
            </summary>
            <p className="max-w-3xl pb-6 text-[1.0625rem] leading-relaxed text-text">{item.answer}</p>
          </details>
        ))}
      </div>
      {withJsonLd ? <JsonLd data={faqJsonLd(items)} /> : null}
    </>
  );
}
