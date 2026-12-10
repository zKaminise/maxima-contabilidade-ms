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
      <div className="container-site grid gap-8 py-16 md:grid-cols-12 md:items-center md:py-20">
        <div className="md:col-span-7">
          <h2 id="contato-faixa" className="text-[clamp(1.9rem,3.6vw,2.8rem)] text-on-navy">{title}</h2>
          <p className="mt-3 max-w-xl text-on-navy-muted">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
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
