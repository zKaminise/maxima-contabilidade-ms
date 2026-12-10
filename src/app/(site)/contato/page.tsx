import { AtSign, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Cobogo } from '@/components/site/cobogo';
import { PageHeader } from '@/components/site/page-header';
import { WhatsappButton } from '@/components/site/whatsapp-button';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
import { WhatsappPreview } from '@/components/site/whatsapp-preview';
import { pageMetadata } from '@/lib/site/seo';
import { fullAddress, getSiteSettings, mapsUrl, whatsappUrl } from '@/lib/site/settings';

export const metadata = pageMetadata({
  title: 'Contato',
  description: 'Fale com a Máxima Contabilidade pelo WhatsApp, telefone ou e-mail. Escritório na Vila Bandeirantes, em Campo Grande (MS).',
  path: '/contato',
});

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const { contact, hours } = settings;
  const channels = [
    { icon: WhatsappIcon, label: 'WhatsApp', value: contact.whatsapp, href: whatsappUrl(settings), external: true },
    { icon: Phone, label: 'Telefone', value: contact.phone, href: `tel:${contact.phone_e164}` },
    { icon: Mail, label: 'E-mail', value: contact.email, href: `mailto:${contact.email}` },
    ...(contact.instagram
      ? [{ icon: AtSign, label: 'Instagram', value: `@${contact.instagram}`, href: `https://www.instagram.com/${contact.instagram}/`, external: true }]
      : []),
  ];
  return (
    <>
      <PageHeader
        title="Fale com a Máxima"
        intro="O jeito mais rápido é o WhatsApp. Conte o que você precisa e a equipe responde em horário comercial."
        breadcrumbs={[{ name: 'Contato', path: '/contato' }]}
      >
        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end">
          <WhatsappButton href={whatsappUrl(settings)} className="btn-lg" />
          <WhatsappPreview text={settings.whatsapp_messages.default} className="max-w-[17rem]" />
        </div>
      </PageHeader>

      <div className="container-site grid gap-12 py-16 md:py-20 lg:grid-cols-12 lg:gap-10">
        <section aria-labelledby="canais" className="lg:col-span-7">
          <h2 id="canais" className="text-[clamp(1.6rem,2.8vw,2.15rem)]">Canais de atendimento</h2>
          <ul className="mt-8 divide-y divide-line border-t-[3px] border-b border-ink border-b-line bg-white shadow-[0_18px_40px_-28px_rgb(19_36_63/0.45)]">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="lattice-hover group flex min-h-18 items-center gap-4 px-5 py-4 sm:px-6"
                >
                  <c.icon aria-hidden size={22} className="shrink-0 text-gold-text" />
                  <span className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-4">
                  <span className="text-sm text-muted sm:w-24 sm:shrink-0">{c.label}</span>
                  <span className="min-w-0 font-display text-xl text-ink [overflow-wrap:anywhere] group-hover:link-double">
                    {/* E-mail quebra depois do @, não no meio do nome. */}
                    {c.value.includes('@') && !c.value.startsWith('@') ? (
                      <>
                        {c.value.split('@')[0]}
                        <wbr />@{c.value.split('@')[1]}
                      </>
                    ) : (
                      c.value
                    )}
                  </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="escritorio"
          className="on-navy relative isolate self-start overflow-hidden bg-ink px-6 py-8 text-on-navy sm:px-8 lg:col-span-5"
        >
          <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-40 [mask-image:linear-gradient(90deg,transparent,#000_70%)] opacity-80">
            <Cobogo name="escritorio" cols={3} rows={6} tone="shade" />
          </div>
          <h2 id="escritorio" className="text-[clamp(1.6rem,2.8vw,2.15rem)] text-on-navy">Escritório</h2>
          <address className="mt-6 flex gap-4 not-italic">
            <MapPin aria-hidden size={22} className="mt-1 shrink-0 text-sun" />
            <span className="max-w-[24ch] text-lg leading-relaxed">{fullAddress(settings)}</span>
          </address>
          <p className="mt-4 flex gap-4">
            <Clock aria-hidden size={22} className="mt-1 shrink-0 text-sun" />
            <span className="text-lg">{hours.label}</span>
          </p>
          <a href={mapsUrl(settings)} className="btn btn-outline mt-8" target="_blank" rel="noopener noreferrer">
            Abrir no Google Maps
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
          <p className="mt-4 max-w-[34ch] text-sm text-on-navy-muted">
            O mapa abre no site do Google. Não incorporamos mapas nesta página para não enviar dados da sua visita a
            terceiros.
          </p>
        </section>
      </div>
    </>
  );
}
