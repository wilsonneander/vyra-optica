// Gera o Empajohn Premium (empadaria artesanal, CLS 209 Sul) em templates/gourmet/premium/empajohn-premium/
// Uso: node templates/gourmet/_build-empajohn-premium/build.js
// Base: o Fornalha Premium (templates/lanches/_build-fornalha-premium), adaptado para a marca e o cardápio do cliente.
const fs = require('fs');
const path = require('path');
const C = require('./content');
const I = require('./icons');
const T = require('../../_comum/tema-lanches');

const OUT = path.join(__dirname, '..', 'premium', 'empajohn-premium');
const M = C.marca;
const TEMA_KEY = 'empajohn-tema';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',').replace(',00', '');
const wa = (txt) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(txt)}`;
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(M.mapsQuery)}`;
const rotaUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(M.mapsQuery)}`;
const item = (id) => C.itens.find((i) => i.id === id);
const img = (id) => `assets/img/${id}.webp`;
const NOME_CAT = Object.fromEntries(C.categorias.map((c) => [c.id, c.nome]));

// grupos de cada item nas abas do cardápio: salgada ou doce, vegetariana e bebida
const grupos = (it) => {
  if (['bebida', 'cafe'].includes(it.cat)) return ['bebida'];
  return [it.tags.includes('doce') ? 'doce' : 'salgada', ...(it.tags.includes('veg') ? ['veg'] : [])];
};
const TAG = {
  veg: ['Vegetariana', I.folha],
  semporco: ['Sem carne suína', ''],
};
const tags = (t) => {
  const vis = t.filter((k) => TAG[k]);
  return vis.length ? `<span class="tags">${vis.map((k) => `<span class="tag tag-${k}" title="${TAG[k][0]}">${TAG[k][1]}<span>${TAG[k][0]}</span></span>`).join('')}</span>` : '';
};
const tamanhoDe = (it) => [['mini', 'empajohn', 'big'].includes(it.cat) ? NOME_CAT[it.cat] : '', it.peso].filter(Boolean).join(' ');

const prato = (it, i) => `
        <article class="prato" data-id="${it.id}" data-grupos="${grupos(it).join(' ')}" style="--i:${i}">
          <button class="prato-foto" type="button" data-abrir="${it.id}" aria-label="Ver ${esc(it.nome)} ${tamanhoDe(it)}">
            <img src="${img(it.id)}" alt="${esc(`${it.nome} ${tamanhoDe(it)}`.trim())}" width="760" height="760" loading="lazy" decoding="async">
          </button>
          <div class="prato-info">
            <h3>${esc(it.nome)}${tamanhoDe(it) ? `<small>${tamanhoDe(it)}</small>` : ''}</h3>
            <span class="preco">${brl(it.preco)}</span>
          </div>
          ${tags(it.tags)}
          <button class="prato-mais" type="button" data-rapido="${it.id}" aria-label="Pôr ${esc(it.nome)} na sacola">${I.mais}</button>
        </article>`;

const palavra = [...M.nome.toUpperCase()].map((l, i) => `<span style="--l:${i}">${l}</span>`).join('');
// logo igual à da fachada: o nome em arco (branco) em cima do rosto do John em preto e branco com contorno branco
const logo = `<span class="logo-pilha"><img class="logo-nome" src="assets/img/nome.png" alt="" width="380" height="122"><img class="logo-rosto" src="assets/img/rosto-logo.png" alt="" width="260" height="316"></span>`;
// logo oficial do iFood (Wikimedia Commons, marca/ifood.svg) pintado com currentColor para ficar branco no card
const logoIfood = fs.readFileSync(path.join(__dirname, 'marca', 'ifood.svg'), 'utf8').replace(/<title>.*?<\/title>/, '').replace(/fill="#ea1d2c"/g, 'fill="currentColor"').replace('<svg ', '<svg class="ifood-logo" role="img" aria-label="iFood" ');
// avatar animado do John: rosto sem olhos, os dois olhos abertos em CSS e a piscadela da logo por cima
const rostoVivo = `<div class="rosto-vivo"><img class="rv-base" src="assets/img/rosto-sem-olhos.png" alt="" width="520" height="520"><i class="rv-olho rv-olho-e"></i><i class="rv-olho rv-olho-d"></i><img class="rv-piscada" src="assets/img/piscada.png" alt="" width="56" height="25"></div>`;

// galeria: faixa de fotos reais (cardápio, loja e as fotos enviadas pelo cliente); `alta` = foto em retrato
const FOTO_LOJA = {
  fachada: { src: 'assets/img/fachada.webp', alt: 'Fachada da Empajohn na CLS 209 Sul, com o letreiro verde, o toldo laranja e o balcão', alta: true },
  loja: { src: 'assets/img/loja.webp', alt: 'MiniJohn, Empajohn e BigJohn lado a lado numa tábua' },
  'capa-mesa': { src: 'assets/img/capa-mesa.webp', alt: 'Empajohn servida na mesa, com suco e refrigerante', alta: true },
  'capa-recheio': { src: 'assets/img/capa-recheio.webp', alt: 'Garfada de empadão com recheio de carne desfiada', alta: true },
  'capa-doce': { src: 'assets/img/capa-doce.webp', alt: 'Empada doce de brownie com creme e paçoca', alta: true },
  'capa-torta': { src: 'assets/img/capa-torta.webp', alt: 'Torta de massa podre com tomate e queijo gratinado', alta: true },
};
const GALERIA = ['capa-mesa', 'ej-carne-cerveja', 'fachada', 'mj-caipira', 'capa-recheio', 'bj-caipira', 'capa-doce', 'ej-johnnybrown', 'capa-torta'];
const galeria = GALERIA.map((id) => FOTO_LOJA[id] || { src: img(id), alt: `${item(id).nome} ${tamanhoDe(item(id))}` });

// avaliações: o trecho em destaque ganha o sublinhado dourado; estrelas desenhadas em SVG próprio
const estrela = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 16.8 6.4 20l1.3-6.3L2.9 9.4l6.4-.7z"/></svg>';
const estrelas = `<span class="estrelas" aria-label="5 de 5 estrelas" role="img">${estrela.repeat(5)}</span>`;
const iniciais = (n) => n.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('');
const comDestaque = (a) => esc(a.texto).replace(esc(a.destaque), `<mark>${esc(a.destaque)}</mark>`);

// fotos do carrossel da capa, enviadas pelo cliente (fotos/capa-*.png, convertidas por imagens.js)
const CAPA = [
  ['capa-mesa', 'Empajohn servida na mesa, com suco e refrigerante', 'Empajohn na mesa'],
  ['capa-recheio', 'Garfada de empadão com recheio de carne desfiada', 'Recheio até a borda'],
  ['capa-doce', 'Empada doce de brownie com creme e paçoca por cima', 'Tem doce também'],
  ['capa-torta', 'Torta de massa podre com recheio de tomate e queijo gratinado', 'Feito na casa', '50% 92%'],
];

// tira dos mais vendidos (itens com fav no content.js): dois grupos iguais, e o trilho anda metade para o laço não dar salto
const MAIS_VENDIDOS = [...new Set(C.itens.filter((i) => i.fav).map((i) => i.nome))];
const fitaGrupo = `<div class="fita-grupo">${Array(3).fill([['Mais vendidos', ' class="fita-rotulo"'], ...MAIS_VENDIDOS.map((n) => [n, ''])]).flat().map(([t, classe]) => `<span${classe}>${esc(t)}</span>${I.empadaMini}`).join('')}</div>`;

const dados = {
  marca: { nome: M.nome, whatsapp: M.whatsapp, minimo: M.entregaMinima },
  itens: C.itens.map(({ id, cat, sabor, nome, peso, preco, tags: t, desc }) => ({ id, cat, sabor, nome, peso, preco, tags: t, desc })),
  horarios: C.horarios,
  linhaDoDia: C.linhaDoDia,
};

const ld = {
  '@context': 'https://schema.org', '@type': 'Bakery', name: M.completo, slogan: M.slogan, servesCuisine: ['Empadas', 'Brasileira'],
  url: M.url, telephone: M.telefone, priceRange: '$$', image: M.url + 'assets/img/og.jpg',
  address: { '@type': 'PostalAddress', streetAddress: M.endereco, addressLocality: 'Brasília', addressRegion: 'DF', addressCountry: 'BR' },
  openingHours: ['Mo-Th 12:00-20:00', 'Fr 10:00-17:00', 'Su 10:00-15:00'],
  hasMenu: M.url + '#cardapio',
};

const navLinks = (extra = '') => `<a href="#inicio" data-ir="inicio">Início</a>
        <a href="#cardapio" data-ir="cardapio">Cardápio</a>${extra}`;

// ---------------------------------------------------------------------------------------------
const head = (titulo, desc, raiz = '') => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#055434" data-escuro="#033B24">
${T.head(TEMA_KEY)}
<link rel="icon" href="${raiz}assets/img/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wdth,wght@75..125,300..600&family=Gabarito:wght@400;500;600&display=swap" rel="stylesheet">`;

