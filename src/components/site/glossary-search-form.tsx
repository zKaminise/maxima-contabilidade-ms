import { Search } from 'lucide-react';

/** Busca do glossário: formulário GET simples, funciona sem JavaScript. */
export function GlossarySearchForm({
  defaultValue,
  className,
  tone = 'light',
  letter,
}: {
  defaultValue?: string;
  className?: string;
  tone?: 'light' | 'navy';
  letter?: string;
}) {
  return (
    <form action="/glossario" method="get" role="search" className={className}>
      <label htmlFor={`busca-glossario-${tone}`} className={tone === 'navy' ? 'text-sm font-medium text-on-navy' : 'text-sm font-medium text-ink'}>
        Buscar um termo
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id={`busca-glossario-${tone}`}
          name="busca"
          type="search"
          defaultValue={defaultValue}
          placeholder="Ex.: pró-labore, DAS, balanço"
          autoComplete="off"
          enterKeyHint="search"
          maxLength={80}
          className="field min-w-0 flex-1"
        />
        {letter ? <input type="hidden" name="letra" value={letter} /> : null}
        <button type="submit" className={tone === 'navy' ? 'btn btn-primary' : 'btn btn-ink'}>
          <Search aria-hidden size={18} />
          <span className="max-sm:sr-only">Buscar</span>
        </button>
      </div>
    </form>
  );
}
