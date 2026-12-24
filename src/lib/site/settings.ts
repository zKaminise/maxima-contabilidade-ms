import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { publicDb } from '@/lib/supabase/public';

/**
 * Configurações públicas do site, editáveis em /admin/configuracoes.
 * Os valores padrão abaixo são os mesmos da migração de seed e só são usados se
 * o banco estiver indisponível ou a chave ainda não existir.
 */
export type SiteSettings = {
  company: { brand_name: string; trade_name: string; legal_name: string; cnpj: string; founded_at: string };
  contact: {
    phone: string;
    phone_e164: string;
    whatsapp: string;
    whatsapp_e164: string;
    email: string;
    instagram: string;
  };
  address: {
    street: string;
    district: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    latitude: number | null;
    longitude: number | null;
    service_area: string;
  };
  hours: { label: string; days: string[]; opens: string; closes: string };
  whatsapp_messages: { default: string; change_accountant: string; open_company: string };
  institutional: { mission: string; vision: string; values: { title: string; text: string }[] };
  team: { name: string; role: string; photo: string }[];
  /** Assunto do momento na abertura da home. Desligado (ou sem título), a home mostra a abertura padrão. */
  hero: {
    enabled: boolean;
    title: string;
    /** Trecho do título em dourado e em letra maior. */
    highlight: string;
    lead: string;
    text: string;
    button_label: string;
    whatsapp_message: string;
    link_label: string;
    link_url: string;
    image_url: string;
    image_alt: string;
    /** Contagem de dias da faixa dourada: data AAAA-MM-DD e o que acontece nela. Some depois da data. */
    deadline_date: string;
    deadline_label: string;
  };
};

export const DEFAULT_SETTINGS: SiteSettings = {
  company: {
    brand_name: 'Máxima Contabilidade MS',
    trade_name: 'Máxima Assessoria Contábil',
    legal_name: 'Maxima Assessoria Contabil LTDA',
    cnpj: '17.656.159/0001-61',
    founded_at: '2013-02-25',
  },
  contact: {
    phone: '(67) 3042-3017',
    phone_e164: '+556730423017',
    whatsapp: '(67) 99653-0867',
    whatsapp_e164: '5567996530867',
    email: 'maximacontabilidadems@hotmail.com',
    instagram: 'maxima_contabil',
  },
  address: {
    street: 'Rua Alexandre Fleming, 693',
    district: 'Vila Bandeirantes',
    city: 'Campo Grande',
    state: 'MS',
    postal_code: '79006-570',
    country: 'BR',
    latitude: -20.477880296955313,
    longitude: -54.63705234520048,
    service_area: 'Atendimento em todo o Mato Grosso do Sul',
  },
  hours: {
    label: 'Segunda a sexta, das 8h às 18h',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '18:00',
  },
  whatsapp_messages: {
    default: 'Olá! Vim do site da Máxima Contabilidade e gostaria de falar com um contador.',
    change_accountant: 'Olá! Vim do site e quero mudar de contador.',
    open_company: 'Olá! Vim do site e quero abrir a minha empresa.',
  },
  institutional: { mission: '', vision: '', values: [] },
  team: [],
  hero: {
    enabled: false,
    title: '',
    highlight: '',
    lead: '',
    text: '',
    button_label: 'Falar sobre isso no WhatsApp',
    whatsapp_message: '',
    link_label: '',
    link_url: '',
    image_url: '',
    image_alt: '',
    deadline_date: '',
    deadline_label: '',
  },
};

export const SETTINGS_TAG = 'site-settings';

export async function getSiteSettings(): Promise<SiteSettings> {
  'use cache';
  cacheTag(SETTINGS_TAG);
  cacheLife('days');

  const { data, error } = await publicDb().from('site_settings').select('key, value');
  if (error || !data) return DEFAULT_SETTINGS;
  const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const row of data) {
    const base = (DEFAULT_SETTINGS as Record<string, unknown>)[row.key];
    merged[row.key] =
      base && typeof base === 'object' && !Array.isArray(base) && row.value && typeof row.value === 'object'
        ? { ...base, ...(row.value as object) }
        : row.value;
  }
  return merged as SiteSettings;
}

export function whatsappUrl(settings: SiteSettings, message: keyof SiteSettings['whatsapp_messages'] = 'default') {
  const text = settings.whatsapp_messages[message] ?? settings.whatsapp_messages.default;
  return whatsappTextUrl(settings, text);
}

/** Link do WhatsApp com uma mensagem livre já escrita. */
export function whatsappTextUrl(settings: SiteSettings, text: string) {
  return `https://wa.me/${settings.contact.whatsapp_e164}?text=${encodeURIComponent(text)}`;
}

export function fullAddress(settings: SiteSettings) {
  const a = settings.address;
  return `${a.street} – ${a.district}, ${a.city} – ${a.state}, ${a.postal_code}`;
}

export function mapsUrl(settings: SiteSettings) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress(settings))}`;
}
