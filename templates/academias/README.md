# Academias

Categoria das academias de ginástica, estúdios e centros de treinamento. Aberta em 2026-11-30 com o primeiro modelo Standard. O nicho tem quatro marcas de demonstração: a **Carga Academia** (Campinas), a **Arranque Academia** (Goiânia), o **Cerne Clube de Treino** (São Paulo) e o **Florada Clube Feminino** (Florianópolis); identidade, tom de voz e perfis digitais de exemplo (Instagram, Facebook, LinkedIn e WhatsApp Business com catálogo, boas-vindas e respostas rápidas) estão em [MARCA.md](MARCA.md).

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

- **Cerne Premium**: o Premium do nicho ("Fitness Premium Experience"), com marca própria (**Cerne Clube de Treino**, São Paulo, identidade e perfis na terceira parte do [MARCA.md](MARCA.md)). Site modular em que cada seção (e cada modalidade) liga e desliga no painel, simulador de IMC, antes e depois com controle de arrastar, Portal do Aluno e painel administrativo.

| Pasta | O que é |
|---|---|
| `_build-cerne-premium/` | Código-fonte: `content.js` (dados), `render.js` (listas, usado no build e no navegador), `base.js` (efeitos e armazenamento), `site.js`, `aluno.js`, `painel.js`, `style.css`, `icons.js`, fotos e mapa |
| `premium/cerne-premium/` | **Site pronto**: `index.html`, `aluno.html` (Portal do Aluno), `painel.html` (painel), `404.html`, `sitemap.xml` e `robots.txt` |

- **Florada Premium**: o segundo Premium, um clube feminino de bem-estar com marca própria (**Florada Clube Feminino**, Lagoa da Conceição, Florianópolis, identidade e perfis na quarta parte do [MARCA.md](MARCA.md)). Ioga, pilates, dança ao ar livre, natação, saunas e nutrição, com fotos de mulheres treinando dentro e fora do clube. Referência de desenho: luxury-spa.framer.website (serifada grande e centralizada, capa guiada pela rolagem, serviços em faixa de fotos, chamada sobre foto, marca gigante no rodapé), refeita com marca, textos e composição próprios.

| Pasta | O que é |
|---|---|
| `_build-florada-premium/` | Código-fonte: `content.js` (dados), `build.js`, `app.js`, `style.css`, `icons.js`, `preparar-imagens.js`, `gerar-mapa.js`, fotos e créditos |
| `premium/florada-premium/` | **Site pronto**: `index.html` (página única), `404.html`, `sitemap.xml` e `robots.txt` |

Com o Florada, a categoria chega ao mínimo de 4 modelos (2 Standard e 2 Premium).

## Gerar

```bash
node templates/academias/_build-cerne-premium/build.js
node templates/academias/_build-carga-standard/build.js
node templates/academias/_build-arranque-standard/build.js
node templates/academias/_build-florada-premium/build.js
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
- Fotos do Unsplash com créditos em `img/creditos.json` e no rodapé (`NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>`). Vídeos do Mixkit (licença livre) em `img/video/`, gerados em cor por `FFMPEG=<ffmpeg> CLIPES=<pasta com os mp4> node videos.js`. Mapa: `node gerar-mapa.js cinza img/mapa_jardins.webp` (apague a pasta `tiles/` depois). Preços, endereços, CREF, telefones, alunos e CNPJ são de demonstração (`// [EXEMPLO]` no `content.js`).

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

## Cerne Premium

Desenho refeito em 2026-11-30 a partir da referência vyrnex.framer.website e ajustado na mesma data: interface em preto, branco e cinzas, com o roxo #7C4DFF só nos detalhes (trocável no painel); fotos e vídeos em cor. Tema claro como padrão com faixas escuras (capa, método, equipe e rodapé), escuro completo. Títulos em Archivo expandida, caixa-alta e dois tons (no conteúdo, `|` marca onde começa a parte em cinza), texto em Wix Madefor Text e rótulos em Fragment Mono. Fotos sempre retangulares. Botão de tema `templates/_comum/tema-cerne.js`: um peso, com a anilha que rola pela barra até o sol ou a lua levando o ícone ativo.

Camada Premium: carregamento com anéis que se desenham e o cerne que enche (só na home), cursor próprio com palavras, botões da marca (a cápsula roxa do símbolo fica de pé ao lado do texto e cresce até encher o botão no hover, com o texto trocando) e magnéticos, cortina em cápsula na troca de página, rolagem com direção (monta descendo, desfaz e refaz subindo), vídeos de fundo na capa, no método e na aula experimental (só tocam quando aparecem; com movimento reduzido fica o pôster), fita inclinada, modalidades em cartões empilhados que grudam no topo e depoimentos em faixa corrida. Sem modelo 3D.

