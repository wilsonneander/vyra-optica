# Gourmet: modelo Premium "Empajohn Letreiro"

Segundo Premium do nicho gourmet, da mesma **Empajohn Empadaria Artesanal** (CLS 209 Sul, Brasília) do primeiro modelo. Mesmo conteúdo, outro desenho: página única que abre como a porta da loja. Referência de composição: santancafe.framer.website (só a composição; textos, fotos e marca são da Empajohn).

| Pasta | O que é |
|---|---|
| `_build-empajohn-premium-letreiro/content.js` | Só os textos próprios deste desenho. Marca, cardápio, preços, horários, avaliações, FAQ e políticas vêm de `_build-empajohn-premium/content.js` (fonte única: mudou lá, muda aqui no próximo build) |
| `_build-empajohn-premium-letreiro/build.js` | Gera `index.html` e `404.html`; usa os ícones e as fotos do primeiro modelo |
| `_build-empajohn-premium-letreiro/style.css`, `app.js` | Design e interação (o `app.js` publicado leva junto o tema de `_comum/tema-lanches.js`) |
| `_build-empajohn-premium-letreiro/fotos/` | Fotos enviadas pelo cliente; `imagens.js` gera os `.webp` de `img/`. As que têm o nome de um item do cardápio (`ej-caprese`, `ej-frango-caipira`, `ej-frango-requeijao`) entram no lugar da foto antiga |
| `_build-empajohn-premium-letreiro/img/video-capa.mp4` | Vídeo da capa aberta (post DTd-AmhCZPI do Instagram do cliente), girado para a horizontal, sem som |
| `premium/empajohn-premium-letreiro/` | **Site pronto** (abre pelo `index.html`) |

## Gerar

```bash
node templates/gourmet/_build-empajohn-premium-letreiro/build.js
```

A foto da capa só precisa ser convertida de novo se mudar (precisa do `sharp` instalado fora do projeto):

```bash
NODE_PATH=<pasta com node_modules> node templates/gourmet/_build-empajohn-premium-letreiro/imagens.js
```

## Como é

- **Carregando**: a logo padrão (nome em cima do avatar) em fundo verde; o John pisca e a cortina abre o site
- **Capa, a porta que abre**: quadro palha com o letreiro EMPAJOHN em verde de ponta a ponta e cinco fotos de empada inclinadas por cima, dividido por uma fresta no meio. Ao rolar, as duas folhas correm para os lados como a porta da loja, as fotos voam para fora e aparece o vídeo horizontal das três empadas, sem o nome gigante, com "Empada não... Empajohn!", o horário de hoje e os botões. Com o mouse, as fotos e o letreiro acompanham de leve (cada foto numa profundidade) e, com o mouse perto da fresta do meio, as duas folhas giram nas dobradiças e a porta fica entreaberta. O letreiro é um SVG com `textLength`, então ocupa a largura exata em qualquer tela
- **Mais pedidos**: quatro cards desencontrados e inclinados, que se alinham conforme a rolagem; foto abre o produto, o + põe na sacola
- **Nossa história**: bloco verde-escuro com uma faixa de letras gigantes que corre com a rolagem, o vídeo do John inclinado no centro com o selo girando, duas fotos soltas em volta e os três fatos ao lado
- **A loja**: metade foto horizontal da fachada (`fotos/fachada-horizontal.png`), metade cartão com título, lista e botão
- **Assinatura do John**: bloco verde com a garfada da Carne na Cerveja, a troca MiniJohn/Empajohn/BigJohn com o preço e a foto de cada tamanho, os ingredientes em linha pontilhada e "Pôr na sacola"
- **Galeria por categoria** (Tudo, Salgadas, Doces, A loja): fotos em degraus com legenda em itálico, ampliadas no centro da tela
- **Avaliações**: as avaliações reais do Google em duas fitas que correm em sentidos opostos (pausam com o mouse)
- **Instagram** em faixa inclinada
- **Cardápio em vitrine**: à esquerda, uma foto grande que troca como uma cortina conforme o mouse ou a rolagem; à direita, cada recheio com a própria foto e um botão de preço para cada tamanho. A foto abre o produto. No celular fica só a lista com fotos.
- **Visite**: comanda de papel com o status da loja, horários com o dia de hoje, endereço, entrega, pagamento e o carimbo "Aberto até 20h" (ou "Forno descansando")
- Card do iFood; "Antes de pedir" em conversa (a pergunta escolhida sobe, o John digita e responde) com os três combinados embaixo; mapa padrão do OpenStreetMap com "Onde entregamos", rodapé verde baixo com logo, navegação, Grupo VIP e contato
- **Premium**: cursor padrão do sistema (pedido do cliente), botões magnéticos com o preenchimento que escorre, títulos que sobem palavra por palavra, fotos reveladas por máscara e rolagem com direção (monta descendo e desfaz subindo)

## Identidade

- Logo: sempre o nome em cima do avatar preto e branco com contorno branco (`rosto-logo.png`), no topo, no carregando e no rodapé
- Mesmas cores do cliente (verde `#055434`, `#2A5237` e branco) com creme `#F4ECD6`, palha `#ECDDB0`, dourado da massa `#E9A94B` e o laranja do toldo `#E0661F` só em detalhes (status e carimbo)
- Fontes: **Bricolage Grotesque** (títulos e letreiro) + **Figtree** (texto), diferentes do primeiro modelo
- Tema claro e escuro num disco redondo em degradê que vira lua (troca feita por `_comum/tema-lanches.js`), escolha salva em `empajohn-letreiro-tema`

## Pendências com o cliente

As mesmas do primeiro modelo (ver `README-empajohn-premium.md`), mais o link do Grupo VIP do John (`marca.grupoVip`; hoje o botão abre o WhatsApp) e o texto do grupo (`rodape.clubeTexto`, `[EXEMPLO]`).
