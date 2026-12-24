# Manual do painel

Este manual explica como usar o painel do site da Máxima. Não é preciso saber programação.

## Entrar

1. Abra **seu-site/admin** no navegador (ex.: `maximacontabilidadems.com.br/admin`).
2. Digite seu e-mail e sua senha e clique em **Entrar**.

O painel tem só duas contas, com e-mail e senha fixos. Não há cadastro, convite nem recuperação de senha pelo site.
Esqueceu a senha? Fale com o responsável técnico do site (veja "Usuários", no fim deste manual).

## O que tem em cada tela

| Tela | Para que serve |
| --- | --- |
| **Visão geral** | Resumo: quantos artigos e termos existem, o que mudou por último, o que precisa de revisão e quais artigos podem estar desatualizados |
| **Blog** | Lista de artigos. Criar, editar, publicar |
| **Sugestões** | Artigos que o robô escreveu a partir de notícias, esperando você aprovar, editar ou negar |
| **Glossário** | Lista de termos A–Z. Criar, editar, publicar |
| **Revisões** | Conteúdos marcados para revisão, os que podem ser excluídos e os com a data vencida |
| **Acessos** | Visitas, páginas mais abertas, de onde vieram e cliques no WhatsApp e no telefone |
| **Categorias** | Assuntos que organizam o blog (e a ordem em que aparecem) |
| **Links úteis** | Links de órgãos públicos, certidões e conselhos (CRCs) |
| **Configurações** | Banner da página inicial, telefone, WhatsApp, endereço, horário, equipe e perguntas frequentes (só administradores) |
| **Usuários** | Quem pode entrar no painel (só administradores) |
| **Minha conta** | Seu nome e os dados do seu acesso |

## Escrever um artigo

1. Vá em **Blog** e clique em **Novo artigo**.
2. Escreva o título e clique em **Criar e abrir o editor**.
3. Preencha:
   - **Resumo**: uma ou duas frases. Aparece na lista do blog e no Google. É obrigatório para publicar.
   - **Conteúdo**: o texto do artigo (veja "Usar o editor de texto" abaixo).
   - Na coluna da direita: **Categoria** e **Imagem de capa**. Para a capa, clique na área tracejada e escolha a
     foto no computador, arraste a foto para lá ou cole com `Ctrl + V`. Para reaproveitar uma imagem já usada,
     clique em **Usar uma imagem já enviada**.
   - Autor, revisão técnica, Google e destaque ficam em **Mais opções**, recolhido. Só abra se precisar.

O endereço da página (por exemplo, `/blog/como-abrir-um-mei`) é criado sozinho a partir do título. Enquanto o artigo
nunca foi publicado, ele acompanha o título. Depois da primeira publicação fica fixo, para não quebrar links que já
foram compartilhados.
4. O painel **salva sozinho** alguns segundos depois que você para de digitar. No alto da tela aparece
   "Salvando…" e depois "Salvo às 10:42". Para salvar na hora, use o botão **Salvar** ou `Ctrl + S`.
5. Clique em **Pré-visualizar** para ver como o artigo vai ficar no computador e no celular.
6. Quando estiver pronto, clique em **Publicar agora**.

### Publicar mais tarde

Clique em **Agendar publicação**, escolha o dia e o horário e confirme. O artigo aparece no site até uma hora depois
do horário escolhido. Para desistir, abra o artigo e clique em **Cancelar agendamento**.

### Mudar um artigo que já está no site

Pode editar à vontade: **o site não muda enquanto você não mandar**. As alterações ficam guardadas como rascunho e
aparece um aviso amarelo. Quando terminar, clique em **Atualizar publicação**. Se desistir das mudanças, clique em
**descarte as alterações** no aviso.

### Tirar do ar

- **Despublicar**: o artigo sai do site e volta a ser rascunho.
- **Arquivar**: o artigo sai do site e da lista principal (dá para ver em "Situação: Arquivados" e trazer de volta).
- **Excluir**: só administradores. Use apenas para conteúdo criado por engano. Dá para excluir de dentro do
  editor ou direto na lista do Blog e do Glossário, pela lixeira no fim de cada linha (pede confirmação).

## Sugestões do blog (robô)

O robô lê as notícias da Receita Federal, do Comitê Gestor do IBS, da Agência Sebrae, da Agência Brasil e do Conselho
Federal de Contabilidade, escolhe as que interessam aos clientes do escritório e escreve um artigo sobre cada uma.

Em cada sugestão, clique em **Ler o artigo** e depois em:

- **Aprovar**: publica na hora.
- **Editar**: abre o artigo no editor. Mude o que quiser, troque a capa se preferir outra e clique em **Publicar agora**.
- **Negar**: exclui o artigo. O robô não sugere a mesma notícia de novo.

Um aviso amarelo mostra o que a conferência automática estranhou, por exemplo um número que não está na notícia.

Todo artigo do robô já vem com uma **imagem de capa** ligada ao assunto, escolhida entre 41 fotos do site, sem repetir as
últimas usadas. Para trocar, clique em **Editar** e, em *Imagem de capa*, use **Já enviadas** ou envie outra. Um artigo
sem capa também nunca fica vazio: o site mostra uma foto do assunto.