const html = `<!doctype html>
<html lang="pt-BR" class="carregando">
<head>
${head(`${M.completo} | ${M.slogan} CLS 209 Sul, Brasília`, `${M.grito} ${M.frase} Peça pelo WhatsApp.`)}
<link rel="canonical" href="${M.url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${M.completo}">
<meta property="og:description" content="${esc(M.slogan + ' ' + M.frase)}">
<meta property="og:image" content="assets/img/og.jpg">
<script>(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.remove('carregando');}catch(e){}})();</script>
<link rel="preload" as="image" href="assets/img/fachada.webp">
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-vista="inicio">
<a class="pular" href="#palco">Pular para o conteúdo</a>

<!-- carregando: o John aparece de olhos abertos, dá uma piscadela como na logo e a cortina verde abre o site -->
<div class="abertura" data-abertura aria-hidden="true">
  <img class="ab-nome" src="assets/img/nome.png" alt="" width="380" height="122">
  ${rostoVivo}
  <span class="ab-cortina"></span>
</div>

<!-- cortina da troca de tela -->
<div class="troca" data-troca aria-hidden="true">${rostoVivo}</div>

<div class="app">
  <div class="barra">
    <a class="logo logo-mini" href="#inicio" data-ir="inicio" aria-label="${M.completo}, início">${logo}</a>
    <button class="menu-btn" type="button" data-menu aria-expanded="false" aria-controls="menu-cel">${I.menu}<span>Menu</span></button>
    <p class="forno" data-forno>Conferindo o horário...</p>
    <button class="sacola-btn" type="button" data-sacola data-magnetic aria-label="Abrir sacola">${I.sacola}<b data-qtd>0</b><span data-total>Sacola</span></button>
  </div>

  <aside class="painel" aria-label="${M.completo}">
    <div class="painel-topo">
      <a class="logo" href="#inicio" data-ir="inicio" aria-label="${M.completo}, início">${logo}</a>
      <nav class="nav" aria-label="Principal">
        ${navLinks()}
        <span class="nav-luz" aria-hidden="true"></span>
      </nav>
    </div>

    <div class="painel-meio">
      <p class="painel-grito">${esc(M.grito)}</p>
      <p class="painel-frase">${esc(M.frase)}</p>
    </div>

    <!-- no Início, a fachada da loja; no Cardápio, o vídeo da fachada -->
    <figure class="painel-midia">
      <img class="midia-inicio" src="assets/img/fachada.webp" alt="Fachada da Empajohn na CLS 209 Sul, com o letreiro verde, o toldo laranja e o balcão" width="900" height="1200">
      <video class="midia-cardapio" data-video-painel muted loop playsinline preload="none" poster="assets/img/video-cardapio.webp" aria-label="Vídeo do John em frente à loja da Empajohn">
        <source src="assets/img/video-cardapio.mp4" type="video/mp4">
      </video>
    </figure>

    <div class="marca-gigante" data-marca aria-hidden="true">${palavra}</div>
  </aside>

  <main class="palco" id="palco">

    <!-- INÍCIO -->
    <section class="vista" id="inicio" data-vista="inicio" aria-label="Início">
      <div class="capa sobe" data-carrossel aria-roledescription="carrossel" aria-label="Empadas da casa">
        <div class="capa-slides" data-slides>
          ${CAPA.map(([id, alt, leg, pos], k) => `<figure class="slide${k ? '' : ' ativo'}" aria-roledescription="slide" aria-label="${k + 1} de ${CAPA.length}: ${esc(leg)}"${k ? ' aria-hidden="true"' : ''}><img src="${img(id)}"${pos ? ` style="object-position:${pos}"` : ''} alt="${esc(alt)}" width="1000" height="1250"${k ? ' loading="lazy"' : ''}><figcaption>${esc(leg)}</figcaption></figure>`).join('\n          ')}
        </div>
        <div class="capa-txt">
          <p class="capa-grito">Empada não...</p>
          <h1><span class="h1-linha">Empajohn!</span><span class="h1-sub">${esc(M.slogan)}</span></h1>
          <a class="btn btn-dourado" href="#cardapio" data-ir="cardapio" data-magnetic><span>Ver o cardápio</span></a>
        </div>
        <div class="capa-ctrl">
          <button type="button" class="capa-seta capa-volta" data-slide="-1" aria-label="Foto anterior">${I.seta}</button>
          <div class="capa-pontos" data-pontos>${CAPA.map((_, k) => `<button type="button" aria-label="Ver foto ${k + 1}"${k ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div>
          <button type="button" class="capa-seta" data-slide="1" aria-label="Próxima foto">${I.seta}</button>
        </div>
      </div>

      <!-- tira que corre sem parar com os sabores mais vendidos -->
      <div class="fita" role="img" aria-label="Mais vendidos: ${esc(MAIS_VENDIDOS.join(', '))}">
        <div class="fita-trilho" aria-hidden="true">${fitaGrupo.repeat(2)}</div>
      </div>

      <!-- quem somos: faixa verde com o John desenhado ao fundo e o vídeo inclinado saindo da faixa -->
      <section class="quem" id="quem-somos" aria-labelledby="t-quem">
        <img class="quem-fundo" src="assets/img/mascote.png" alt="" width="720" height="656" aria-hidden="true" loading="lazy">
        <div class="quem-txt">
          <p class="rotulo">Quem somos</p>
          <h2 id="t-quem">Empada não... <em>Empajohn!</em></h2>
          <p>A Empajohn nasceu de uma teimosia boa: fazer o empadão do jeito que a gente gosta de comer. Massa podre que desmancha e recheio cremoso até a borda, tudo feito na casa, na CLS 209 Sul.</p>
          <ul class="quem-fatos">
            <li>${I.empadaMini}<span><b>Massa da casa</b>aberta na mão todo dia</span></li>
            <li>${I.empadaMini}<span><b>Três tamanhos</b>200g, 700g e 1,5kg</span></li>
            <li>${I.empadaMini}<span><b>Salgadas e doces</b>do frango ao brownie</span></li>
          </ul>
        </div>
        <figure class="quem-video">
          <video data-video-historia muted loop playsinline preload="none" poster="assets/img/video-historia.webp" aria-label="O John conta a história da Empajohn na cozinha da loja">
            <source src="assets/img/video-historia.mp4" type="video/mp4">
          </video>
          <button type="button" class="som" data-som aria-pressed="false">Ouvir o John</button>
          <svg class="selo" viewBox="0 0 200 200" aria-hidden="true">
            <defs><path id="giro" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0"/></defs>
            <circle cx="100" cy="100" r="97"/>
            <text><textPath href="#giro" textLength="470" lengthAdjust="spacing">a empada mais amada de bsb   a empada mais amada de bsb   </textPath></text>
            <image href="assets/img/rosto.png" x="58" y="58" width="84" height="84"/>
          </svg>
        </figure>
      </section>

      <!-- galeria: no computador a faixa anda de lado conforme a página desce; no celular, arrasta com o dedo -->
      <section class="galeria" id="galeria" aria-labelledby="t-gal">
        <div class="gal-pista" data-gal-pista>
          <div class="gal-cola">
            <div class="gal-cab">
              <h2 id="t-gal">Galeria</h2>
              <p class="gal-dica">Toque numa foto para ver de perto.</p>
            </div>
            <div class="gal-janela" data-gal-janela>
              <div class="gal-trilho" data-gal-trilho>
                ${galeria.map((g, k) => `<button type="button" class="gal-item${g.alta ? ' alta' : ''}" data-foto="${k}" aria-label="Ampliar: ${esc(g.alt)}"><img src="${g.src}" alt="${esc(g.alt)}" width="${g.alta ? 800 : 760}" height="${g.alta ? 1000 : 760}" loading="lazy"></button>`).join('\n                ')}
              </div>
            </div>
            <div class="gal-barra" aria-hidden="true"><i data-gal-prog></i></div>
          </div>
        </div>
      </section>

      <!-- avaliações: a foto da cliente com o placar do Google e, ao lado, o que os clientes escreveram -->
      <section class="aval" id="avaliacoes" aria-labelledby="t-aval">
        <figure class="aval-foto">
          <img src="assets/img/avaliacao.webp" alt="Cliente sorrindo e mordendo a bandeja de uma Empajohn" width="900" height="806" loading="lazy">
          <figcaption class="aval-placar">
            <span class="aval-nota">${C.google.nota}</span>
            <span class="aval-meta">${estrelas}<small>${C.google.total} avaliações no Google</small></span>
            <a class="aval-link" href="${C.google.link}" target="_blank" rel="noopener">Ver no Google ${I.seta}</a>
          </figcaption>
        </figure>
        <div class="aval-txt">
          <p class="rotulo">Avaliações</p>
          <h2 id="t-aval">Quem prova, <em>volta</em></h2>
          <div class="aval-palco" data-aval aria-live="polite">
            ${C.avaliacoes.map((a, k) => `<figure class="aval-item${k ? '' : ' ativa'}" data-aval-item${k ? ' hidden' : ''}>
              ${estrelas}
              <blockquote>${comDestaque(a)}</blockquote>
              <figcaption><b>${esc(a.nome)}</b><small>no Google, ${esc(a.quando)}</small></figcaption>
            </figure>`).join('\n            ')}
          </div>
          <div class="aval-pessoas" role="tablist" aria-label="Escolher avaliação">
            ${C.avaliacoes.map((a, k) => `<button type="button" role="tab" aria-selected="${!k}" data-aval-ir="${k}" aria-label="Avaliação de ${esc(a.nome)}"><span>${iniciais(a.nome)}</span><i class="aval-tempo"></i></button>`).join('')}
          </div>
        </div>
      </section>

      <section class="insta" aria-labelledby="t-insta">
        <div class="sec-cab"><h2 id="t-insta">No Instagram <em>${esc(M.instagramUser)}</em></h2></div>
        <div class="insta-grade">
          ${['ej-carne-cerveja', 'mj-cheesecake', 'fachada', 'ej-funghi', 'mj-caipira', 'ej-johnnybrown'].map((id) => `<a href="${M.instagram}" target="_blank" rel="noopener" class="insta-post"><img src="${FOTO_LOJA[id] ? FOTO_LOJA[id].src : img(id)}" alt="Post do Instagram da Empajohn: ${FOTO_LOJA[id] ? 'a fachada da loja' : esc(item(id).nome)}" width="760" height="760" loading="lazy">${I.insta}</a>`).join('')}
        </div>
      </section>

      <div class="hora" id="horarios">
        <div>
          <h2>Quando a loja <em>está aberta</em></h2>
          <table class="horarios">
            ${C.horariosTexto.map(([d, h]) => `<tr data-dia="${esc(d)}"><th>${d}</th><td>${h}</td></tr>`).join('\n            ')}
          </table>
        </div>
        <div class="entrega">
          <h3>Pede que a gente leva</h3>
          <p>Entrega em ${M.tempoEntrega}, pedido mínimo de ${brl(M.entregaMinima)}.</p>
          <a class="btn btn-dourado" href="#cardapio" data-ir="cardapio" data-magnetic><span>Montar meu pedido</span></a>
        </div>
      </div>

      <!-- card do iFood: logo oficial em branco sobre o vermelho do iFood e a motinha levando a empada pela rua -->
      <a class="ifood" href="${M.ifood}" target="_blank" rel="noopener" aria-label="Pedir a Empajohn no iFood">
        ${logoIfood}
        <span class="ifood-txt"><b>Também entregamos pelo iFood</b><span>A mesma Empajohn, quentinha, com o app que você já usa.</span></span>
        <span class="ifood-btn">Pedir no iFood ${I.seta}</span>
        <span class="ifood-rua" aria-hidden="true">
          <svg class="ifood-moto" viewBox="0 0 120 70"><circle cx="24" cy="54" r="12"/><circle cx="96" cy="54" r="12"/><circle class="aro" cx="24" cy="54" r="5"/><circle class="aro" cx="96" cy="54" r="5"/><path class="quadro" d="M24 54h30l14-20h18l10 20M60 34l-6-12h-8M86 34l4-10h10"/><rect class="bau" x="8" y="14" width="34" height="28" rx="5"/><g transform="translate(25 28) scale(.2)">${I.empada(46)}</g></svg>
        </span>
      </a>

      <section class="regras" id="politicas" aria-labelledby="t-regras">
        <div class="sec-cab"><h2 id="t-regras">Pagamento <em>e combinados</em></h2></div>
        <div class="regras-grade">
          <div class="pagar">
            <h3>Formas de pagamento</h3>
            <ul class="pagar-lista" data-iguais>${C.pagamento.map((p) => `<li>${p}</li>`).join('')}</ul>
          </div>
          <dl class="combinados">
            ${C.politicas.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('\n            ')}
          </dl>
        </div>
      </section>

      <section class="faq" id="faq" aria-labelledby="t-faq">
        <div class="sec-cab"><h2 id="t-faq">Perguntas <em>frequentes</em></h2></div>
        <div class="faq-lista">
          ${C.faq.map(([p, r]) => `<details><summary>${p}<i aria-hidden="true"></i></summary><p>${r}</p></details>`).join('\n          ')}
        </div>
      </section>
    </section>

    <!-- CARDÁPIO -->
    <section class="vista" id="cardapio" data-vista="cardapio" aria-label="Cardápio">
      <div class="menu-topo">
        <div class="abas" role="tablist" aria-label="Categorias">
          ${C.grupos.map((g, k) => `<button type="button" role="tab" class="aba" data-grupo="${g.id}" aria-selected="${k === 0}">${g.nome}<small>${C.itens.filter((i) => grupos(i).includes(g.id)).length}</small></button>`).join('\n          ')}
          <span class="aba-luz" aria-hidden="true"></span>
        </div>
      </div>
      <h1 class="so-leitor">Cardápio da Empajohn</h1>
      <div class="grade" data-grade>${C.itens.map(prato).join('')}
      </div>
    </section>

    <footer class="rodape">
      <div class="contato" id="contato">
        <div class="contato-txt">
          <h2>Fala com <em>o John</em></h2>
          <p>Encomenda, pedido grande, evento ou parceria. A gente responde pelo WhatsApp.</p>
        </div>
        <a class="btn btn-dourado contato-btn" href="${wa('Oi, Empajohn! Vim pelo site e quero conversar.')}" target="_blank" rel="noopener" data-magnetic><span>${I.whats}Chamar no WhatsApp</span></a>
      </div>
      <div class="mapa-onde">
        <div class="map-box">
          <img src="assets/img/mapa_asa-sul.webp" alt="Mapa da Asa Sul, Brasília, com a localização da Empajohn na CLS 209/210" width="1240" height="760" loading="lazy">
          <span class="pin" style="left:68%" aria-hidden="true"><b>${M.nome}</b></span>
          <div class="map-info"><b>${M.completo}</b><span>${M.endereco}, ${M.cidade}</span><span>Seg a qui 12h às 20h, sex 10h às 17h, dom 10h às 15h</span>
            <div class="mbtns"><a href="${mapsUrl}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a class="sq" href="${rotaUrl}" target="_blank" rel="noopener" aria-label="Como chegar">${I.seta}</a></div>
          </div>
          <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
        </div>
        <div class="onde">
          <h2>Onde <em>entregamos</em></h2>
          <ul class="bairros" data-iguais>${C.bairros.map(([b, ok]) => `<li${ok ? ' class="on"' : ''}>${b}${ok ? '' : '<small>consulte</small>'}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="rodape-cols">
        <div class="rodape-marca"><span class="logo" role="img" aria-label="${M.completo}">${logo}</span><p>${esc(M.slogan)}</p></div>
        <div><h3>Navegue</h3><ul><li><a href="#inicio" data-ir="inicio">Início</a></li><li><a href="#cardapio" data-ir="cardapio">Cardápio</a></li><li><a href="#quem-somos">Quem somos</a></li><li><a href="#faq">Perguntas</a></li></ul></div>
        <div><h3>Fale com a gente</h3><ul><li>WhatsApp ${M.whatsappTexto}</li><li>${M.endereco}</li><li>${M.cidade}</li></ul></div>
        <div><h3>Siga o John</h3><div class="redes"><a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram da Empajohn">${I.insta}</a><a href="${M.facebook}" target="_blank" rel="noopener" aria-label="Facebook da Empajohn">${I.facebook}</a><a href="${wa('Oi, Empajohn! Tudo bem?')}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whats}</a></div><p class="user">${M.instagramUser}</p></div>
      </div>
      <div class="rodape-fim">
        <span>© <span data-ano>2026</span> ${esc(M.razao)}. CNPJ ${M.cnpj}.</span>
        <span class="legais"><button type="button" data-legal="termos">Termos de uso</button><button type="button" data-legal="privacidade">Política de privacidade</button><button type="button" data-legal="politicas">Encomendas e cancelamento</button><button type="button" data-cookies>Preferências de cookies</button></span>
      </div>
    </footer>
  </main>
</div>

<!-- MENU DO CELULAR -->
<div class="menu-cel" id="menu-cel" data-menu-cel hidden>
  <nav class="menu-nav" aria-label="Menu">
    ${navLinks(`
        <a href="#quem-somos" data-fecha-menu>Quem somos</a>
        <a href="#faq" data-fecha-menu>Perguntas</a>
        <a href="#contato" data-fecha-menu>Contato</a>`)}
  </nav>
  <a class="btn btn-dourado menu-acao" href="${wa('Oi, Empajohn! Vim pelo site e quero fazer um pedido.')}" target="_blank" rel="noopener"><span>Pedir no WhatsApp</span></a>
  <div class="menu-tema">${T.topo()}<span>Tema claro ou escuro</span></div>
</div>

<!-- PRODUTO -->
<div class="modal" data-modal hidden>
  <div class="modal-fundo" data-fechar></div>
  <div class="modal-caixa" role="dialog" aria-modal="true" aria-labelledby="m-nome">
    <button class="fechar" type="button" data-fechar aria-label="Fechar">${I.x}</button>
    <div class="m-foto" data-m-foto>
      <img data-m-img alt="" width="760" height="760">
    </div>
    <div class="m-corpo">
      <h2 id="m-nome" data-m-nome></h2>
      <div data-m-tags></div>
      <p data-m-desc></p>
      <div class="m-opcoes" data-m-tamanhos>
        <span class="m-rot">Tamanho</span>
        <div class="seg" data-m-tam></div>
      </div>
      <label class="m-obs">Observação<input data-m-obs placeholder="Calda do cheesecake, cortar em fatias..."></label>
      <div class="m-fim">
        <div class="passo">
          <button type="button" data-m-qtd="-1" aria-label="Diminuir">${I.menos}</button>
          <output data-m-n>1</output>
          <button type="button" data-m-qtd="1" aria-label="Aumentar">${I.mais}</button>
        </div>
        <button class="btn btn-verde m-add" type="button" data-m-add data-magnetic><span>Pôr na sacola <b data-m-preco></b></span></button>
      </div>
    </div>
  </div>
</div>

<!-- SACOLA -->
<div class="gaveta" data-gaveta hidden>
  <div class="modal-fundo" data-fechar-sacola></div>
  <div class="gaveta-caixa" role="dialog" aria-modal="true" aria-labelledby="g-titulo">
    <div class="g-topo"><h2 id="g-titulo">Sua sacola</h2><button class="fechar" type="button" data-fechar-sacola aria-label="Fechar sacola">${I.x}</button></div>
    <div class="g-vazia" data-g-vazia>${I.caixa}<p>Sacola vazia. O John tá esperando.</p><a class="btn btn-verde" href="#cardapio" data-ir="cardapio" data-fechar-sacola><span>Ver o cardápio</span></a></div>
    <ul class="g-lista" data-g-lista></ul>
    <form class="g-pedido" data-g-pedido novalidate>
      <div class="seg seg-largo">
        <label><input type="radio" name="modo" value="entrega" checked><span>Entrega</span></label>
        <label><input type="radio" name="modo" value="retirada"><span>Retiro na loja</span></label>
      </div>
      <label data-g-end>Endereço de entrega<input name="end" autocomplete="street-address" placeholder="Quadra, bloco, apartamento"></label>
      <label>Pagamento<select name="pag">${C.pagamento.map((p) => `<option>${p}</option>`).join('')}</select></label>
      <dl class="g-contas">
        <div><dt>Subtotal</dt><dd data-g-sub></dd></div>
        <div data-g-taxa-l><dt>Entrega</dt><dd>a combinar</dd></div>
        <div class="g-total"><dt>Total</dt><dd data-g-total></dd></div>
      </dl>
      <p class="g-falta" data-g-falta></p>
      <button class="btn btn-verde g-enviar" type="submit"><span>${I.whats}Enviar pedido no WhatsApp</span></button>
    </form>
  </div>
</div>

<!-- FOTO AMPLIADA -->
<div class="luz" data-luz hidden>
  <div class="modal-fundo" data-luz-fechar></div>
  <figure class="luz-caixa" role="dialog" aria-modal="true" aria-label="Foto ampliada">
    <img data-luz-img alt="" width="760" height="760">
    <figcaption data-luz-leg></figcaption>
    <button class="fechar" type="button" data-luz-fechar aria-label="Fechar foto">${I.x}</button>
    <button class="luz-seta luz-volta" type="button" data-luz-ir="-1" aria-label="Foto anterior">${I.seta}</button>
    <button class="luz-seta" type="button" data-luz-ir="1" aria-label="Próxima foto">${I.seta}</button>
  </figure>
</div>

<!-- JANELAS LEGAIS -->
<div class="legal" data-legal-janela hidden>
  <div class="modal-fundo" data-legal-fechar></div>
  <div class="legal-caixa" role="dialog" aria-modal="true" aria-labelledby="legal-titulo">
    <button class="fechar" type="button" data-legal-fechar aria-label="Fechar">${I.x}</button>
    <h2 id="legal-titulo" data-legal-titulo></h2>
    <div class="legal-texto" data-legal-texto></div>
  </div>
</div>
<template id="legal-termos">
  <p>Este site apresenta o cardápio, os horários e as formas de pedido da ${esc(M.completo)}. Preços e disponibilidade podem mudar e valem os confirmados pelo WhatsApp.</p>
  <p>O pedido só é aceito depois da resposta da loja. As fotos são ilustrativas: o empadão é feito à mão e pode variar um pouco.</p>
  <p>O nome Empajohn, o mascote John, as fotos e os vídeos pertencem à empresa e não podem ser usados sem autorização.</p>
</template>
<template id="legal-privacidade">
  <p>Usamos seus dados (nome, WhatsApp, endereço e mensagem) só para responder, preparar e entregar o seu pedido. Não vendemos nem compartilhamos com terceiros, além do necessário para a entrega.</p>
  <p>Você pode pedir a correção ou a exclusão dos seus dados pelo WhatsApp ou pelo e-mail ${M.email}, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
  <h3>Cookies e armazenamento</h3>
  <p>O site guarda no seu navegador a sua escolha sobre cookies, o tema claro ou escuro, os itens da sacola e se a abertura já foi vista nesta visita. A medição de visitas só liga se você escolher "Aceitar todos". Não usamos cookies de publicidade.</p>
</template>
<template id="legal-politicas">
  ${C.politicas.map(([t, x]) => `<h3>${t}</h3><p>${x}</p>`).join('\n  ')}
</template>

<div class="cookies" role="region" aria-label="Aviso de cookies" data-cookies-aviso hidden>
  <p>O site guarda o tema, a sacola e a sua escolha de cookies no navegador. <button type="button" class="link-legal" data-legal="privacidade">Saiba mais</button></p>
  <div class="cookies-btns" data-iguais>
    <button type="button" class="btn btn-verde" data-cookies-escolha="todos"><span>Aceitar todos</span></button>
    <button type="button" class="btn btn-contorno" data-cookies-escolha="essenciais"><span>Só os essenciais</span></button>
  </div>
</div>

<div class="aviso" data-aviso role="status" aria-live="polite"></div>
<a class="whats-flut" href="${wa('Oi, Empajohn! Vim pelo site e quero fazer um pedido.')}" target="_blank" rel="noopener" aria-label="Pedir pelo WhatsApp" data-magnetic>${I.whats}<span>Pedir no WhatsApp</span></a>

<!-- tema claro e escuro (lateral, só no computador): o forno vira de dia para noite -->
${T.lado('<span class="tl-forno" aria-hidden="true"><i></i></span><b class="tl-rot" aria-hidden="true">Forno</b>')}
<script>window.EMPAJOHN=${JSON.stringify(dados)};</script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

// página 404: o John correu com a empada e a página sumiu junto
const html404 = `<!doctype html>
<html lang="pt-BR">
<head>
${head(`Página não encontrada | ${M.completo}`, 'Essa página não existe. Volte ao início da Empajohn.', '/')}
<style>
:root { --verde: #055434; --creme: #F5EEDF; --breu: #0E1F16; --dourado: #E9A94B; --apoio: #56655B; }
html[data-theme="dark"] { --creme: #0B1912; --breu: #F5EEDF; --apoio: #B5C4B9; color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 24px; background: var(--creme); color: var(--breu); font: 400 17px/1.5 'Gabarito', 'Segoe UI', sans-serif; text-align: center; overflow-x: hidden; }
main { max-width: 600px; }
.num { display: flex; align-items: center; justify-content: center; gap: .1em; margin: 0; font: 500 clamp(96px, 20vw, 170px)/1 'Fredoka', 'Arial Rounded MT Bold', sans-serif; color: var(--verde); }
html[data-theme="dark"] .num { color: #7FD3A6; }
.num img { width: .95em; height: .95em; object-fit: contain; animation: corre 1.1s ease-in-out infinite alternate; }
html[data-theme="dark"] .num img { filter: brightness(0) invert(.88); }
@keyframes corre { from { transform: translateX(-6px) rotate(-4deg); } to { transform: translateX(6px) rotate(3deg); } }
h1 { margin: 10px 0 8px; font: 500 clamp(24px, 4vw, 34px)/1.15 'Fredoka', sans-serif; }
p { margin: 0 auto 26px; max-width: 40ch; color: var(--apoio); }
.acoes { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 12px; }
a { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 22px; border-radius: 12px; font: 500 16px 'Fredoka', sans-serif; text-decoration: none; }
.prim { background: var(--verde); color: #fff; }
.sec { background: var(--dourado); color: #0E1F16; }
@media (max-width: 480px) { .acoes { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .num img { animation: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-hidden="true">4<img src="/assets/img/rosto.png" alt="">4</p>
  <h1>O John passou correndo e levou essa página junto.</h1>
  <p>O endereço não existe ou mudou de lugar. A empada continua quentinha no cardápio.</p>
  <div class="acoes">
    <a class="prim" href="/">Voltar ao início</a>
    <a class="sec" href="/#cardapio">Ver o cardápio</a>
  </div>
</main>
</body>
</html>
`;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets', 'img'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, '404.html'), html404);
fs.copyFileSync(path.join(__dirname, 'style.css'), path.join(OUT, 'assets', 'style.css'));
fs.writeFileSync(path.join(OUT, 'assets', 'app.js'), fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8') + T.js(TEMA_KEY));
for (const f of fs.readdirSync(path.join(__dirname, 'img'))) {
  if (/\.(webp|jpg|png|mp4)$/.test(f)) fs.copyFileSync(path.join(__dirname, 'img', f), path.join(OUT, 'assets', 'img', f));
}
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('ok', path.relative(process.cwd(), OUT));
