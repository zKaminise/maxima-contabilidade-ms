# Imagens e marca

## Origem

Todas as imagens institucionais vieram do site atual da cliente (páginas públicas). Nenhuma imagem de banco de
imagens, ilustração gerada ou foto de terceiros foi adicionada.

| Arquivo | Origem | Tratamento |
| --- | --- | --- |
| `public/images/marca/logo-horizontal.png` e `-branco.png` | Logotipo do site atual | Fundo convertido em transparência; versão horizontal montada para o cabeçalho |
| `public/images/marca/simbolo.png`, `simbolo-branco.png`, `logo-vertical.png` | Logotipo do site atual | Recorte e transparência |
| `src/app/icon.png`, `src/app/apple-icon.png` | Símbolo da marca | Ícones do navegador e do iPhone |
| `public/images/equipe/{marilde,yasmin,rafaela,andreia,joao-paulo}.webp` | Fotos individuais do site atual | Recorte 4:5, 800×1000, WebP |
| `public/images/equipe/equipe-escritorio.webp`, `equipe-recepcao.webp` | Fotos de grupo do site atual | 1100×1375, WebP |
| `public/images/equipe/equipe-logo.webp` | Foto da equipe com o logotipo | 1600×900, WebP |

Scripts que geram esses arquivos (a partir das cópias locais em `.migration-cache/`, fora do Git):
`scripts/assets/build-brand-assets.cjs` e `scripts/assets/build-team-photos.cjs`.

## Pendências

- Pedir os **arquivos vetoriais oficiais** do logotipo (SVG/PDF/AI). A versão horizontal do cabeçalho foi montada a
  partir da versão vertical e precisa da aprovação da cliente.
- Confirmar a **autorização de uso de imagem** das pessoas nas fotos e quem aparece nas fotos de grupo.

## Imagens enviadas pelo painel

- Convertidas no navegador para WebP, até 1920 px de largura e 5 MB.
- Gravadas no bucket público `media`, pasta `uploads/AAAA/MM/`.
- Texto alternativo obrigatório; legenda, fonte e licença opcionais.
- Imagens importadas dos artigos antigos ficam em `legacy/` no mesmo bucket.
- Uma imagem em uso (capa ou dentro de um texto) não pode ser excluída.

## Boas práticas para a equipe

- Prefira fotos próprias. Para banco de imagens, guarde a licença no campo "Licença".
- Texto alternativo descreve o que a imagem mostra e por que ela está ali ("Contadora conferindo notas fiscais"),
  não "imagem" ou o nome do arquivo.
- Capa de artigo: proporção 16:10, pelo menos 1600 px de largura.
