'use server';

import { updateTag } from 'next/cache';
import { z } from 'zod';
import { runAction, type ActionResult } from '@/lib/auth/action';
import { ActionError, assertStaff } from '@/lib/auth/staff';
import { isSafeImageSrc, isSameOriginPath } from '@/lib/content/sanitize';
import { TAGS } from '@/lib/data/content';
import { env } from '@/lib/env';
import { daysUntil, splitTitle } from '@/lib/site/hero';
import { SETTINGS_TAG } from '@/lib/site/settings';
import { serverDb } from '@/lib/supabase/server';
import type { Json } from '@/types/database';

const text = (max: number, label: string, min = 0) =>
  z
    .string()
    .trim()
    .min(min, `${label}: campo obrigatório.`)
    .max(max, `${label}: use no máximo ${max} caracteres.`);

const brPhone = (label: string) =>
  text(20, label, 1).refine((v) => /^\d{10,11}$/.test(v.replace(/\D/g, '')), `${label}: informe DDD e número, como (67) 3042-3017.`);

const SCHEMAS = {
  company: z.object({
    brand_name: text(120, 'Nome da marca', 2),
    trade_name: text(160, 'Nome fantasia', 2),
    legal_name: text(200, 'Razão social', 2),
    cnpj: text(18, 'CNPJ', 14).refine((v) => /^\d{14}$/.test(v.replace(/\D/g, '')), 'CNPJ: informe os 14 números.'),
    founded_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de fundação inválida.'),
  }),
  contact: z.object({
    phone: brPhone('Telefone'),
    whatsapp: brPhone('WhatsApp'),
    email: z.string().trim().email('E-mail inválido.').max(160),
    instagram: text(60, 'Instagram').transform((v) => v.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/$/, '')),
  }),
  address: z.object({
    street: text(160, 'Rua e número', 3),
    district: text(120, 'Bairro', 2),
    city: text(120, 'Cidade', 2),
    state: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, 'UF deve ter duas letras.'),
    postal_code: text(9, 'CEP', 8).refine((v) => /^\d{8}$/.test(v.replace(/\D/g, '')), 'CEP: informe os 8 números.'),
    service_area: text(200, 'Área de atendimento'),
    latitude: z.coerce.number().min(-90).max(90).nullable(),
    longitude: z.coerce.number().min(-180).max(180).nullable(),
  }),
  hours: z.object({
    label: text(120, 'Horário (texto)', 3),
    days: z.array(z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])).min(1, 'Marque pelo menos um dia.'),
    opens: z.string().regex(/^\d{2}:\d{2}$/, 'Horário de abertura inválido.'),
    closes: z.string().regex(/^\d{2}:\d{2}$/, 'Horário de fechamento inválido.'),
  }),
  whatsapp_messages: z.object({
    default: text(300, 'Mensagem padrão', 5),
    change_accountant: text(300, 'Mensagem para trocar de contador', 5),
    open_company: text(300, 'Mensagem para abrir empresa', 5),
  }),
  institutional: z.object({
    mission: text(800, 'Missão'),
    vision: text(800, 'Visão'),
    values: z.array(z.object({ title: text(80, 'Título do valor', 1), text: text(400, 'Texto do valor') })).max(12, 'Use no máximo 12 valores.'),
  }),
  team: z
    .array(z.object({ name: text(120, 'Nome', 1), role: text(120, 'Cargo'), photo: z.string().regex(/^(\/images\/[\w/.-]+|https:\/\/[^\s]+)?$/, 'Foto inválida.') }))
    .max(30),
  hero: z
    .object({
      enabled: z.boolean(),
      title: text(70, 'Título'),
      highlight: text(40, 'Palavras em destaque'),
      lead: text(120, 'Frase de apoio'),
      text: text(320, 'Texto'),
      button_label: text(40, 'Texto do botão'),
      whatsapp_message: text(300, 'Mensagem do WhatsApp'),
      link_label: text(40, 'Texto do link'),
      link_url: text(200, 'Endereço do link').refine((v) => v === '' || isSameOriginPath(v), 'Endereço do link: use uma página deste site, começando com /. Ex.: /blog/reforma-tributaria'),
      image_url: text(500, 'Imagem').refine(
        (v) => v === '' || (isSafeImageSrc(v) && (v.startsWith('/images/') || v.startsWith(`${env.supabaseUrl}/storage/v1/object/public/`))),
        'Imagem inválida. Envie a imagem pelo próprio painel.',
      ),
      image_alt: text(300, 'Descrição da imagem'),
      deadline_date: text(10, 'Data da contagem').refine((v) => v === '' || daysUntil(v) !== null, 'Data da contagem inválida.'),
      deadline_label: text(90, 'O que acontece nessa data'),
    })
    .refine((v) => !v.highlight || splitTitle(v.title, v.highlight).mark, 'Palavras em destaque: copie um trecho que esteja no título, igual.')
    .refine((v) => !v.deadline_date === !v.deadline_label, 'Para mostrar a contagem de dias, preencha a data e o que acontece nela. Para não mostrar, deixe os dois vazios.')
    .refine((v) => !v.enabled || (v.title && v.button_label && v.whatsapp_message), 'Para ligar o banner, preencha o título, o texto do botão e a mensagem do WhatsApp.')
    .refine((v) => !v.link_url === !v.link_label, 'Para mostrar o link, preencha o texto e o endereço. Para não mostrar, deixe os dois vazios.'),
} as const;

export type SettingKey = keyof typeof SCHEMAS;

export async function saveSettingAction(key: SettingKey, raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff(true);
    const schema = SCHEMAS[key];
    if (!schema) throw new ActionError('Configuração desconhecida.');
    const parsed = schema.safeParse(raw);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    let value = parsed.data as Record<string, unknown> | unknown[];
    if (key === 'contact') {
      const c = value as { phone: string; whatsapp: string };
      value = { ...c, phone_e164: `+55${c.phone.replace(/\D/g, '')}`, whatsapp_e164: `55${c.whatsapp.replace(/\D/g, '')}` };
    }
    if (key === 'address') value = { ...(value as object), country: 'BR' };
    const db = await serverDb();
    const { error } = await db.from('site_settings').upsert({ key, value: value as Json, is_public: true }, { onConflict: 'key' });
    if (error) throw error;
    updateTag(SETTINGS_TAG);
    return undefined;
  });
}

// Perguntas frequentes --------------------------------------------------------
const faqSchema = z.object({
  context: z.enum(['geral', 'profissionais-da-saude', 'contabilidade-rural', 'terceiro-setor', 'micro-e-pequenas-empresas']),
  question: text(240, 'Pergunta', 5),
  answer: text(2000, 'Resposta', 10),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
  active: z.boolean().default(true),
});

export async function saveFaqAction(id: string | null, raw: unknown): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const parsed = faqSchema.safeParse(raw);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0].message);
    const db = await serverDb();
    const { error } = id ? await db.from('faq_items').update(parsed.data).eq('id', id) : await db.from('faq_items').insert(parsed.data);
    if (error) throw error;
    updateTag(TAGS.faq);
    return undefined;
  });
}

export async function deleteFaqAction(id: string): Promise<ActionResult> {
  return runAction(async () => {
    await assertStaff();
    const db = await serverDb();
    const { error } = await db.from('faq_items').delete().eq('id', id);
    if (error) throw error;
    updateTag(TAGS.faq);
    return undefined;
  });
}
