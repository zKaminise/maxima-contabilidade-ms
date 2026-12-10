/**
 * Treliça de cobogó: blocos de concreto com a abertura em forma de infinito, o mesmo traço duplo do logotipo.
 * É a assinatura visual do site. Use só onde há luz ou ação (abertura da home, faixa de contato, cabeçalho das
 * páginas internas), nunca como papel de parede.
 *
 * `sweep` acende as aberturas da direita para a esquerda, uma vez, como o sol atravessando o brise. Sem JavaScript
 * e com movimento reduzido, a treliça fica parada e inteira.
 */
const M = 72;

// Bloco: quadrado com duas aberturas circulares que se tocam (o infinito), recortadas por evenodd.
const BLOCK = `M0 0H${M}V${M}H0Z M8 36a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z M36 36a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z`;

export function Cobogo({
  name,
  cols,
  rows,
  className = '',
  sweep = false,
  tone = 'shade',
}: {
  /** Identificador único na página (os blocos do SVG são reaproveitados por id). */
  name: string;
  cols: number;
  rows: number;
  className?: string;
  sweep?: boolean;
  tone?: 'shade' | 'ink';
}) {
  const fill = tone === 'shade' ? 'var(--shade)' : 'var(--ink)';
  const cells: { x: number; y: number; delay: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // A luz entra pela direita e atravessa a treliça; cada linha atrasa um pouco, como um raio inclinado.
      cells.push({ x: c * M, y: r * M, delay: (cols - 1 - c) * 85 + r * 22 });
    }
  }
  const id = `cobogo-${name}`;
  return (
    <svg
      aria-hidden
      focusable="false"
      className={`cobogo ${className}`.trim()}
      data-sweep={sweep ? '' : undefined}
      viewBox={`0 0 ${cols * M} ${rows * M}`}
      preserveAspectRatio="xMinYMin slice"
    >
      <defs>
        <g id={`${id}-block`}>
          <path d={BLOCK} fill={fill} fillRule="evenodd" />
          {/* Aro duplo dourado: o traço do infinito do logotipo. */}
          <g fill="none" stroke="var(--gold)">
            <circle cx="22" cy="36" r="14" strokeWidth="1.6" />
            <circle cx="50" cy="36" r="14" strokeWidth="1.6" />
            <circle cx="22" cy="36" r="10" strokeWidth="0.8" opacity="0.7" />
            <circle cx="50" cy="36" r="10" strokeWidth="0.8" opacity="0.7" />
          </g>
        </g>
        <g id={`${id}-light`}>
          <circle cx="22" cy="36" r="14" />
          <circle cx="50" cy="36" r="14" />
        </g>
      </defs>
      {cells.map((cell) => (
        <use key={`b${cell.x}-${cell.y}`} href={`#${id}-block`} x={cell.x} y={cell.y} />
      ))}
      {sweep
        ? cells.map((cell) => (
            <use
              key={`l${cell.x}-${cell.y}`}
              href={`#${id}-light`}
              x={cell.x}
              y={cell.y}
              className="cobogo-light"
              style={{ ['--d' as string]: `${cell.delay}ms` }}
            />
          ))
        : null}
    </svg>
  );
}

/** Manchas de luz dourada projetadas pela treliça no chão de concreto. Decorativas. */
export function SunLight({ className = '' }: { className?: string }) {
  return <span aria-hidden className={`sun-light ${className}`.trim()} />;
}
