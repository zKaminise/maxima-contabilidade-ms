'use client';

import { useState, useTransition, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import type { SiteSettings } from '@/lib/site/settings';
import { saveSettingAction, type SettingKey } from './actions';

const DAYS = [
  { value: 'Monday', label: 'Seg' },
  { value: 'Tuesday', label: 'Ter' },
  { value: 'Wednesday', label: 'Qua' },
  { value: 'Thursday', label: 'Qui' },
  { value: 'Friday', label: 'Sex' },
  { value: 'Saturday', label: 'Sáb' },
  { value: 'Sunday', label: 'Dom' },
] as const;

export function Section<T>({ settingKey, title, description, initial, children }: { settingKey: SettingKey; title: string; description?: string; initial: T; children: (value: T, set: (v: T) => void) => ReactNode }) {
  const [value, setValue] = useState<T>(initial);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const save = () =>
    start(async () => {
      const r = await saveSettingAction(settingKey, value);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setError(null);
      setDirty(false);
      toast.success(`${title}: salvo. O site é atualizado em instantes.`);
    });
  return (
    <section className="rounded-md border border-line bg-white p-5" aria-labelledby={`sec-${settingKey}`}>
      <div className="mb-4">
        <h2 id={`sec-${settingKey}`} className="font-sans text-base font-semibold text-ink">{title}</h2>
        {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
      </div>
      {children(value, (v) => {
        setValue(v);
        setDirty(true);
      })}
      {error ? <p role="alert" className="mt-4 rounded bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p> : null}
      <div className="mt-5 flex items-center justify-end gap-3 border-t border-line pt-4">
        {dirty ? <span className="text-sm text-gold-text">Alterações não salvas</span> : null}
        <button type="button" className="btn btn-ink btn-sm" onClick={save} disabled={busy || !dirty}>
          {busy ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
    </section>
  );
}

export function Input({ label, value, onChange, hint, type = 'text', max = 200, className = '' }: { label: string; value: string | number | null; onChange: (v: string) => void; hint?: string; type?: string; max?: number; className?: string }) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="font-medium text-ink">{label}</span>
      <input type={type} className="field mt-1" maxLength={max} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
      {hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function Area({ label, value, onChange, rows = 3, max = 800 }: { label: string; value: string; onChange: (v: string) => void; rows?: number; max?: number }) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-ink">{label}</span>
      <textarea className="field mt-1" rows={rows} maxLength={max} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  return (
    <div className="space-y-6">
      <Section settingKey="contact" title="Contato" description="Aparece no cabeçalho, rodapé, página de contato e nos botões de WhatsApp." initial={settings.contact}>
        {(v, set) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Telefone fixo" value={v.phone} onChange={(x) => set({ ...v, phone: x })} hint="Com DDD. Ex.: (67) 3042-3017" max={20} />
            <Input label="WhatsApp" value={v.whatsapp} onChange={(x) => set({ ...v, whatsapp: x })} hint="Com DDD. Ex.: (67) 99653-0867" max={20} />
            <Input label="E-mail" type="email" value={v.email} onChange={(x) => set({ ...v, email: x })} max={160} />
            <Input label="Instagram (usuário)" value={v.instagram} onChange={(x) => set({ ...v, instagram: x })} hint="Sem @. Ex.: maxima_contabil" max={60} />
          </div>
        )}
      </Section>

      <Section settingKey="whatsapp_messages" title="Mensagens do WhatsApp" description="Texto que já vem escrito quando o visitante clica em um botão de WhatsApp." initial={settings.whatsapp_messages}>
        {(v, set) => (
          <div className="space-y-4">
            <Area label="Mensagem padrão" value={v.default} onChange={(x) => set({ ...v, default: x })} rows={2} max={300} />
            <Area label="Quero trocar de contador (home)" value={v.change_accountant} onChange={(x) => set({ ...v, change_accountant: x })} rows={2} max={300} />
            <Area label="Quero abrir uma empresa (home)" value={v.open_company} onChange={(x) => set({ ...v, open_company: x })} rows={2} max={300} />
          </div>
        )}
      </Section>

      <Section settingKey="hours" title="Horário de atendimento" initial={settings.hours}>
        {(v, set) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Texto exibido no site" value={v.label} onChange={(x) => set({ ...v, label: x })} className="sm:col-span-2" max={120} />
            <fieldset className="sm:col-span-2">
              <legend className="text-sm font-medium text-ink">Dias de atendimento (usados pelo Google)</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {DAYS.map((d) => {
                  const checked = v.days.includes(d.value);
                  return (
                    <label key={d.value} className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm ${checked ? 'border-ink bg-lilac' : 'border-line'}`}>
                      <input
                        type="checkbox"
                        className="size-4 accent-[var(--ink)]"
                        checked={checked}
                        onChange={(e) => set({ ...v, days: e.target.checked ? [...v.days, d.value] : v.days.filter((x) => x !== d.value) })}
                      />
                      {d.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <Input label="Abre às" type="time" value={v.opens} onChange={(x) => set({ ...v, opens: x })} />
            <Input label="Fecha às" type="time" value={v.closes} onChange={(x) => set({ ...v, closes: x })} />
          </div>
        )}
      </Section>

      <Section settingKey="address" title="Endereço" description="Usado no rodapé, na página de contato, no link do mapa e nos dados para o Google." initial={settings.address}>
        {(v, set) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Rua e número" value={v.street} onChange={(x) => set({ ...v, street: x })} className="sm:col-span-2" max={160} />
            <Input label="Bairro" value={v.district} onChange={(x) => set({ ...v, district: x })} max={120} />
            <Input label="CEP" value={v.postal_code} onChange={(x) => set({ ...v, postal_code: x })} max={9} />
            <Input label="Cidade" value={v.city} onChange={(x) => set({ ...v, city: x })} max={120} />
            <Input label="UF" value={v.state} onChange={(x) => set({ ...v, state: x.toUpperCase() })} max={2} />
            <Input label="Área de atendimento" value={v.service_area} onChange={(x) => set({ ...v, service_area: x })} className="sm:col-span-2" />
            <Input label="Latitude" value={v.latitude} onChange={(x) => set({ ...v, latitude: x === '' ? null : (x as unknown as number) })} hint="Opcional. Copie do Google Maps." max={24} />
            <Input label="Longitude" value={v.longitude} onChange={(x) => set({ ...v, longitude: x === '' ? null : (x as unknown as number) })} max={24} />
          </div>
        )}
      </Section>

      <Section settingKey="company" title="Dados da empresa" description="Aparecem no rodapé e na política de privacidade." initial={settings.company}>
        {(v, set) => (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nome da marca" value={v.brand_name} onChange={(x) => set({ ...v, brand_name: x })} />
            <Input label="Nome fantasia" value={v.trade_name} onChange={(x) => set({ ...v, trade_name: x })} />
            <Input label="Razão social" value={v.legal_name} onChange={(x) => set({ ...v, legal_name: x })} />
            <Input label="CNPJ" value={v.cnpj} onChange={(x) => set({ ...v, cnpj: x })} max={18} />
            <Input label="Data de fundação" type="date" value={v.founded_at} onChange={(x) => set({ ...v, founded_at: x })} />
          </div>
        )}
      </Section>

      <Section settingKey="institutional" title="Missão, visão e valores" description="Exibidos na página Sobre." initial={settings.institutional}>
        {(v, set) => (
          <div className="space-y-4">
            <Area label="Missão" value={v.mission} onChange={(x) => set({ ...v, mission: x })} />
            <Area label="Visão" value={v.vision} onChange={(x) => set({ ...v, vision: x })} />
            <fieldset>
              <legend className="text-sm font-medium text-ink">Valores</legend>
              <ol className="mt-2 space-y-3">
                {v.values.map((val, i) => (
                  <li key={i} className="grid gap-2 rounded-md border border-line p-3 sm:grid-cols-[12rem_1fr_auto]">
                    <input aria-label={`Título do valor ${i + 1}`} className="field text-sm" maxLength={80} value={val.title} onChange={(e) => set({ ...v, values: v.values.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })} />
                    <input aria-label={`Texto do valor ${i + 1}`} className="field text-sm" maxLength={400} value={val.text} onChange={(e) => set({ ...v, values: v.values.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)) })} />
                    <button type="button" className="btn btn-outline btn-sm text-danger" onClick={() => set({ ...v, values: v.values.filter((_, j) => j !== i) })}>
                      <Trash2 aria-hidden size={14} /><span className="sr-only">Remover valor {i + 1}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <button type="button" className="btn btn-outline btn-sm mt-3" onClick={() => set({ ...v, values: [...v.values, { title: '', text: '' }] })} disabled={v.values.length >= 12}>
                <Plus aria-hidden size={14} /> Adicionar valor
              </button>
            </fieldset>
          </div>
        )}
      </Section>

      <Section settingKey="team" title="Equipe" description="Nomes e cargos exibidos na página inicial e em Sobre. Para trocar fotos, peça à equipe técnica (as fotos ficam no código do site)." initial={settings.team}>
        {(v, set) => (
          <ol className="space-y-3">
            {v.map((p, i) => (
              <li key={i} className="grid items-center gap-3 rounded-md border border-line p-3 sm:grid-cols-[3rem_1fr_1fr]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.photo ? <img src={p.photo} alt="" className="size-12 rounded object-cover" /> : <span className="size-12 rounded bg-lilac" />}
                <input aria-label={`Nome da pessoa ${i + 1}`} className="field text-sm" maxLength={120} value={p.name} onChange={(e) => set(v.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <input aria-label={`Cargo da pessoa ${i + 1}`} className="field text-sm" maxLength={120} value={p.role} onChange={(e) => set(v.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))} />
              </li>
            ))}
          </ol>
        )}
      </Section>
    </div>
  );
}
