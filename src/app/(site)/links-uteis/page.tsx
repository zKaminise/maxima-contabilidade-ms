import { ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/site/page-header';
import { getUsefulLinks } from '@/lib/data/content';
import { pageMetadata } from '@/lib/site/seo';

export const metadata = pageMetadata({
  title: 'Links úteis, certidões e CRCs',
  description:
    'Links para órgãos públicos, juntas comerciais, emissão de certidões federais, estaduais e municipais e Conselhos Regionais de Contabilidade de todos os estados.',
  path: '/links-uteis',
});

const SECTIONS = [
  { id: 'links', key: 'links-uteis', title: 'Órgãos e serviços públicos', intro: 'Portais do governo, juntas comerciais, ministérios e outros serviços usados no dia a dia contábil.' },
  { id: 'certidoes', key: 'certidoes', title: 'Certidões', intro: 'Onde emitir certidões negativas de débitos nas esferas federal, estadual e municipal.' },
  { id: 'conselhos', key: 'conselhos', title: 'Conselhos Regionais de Contabilidade', intro: 'Sites dos CRCs de cada estado.' },
] as const;

type LinkRow = Awaited<ReturnType<typeof getUsefulLinks>>[number];

export default async function UsefulLinksPage() {
  const links = await getUsefulLinks();
  const bySection = (key: string) => {
    const groups = new Map<string, LinkRow[]>();
    for (const link of links.filter((l) => l.section === key)) {
      groups.set(link.group_name, [...(groups.get(link.group_name) ?? []), link]);
    }
    return [...groups.entries()];
  };

  return (
    <>
      <PageHeader
        title="Links úteis"
        intro="Atalhos para os sites oficiais que contadores, empresários e entidades mais usam. Todos os links abrem em nova aba, no site do próprio órgão."
        breadcrumbs={[{ name: 'Links úteis', path: '/links-uteis' }]}
        image="/images/banners/links-uteis.webp"
        imagePosition="50% 55%"
      >
        <nav aria-label="Seções desta página" className="mt-8">
          <ul className="flex flex-wrap gap-3">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-flex min-h-11 items-center rounded-[4px] border border-line-strong bg-paper px-5 text-ink hover:border-ink">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PageHeader>

      <div className="container-site py-12 md:py-16">
        {links.length === 0 ? <p className="text-muted">Os links ainda não foram cadastrados.</p> : null}
        {SECTIONS.map((section) => {
          const groups = bySection(section.key);
          if (!groups.length) return null;
          return (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-titulo`} className="scroll-mt-28 border-t border-line py-12 first:border-t-0 first:pt-4">
              <h2 id={`${section.id}-titulo`} className="text-[clamp(1.7rem,3vw,2.3rem)]">{section.title}</h2>
              <p className="mt-3 max-w-2xl text-muted">{section.intro}</p>
              <div className="mt-8 space-y-4">
                {groups.map(([group, items]) => (
                  <details key={group} className="group border border-line bg-white" open={groups.length === 1}>
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-display text-xl text-ink [&::-webkit-details-marker]:hidden">
                      <span>{group}</span>
                      <span className="font-sans text-sm text-muted">{items.length} links</span>
                    </summary>
                    <ul className="grid gap-x-8 border-t border-line px-5 py-4 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((link) => (
                        <li key={link.id}>
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-11 items-start gap-2 py-2 text-[0.98rem] text-text hover:text-ink hover:underline"
                          >
                            {link.uf ? <span className="w-7 shrink-0 font-semibold text-gold-text">{link.uf}</span> : null}
                            <span className="flex-1">{link.title}</span>
                            <ExternalLink aria-hidden size={14} className="mt-1.5 shrink-0 text-muted" />
                            <span className="sr-only"> (abre em nova aba)</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </section>
          );
        })}
        <p className="mt-6 max-w-2xl text-sm text-muted">
          Encontrou um link quebrado? Avise a equipe pelo WhatsApp. Os endereços são verificados periodicamente.
        </p>
      </div>
    </>
  );
}