**Regras do robô** (só administradores; clique em **Salvar regras** depois de mudar):

- **Buscar notícias todos os dias**: às 7h, 12h e 17h, podendo atrasar alguns minutos.
- **Máximo de artigos por dia**: de 1 a 30. Conta tudo que o robô escreve no dia, inclusive o que você negar.
- **Publicar sem a minha aprovação**: os artigos vão direto para o site. Só os que têm aviso ficam esperando.

O robô pode errar. Leia valores, datas e prazos antes de aprovar, e prefira poucos artigos bons a muitos parecidos: o
Google pode rebaixar sites que publicam textos automáticos em grande quantidade.

## Criar um termo do glossário

1. Vá em **Glossário** e clique em **Novo termo**.
2. Escreva o título da página, normalmente uma pergunta: "O que é pró-labore?".
3. Confira o campo **Termo**: é o nome que aparece na lista A–Z ("Pró-labore"). O painel sugere sozinho.
4. A **letra** é escolhida automaticamente pela primeira letra do termo.
5. Preencha a **Definição curta** (até três frases, obrigatória para publicar) e o **Conteúdo**.
6. Em **Mais opções** (recolhido, na coluna da direita) ficam **Sinônimos**, **palavras-chave** e **Termos
   relacionados**. São opcionais: ajudam a busca do site e ligam termos parecidos.

Como no blog, o endereço da página é criado sozinho a partir do título.

## Usar o editor de texto

A barra de ferramentas funciona como no Word:

- **Parágrafo / Título 2 / Título 3 / Título 4**: use títulos para dividir o texto em partes. O título principal da
  página já é o título do artigo; comece pelo **Título 2**. Com três ou mais títulos, o site cria um sumário.
- **Negrito**, *itálico*, sublinhado, tachado.
- **Link**: selecione o texto, clique no ícone de corrente e cole o endereço. Links para outros sites abrem em nova aba.
- **Listas** com marcadores ou numeradas, **citação** e **linha divisória**.
- **Caixas de destaque**: Informação (azul), Atenção (dourada) e Dica. Use para prazos e alertas importantes.
- **Imagem**: clique no ícone de imagem e escolha a foto no computador. Também dá para **colar** (`Ctrl + V`) uma
  imagem copiada ou um print, ou **arrastar** o arquivo para dentro do texto. A imagem entra centralizada.
  - Para mudar o tamanho, clique na imagem e arraste o **quadradinho dourado** do canto. Ou use os botões
    **Pequena**, **Média**, **Grande** e **Largura total** que aparecem na barra acima do texto.
  - Para mudar a posição, clique na imagem e use os botões de **alinhamento** da barra de ferramentas: à esquerda,
    no centro ou à direita. O texto não fica ao lado da imagem: ela ocupa a própria linha.
  - Na mesma barra dá para escrever uma **descrição** (opcional, ajuda quem usa leitor de tela e o Google), uma
    **legenda** e **excluir** a imagem.
- **Tabela**: insere uma tabela. Clique dentro dela para adicionar ou remover linhas e colunas.
- **Desfazer** (`Ctrl + Z`) e **Refazer** (`Ctrl + Y`).

Dica: ao colar texto de outro lugar, confira a formatação. O painel remove formatações que o site não usa. Imagens
que vierem junto com um texto copiado de outro site não são coladas (o site só mostra imagens enviadas por aqui): copie
só a imagem e cole de novo.

## Fontes e revisão técnica

- Em **Fontes oficiais consultadas**, informe as leis, instruções normativas e páginas oficiais usadas (título, link,
  instituição e data de consulta). Elas aparecem no fim da página.
- Em **Revisão técnica**, registre quando o conteúdo foi revisado, por quem e quando revisar de novo. Em
  **Marcação**, escolha **Precisa de revisão** (lei, alíquota ou prazo novo) ou **Pode excluir** (não faz mais
  sentido) e escreva o motivo em **Observação**. Ela aparece no alto da tela para quem abrir o conteúdo.
- Nas listas do blog e do glossário, escolha a **Situação** para ver só os marcados. O filtro é automático.
- A tela **Revisões** mostra tudo o que está marcado ou vencido. Depois de revisar, clique em
  **Já resolvi, tirar a marcação**, preencha **Revisado em** e publique.

Assuntos tributários mudam com frequência. Recomendação: revisar artigos e termos com valores, alíquotas ou prazos
pelo menos uma vez por ano, e sempre que houver mudança na lei.

## Histórico de versões

Clique em **Versões** no editor. Cada publicação, despublicação e restauração fica registrada com data e pessoa.
**Restaurar** traz o texto daquela versão para o editor, sem publicar. Revise e publique quando quiser.

## Se aparecer "Conflito de edição"

Significa que o mesmo conteúdo foi salvo em outra aba ou por outra pessoa. Para não apagar o trabalho de ninguém, o
painel para de salvar. Copie o que você escreveu (se precisar), clique em **Recarregar agora** e aplique de novo.

## Google e compartilhamento

