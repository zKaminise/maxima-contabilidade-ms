import { Phone } from 'lucide-react';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { type SiteSettings, whatsappTextUrl, whatsappUrl } from '@/lib/site/settings';

/** Faixa de contato no fim das páginas: a ação principal do site, sobre marinho liso com fio dourado no topo. */
export function ContactBand({
  settings,
  title = 'Fale com um contador da Máxima',
  text = 'Conte o que você precisa. A equipe responde pelo WhatsApp em horário comercial.',
  message,
}: {
  settings: SiteSettings;
  title?: string;
  text?: string;
  message?: string;
}) {
  const href = message ? whatsappTextUrl(settings, message) : whatsappUrl(settings);
  return (
    <section aria-labelledby="contato-faixa" className="on-navy relative isolate overflow-hidden border-t-[3px] border-sun bg-ink text-on-navy">
      <div className="container-site grid gap-8 py-16 md:py-24 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <h2 id="contato-faixa" className="max-w-[18ch] text-[clamp(2.2rem,5.4vw,4.6rem)] leading-none text-on-navy">{title}</h2>
          <p className="mt-5 max-w-xl text-lg text-on-navy-muted">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:col-span-4 lg:flex-col lg:items-stretch">
          <a href={href} className="btn btn-primary btn-lg" target="_blank" rel="noopener noreferrer">
            <WhatsappIcon size={21} />
            Chamar no WhatsApp
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
          <a href={`tel:${settings.contact.phone_e164}`} className="btn btn-outline btn-lg bg-ink">
            <Phone aria-hidden size={18} />
            {settings.contact.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
