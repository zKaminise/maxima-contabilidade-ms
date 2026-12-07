import Image from 'next/image';
import Link from 'next/link';
import { NAVIGATION, SPECIALTIES } from '@/lib/site/content';
import { type SiteSettings, fullAddress, mapsUrl, whatsappUrl } from '@/lib/site/settings';

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { contact, company, hours } = settings;
  return (
    <footer className="on-navy mt-auto bg-navy text-on-navy-muted">
      <div className="container-site grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Image
            src="/images/marca/logo-horizontal-branco.png"
            alt="Máxima Assessoria Contábil"
            width={270}
            height={60}
            className="h-10 w-auto"
          />
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed">
            Escritório de contabilidade em Campo Grande (MS), com atendimento em todo o estado.
          </p>
          <ul className="mt-5 text-[0.95rem] sm:space-y-1">
            <li>
              <a className="link-double inline-flex min-h-11 items-center text-on-navy sm:min-h-0" href={whatsappUrl(settings)} target="_blank" rel="noopener noreferrer">
                WhatsApp {contact.whatsapp}
              </a>
            </li>
            <li>
              <a className="link-double inline-flex min-h-11 items-center text-on-navy sm:min-h-0" href={`tel:${contact.phone_e164}`}>
                Telefone {contact.phone}
              </a>
            </li>
            <li>
              <a className="link-double inline-flex min-h-11 items-center break-all text-on-navy sm:min-h-0" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </li>
          </ul>
        </div>

        <nav aria-label="Rodapé" className="grid gap-10 sm:grid-cols-3 md:col-span-8">
          <div>
            <h2 className="font-sans text-sm font-semibold text-on-navy">Site</h2>
            <ul className="mt-3 text-[0.95rem] sm:mt-4 sm:space-y-2">
              <li><Link className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href="/">Início</Link></li>
              {NAVIGATION.map((item) => (
                <li key={item.href}><Link className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href={item.href}>{item.label}</Link></li>
              ))}
              <li><Link className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href="/perguntas-frequentes">Perguntas frequentes</Link></li>
              <li><Link className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href="/links-uteis">Links úteis</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="font-sans text-sm font-semibold text-on-navy">Especialidades</h2>
            <ul className="mt-3 text-[0.95rem] sm:mt-4 sm:space-y-2">
              {SPECIALTIES.map((s) => (
                <li key={s.slug}><Link className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href={`/especialidades/${s.slug}`}>{s.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-sans text-sm font-semibold text-on-navy">Escritório</h2>
            <address className="mt-4 text-[0.95rem] not-italic leading-relaxed">
              <a className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href={mapsUrl(settings)} target="_blank" rel="noopener noreferrer">
                {fullAddress(settings)}
                <span className="sr-only"> (abre o mapa em nova aba)</span>
              </a>
            </address>
            <p className="mt-3 text-[0.95rem]">{hours.label}</p>
            {contact.instagram ? (
              <p className="mt-3 text-[0.95rem]">
                <a className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href={`https://www.instagram.com/${contact.instagram}/`} target="_blank" rel="noopener noreferrer">
                  Instagram @{contact.instagram}
                </a>
              </p>
            ) : null}
          </div>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 pb-24 pt-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:pb-6">
          <p>
            {company.legal_name}, CNPJ {company.cnpj}
          </p>
          {/* A margem à direita deixa o link fora do botão flutuante do WhatsApp. */}
          <p className="sm:mr-20">
            <Link className="inline-flex min-h-11 items-center hover:text-on-navy sm:min-h-0" href="/politica-de-privacidade">Política de privacidade</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
