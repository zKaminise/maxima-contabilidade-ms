import { getFaq, getLetterCounts } from '@/lib/data/content';
import { SERVICES, SPECIALTIES } from '@/lib/site/content';
import { absoluteUrl, companySummary, SITE_NAME } from '@/lib/site/seo';
import { fullAddress, getSiteSettings } from '@/lib/site/settings';

/**
 * /llms.txt: resumo do site em Markdown para assistentes de IA (ChatGPT, Gemini,
 * Perplexity, buscas com IA). Usa os mesmos dados do site, então se atualiza sozinho
 * quando a equipe muda telefone, horário ou perguntas frequentes no painel.
 * Formato: https://llmstxt.org
 */
export async function GET() {
  const [settings, faq, letterCounts] = await Promise.all([getSiteSettings(), getFaq(), getLetterCounts()]);
  const { company, contact, hours, address } = settings;
  const totalTerms = Object.values(letterCounts).reduce((a, b) => a + b, 0);

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${companySummary(settings)}`,
    '',
    '## Dados da empresa',
    '',
    `- Nome: ${company.trade_name} (marca ${company.brand_name})`,
    `- Razão social: ${company.legal_name}`,
    `- CNPJ: ${company.cnpj}`,
    `- Fundação: ${company.founded_at.slice(0, 4)}`,
    `- Endereço: ${fullAddress(settings)}`,
    `- Área de atendimento: ${address.service_area}`,
    `- WhatsApp: ${contact.whatsapp} (https://wa.me/${contact.whatsapp_e164})`,
    `- Telefone: ${contact.phone}`,
    `- E-mail: ${contact.email}`,
    `- Horário: ${hours.label}`,
    ...(contact.instagram ? [`- Instagram: https://www.instagram.com/${contact.instagram}/`] : []),
    '',
    '## Serviços',
    '',
    ...SERVICES.map((s) => `- [${s.title}](${absoluteUrl('/servicos')}): ${s.text}`),
    '',
    '## Especialidades',
    '',
    ...SPECIALTIES.map((s) => `- [${s.name}](${absoluteUrl(`/especialidades/${s.slug}`)}): ${s.short}`),
    '',
    ...(faq.length
      ? ['## Perguntas frequentes', '', ...faq.flatMap((f) => [`### ${f.question}`, '', f.answer, '']), '']
      : []),
    '## Conteúdo de consulta',
    '',
    `- [Glossário contábil de A a Z](${absoluteUrl('/glossario')}): ${totalTerms > 0 ? `${totalTerms} termos` : 'termos'} de contabilidade, impostos e gestão em linguagem simples.`,
    `- [Blog](${absoluteUrl('/blog')}): artigos sobre impostos, Receita Saúde, Imposto de Renda e gestão.`,
    `- [Links úteis, certidões e CRCs](${absoluteUrl('/links-uteis')}): atalhos para sites oficiais.`,
    `- [Sobre a empresa](${absoluteUrl('/sobre')})`,
    `- [Contato](${absoluteUrl('/contato')})`,
    '',
    '## Observação',
    '',
    'Os textos do site são informativos e não substituem a análise de um contador para o caso concreto.',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
