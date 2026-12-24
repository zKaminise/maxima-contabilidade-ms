import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/staff';
import { DEFAULT_SETTINGS, type SiteSettings } from '@/lib/site/settings';
import { serverDb } from '@/lib/supabase/server';
import { AdminHeader } from '../../_components/ui';
import { FaqManager } from './faq-manager';
import { HeroForm } from './hero-form';
import { SettingsForm } from './settings-form';

export const instant = false;
export const metadata: Metadata = { title: 'Configurações' };

export default async function SettingsPage() {
  await requireAdmin();
  const db = await serverDb();
  const [{ data: rows }, { data: faq }] = await Promise.all([
    db.from('site_settings').select('key, value'),
    db.from('faq_items').select('*').order('context').order('sort_order'),
  ]);
  // Sem cache: o painel sempre mostra o valor atual do banco.
  const settings = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const row of rows ?? []) {
    const base = (DEFAULT_SETTINGS as Record<string, unknown>)[row.key];
    if (base === undefined) continue;
    settings[row.key] = Array.isArray(base) ? row.value : { ...(base as object), ...(row.value as object) };
  }
  return (
    <>
      <AdminHeader
        title="Configurações"
        description="Informações de contato e da empresa usadas em todo o site. As alterações aparecem no site logo depois de salvar."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <HeroForm settings={settings as SiteSettings} />
          <SettingsForm settings={settings as SiteSettings} />
        </div>
        <div>
          <FaqManager items={faq ?? []} />
        </div>
      </div>
    </>
  );
}
