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

`imagens.js` baixa as fotos do cardápio digital do próprio cliente (empajohn.menudino.com) e pula as que já existem; para trocar uma foto, apague o arquivo em `img/` e rode de novo. As duas latas sem foto no cardápio (Coca-Cola Zero e Guaraná Zero) são desenhadas.

## Como é

Mesma estrutura do Fornalha: painel fixo verde da marca à esquerda e três telas à direita (Início, Cardápio, Encomenda) que trocam sem recarregar, agora com uma cortina verde com o rosto do John entre elas.

- **Carregando**: o John atravessa a tela correndo com a empada, o nome sobe e a cortina verde abre o site. Uma vez por visita; clique ou tecla pula
- **Painel**: logo (rosto + nome numa placa clara), navegação, "Empada não... EMPAJOHN!", botões de pedido e encomenda, loja aberta ou fechada calculada no horário de Brasília, carrossel "Mais vendidos" (os mesmos do cardápio digital) e o letreiro EMPAJOHN que estica com o mouse (eixo de largura da Fredoka)
- **Início**: capa em carrossel com as fotos reais (setas, pontos, arraste, pausa no mouse), selo giratório "a empada mais amada de bsb", o John correndo que sai da tela ao rolar; fita; **tamanhos em escadinha** (MiniJohn 200g, Empajohn 700g, BigJohn 1,5kg, cada um abre a aba certa do cardápio); **roleta "Gira a empada"** com os oito recheios sobre uma empada desenhada; a casa; equipe em leque; galeria por categoria com foto ampliada no centro; depoimentos em bilhetes empilhados; Instagram; horários com o dia de hoje; entrega; pagamento e combinados; FAQ
- **Cardápio**: as 26 opções reais com preço, abas por tamanho e categoria, busca, filtros Vegetariano e Doce, selo "Sem carne suína" na Caipira. O **prato aberto troca o tamanho do mesmo recheio** (Mini, Empajohn ou Big, com preço e foto de cada um)
- **Sacola**: a foto voa até a sacola, entrega ou retirada na loja, pedido mínimo de R$ 30 para entrega, taxa "a combinar" (o cliente não informou a taxa) e o pedido vai formatado para o WhatsApp
- **Encomenda**: calendário a partir de amanhã (sábado fechado), horários de retirada do dia, empada e quantidade, mesa que ganha cadeiras conforme as pessoas (e sugere o tamanho), ocasião, consentimento LGPD e uma comanda que se preenche ao vivo e manda a encomenda pelo WhatsApp
- **Rodapé**: formulário de contato com LGPD, mapa padrão do OpenStreetMap na CLS 209/210 recolorido em verde, "Onde entregamos", links legais (Termos, Privacidade, Encomendas e cancelamento, Preferências de cookies) e CNPJ fictício
- **Premium**: cursor em forma de empada que mostra a ação ("Ver", "Pôr", "Girar", "Arrastar"), botões magnéticos com a massa crescendo no hover, rolagem com direção (monta descendo e desfaz subindo), títulos que deslizam de lado
- Celular: barra verde com rosto, Menu (navegação, "Fazer pedido" e tema) e sacola; WhatsApp só ícone

## Identidade

- Cores do cliente: verde `#055434`, verde secundário `#2A5237` e branco. Apoio: dourado da massa assada `#E9A94B`, creme `#F5EEDF`, quase preto esverdeado `#0E1F16`
- Fontes: **Fredoka** (títulos, redonda como o "empajohn" do logo, com eixo de largura) + **Gabarito** (texto). Dupla ainda não usada no catálogo
- Logo principal: o verde e branco. O colorido fica guardado em `marca/`

## Pendências com o cliente

- WhatsApp, telefone, e-mail, domínio, perfil do Instagram, link do Grupo VIP e do Clube do John, bloco e loja na CLS 209, razão social e CNPJ real (`content.js`, marcados `[PREENCHER]`)
- Confirmar o sábado fechado e a sexta das 10h às 17h (vieram assim nas informações)
- Área e taxa de entrega, formas de pagamento, regras de encomenda e cancelamento, respostas do FAQ (marcados `[EXEMPLO]`)
- Depoimentos reais e fotos e nomes da equipe (hoje são exemplos, com aviso na página)
- No cardápio digital, a Empajohn Frango Caipira (700g) está com a descrição do Frango com Requeijão; aqui usamos a descrição da Caipira
- Antes de publicar de verdade: tirar o `noindex` e o `robots.txt` que bloqueia buscadores

## Tema claro e escuro

Controle de duas posições fixo na lateral direita no computador (o botão do forno que gira de dia para noite, peças de `templates/_comum/tema-lanches.js`). No celular fica só dentro do menu. Abre no claro; a escolha fica em `localStorage` `empajohn-tema` e `?tema=escuro` no link também vale. O painel verde da marca fica igual nos dois temas.