Em **Google e compartilhamento** você pode escrever um título (até 70 caracteres) e uma descrição (até 170) só para o
Google. Se deixar em branco, o site usa o título e o resumo. A prévia mostra como deve aparecer na busca.

## Imagens

Não existe uma tela separada de imagens: elas são enviadas direto no editor (no texto ou na capa) e reduzidas e
otimizadas automaticamente.

A **descrição** da imagem é opcional, mas vale escrever quando a imagem traz informação: "Contadora conferindo notas
fiscais na mesa". Evite "imagem", "foto" ou o nome do arquivo.

## Categorias e links úteis

- **Categorias**: crie, renomeie ou exclua os assuntos do blog. A ordem da lista é a ordem dos filtros no blog:
  arraste a categoria pelo ícone de pontinhos ou use as setas. A ordem é salva sozinha. Ao excluir uma categoria, os
  artigos dela ficam "sem categoria".
- **Links úteis**: escolha a seção (Links úteis, Certidões ou Conselhos), o grupo, o nome e o endereço. Desmarque
  **Mostrar no site** para esconder um link sem apagar.

## Configurações (administradores)

### Banner da página inicial

Serve para destacar o assunto do momento e levar a pessoa ao WhatsApp.

1. Clique em um modelo (Reforma tributária, CNPJ técnico, Dívidas do MEI...) ou escreva o seu texto.
2. Em **Palavras em destaque**, copie um trecho do título (por exemplo, `Reforma tributária`). Ele fica em dourado e, se
   for o começo do título, em letra bem maior. O quadro azul logo abaixo mostra como fica. Destaques de uma a três palavras
   têm mais impacto.
3. Se o assunto tem prazo, preencha a **Contagem de dias**: a data e o que acontece nela. A faixa dourada mostra "Faltam 67
   dias" e diminui sozinha. Depois da data ela some, mas o resto do banner continua: lembre de trocar o texto.
4. Se quiser, envie uma imagem (o assunto da foto deve estar no meio ou à direita) e indique um artigo do blog em **Link
   para ler mais**.
5. Marque **Mostrar o assunto do momento no banner** e clique em **Salvar**.

Quando o assunto passar, desmarque e salve: volta o banner normal e o texto fica guardado.

### Dados do site

Altere telefone, WhatsApp, e-mail, Instagram, endereço, horário, mensagens prontas do WhatsApp, dados da empresa,
missão, visão, valores, nomes e cargos da equipe. Cada bloco tem o próprio botão **Salvar**. O site é atualizado logo
depois.

**Perguntas frequentes** ficam na mesma tela. Em "Onde aparece", escolha **Geral** (aparece em todas as páginas com
perguntas) ou uma especialidade.

Para trocar fotos da equipe ou o logotipo, fale com a equipe técnica.

## Usuários (administradores)

O painel aceita no máximo **duas contas**: a do responsável técnico e a da cliente. O banco recusa uma terceira.
As contas são criadas pelo responsável técnico (leva uns 3 minutos):

1. Entre em [supabase.com/dashboard](https://supabase.com/dashboard), abra o projeto **maxima-contabilidade-ms** e vá
   em **Authentication › Users**.
2. Clique em **Add user › Create new user**. Digite o e-mail e uma senha forte (de preferência gerada por um
   gerenciador de senhas, com 16 caracteres ou mais), marque **Auto Confirm User** e crie. Nenhum e-mail é enviado.
3. Libere o acesso:
   - **Primeira conta**: no **SQL Editor**, rode `select public.bootstrap_first_admin('email-da-conta@dominio.com.br');`.
   - **Segunda conta**: entre no painel com a primeira, abra **Usuários** e escolha o papel **Administrador**.
4. Entregue a senha à pessoa pessoalmente ou pelo gerenciador de senhas, nunca por e-mail ou mensagem salva.

Para trocar uma conta (por exemplo, a cliente mudou de e-mail), exclua a antiga em **Authentication › Users** e crie
a nova. O conteúdo continua no site; só deixa de mostrar quem o criou.

Para tirar o acesso de alguém sem excluir a conta, desmarque **Ativo** em **Usuários**. Ninguém consegue mudar o
próprio papel.

### Senha

A senha é fixa: o painel não tem opção de trocar nem de recuperar. Se for preciso trocar (esquecimento ou suspeita de
vazamento), o responsável técnico define uma nova no **SQL Editor** do Supabase:

```sql
update auth.users
set encrypted_password = extensions.crypt('NOVA-SENHA', extensions.gen_salt('bf'))
where email = 'email-da-conta@dominio.com.br';
-- Se houver suspeita de vazamento, encerre também as sessões abertas:
delete from auth.sessions where user_id = (select id from auth.users where email = 'email-da-conta@dominio.com.br');
```

Depois, feche a consulta sem salvar, para a senha não ficar no histórico do SQL Editor.

## Boas práticas

- Não informe valores, alíquotas ou prazos sem fonte oficial. Prefira "consulte seu contador" a prometer resultados.
- Nunca publique dados de clientes (nomes, CPFs, CNPJs, valores).
- Saia do painel (**Sair**, no menu) quando usar um computador compartilhado.
- Use uma senha forte e só sua. Não compartilhe a conta.