Páginas (cada item do menu é uma página; o campo `pagina` de cada seção no `content.js` diz onde ela fica): **Início** (`index.html`, objetiva: capa, o clube com números e método, atalhos para as páginas, depoimentos, Instagram e contato), **Modalidades** (um cartão por modalidade e o carrossel da estrutura e galeria), **Planos** (abas com o preço e o mapa das modalidades, condições e dúvidas), **Horários** (grade da semana e a aula experimental com modalidade, professor, dia e horário, fecha no WhatsApp), **Equipe** (cartões dos professores e os conteúdos que eles escrevem) e **Evolução** (antes e depois e a calculadora de IMC). Rodapé com unidades, mapa do OpenStreetMap, horário de funcionamento e CNPJ fictício. O Portal do Aluno fica só no menu do topo, e as regras do clube numa janela. Botões de aula experimental das outras páginas levam aos Horários já com a modalidade e o professor no endereço (`horarios.html?mod=boxe&prof=mei`).

- **Seções que ligam e desligam**: o painel grava `cerne-config` no navegador; um script no `<head>` esconde as seções desligadas antes de pintar (somem da página, do menu e do rodapé, sem espaço vazio; desligar a seção principal de uma página tira a página do menu e dos atalhos) e outro, logo depois do `<main>`, aplica ordem (dentro de cada página), nomes, títulos, textos e fotos. Cada modalidade também liga e desliga: somem o cartão, o link do índice, o plano que só tinha ela, o professor que só dava ela, a turma da grade, a história de evolução e a opção da aula experimental.
- **Perfis prontos de negócio** no painel: Academia completa, Studio de Pilates, Studio de dança, Box de CrossFit e Studio de luta. Um clique liga só as seções do perfil; nada é apagado.
- **Listas editáveis** (planos, modalidades, horários, professores, unidades, histórias, depoimentos, galeria, conteúdos e avisos): `render.js` desenha o HTML no build (para buscadores) e redesenha no navegador quando o painel muda algo. O editor do painel é um só, montado pelos esquemas de `painel.js`. Fotos enviadas pelo painel são reduzidas no navegador (até 1400 px).
- **IMC**: duas réguas (peso e altura) para arrastar, com o número grande que também aceita digitar, e um medidor em meia-lua com as faixas da OMS para adultos de 20 a 59 anos; o ponteiro, a faixa acesa e o texto mudam na hora, sem botão. Aviso de que é informativo e não diagnóstico e chamada para os planos e o WhatsApp. Nada é enviado.
- **Antes e depois**: histórias de perda de peso (Rodrigo, de barriga a abdômen definido, e Sofia), com quilos, cintura e tempo e sempre com acompanhamento; só aparece a história com o termo de autorização marcado no painel. Os bancos gratuitos não têm fotos reais do mesmo aluno antes e depois: o modelo usa fotos ilustrativas, sem rosto e de pessoas diferentes, com aviso no site. No site do cliente, entram as fotos reais e autorizadas do próprio aluno, pelo painel.
- **Portal do Aluno** (`aluno.html`): entrar, ativar conta com o código de matrícula e recuperar senha (a resposta é igual exista ou não a conta); início com saudação, plano, próximas aulas, atalhos e resumo da evolução; evolução física com registro, gráfico, comparação entre datas e histórico; histórico de IMC só com consentimento, que pode ser retirado apagando tudo; plano e matrícula sem nenhum valor financeiro fictício (o espaço das faturas espera a integração); agenda com reserva e cancelamento até 2 horas antes; avisos e WhatsApp. Demonstração: `aluna@cerneclube.com.br` e `cerne2026`.
- **Painel** (`painel.html`): o administrador (`admin@cerneclube.com.br`, `admin2026`) vê tudo; a equipe (`equipe@cerneclube.com.br`, `equipe2026`) vê horários, avisos, alunos e avaliações e a tabela de permissões. O aluno só entra no portal.
- **Segurança e integração**: nesta demonstração tudo fica no `localStorage` do aparelho, e as senhas criadas são guardadas só como resumo SHA-256. O ponto de troca para o site real é o objeto `Banco` em `base.js` (API com login no servidor, HTTPS e dados físicos com acesso por papel). Chaves: `cerne-tema`, `cerne-cookies`, `cerne-config`, `cerne-contas` e `cerne-aluno-*`.
- SEO: título e descrição, Open Graph, `canonical`, `sitemap.xml`, `robots.txt` (portal e painel fora da busca), dados estruturados `ExerciseGym` por unidade e `FAQPage`.
- Fotos do Unsplash com créditos em `img/creditos.json` e no rodapé (`NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>`). Mapa: `node gerar-mapa.js cerne img/mapa_jardins.webp` (apague a pasta `tiles/` depois). Preços, endereços, CREF, telefones, alunos e CNPJ são de demonstração (`// [EXEMPLO]` no `content.js`).

## Florada Premium

