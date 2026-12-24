import { PageHeader } from '@/components/site/page-header';
import { pageMetadata } from '@/lib/site/seo';
import { getSiteSettings } from '@/lib/site/settings';

export const metadata = pageMetadata({
  title: 'Política de privacidade',
  description: 'Como o site da Máxima Contabilidade MS trata dados pessoais, em conformidade com a LGPD (Lei nº 13.709/2018).',
  path: '/politica-de-privacidade',
});

const UPDATED_AT = '24 de dezembro de 2026';

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  const { company, contact } = settings;
  return (
    <>
      <PageHeader
        title="Política de privacidade"
        intro={`Última atualização: ${UPDATED_AT}.`}
        breadcrumbs={[{ name: 'Política de privacidade', path: '/politica-de-privacidade' }]}
        tone="plain"
      />
      <div className="container-site pb-20">
        <div className="prose-content">
          <p>
            Esta política explica como o site da {company.brand_name} trata dados pessoais, de acordo com a Lei Geral
            de Proteção de Dados Pessoais (LGPD, Lei nº 13.709/2018).
          </p>

          <h2 id="controlador">Quem é o controlador</h2>
          <p>
            {company.legal_name}, CNPJ {company.cnpj}, com sede em {settings.address.street}, {settings.address.district},{' '}
            {settings.address.city} – {settings.address.state}, CEP {settings.address.postal_code}. Para assuntos de
            privacidade, escreva para <a href={`mailto:${contact.email}`}>{contact.email}</a>.
          </p>

          <h2 id="dados">Quais dados o site coleta</h2>
          <p>
            <strong>O site não tem formulários, não usa cookies de publicidade e não usa ferramentas de terceiros para
            medir audiência.</strong> Você pode navegar por todas as páginas públicas sem informar nenhum dado pessoal.
          </p>
          <ul>
            <li>
              <strong>Registros técnicos de acesso.</strong> Como qualquer site, o provedor de hospedagem (Vercel)
              registra dados técnicos das requisições, como endereço IP, data e hora, página acessada e navegador. Eles
              servem para manter o site seguro e funcionando e são guardados pelo prazo exigido pelo Marco Civil da
              Internet (art. 15 da Lei nº 12.965/2014).
            </li>
            <li>
              <strong>Contagem de acessos.</strong> Contamos, em totais por dia, as visitas, as páginas abertas, os
              cliques no WhatsApp e no telefone e o tipo de site de onde a visita veio (por exemplo, Google ou
              Instagram). Essa contagem não guarda endereço IP, navegador nem nada que identifique você, e não usa
              cookies: o navegador só guarda, até a aba ser fechada, um aviso de que a visita já foi contada.
            </li>
            <li>
              <strong>Área administrativa.</strong> As pessoas da equipe que acessam o painel de conteúdo têm nome,
              e-mail e registros de atividade armazenados no Supabase, usado como banco de dados. Essa área usa cookies
              estritamente necessários para manter a sessão de login.
            </li>
          </ul>

          <h2 id="contato">Quando você fala com a gente</h2>
          <p>
            Os botões de WhatsApp, telefone e e-mail abrem os aplicativos do seu aparelho. A conversa acontece fora deste
            site e segue também as políticas de privacidade desses serviços (por exemplo, o WhatsApp, da Meta). Os
            dados que você enviar serão usados apenas para responder ao seu contato e, se você se tornar cliente, para
            prestar os serviços contábeis contratados, com base na execução de contrato e no cumprimento de obrigações
            legais (art. 7º, incisos II e V, da LGPD).
          </p>

          <h2 id="terceiros">Links para outros sites</h2>
          <p>
            O site contém links para órgãos públicos, conselhos profissionais e para o Google Maps. Ao clicar, você sai
            deste site, e o tratamento de dados passa a seguir as regras do site de destino. Não incorporamos mapas,
            vídeos ou redes sociais nas páginas, para que a sua visita não envie dados a terceiros sem a sua ação.
          </p>

          <h2 id="compartilhamento">Compartilhamento</h2>
          <p>
            Não vendemos nem cedemos dados pessoais. Os dados são tratados por fornecedores de tecnologia que operam o
            site (hospedagem e banco de dados), somente para essa finalidade, e podem ser compartilhados com
            autoridades quando houver obrigação legal.
          </p>

          <h2 id="seguranca">Segurança</h2>
          <p>
            O site usa conexão criptografada (HTTPS). O painel exige login, não permite cadastro público e controla o
            que cada pessoa da equipe pode fazer.
          </p>

          <h2 id="direitos">Seus direitos</h2>
          <p>
            Você pode pedir confirmação de tratamento, acesso, correção, anonimização, portabilidade ou eliminação dos
            seus dados, além de informações sobre compartilhamento (art. 18 da LGPD). Envie o pedido para{' '}
            <a href={`mailto:${contact.email}`}>{contact.email}</a>. Você também pode apresentar reclamação à Autoridade
            Nacional de Proteção de Dados (ANPD).
          </p>

          <h2 id="alteracoes">Alterações desta política</h2>
          <p>
            Esta política pode ser atualizada quando o site mudar. A data da última atualização fica sempre no topo da
            página.
          </p>
        </div>
      </div>
    </>
  );
}
