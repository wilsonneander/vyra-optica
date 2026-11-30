# Academias

Categoria das academias de ginástica, estúdios e centros de treinamento. Aberta em 2026-11-30 com o primeiro modelo Standard. O nicho tem duas marcas de demonstração: a **Carga Academia** (Campinas) e a **Arranque Academia** (Goiânia), cada uma com três unidades; identidade, tom de voz e perfis digitais de exemplo (Instagram, Facebook, LinkedIn e WhatsApp Business com catálogo, boas-vindas e respostas rápidas) estão em [MARCA.md](MARCA.md).

- **Carga Standard**: página única (o "Standard 1" do briefing), com a campanha de Black Friday na capa ("Pague só em 2027", de 26/11 a 30/11, botão "Matricule-se já!"). Referências enviadas pelo cliente (ironside.framer.media: blocos grandes, grade "no salão hoje", planos simples com o mais popular em destaque; smartfit.com.br: planos com fidelidade e condições), refeitas com marca, textos e composição próprios.

| Pasta | O que é |
|---|---|
| `_build-carga-standard/` | Código-fonte e conteúdo (`content.js`, `icons.js`, `style.css`, `app.js`, `build.js`, `gerar-mapa.js`, `preparar-imagens.js`, fotos e créditos) |
| `standard/carga-standard/` | **Site pronto**, com `404.html`, `sitemap.xml` e `robots.txt` |
| `MARCA.md` | Identidade da Carga e perfis digitais de exemplo |

- **Arranque Standard**: o segundo Standard, também página única, com marca própria (**Arranque Academia**, Goiânia, identidade e perfis no fim do [MARCA.md](MARCA.md)). O destaque é a capa em carrossel de 3 slides (campanha "Pague só em 2027", planos e modalidades), com a composição dos banners de campanha da referência Bluefit refeita com marca, textos e fotos próprios.

| Pasta | O que é |
|---|---|
| `_build-arranque-standard/` | Código-fonte e conteúdo do Arranque (mesma divisão de arquivos do Carga) |
| `standard/arranque-standard/` | **Site pronto**, com `404.html`, `sitemap.xml` e `robots.txt` |

Faltam 2 modelos para o mínimo de 4 da categoria.

## Gerar

```bash
node templates/academias/_build-carga-standard/build.js
node templates/academias/_build-arranque-standard/build.js
```

Fotos e mapa (só quando mudarem; precisam do `sharp` instalado fora do projeto):

```bash
cd templates/academias/_build-carga-standard
NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg do Unsplash>
NODE_PATH=<pasta com node_modules> node gerar-mapa.js grafite img/mapa_cambui.webp   # apague a pasta tiles/ depois
```

## Carga Standard

Página única, tema escuro como padrão (o claro troca fundo e texto e mantém o limão). Preto `#000000`, branco `#FFFFFF` e verde-limão `#A0E74B`, com grafite `#1C1F20` e verde-escuro `#2F6B1E` nos detalhes. Títulos em Saira itálica condensada, texto em Red Hat Text.

Seções, na ordem: capa da campanha (contagem até o fim, selo girando, faixa corrida), números, a academia (texto, diferenciais e carrossel), modalidades por segmento (o que inclui, duração, nível, valor e unidades), grade de aulas por dia e unidade (hoje já marcado), professores (com CREF), estrutura e galeria por categoria, unidades (foto, endereço e botão do Google Maps), planos (o mais escolhido em destaque, condições de pagamento, cancelamento e congelamento), horário de funcionamento (cada dia como uma barra de 24 horas, com a hora atual), aula experimental (botão direto do WhatsApp com "Olá! Gostaria de agendar uma aula experimental." e o agendamento com modalidade, unidade, professor, dia e horário), depoimentos, Instagram, dúvidas, regras da casa (com saúde e segurança em destaque: questionário PAR-Q, atestado, equipamento das lutas), contato com consentimento LGPD e rodapé com mapa do OpenStreetMap e CNPJ fictício.