Página única contada como um dia no clube, da ioga ao nascer do sol à sauna no fim da tarde. Tema claro como padrão (branco e rosa-claro, com faixas vinho na pausa, no agendamento e no rodapé) e escuro completo (noite #1A0912 com o rosa clareado). Rosa-claro, rosa, rosa-escuro, vinho, branco e amarelo de ipê. Títulos em Ibarra Real Nova com a palavra de destaque em itálico rosa, texto em Hanken Grotesk. Fotos sempre retangulares. Botão de tema novo em `templates/_comum/tema-florada.js`: uma haste com a flor do ipê, aberta junto do sol e fechada em botão junto da lua. Chaves do navegador: `florada-tema`, `florada-cookies` e `florada-abertura` (só na visita).

Seções, na ordem: capa, manifesto com três fotos em volta e os números do clube, Monte o seu dia (sobre foto), modalidades por segmento, o clube (carrossel dos espaços), uma pausa de um minuto (sobre foto), planos com a foto da turma ao lado, faixa de foto com uma frase, equipe, galeria por categoria, depoimentos (sobre foto), dúvidas com as políticas do clube, aula experimental (sobre foto), Instagram, contato com foto e rodapé com mapa do OpenStreetMap e CNPJ fictício. Desde o primeiro ajuste, as seções alternam foto sangrada (com véu e parallax) e fundo claro, para a página ter mais imagem e menos cor lisa.

Camada Premium:
- **Carregamento**: a flor do ipê se abre pétala por pétala, o nome sobe letra por letra e a tela se fecha num círculo. Só na primeira página da visita (`sessionStorage`).
- **Capa guiada pela rolagem**: a foto já abre cheia (alunas na postura da árvore na beira da lagoa), com o título e os botões; rolando, o dia passa em três quadros (6h40 ioga na beira da lagoa, 12h10 piscina, 17h30 dança no gramado), com um sol que atravessa o arco. Pétalas rosa e amarelas caem num `canvas` só enquanto a capa aparece.
- **Monte o seu dia** (a experiência dentro do site): a visitante escolhe como quer se sentir (com energia, em calma, mais leve, mais forte) e recebe um roteiro de três passos pelo clube; a cor do céu, o sol no arco, a hora e a foto mudam com o passo. "Quero viver este dia" leva ao agendamento com a modalidade, o dia e o horário já escolhidos. Os roteiros ficam em `dias` no `content.js`.
- **Uma pausa de um minuto**: respiração guiada com a flor (inspira 4 s abrindo, segura 4 s, solta 6 s fechando, quatro ciclos), com o anel amarelo contando o tempo e o texto lido por leitor de tela.
- **Modalidades em faixa de fotos**: no computador, cada modalidade é uma coluna de foto que se abre ao passar o mouse e mostra o que inclui, duração, valor avulso, professora, horários e cuidados (sauna e natação); no celular, acordeão vertical. Filtro por segmento em texto sublinhado.
- **Equipe em leque**: as cartas se abrem como cartas na mão conforme a rolagem; a escolhida sobe e a ficha aparece num painel parado embaixo. No celular, faixa lateral.
- Barra de rolagem da marca (alça rosa que fica amarela ao passar o mouse; no Firefox, barra fina nas cores da marca). Troca de tema com o tema novo se espalhando num círculo a partir do botão (View Transitions; sem suporte, as cores passam suavemente). Dúvidas e modalidades no celular abrem e fecham com a altura animada; janelas, aviso de cookies, abas das políticas e filtro da galeria entram e saem com movimento.
- Cursor próprio com palavras, botões magnéticos com o preenchimento amarelo que nasce onde o mouse entra (e encolhe para onde ele sai), o texto que troca letra por letra numa onda e um leve aperto ao clicar, palavras dos títulos que sobem uma a uma, fotos reveladas por máscara, manifesto que ganha cor com a rolagem, depoimentos em duas faixas que correm em sentidos opostos e rolagem com direção (monta descendo, desfaz e refaz subindo). Sem modelo 3D. Com movimento reduzido, tudo fica parado e a capa abre no primeiro quadro.

- **Agendamento**: modalidade, professora (ou sem preferência), dia (os próximos 8 dias com aula, pela `grade` do `content.js`) e horário, nome, WhatsApp e consentimento LGPD; fecha no WhatsApp com a mensagem pronta. Dias e horários em texto com sublinhado amarelo, sem caixas.
- **Políticas do clube** em abas (agendamento, atraso, cancelamento e remarcação, cuidados de saúde em destaque amarelo, garantia), com link a partir dos planos.
- SEO: título e descrição, Open Graph, `canonical`, `sitemap.xml`, `robots.txt` e dados estruturados `ExerciseGym` e `FAQPage`.
- Fotos do Unsplash (licença gratuita) com créditos em `img/creditos.json` e no rodapé (`NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>`; os originais saem de `https://unsplash.com/photos/<id>/download?w=2400`). Mapa: `node gerar-mapa.js florada img/mapa_lagoa.webp` (apague a pasta `tiles/` depois). Preços, endereço, registros profissionais, telefones, números do clube e CNPJ são de demonstração (`// [EXEMPLO]` no `content.js`).
