import type { Metadata } from 'next';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader } from '../../_components/ui';
import { LinksManager } from './links-manager';

export const instant = false;
export const metadata: Metadata = { title: 'Links úteis' };

export default async function LinksPage() {
  const db = await serverDb();
  const { data } = await db.from('useful_links').select('*').order('group_name').order('sort_order').order('title');
  return (
    <>
      <AdminHeader
        title="Links úteis"
        description="Links de órgãos públicos, certidões e conselhos regionais exibidos na página Links úteis. Links ocultos continuam salvos, mas não aparecem no site."
      />
      <LinksManager items={data ?? []} />
    </>
  );
}
