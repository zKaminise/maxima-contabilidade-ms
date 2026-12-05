import { MessageCircle, Phone } from 'lucide-react';
import { type SiteSettings, whatsappUrl } from '@/lib/site/settings';

/** Faixa de contato no fim das páginas: a ação principal do site. */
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
  const href = message
    ? `https://wa.me/${settings.contact.whatsapp_e164}?text=${encodeURIComponent(message)}`
    : whatsappUrl(settings);
  return (
    <section aria-labelledby="contato-faixa" className="on-navy bg-ink text-on-navy">
      <div className="container-site grid gap-8 py-14 md:grid-cols-12 md:items-end md:py-16">
        <div className="md:col-span-7">
          <h2 id="contato-faixa" className="text-[clamp(1.8rem,3.4vw,2.6rem)] text-on-navy">{title}</h2>
          <p className="mt-3 max-w-xl text-on-navy-muted">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3 md:col-span-5 md:justify-end">
          <a href={href} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
            <MessageCircle aria-hidden size={18} />
            Falar no WhatsApp
          </a>
          <a href={`tel:${settings.contact.phone_e164}`} className="btn btn-outline">
            <Phone aria-hidden size={18} />
            {settings.contact.phone}
          </a>
        </div>
      </div>
    </section>
  );
}
