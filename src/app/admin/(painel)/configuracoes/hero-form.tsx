'use client';

import { countdownText, daysUntil, splitTitle } from '@/lib/site/hero';
import type { SiteSettings } from '@/lib/site/settings';
import { CoverInput } from '../_content/cover-input';
import { Area, Input, Section } from './settings-form';

type Hero = SiteSettings['hero'];
type Suggestion = Pick<Hero, 'title' | 'highlight' | 'lead' | 'text' | 'button_label' | 'whatsapp_message'> & { name: string };

/** Pontos de partida. São convites para conversar, sem prazos nem valores, para não ficarem errados com o tempo. */
const SUGGESTIONS: Suggestion[] = [
  {
    name: 'Reforma tributária',
    title: 'Reforma tributária: sua empresa está pronta?',
    highlight: 'Reforma tributária',
    lead: 'Os impostos estão mudando aos poucos. Dá para se preparar agora.',
    text: 'A Máxima analisa o seu caso e mostra o que muda nos impostos, nas notas e no preço do que você vende.',
    button_label: 'Quero me preparar',
    whatsapp_message: 'Olá! Vim do site e quero entender o que a reforma tributária muda para mim.',
  },
  {
    name: 'CNPJ técnico',
    title: 'CNPJ técnico: você vai precisar?',
    highlight: 'CNPJ técnico',
    lead: 'Descubra se a regra vale para você antes de receber uma cobrança.',
    text: 'Conte o que você faz e a nossa equipe explica se precisa se cadastrar e quais são os próximos passos.',
    button_label: 'Quero saber se preciso',
    whatsapp_message: 'Olá! Vim do site e quero saber se preciso do CNPJ técnico.',
  },
  {
    name: 'Dívidas do MEI',
    title: 'Dívida no MEI? Veja se a sua entra no perdão',
    highlight: 'Dívida no MEI?',
    lead: 'Entenda o que fazer para não perder o benefício.',
    text: 'A Máxima confere a sua situação e orienta como manter o MEI em dia.',
    button_label: 'Conferir a minha situação',
    whatsapp_message: 'Olá! Vim do site e quero conferir as dívidas do meu MEI.',
  },
  {
    name: 'Imposto de Renda',
    title: 'Imposto de Renda sem dor de cabeça',
    highlight: 'Imposto de Renda',
    lead: 'Separe os documentos com calma e deixe a declaração com quem entende.',
    text: 'Declaramos para pessoa física, profissionais da saúde e produtores rurais.',
    button_label: 'Quero declarar',
    whatsapp_message: 'Olá! Vim do site e preciso declarar o meu Imposto de Renda.',
  },
  {
    name: 'Sindicatos e igrejas',
    title: 'Diretoria nova? Regularize a sua entidade',
    highlight: 'Diretoria nova?',
    lead: 'Sindicatos, igrejas e associações também precisam manter tudo em dia.',
    text: 'Ajudamos com alterações de estatuto e diretoria, regularidade e prestação de contas.',
    button_label: 'Falar sobre a entidade',
    whatsapp_message: 'Olá! Vim do site e represento uma entidade sem fins lucrativos.',
  },
];

function daysHint(date: string) {
  const days = date ? daysUntil(date) : null;
  if (days === null) return undefined;
  return days < 0 ? 'Esta data já passou: a contagem não aparece.' : `Hoje aparece: ${countdownText(days)}`;
}

/** Mostra só as cores do título, para a pessoa acertar o destaque antes de salvar. */
function TitlePreview({ title, highlight }: { title: string; highlight: string }) {
  if (!title.trim()) return null;
  const { before, mark, after } = splitTitle(title, highlight);
  const big = mark && !before.trim() && mark.length <= 26;
  return (
    <div className="rounded-md bg-[var(--shade)] px-5 py-4 text-white">
      <p className="sr-only">Como o título fica no banner:</p>
      <p className="font-sans text-lg font-semibold leading-tight">
        {before}
        {mark ? <span className={`text-[var(--sun)] ${big ? 'block text-3xl' : ''}`}>{mark}</span> : null}
        {after}
      </p>
      {highlight.trim() && !mark ? <p className="mt-2 text-sm text-[var(--sun-soft)]">Este destaque não está no título. Copie as palavras iguais.</p> : null}
    </div>
  );
}

