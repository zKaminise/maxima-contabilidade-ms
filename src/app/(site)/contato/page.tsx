import { AtSign, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageHeader } from '@/components/site/page-header';
import { WhatsappButton } from '@/components/site/whatsapp-button';
import { WhatsappIcon } from '@/components/site/whatsapp-icon';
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
        <WhatsappButton href={whatsappUrl(settings)} className="mt-8" />
      </PageHeader>

      <div className="container-site grid gap-14 py-16 md:py-20 lg:grid-cols-12">
        <section aria-labelledby="canais" className="lg:col-span-6">
          <h2 id="canais" className="text-[clamp(1.6rem,2.8vw,2.15rem)]">Canais de atendimento</h2>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="group flex min-h-16 items-center gap-4 py-4"
                >
                  <c.icon aria-hidden size={22} className="shrink-0 text-gold-text" />
                  <span className="flex min-w-0 flex-col sm:flex-row sm:items-center sm:gap-4">
                  <span className="text-sm text-muted sm:w-24 sm:shrink-0">{c.label}</span>
                  <span className="min-w-0 font-serif text-xl text-ink [overflow-wrap:anywhere] group-hover:link-double">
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

        <section aria-labelledby="escritorio" className="lg:col-span-5 lg:col-start-8">
          <h2 id="escritorio" className="text-[clamp(1.6rem,2.8vw,2.15rem)]">Escritório</h2>
          <address className="mt-8 flex gap-4 not-italic">
            <MapPin aria-hidden size={22} className="mt-1 shrink-0 text-gold-text" />
            <span className="text-lg leading-relaxed">{fullAddress(settings)}</span>
          </address>
          <p className="mt-5 flex gap-4">
            <Clock aria-hidden size={22} className="mt-1 shrink-0 text-gold-text" />
            <span className="text-lg">{hours.label}</span>
          </p>
          <a href={mapsUrl(settings)} className="btn btn-outline mt-8" target="_blank" rel="noopener noreferrer">
            Abrir no Google Maps
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
          <p className="mt-4 text-sm text-muted">
            O mapa abre no site do Google. Não incorporamos mapas nesta página para não enviar dados da sua visita a
            terceiros.
          </p>
        </section>
      </div>
    </>
  );
}
