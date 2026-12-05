import type { ContentStatus } from '@/types/database';

const STATUS_LABEL: Record<ContentStatus, string> = { draft: 'Rascunho', published: 'Publicado', archived: 'Arquivado' };

export function StatusBadge({ status, scheduled }: { status: ContentStatus; scheduled?: boolean }) {
  const label = scheduled ? 'Agendado' : STATUS_LABEL[status];
  const tone = scheduled
    ? 'bg-warning-bg text-gold-text'
    : status === 'published'
      ? 'bg-success-bg text-success'
      : status === 'archived'
        ? 'bg-line text-muted'
        : 'bg-lilac text-ink';
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}>{label}</span>;
}
