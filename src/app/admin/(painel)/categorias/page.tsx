import type { Metadata } from 'next';
import { getStaff } from '@/lib/auth/staff';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader } from '../../_components/ui';
import { CategoriesManager } from './categories-manager';

export const instant = false;
export const metadata: Metadata = { title: 'Categorias' };

export default async function CategoriesPage() {
  const db = await serverDb();
  const [{ data: categories }, { data: articles }, staff] = await Promise.all([
    db.from('categories').select('id, name, description').eq('content_type', 'article').order('sort_order').order('name'),
    db.from('articles').select('category_id').is('deleted_at', null).not('category_id', 'is', null),
    getStaff(),
  ]);
  const counts = new Map<string, number>();
  for (const a of articles ?? []) if (a.category_id) counts.set(a.category_id, (counts.get(a.category_id) ?? 0) + 1);
  const items = (categories ?? []).map((c) => ({ id: c.id, name: c.name, description: c.description, articles: counts.get(c.id) ?? 0 }));
  return (
    <>
      <AdminHeader title="Categorias do blog" description="Usadas para organizar os artigos e filtrar a lista do blog no site." />
      <CategoriesManager items={items} isAdmin={staff?.role === 'admin'} />
    </>
  );
}
