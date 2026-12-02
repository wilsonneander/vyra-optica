# Gourmet: modelo Premium "Empajohn"

Nicho **gourmet**, caso à parte no catálogo: só modelos Premium (três previstos). Este é o primeiro, feito para um **cliente real**, a Empajohn Empadaria Artesanal (CLS 209 Sul, Brasília). Base: o Fornalha Premium (`templates/lanches/_build-fornalha-premium`), adaptado para a marca e o cardápio da empadaria.

| Pasta | O que é |
|---|---|
| `_build-empajohn-premium/content.js` | Todo o conteúdo: marca, horários, cardápio com preços, tamanhos, roleta, equipe, FAQ, políticas. `[PREENCHER]` = dado real que o cliente ainda precisa passar; `[EXEMPLO]` = texto provisório para aprovação |
| `_build-empajohn-premium/build.js` | Gera `index.html` e `404.html` |
| `_build-empajohn-premium/style.css`, `app.js` | Design e interação (o `app.js` publicado leva junto o script de tema de `_comum/tema-lanches.js`) |
| `_build-empajohn-premium/icons.js` | Ícones próprios e a empada desenhada (roleta, fita, cursor) |
| `_build-empajohn-premium/marca/` | Arquivos de logo enviados pelo cliente (verde, preto, colorido, branco e o rosto do John) |
| `_build-empajohn-premium/img/` | Fotos e recortes gerados por `imagens.js`, mapa gerado por `gerar-mapa.js` |
| `premium/empajohn-premium/` | **Site pronto** (abre pelo `index.html`) |

## Gerar

```bash
node templates/gourmet/_build-empajohn-premium/build.js
```

Fotos, recortes da marca e mapa só precisam ser gerados de novo se mudarem (precisam do `sharp` instalado fora do projeto):

```bash
NODE_PATH=<pasta com node_modules> node templates/gourmet/_build-empajohn-premium/imagens.js
NODE_PATH=<pasta com node_modules> node gerar-mapa.js img/mapa_asa-sul.webp   # rodar dentro de _build-empajohn-premium/
```

`imagens.js` baixa as fotos do cardápio digital do próprio cliente (empajohn.menudino.com) e pula as que já existem; para trocar uma foto, apague o arquivo em `img/` e rode de novo. As duas latas sem foto no cardápio (Coca-Cola Zero e Guaraná Zero) são desenhadas. A fachada vem de `marca/fachada.png` (foto enviada pelo cliente).

Os dois vídeos vêm dos posts do Instagram do cliente e foram convertidos com ffmpeg (pacote npm `ffmpeg-static`, fora do projeto) para 540px de largura, H.264 com `faststart`:
- `img/video-cardapio.mp4` (post DePWzXmujMi, o John na frente da loja): sem áudio, toca em loop no painel só na tela Cardápio
- `img/video-historia.mp4` (post Db6GJDvO1qC, o John na cozinha contando a história): com áudio, começa mudo quando aparece na tela e tem o botão "Ouvir o John"
- `video-*.webp` são os quadros de capa (poster) de cada um

## Como é

Mesma estrutura do Fornalha: painel fixo verde da marca à esquerda e duas telas à direita (Início e Cardápio) que trocam sem recarregar, com uma cortina verde com o rosto do John entre elas. Versão leve a pedido do cliente: fontes finas e menores, pouco texto e muito respiro.

