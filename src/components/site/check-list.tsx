import { Check } from 'lucide-react';

/** Lista de itens com o marcador padrão do site (`Check` em dourado legível). */
export function CheckList({ items, className = '' }: { items: string[]; className?: string }) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <Check aria-hidden size={18} strokeWidth={2.5} className="mt-[0.3em] shrink-0 text-gold-text" />
          {item}
        </li>
      ))}
    </ul>
  );
}
