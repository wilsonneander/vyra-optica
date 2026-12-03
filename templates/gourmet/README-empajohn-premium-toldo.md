# Gourmet: modelo Premium "Empajohn Toldo"

Terceiro Premium do nicho gourmet, da mesma **Empajohn Empadaria Artesanal** (CLS 209 Sul, Brasília). Mesmo conteúdo e mesmas seções do Letreiro, outro desenho. Referências de composição: stillgrove.framer.website e cafehuas.framer.website (só a composição).

| Pasta | O que é |
|---|---|
| `_build-empajohn-premium-toldo/content.js` | Só os textos próprios deste desenho; o resto vem do Letreiro e do primeiro modelo (fonte única) |
| `_build-empajohn-premium-toldo/build.js` | Gera `index.html` e `404.html`; usa ícones, fotos e vídeos dos dois primeiros modelos |
| `_build-empajohn-premium-toldo/style.css`, `app.js` | Design e interação (o `app.js` publicado leva junto o tema de `_comum/tema-lanches.js`) |
| `_build-empajohn-premium-toldo/imagens.js` | Gera o perfil do Instagram e as MiniJohns recortadas (`rec-*.webp`); precisa do `sharp` fora do projeto |
| `premium/empajohn-premium-toldo/` | **Site pronto** (abre pelo `index.html`) |

```bash
node templates/gourmet/_build-empajohn-premium-toldo/build.js
```

## Como é

- **Capa**: o vídeo das três empadas em tela cheia. Na rolagem a câmera recua e ele vira a vitrine da fachada desenhada, com placa, toldo e balcão. As abas do toldo balançam com o mouse, o mouse nas bordas faz a câmera recuar e os adesivos se arrastam
- **Fitas cruzadas** que correm com a rolagem, e logo depois o **cardápio** (segunda seção)
- **Queridinhas**: uma tela por recheio, que sobe por cima da anterior com a borda em ondas; a empada gira na rolagem e cresce com o tamanho escolhido. A foto é sempre a da MiniJohn
- **História**: o John corre por um caminho tracejado; o vídeo e as fotos são as paradas
- **A loja**: porta de enrolar que sobe com a rolagem (ou com um toque) e mostra a fachada
- **Assinatura**: a Carne na Cerveja em camadas 3D (CSS), que se separam na rolagem e giram com o arraste
- **Galeria** em persianas, por categoria, com foto ampliada
- **Avaliações** reais do Google num monte de recados que se joga para o lado
- **Instagram**: arte do perfil de fundo (`fotos/perfil-instagram.png`), facho de luz no mouse e folhas desfocadas
- **Cardápio** em leque: a carta do meio vira e mostra tamanhos e preços
- **Visite**: plaquinha que balança e régua da semana com a hora de agora
- iFood, comandas que viram (perguntas), combinados, mapa padrão do OpenStreetMap e rodapé

## Identidade

- Verde `#055434`, verde-noite `#062A1B`, creme `#FBF6E9`, dourado `#F4B544` e o laranja do toldo `#F26A21` nos detalhes (botões, selos, ondinhas)
- Fontes: **Londrina Solid** (títulos) + **Hanken Grotesk** (texto)
- Logo sempre com o nome em cima do avatar; cursor padrão do sistema; tema no disco redondo, salvo em `empajohn-toldo-tema`

## Pendências com o cliente

As mesmas do primeiro modelo (ver `README-empajohn-premium.md`). A arte do perfil mostra nomes de seguidores e números de uma data: atualizar ou cobrir antes de publicar.