- **A campanha some sozinha**: `campanha.inicio` e `campanha.fim` no `content.js`. Depois do fim, a contagem e as faixas "Na Black Friday" dos planos desaparecem; para trocar de campanha, mude os textos de `campanha` e as linhas `black` dos planos.
- **Grade e agendamento vêm do mesmo lugar**: a lista `grade` do `content.js` (dias, hora, modalidade, professor e unidade) monta a tabela de horários e os dias e horários livres da aula experimental. Musculação não tem turma: qualquer hora cheia do funcionamento, com os professores de musculação.
- **Unidades**: cada uma diz em `tem` quais modalidades oferece; no agendamento, a unidade sem a modalidade escolhida aparece riscada.
- Botão de tema novo em `templates/_comum/tema-anilha.js`: uma anilha que rola pela barra até o sol ou a lua. Chaves do navegador: `carga-tema` e `carga-cookies`.
- SEO básico: título e descrição por página, Open Graph, `canonical`, `sitemap.xml`, `robots.txt` e dados estruturados `ExerciseGym` de cada unidade.
- O briefing pede a "imagem enviada como referência" na capa, mas ela não veio junto. A capa usa uma foto do Unsplash de uma aluna sorrindo na barra fixa; o letreiro em chinês do fundo foi desfocado no `preparar-imagens.js`. Para usar a foto da referência, troque `capa-black` em `img/fotos/` (1100x1375).
- Fotos do Unsplash com créditos em `img/creditos.json` e no rodapé. Preços, endereços, CREF, telefones e CNPJ são de demonstração (`// [EXEMPLO]` no `content.js`).

## Arranque Standard

Página única, tema claro como padrão (o escuro inverte fundo e texto e mantém o azul). Preto `#0B0B0B`, branco, azul elétrico `#1749FF`, grafite `#242424` e cinza claro `#F2F2F2`. Títulos em Anybody condensada e reta, texto em Schibsted Grotesk. Assinatura: cantos cortados na diagonal do A do símbolo e etiquetas inclinadas.

Seções, na ordem: faixa de aviso da campanha (com contagem), capa em carrossel, faixa de destaques em azul, sobre a academia (diferenciais, estrutura, equipamentos, ambiente), modalidades em índice por segmento (o que inclui, horários das aulas, duração e valor), professores, estrutura e galeria em faixa por categoria (foto ampliada), unidades (fachada, endereço e botão do Google Maps), planos (o Anual em destaque, condições de pagamento, cancelamento e congelamento), horário de funcionamento (cada dia é uma coluna do relógio de 24 horas, com a hora atual), aula experimental ("Comece hoje a transformar sua rotina.", botão do WhatsApp com "Olá! Gostaria de agendar uma aula experimental." e o agendamento com modalidade, unidade, professor, dia e horário), depoimentos, Instagram, dúvidas, regras da casa (saúde e segurança em destaque), contato com consentimento LGPD e rodapé com mapa do OpenStreetMap e CNPJ fictício.

- **Modalidades em índice**: nomes grandes vazados, agrupados por segmento; o escolhido fica azul e abre ao lado (foto, o que inclui, horários, duração, valor e aula experimental). No celular vira acordeão.
- **Galeria em faixa**: fotos que correm para o lado (arraste, setas e barra de progresso), com as categorias em texto sublinhado. Opções dos formulários, abas das regras e unidades do rodapé também sem caixas: texto com marcação e sublinhado azul.
- **Capa em carrossel**: 3 slides (campanha, planos com o menor preço, modalidades com a aula experimental). Troca sozinha a cada 6,5 s só enquanto aparece na tela, sem setas nem pausa; quem quiser troca pelas abas com barra de progresso, pelo teclado ou arrastando no toque. Com o foco do teclado dentro, a troca espera; com movimento reduzido nada troca sozinho. A troca é um corte diagonal com uma faixa azul passando, só com CSS. Cada foto tem a versão larga e a em pé do celular (`<picture>`), e só a primeira é pré-carregada.
- **Campanha com data**: `campanha.inicio` e `campanha.fim` no `content.js`. Fora das datas, o primeiro slide mostra o texto de `campanha.depois`, e a faixa de aviso e as linhas de campanha dos planos somem.
- **Horários vêm da grade**: a lista `grade` do `content.js` monta os horários de cada card de modalidade e os dias e horários livres da aula experimental.
- Botão de tema novo em `templates/_comum/tema-arranque.js`: um rack de pé em que a barra sobe até o sol ou desce até a lua; no menu do celular vai a versão deitada e baixa (`T.rack(..., true)`). Chaves do navegador: `arranque-tema` e `arranque-cookies`.
- SEO básico: título e descrição, Open Graph, `canonical`, `sitemap.xml`, `robots.txt` e dados estruturados `ExerciseGym` de cada unidade.
- Fotos do Unsplash com créditos em `img/creditos.json` e no rodapé; `preparar-imagens.js` recorta bandeiras e letreiros de outras marcas (`area`, `areaCel`). Mapa: `NODE_PATH=<pasta com node_modules> node gerar-mapa.js azul img/mapa_bueno.webp` (apague a pasta `tiles/` depois). Preços, endereços, CREF, telefones e CNPJ são de demonstração (`// [EXEMPLO]` no `content.js`).