- **Carregando** (toda vez que a página abre ou recarrega, cerca de 3s): o John entra e se mexe com os dois olhos abertos e, no meio, fecha um olho na mesma piscadela da logo; o nome "empajohn" entra em cima do rosto (logo principal) e a cortina verde abre o site. Só abre depois da animação inteira (`ANIMACAO_MS` no `app.js`) e de a página carregar; não tem atalho para pular
- **Tira dos mais vendidos**: no pé do painel verde, no lugar do nome gigante (nas duas telas), inclinada e correndo sem parar; mostra os itens com `fav: true` no `content.js` (conferir a lista com o cliente)
- **Transição entre páginas** (Início e Cardápio, cerca de 2,7s): a cortina verde cobre a tela, só o avatar branco faz a piscadela inteira e só então a cortina sai; a página nova é montada por baixo. Cliques durante a transição são ignorados Peças em `imagens.js`: `rosto-sem-olhos.png` (rosto sem os dois olhos) e `piscada.png` (o olho fechado recortado da logo); os olhos abertos são desenhados em CSS.. Uma vez por visita; clique ou tecla pula
- **Painel**: logo igual à da fachada (nome em arco branco em cima do rosto do John em preto e branco com contorno branco, `img/rosto-logo.png`), direto no fundo verde com a navegação na mesma linha, "Empada não... EMPAJOHN!" e a frase na largura toda, **foto da fachada no Início e o vídeo da fachada no Cardápio** (trocam com um esmaecimento) e o letreiro EMPAJOHN que estica com o mouse (eixo de largura da Fredoka)
- **Topo**: loja aberta ou fechada (horário de Brasília) ao lado da sacola
- **Início**: capa em carrossel com as quatro fotos do cliente (`fotos/capa-*.png`; setas, pontos, arraste, pausa no mouse); **Quem somos** numa faixa verde com o John desenhado ao fundo, três destaques e o vídeo do John inclinado saindo da faixa, com sombra dourada e o selo "a empada mais amada de bsb" girando; **Galeria** em faixa horizontal que anda de lado conforme a página desce (no celular, arrasta com o dedo), com barra de progresso e foto ampliada no centro; **Avaliações** com a foto da cliente (`fotos/avaliacao.png`) e o placar do Google refeito em HTML (nota 5,0, 22 avaliações, link para o Maps) e, ao lado, uma avaliação real por vez com o trecho principal sublinhado e as iniciais de cada pessoa (o anel dourado enche e passa para a próxima; pausa com o mouse em cima); Instagram; horários com o dia de hoje; entrega; **card do iFood** (vermelho do iFood, logo oficial em branco de `marca/ifood.svg`, motinha levando a empada pela rua tracejada do card); pagamento e combinados; FAQ curto
- **Cardápio**: as 26 opções reais com preço em quatro abas, **Salgadas, Doces, Vegetarianas e Bebidas** (o café entra em Bebidas; a PalmiJohn aparece em Salgadas e Vegetarianas), selo "Sem carne suína" na Caipira. O **prato aberto troca o tamanho do mesmo recheio** (Mini, Empajohn ou Big, com preço e foto de cada um)
- **Sacola**: a foto voa até a sacola, entrega ou retirada na loja, pedido mínimo de R$ 30 para entrega, taxa "a combinar" (o cliente não informou a taxa) e o pedido vai formatado para o WhatsApp. Encomendas são combinadas pelo WhatsApp (formulário de contato tem o assunto "Encomenda ou pedido grande")
- **Rodapé** enxuto: faixa "Fala com o John" com um botão do WhatsApp (sem formulário), mapa padrão do OpenStreetMap na CLS 209/210 recolorido em verde, "Onde entregamos", links legais (Termos, Privacidade, Encomendas e cancelamento, Preferências de cookies) e CNPJ fictício
- **Premium**: cursor padrão do sistema (sem estilização, pedido do cliente), botões magnéticos com a massa crescendo no hover, rolagem com direção (monta descendo e desfaz subindo), títulos que deslizam de lado
- Celular: barra verde com rosto, Menu (navegação, "Pedir no WhatsApp" e tema) e sacola; o painel com a fachada ou o vídeo aparece no topo das duas telas; WhatsApp só ícone

## Identidade

- Cores do cliente: verde `#055434`, verde secundário `#2A5237` e branco. Apoio: dourado da massa assada `#E9A94B`, creme `#F5EEDF`, quase preto esverdeado `#0E1F16`
- Fontes: **Fredoka** (títulos, redonda como o "empajohn" do logo, com eixo de largura) + **Gabarito** (texto). Dupla ainda não usada no catálogo
- Logo principal: o verde e branco. O colorido fica guardado em `marca/`

## Pendências com o cliente

- Links da loja no iFood e da página no Facebook (`marca.ifood` e `marca.facebook` no `content.js`; hoje apontam para as páginas iniciais). WhatsApp, telefone, e-mail, domínio, perfil do Instagram, link do Grupo VIP e do Clube do John, bloco e loja na CLS 209, razão social e CNPJ real (`content.js`, marcados `[PREENCHER]`)
- Confirmar o sábado fechado e a sexta das 10h às 17h (vieram assim nas informações)
- Área e taxa de entrega, formas de pagamento, regras de encomenda e cancelamento, respostas do FAQ (marcados `[EXEMPLO]`)
- Avaliações: trechos reais do Google Maps lidos em 2026-12-02 (`content.js`, `google` e `avaliacoes`); atualizar a nota e o total quando mudarem. A seção de equipe saiu na versão leve; o vídeo do John faz esse papel
- No cardápio digital, a Empajohn Frango Caipira (700g) está com a descrição do Frango com Requeijão; aqui usamos a descrição da Caipira
- Antes de publicar de verdade: tirar o `noindex` e o `robots.txt` que bloqueia buscadores

## Tema claro e escuro

Controle de duas posições fixo na lateral direita no computador (o botão do forno que gira de dia para noite, peças de `templates/_comum/tema-lanches.js`). No celular fica só dentro do menu. Abre no claro; a escolha fica em `localStorage` `empajohn-tema` e `?tema=escuro` no link também vale. O painel verde da marca fica igual nos dois temas.
