import { Plus } from 'lucide-react';
import { JsonLd } from '@/components/site/json-ld';
import { faqJsonLd } from '@/lib/site/seo';

export function FaqList({ items, withJsonLd = true }: { items: { id: string; question: string; answer: string }[]; withJsonLd?: boolean }) {
  if (!items.length) return null;
  return (
    <>
      <div className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <details key={item.id} className="group">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-left font-serif text-[1.3rem] leading-snug text-ink [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <Plus aria-hidden size={22} className="mt-1 shrink-0 text-gold-text transition-transform duration-200 group-open:rotate-45" />
            </summary>
            <p className="max-w-3xl pb-6 text-[1.02rem] leading-relaxed text-text">{item.answer}</p>
          </details>
        ))}
      </div>
      {withJsonLd ? <JsonLd data={faqJsonLd(items)} /> : null}
    </>
  );
}
