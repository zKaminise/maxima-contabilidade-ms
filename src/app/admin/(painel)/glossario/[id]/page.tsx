import type { Metadata } from 'next';
import { getStaff } from '@/lib/auth/staff';
import { ContentEditor } from '../../_content/content-editor';
import { loadEditor } from '../../_content/load';

export const instant = false;
export const metadata: Metadata = { title: 'Editar termo' };

export default async function EditTermPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [initial, staff] = await Promise.all([loadEditor('glossary_term', id), getStaff()]);
  return <ContentEditor key={`${id}-${initial.version}`} initial={initial} categories={[]} isAdmin={staff?.role === 'admin'} />;
}
