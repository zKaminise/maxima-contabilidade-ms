import type { Metadata } from 'next';
import { getStaff } from '@/lib/auth/staff';
import { ContentEditor } from '../../_content/content-editor';
import { loadCategories, loadEditor } from '../../_content/load';

export const instant = false;
export const metadata: Metadata = { title: 'Editar artigo' };

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [initial, categories, staff] = await Promise.all([loadEditor('article', id), loadCategories('article'), getStaff()]);
  return <ContentEditor key={`${id}-${initial.version}`} initial={initial} categories={categories} isAdmin={staff?.role === 'admin'} />;
}
