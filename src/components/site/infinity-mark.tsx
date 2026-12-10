/** O infinito de traço duplo do logotipo, em tamanho de marcador (listas de fatos e serviços). */
export function InfinityMark({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden focusable="false" viewBox="0 0 56 28" className={`h-3.5 w-7 shrink-0 ${className}`.trim()}>
      <g fill="none" stroke="currentColor">
        <circle cx="14" cy="14" r="11" strokeWidth="2.4" />
        <circle cx="42" cy="14" r="11" strokeWidth="2.4" />
        <circle cx="14" cy="14" r="6.5" strokeWidth="1.4" opacity="0.75" />
        <circle cx="42" cy="14" r="6.5" strokeWidth="1.4" opacity="0.75" />
      </g>
    </svg>
  );
}