/** Banner principal da home: liga um assunto do momento sem mexer no resto do site. */
export function HeroForm({ settings }: { settings: SiteSettings }) {
  return (
    <Section
      settingKey="hero"
      title="Banner da página inicial"
      description="Use para o assunto do momento. Desligado, a página inicial volta ao banner normal e o que você escreveu aqui fica guardado."
      initial={settings.hero}
    >
      {(v, set) => (
        <div className="space-y-4">
          <label className="flex min-h-11 items-center gap-3 rounded-md border border-line px-3 text-sm font-medium text-ink">
            <input type="checkbox" className="size-4 accent-[var(--ink)]" checked={v.enabled} onChange={(e) => set({ ...v, enabled: e.target.checked })} />
            Mostrar o assunto do momento no banner
          </label>
          <fieldset>
            <legend className="text-sm font-medium text-ink">Começar com um modelo</legend>
            <p className="text-xs text-muted">Preenche os textos abaixo. Você pode mudar tudo antes de salvar.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTIONS.map(({ name, ...text }) => (
                <button key={name} type="button" className="btn btn-outline btn-sm" onClick={() => set({ ...v, ...text, deadline_date: '', deadline_label: '' })}>{name}</button>
              ))}
            </div>
          </fieldset>
          <Input label="Título" value={v.title} onChange={(x) => set({ ...v, title: x })} hint="Curto funciona melhor. Até 70 letras." max={70} />
          <Input label="Palavras em destaque" value={v.highlight} onChange={(x) => set({ ...v, highlight: x })} hint="Copie um trecho do título, igual. Ele fica em dourado. Se for o começo do título, fica também bem maior. Vazio, vale a última frase." max={40} />
          <TitlePreview title={v.title} highlight={v.highlight} />
          <Input label="Frase de apoio" value={v.lead} onChange={(x) => set({ ...v, lead: x })} max={120} />
          <Area label="Texto" value={v.text} onChange={(x) => set({ ...v, text: x })} max={320} />
          <Input label="Texto do botão" value={v.button_label} onChange={(x) => set({ ...v, button_label: x })} hint="O botão abre o WhatsApp do escritório." max={40} />
          <Area label="Mensagem que já vai escrita no WhatsApp" value={v.whatsapp_message} onChange={(x) => set({ ...v, whatsapp_message: x })} rows={2} max={300} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Link para ler mais (opcional)" value={v.link_label} onChange={(x) => set({ ...v, link_label: x })} hint="Ex.: Ler o artigo" max={40} />
            <Input label="Página do link" value={v.link_url} onChange={(x) => set({ ...v, link_url: x })} hint="Ex.: /blog/reforma-tributaria" />
          </div>
          <fieldset>
            <legend className="text-sm font-medium text-ink">Contagem de dias (opcional)</legend>
            <p className="text-xs text-muted">Aparece na faixa dourada embaixo do banner e diminui sozinha a cada dia. Depois da data, some.</p>
            <div className="mt-2 grid gap-4 sm:grid-cols-[12rem_1fr]">
              <Input label="Data" type="date" value={v.deadline_date} onChange={(x) => set({ ...v, deadline_date: x })} hint={daysHint(v.deadline_date)} />
              <Input label="O que acontece nessa data" value={v.deadline_label} onChange={(x) => set({ ...v, deadline_label: x })} hint="Continua a frase. Ex.: para entregar a declaração do Imposto de Renda" max={90} />
            </div>
          </fieldset>
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">Imagem (opcional)</p>
            <p className="mb-2 text-xs text-muted">Fica à direita do título. Sem imagem, continua a foto da equipe. Use uma foto deitada, com pelo menos 1600 pixels de largura e o assunto no meio ou à direita.</p>
            <div className="max-w-sm">
              <CoverInput
                emptyLabel="Enviar imagem do banner"
                cover={v.image_url ? { id: v.image_url, public_url: v.image_url, alt_text: v.image_alt, width: null, height: null, caption: null } : null}
                alt={v.image_alt}
                onChange={(m) => set({ ...v, image_url: m?.public_url ?? '', image_alt: m?.alt_text ?? '' })}
                onAltChange={(x) => set({ ...v, image_alt: x })}
              />
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
