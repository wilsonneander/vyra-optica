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

const TAG = {
  veg: ['Vegetariano', I.folha],
  doce: ['Doce', I.doce],
  semporco: ['Sem carne suína', ''],
};
const tags = (t) => t.length ? `<span class="tags">${t.map((k) => `<span class="tag tag-${k}" title="${TAG[k][0]}">${TAG[k][1]}<span>${TAG[k][0]}</span></span>`).join('')}</span>` : '';

const prato = (it, i) => `
        <article class="prato" data-id="${it.id}" data-cat="${it.cat}" data-tags="${it.tags.join(' ')}" data-busca="${esc((it.nome + ' ' + it.desc + ' ' + (it.peso || '')).toLowerCase())}" style="--i:${i}">
          <button class="prato-foto" type="button" data-abrir="${it.id}" data-cursor="Ver" aria-label="Ver ${esc(it.nome)}${it.peso ? ' ' + it.peso : ''}">
            <img src="${img(it.id)}" alt="${esc(it.nome)}" width="760" height="760" loading="lazy" decoding="async">
          </button>
          <div class="prato-info">
            <h3>${esc(it.nome)}${it.peso ? `<small>${it.peso}</small>` : ''}</h3>
            <span class="preco">${brl(it.preco)}</span>
          </div>
          ${tags(it.tags)}
          <button class="prato-mais" type="button" data-rapido="${it.id}" data-cursor="Pôr" aria-label="Pôr ${esc(it.nome)} na sacola">${I.mais}</button>
        </article>`;

const favs = C.itens.filter((i) => i.fav);
const roleta = C.roleta.map(item);
const menorPreco = (cat) => Math.min(...C.itens.filter((i) => i.cat === cat).map((i) => i.preco));

// oito fatias da roleta: cortes e rótulos sobre a empada desenhada
const fatias = Array.from({ length: 8 }, (_, k) => {
  const a = (k * 45 - 90 - 22.5) * Math.PI / 180;
  return `<line x1="0" y1="0" x2="${(Math.cos(a) * 168).toFixed(1)}" y2="${(Math.sin(a) * 168).toFixed(1)}"/>`;
}).join('');
const rotulos = C.rotulosRoleta.map((r, k) => `<g transform="rotate(${k * 45})"><text transform="rotate(-90)" x="52" y="7">${esc(r)}</text></g>`).join('');

const palavra = [...M.nome.toUpperCase()].map((l, i) => `<span style="--l:${i}">${l}</span>`).join('');
const logo = `<img class="logo-rosto" src="assets/img/rosto.png" alt="" width="260" height="260"><img class="logo-nome" src="assets/img/nome.png" alt="" width="380" height="122">`;

// galeria por categoria: fotos reais do cardápio
const GALERIA = [
  ['empadao', 'Empadões', ['ej-carne-cerveja', 'ej-frango-requeijao', 'ej-funghi', 'bj-caipira', 'ej-carne-sol']],
  ['mini', 'MiniJohn', ['mj-caipira', 'mj-carne-sol', 'mj-funghi', 'mj-palmijohn']],
  ['doce', 'Doces', ['ej-johnnybrown', 'mj-cheesecake', 'mj-johnnybrown']],
  ['loja', 'Pra levar', ['loja', 'cafe-especial']],
];
const fotoGaleria = (id) => id === 'loja'
  ? { src: 'assets/img/loja.webp', alt: 'Três tamanhos de empadão da Empajohn lado a lado numa tábua de madeira' }
  : { src: img(id), alt: `${item(id).nome} ${item(id).peso || ''}`.trim() };
const galeria = GALERIA.flatMap(([cat, , ids]) => ids.map((id) => ({ cat, ...fotoGaleria(id) })));

const CAPA = [
  ['ej-carne-cerveja', 'Empajohn Carne na Cerveja, 700g'],
  ['loja', 'MiniJohn, Empajohn e BigJohn'],
  ['ej-johnnybrown', 'JohnnyBrown, a doce da casa'],
  ['ej-frango-caipira', 'Empajohn Frango Caipira, 700g'],
  ['mj-carne-sol', 'MiniJohn Carne de Sol com Nata'],
];

const dados = {
  marca: { nome: M.nome, whatsapp: M.whatsapp, minimo: M.entregaMinima },
  itens: C.itens.map(({ id, cat, sabor, nome, peso, preco, tags: t, desc }) => ({ id, cat, sabor, nome, peso, preco, tags: t, desc })),
  horarios: C.horarios,
  linhaDoDia: C.linhaDoDia,
  roleta: C.roleta,
  titulos: Object.fromEntries([['todos', 'O cardápio inteiro'], ...C.categorias.map((c) => [c.id, c.titulo])]),
};

const ld = {
  '@context': 'https://schema.org', '@type': 'Bakery', name: M.completo, slogan: M.slogan, servesCuisine: ['Empadas', 'Brasileira'],
  url: M.url, telephone: M.telefone, priceRange: '$$', image: M.url + 'assets/img/og.jpg',
  address: { '@type': 'PostalAddress', streetAddress: M.endereco, addressLocality: 'Brasília', addressRegion: 'DF', addressCountry: 'BR' },
  openingHours: ['Mo-Th 12:00-20:00', 'Fr 10:00-17:00', 'Su 10:00-15:00'],
  hasMenu: M.url + '#cardapio',
};

const horasVazio = (txt, dia, rodape) => `<div class="horas-vazio"><p>${txt}</p><div class="folhinha" aria-hidden="true"><span class="folhinha-topo"><i></i><i></i><b>dia</b></span><strong>${dia}</strong><small>${rodape}</small></div></div>`;
const consentimento = (id) => `<label class="lgpd"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link-legal" data-legal="privacidade">Política de privacidade</button> e autorizo o contato pelo WhatsApp sobre este pedido.</span></label>`;
const navLinks = (extra = '') => `<a href="#inicio" data-ir="inicio">Início</a>
        <a href="#cardapio" data-ir="cardapio">Cardápio</a>
        <a href="#encomenda" data-ir="encomenda">Encomenda</a>${extra}`;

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
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wdth,wght@75..125,400..700&family=Gabarito:wght@400;500;700;800&display=swap" rel="stylesheet">`;

const html = `<!doctype html>
<html lang="pt-BR" class="carregando">
<head>
${head(`${M.completo} | ${M.slogan} CLS 209 Sul, Brasília`, `${M.grito} ${M.frase} Peça pelo WhatsApp ou encomende a sua BigJohn.`)}
<link rel="canonical" href="${M.url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${M.completo}">
<meta property="og:description" content="${esc(M.slogan + ' ' + M.frase)}">
<meta property="og:image" content="assets/img/og.jpg">
<script>(function(){try{if(sessionStorage.getItem('empajohn-abertura')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.remove('carregando');}catch(e){}})();</script>
<link rel="preload" as="image" href="${img(CAPA[0][0])}">
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular" href="#palco">Pular para o conteúdo</a>

<!-- carregando: o John atravessa a tela com a empada quentinha -->
<div class="abertura" data-abertura aria-hidden="true">
  <div class="ab-pista">
    <img class="ab-john" src="assets/img/mascote.png" alt="" width="720" height="656">
  </div>
  <img class="ab-nome" src="assets/img/nome.png" alt="" width="380" height="122">
  <p class="ab-frase">Saindo do forno...</p>
  <span class="ab-cortina"></span>
</div>

<!-- cortina da troca de tela -->
<div class="troca" data-troca aria-hidden="true"><img src="assets/img/rosto-branco.png" alt="" width="260" height="260"></div>

<div class="app">
  <div class="barra">
    <a class="logo logo-mini" href="#inicio" data-ir="inicio" aria-label="${M.completo}, início"><img class="logo-rosto" src="assets/img/rosto.png" alt="" width="260" height="260"></a>
    <button class="menu-btn" type="button" data-menu aria-expanded="false" aria-controls="menu-cel">${I.menu}<span>Menu</span></button>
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
      <div class="painel-acoes" data-iguais>
        <a class="btn btn-dourado" href="#cardapio" data-ir="cardapio" data-magnetic><span>Fazer pedido</span></a>
        <a class="btn btn-linha" href="#encomenda" data-ir="encomenda" data-magnetic><span>Encomendar</span></a>
      </div>
      <p class="forno" data-forno>Conferindo o forno...</p>
    </div>

    <div class="favs">
      <h2>Mais vendidos</h2>
      <div class="favs-trilho" data-cursor="Ver">
        <div class="favs-fita">
          ${[...favs, ...favs].map((f, i) => `<button type="button" class="fav" data-abrir="${f.id}"${i >= favs.length ? ' aria-hidden="true" tabindex="-1"' : ''}><img src="${img(f.id)}" alt="${i >= favs.length ? '' : esc(`${f.nome} ${f.peso}`)}" width="760" height="760" loading="lazy"><span>${esc(f.nome)}<small>${f.cat === 'mini' ? 'MiniJohn' : 'Empajohn'} ${f.peso}</small></span></button>`).join('')}
        </div>
      </div>
    </div>

    <div class="marca-gigante" data-marca aria-hidden="true">${palavra}</div>
  </aside>

  <main class="palco" id="palco">

    <!-- INÍCIO -->
    <section class="vista" id="inicio" data-vista="inicio" aria-label="Início">
      <div class="capa sobe" data-carrossel aria-roledescription="carrossel" aria-label="Empadas da casa">
        <div class="capa-slides" data-slides data-cursor="Arrastar">
          ${CAPA.map(([id, leg], k) => `<figure class="slide${k ? '' : ' ativo'}" aria-roledescription="slide" aria-label="${k + 1} de ${CAPA.length}: ${esc(leg)}"${k ? ' aria-hidden="true"' : ''}><img src="${id === 'loja' ? 'assets/img/loja.webp' : img(id)}" alt="${esc(leg)}" width="${id === 'loja' ? 1600 : 760}" height="${id === 'loja' ? 900 : 760}"${k ? ' loading="lazy"' : ''}><figcaption>${esc(leg)}</figcaption></figure>`).join('\n          ')}
        </div>
        <div class="capa-txt">
          <p class="capa-grito">Empada não...</p>
          <h1><span class="h1-linha">EMPAJOHN!</span><span class="h1-sub">${esc(M.slogan)}</span></h1>
          <p class="capa-apoio">Massa podre feita na casa, recheio que vai até a borda e três tamanhos: MiniJohn, Empajohn e BigJohn. Na CLS 209 Sul ou na sua casa.</p>
          <div class="capa-acoes" data-iguais>
            <a class="btn btn-dourado" href="#cardapio" data-ir="cardapio" data-magnetic><span>Ver o cardápio</span></a>
            <a class="btn btn-claro" href="#roleta" data-magnetic><span>Me ajuda a escolher</span></a>
          </div>
        </div>
        <img class="capa-john" src="assets/img/mascote-branco.png" alt="" width="720" height="662" aria-hidden="true">
        <div class="capa-ctrl">
          <button type="button" class="capa-seta capa-volta" data-slide="-1" aria-label="Foto anterior">${I.seta}</button>
          <div class="capa-pontos" data-pontos>${CAPA.map((_, k) => `<button type="button" aria-label="Ver foto ${k + 1}"${k ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div>
          <button type="button" class="capa-seta" data-slide="1" aria-label="Próxima foto">${I.seta}</button>
        </div>
        <svg class="selo" viewBox="0 0 200 200" aria-hidden="true">
          <defs><path id="giro" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0"/></defs>
          <circle cx="100" cy="100" r="97"/>
          <text><textPath href="#giro" textLength="470" lengthAdjust="spacing">a empada mais amada de bsb   a empada mais amada de bsb   </textPath></text>
          <image href="assets/img/rosto.png" x="58" y="58" width="84" height="84"/>
        </svg>
      </div>

      <div class="fita" aria-hidden="true">
        <div class="fita-trilho">${Array(3).fill(['Massa podre do John', 'Recheio até a borda', 'MiniJohn, Empajohn e BigJohn', 'CLS 209 Sul', 'Empada não... Empajohn!']).flat().map((t) => `<span>${t}</span>${I.empadaMini}`).join('')}</div>
      </div>

      <section class="tamanhos" aria-labelledby="t-tam">
        <div class="sec-cab">
          <h2 id="t-tam">Escolha o tamanho <em>da fome</em></h2>
          <p>O mesmo recheio generoso em três tamanhos. Do lanche da tarde à festa da família inteira.</p>
        </div>
        <div class="escada">
          ${C.tamanhos.map((t, k) => {
            const cat = t.id === 'big' ? 'big' : t.id;
            const foto = { mini: 'mj-carne-sol', empajohn: 'ej-frango-requeijao', big: 'bj-carne-cerveja' }[t.id];
            return `<a class="degrau degrau-${t.id}" href="#cardapio" data-ir="cardapio" data-cat-ir="${cat}" data-cursor="Ver" style="--k:${k}">
            <span class="degrau-foto"><img src="${img(foto)}" alt="${esc(t.nome)} de ${t.peso}" width="760" height="760" loading="lazy"></span>
            <span class="degrau-txt"><b>${t.nome}</b><span class="degrau-peso">${t.peso}</span><span class="degrau-desc">${t.texto}</span><span class="degrau-preco">a partir de ${brl(menorPreco(cat))}</span></span>
          </a>`;
          }).join('\n          ')}
        </div>
      </section>

      <div class="roleta" id="roleta">
        <div class="roleta-txt">
          <h2>Bateu a dúvida? <em>Gira a empada.</em></h2>
          <p>Oito recheios, uma espátula de servir e zero responsabilidade sua. Se sair o que você já ia pedir, é sinal.</p>
          <button class="btn btn-verde" type="button" data-girar data-magnetic><span>Girar a empada</span></button>
          <div class="roleta-res" data-resultado aria-live="polite"></div>
        </div>
        <div class="roleta-roda">
          <svg class="pa" viewBox="0 0 60 120" aria-hidden="true"><path d="M30 118V62"/><path d="M14 6h32l-3 44c-1 7-5 10-13 10s-12-3-13-10z"/></svg>
          <div class="roda" data-roda data-cursor="Girar">
            <svg viewBox="-200 -200 400 400" aria-hidden="true">
              <g transform="scale(3.7)">${I.empada(46)}</g>
              <g class="cortes">${fatias}</g><g class="rotulos">${rotulos}</g>
              <circle class="roda-miolo" r="30"/>
              <image href="assets/img/rosto.png" x="-24" y="-24" width="48" height="48"/>
            </svg>
          </div>
        </div>
      </div>

      <div class="casa">
        <figure class="casa-a"><img src="assets/img/mascote.png" alt="O John, mascote da Empajohn, correndo com uma empada quentinha na mão" width="720" height="656" loading="lazy"></figure>
        <div class="casa-txt">
          <h2>Empada não... <em>Empajohn!</em></h2>
          <p>A Empajohn nasceu de uma teimosia boa: fazer o empadão do jeito que a gente gosta de comer. Massa podre especial, que desmancha na boca, e recheio cremoso que vai até a borda, sem economia.</p>
          <p>Da cozinha da CLS 209 Sul sai tudo feito na casa: a MiniJohn pro lanche, a Empajohn pra dividir na mesa e a BigJohn pras festas. Tem salgada, tem doce e tem fila de quem já virou cliente de toda semana.</p>
          <a class="link-seta" href="#encomenda" data-ir="encomenda">Encomendar a minha ${I.seta}</a>
        </div>
        <figure class="casa-b"><img src="assets/img/loja.webp" alt="MiniJohn, Empajohn e BigJohn lado a lado numa tábua" width="1600" height="900" loading="lazy"></figure>
      </div>

      <section class="equipe" aria-labelledby="t-equipe">
        <div class="sec-cab">
          <h2 id="t-equipe">Quem faz <em>a sua empada</em></h2>
          <p>Uma cozinha pequena, com gente que leva massa e recheio a sério.</p>
        </div>
        <div class="leque">
          ${C.equipe.map((p, k) => `<article class="carta" style="--k:${k}">
            <span class="carta-rosto"><img src="assets/img/rosto.png" alt="" width="260" height="260" loading="lazy"></span>
            <span class="carta-funcao">${p.funcao}</span>
            <h3>${p.titulo}</h3>
            <p>${p.texto}</p>
          </article>`).join('\n          ')}
        </div>
      </section>

      <section class="galeria" id="galeria" aria-labelledby="t-gal">
        <div class="sec-cab">
          <h2 id="t-gal">Direto do <em>forno</em></h2>
          <p>Toque numa foto para ver de perto.</p>
        </div>
        <div class="gal-filtros" role="group" aria-label="Filtrar galeria" data-iguais>
          <button type="button" data-gal="todas" aria-pressed="true">Todas</button>
          ${GALERIA.map(([id, nome]) => `<button type="button" data-gal="${id}" aria-pressed="false">${nome}</button>`).join('')}
        </div>
        <div class="gal-grade" data-gal-grade>
          ${galeria.map((g, k) => `<button type="button" class="gal-item" data-cat="${g.cat}" data-foto="${k}" data-cursor="Ver" aria-label="Ampliar: ${esc(g.alt)}"><img src="${g.src}" alt="${esc(g.alt)}" width="760" height="760" loading="lazy"></button>`).join('\n          ')}
        </div>
      </section>

      <section class="depo" aria-labelledby="t-depo">
        <div class="sec-cab">
          <h2 id="t-depo">Quem prova, <em>volta</em></h2>
          <p class="nota-exemplo">Depoimentos de exemplo para aprovação: entram as avaliações reais dos clientes.</p>
        </div>
        <div class="pilha" data-pilha data-cursor="Arrastar">
          ${C.depoimentos.map((d, k) => `<figure class="bilhete" style="--k:${k}">
            ${I.aspas}
            <blockquote>${esc(d.texto)}</blockquote>
            <figcaption><img src="${img(d.item)}" alt="" width="56" height="56" loading="lazy"><span><b>${esc(d.nome)}</b><small>pediu ${esc(item(d.item).nome)} ${item(d.item).peso}</small></span></figcaption>
          </figure>`).join('\n          ')}
        </div>
        <div class="pilha-ctrl" data-iguais>
          <button type="button" class="btn btn-verde" data-pilha-prox data-magnetic><span>Próximo bilhete</span></button>
        </div>
      </section>

      <section class="insta" aria-labelledby="t-insta">
        <div class="sec-cab">
          <h2 id="t-insta">No Instagram <em>${esc(M.instagramUser)}</em></h2>
          <p>Fornada nova, recheio do dia e bastidor da cozinha.</p>
        </div>
        <div class="insta-grade">
          ${['ej-carne-cerveja', 'mj-cheesecake', 'loja', 'ej-funghi', 'mj-caipira', 'ej-johnnybrown'].map((id) => `<a href="${M.instagram}" target="_blank" rel="noopener" class="insta-post" data-cursor="Abrir"><img src="${id === 'loja' ? 'assets/img/loja.webp' : img(id)}" alt="Post do Instagram da Empajohn: ${id === 'loja' ? 'os três tamanhos' : esc(item(id).nome)}" width="760" height="760" loading="lazy">${I.insta}</a>`).join('')}
        </div>
        <a class="link-seta" href="${M.instagram}" target="_blank" rel="noopener">Seguir ${esc(M.instagramUser)} ${I.seta}</a>
      </section>

      <div class="hora" id="horarios">
        <div>
          <h2>Quando o forno <em>está ligado</em></h2>
          <table class="horarios">
            ${C.horariosTexto.map(([d, h]) => `<tr data-dia="${esc(d)}"><th>${d}</th><td>${h}</td></tr>`).join('\n            ')}
          </table>
        </div>
        <div class="entrega">
          <h3>Pede que a gente leva</h3>
          <p>Entrega em ${M.tempoEntrega} pela região, com pedido mínimo de ${brl(M.entregaMinima)}. A taxa depende do endereço e sai no fechamento do pedido pelo WhatsApp.</p>
          <a class="btn btn-dourado" href="#cardapio" data-ir="cardapio" data-magnetic><span>Montar meu pedido</span></a>
        </div>
      </div>

      <section class="regras" id="politicas" aria-labelledby="t-regras">
        <div class="sec-cab">
          <h2 id="t-regras">Pagamento <em>e combinados</em></h2>
        </div>
        <div class="regras-grade">
          <div class="pagar">
            <h3>Formas de pagamento</h3>
            <ul class="pagar-lista" data-iguais>${C.pagamento.map((p) => `<li>${p}</li>`).join('')}</ul>
            <p>No pedido pelo WhatsApp a gente confirma o total com a entrega e manda a chave Pix.</p>
          </div>
          <dl class="combinados">
            ${C.politicas.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('\n            ')}
          </dl>
        </div>
      </section>

      <section class="faq" id="faq" aria-labelledby="t-faq">
        <div class="sec-cab">
          <h2 id="t-faq">Perguntas <em>de quem tá com fome</em></h2>
        </div>
        <div class="faq-lista">
          ${C.faq.map(([p, r]) => `<details><summary>${p}<i aria-hidden="true"></i></summary><p>${r}</p></details>`).join('\n          ')}
        </div>
      </section>
    </section>

    <!-- CARDÁPIO -->
    <section class="vista" id="cardapio" data-vista="cardapio" aria-label="Cardápio">
      <div class="menu-topo">
        <div class="abas" role="tablist" aria-label="Categorias">
          <button type="button" role="tab" class="aba" data-cat="todos" aria-selected="true">Tudo<small>${C.itens.length}</small></button>
          ${C.categorias.map((c) => `<button type="button" role="tab" class="aba" data-cat="${c.id}" aria-selected="false">${c.nome}<small>${C.itens.filter((i) => i.cat === c.id).length}</small></button>`).join('\n          ')}
          <span class="aba-luz" aria-hidden="true"></span>
        </div>
        <div class="filtros" data-iguais=".filtro">
          <label class="busca">${I.lupa}<input type="search" placeholder="Buscar recheio..." data-busca aria-label="Buscar no cardápio"></label>
          <button type="button" class="filtro" data-filtro="veg" aria-pressed="false">${I.folha}Vegetariano</button>
          <button type="button" class="filtro" data-filtro="doce" aria-pressed="false">${I.doce}Doce</button>
        </div>
      </div>
      <h1 class="menu-titulo" data-menu-titulo>O cardápio inteiro</h1>
      <div class="grade" data-grade>${C.itens.map(prato).join('')}
      </div>
      <div class="vazio" data-vazio hidden>
        ${I.caixa}
        <p>Nenhuma empada com esse nome. Tenta outro recheio ou limpa os filtros.</p>
        <button type="button" class="btn btn-verde" data-limpar><span>Limpar filtros</span></button>
      </div>
    </section>

    <!-- ENCOMENDA -->
    <section class="vista" id="encomenda" data-vista="encomenda" aria-label="Encomenda">
      <div class="res-capa sobe">
        <img src="assets/img/loja.webp" alt="MiniJohn, Empajohn e BigJohn lado a lado" width="1600" height="900" loading="lazy">
        <h1>Encomenda a sua <em>BigJohn?</em></h1>
      </div>
      <form class="reserva sobe" data-reserva novalidate>
        <div class="res-campos">
          <fieldset class="campo-dia">
            <legend>Pra qual dia?</legend>
            <div class="cal-area">
            <div class="cal">
              <div class="cal-topo">
                <button type="button" class="cal-nav cal-volta" data-cal-mes="-1" aria-label="Mês anterior">${I.seta}</button>
                <b data-cal-titulo aria-live="polite"></b>
                <button type="button" class="cal-nav" data-cal-mes="1" aria-label="Próximo mês">${I.seta}</button>
              </div>
              <div class="cal-sem" aria-hidden="true"><span>dom</span><span>seg</span><span>ter</span><span>qua</span><span>qui</span><span>sex</span><span>sáb</span></div>
              <div class="cal-grade" data-cal-grade></div>
            </div>
            <aside class="cal-folha" aria-live="polite">
              <div class="folhinha folhinha-g" data-folha>
                <span class="folhinha-topo" aria-hidden="true"><i></i><i></i><b data-folha-mes></b></span>
                <strong data-folha-dia></strong>
                <small data-folha-sem></small>
                <span class="folhinha-empada" aria-hidden="true">${I.empadaMini}</span>
              </div>
              <p class="folha-conta" data-folha-conta></p>
              <p class="folha-forno" data-folha-forno></p>
              <ul class="cal-legenda" aria-label="Legenda do calendário">
                <li><i class="lg-hoje"></i>Hoje</li>
                <li><i class="lg-sel"></i>Escolhido</li>
                <li><i class="lg-fechado"></i>Fechado</li>
              </ul>
            </aside>
            </div>
          </fieldset>
          <fieldset class="campo-produto">
            <legend>O que vai ser?</legend>
            <div class="enc-linha">
              <label class="enc-sabor">Empada<select name="produto" data-enc-produto>
                ${C.categorias.filter((c) => ['big', 'empajohn', 'mini'].includes(c.id)).map((c) => `<optgroup label="${c.nome}">${C.itens.filter((i) => i.cat === c.id).map((i) => `<option value="${i.id}"${i.id === 'bj-frango-requeijao' ? ' selected' : ''}>${c.nome} ${esc(i.nome)}, ${i.peso} (${brl(i.preco)})</option>`).join('')}</optgroup>`).join('')}
              </select></label>
              <div class="enc-qtd"><span>Quantidade</span>
                <div class="passo">
                  <button type="button" data-enc-qtd="-1" aria-label="Uma a menos">${I.menos}</button>
                  <output data-enc-n>1</output>
                  <button type="button" data-enc-qtd="1" aria-label="Uma a mais">${I.mais}</button>
                </div>
              </div>
            </div>
          </fieldset>
          <div class="res-par">
          <fieldset class="campo-horas">
            <legend>Retira que horas?</legend>
            <div class="horas" data-horas>${horasVazio('Escolha o dia primeiro', '?', 'qual dia?')}</div>
          </fieldset>
          <fieldset class="pessoas">
            <legend>Pra quantas pessoas?</legend>
            <div class="mesa-viz">
              <svg viewBox="-110 -110 220 220" data-mesa aria-hidden="true"></svg>
              <div class="passo">
                <button type="button" data-pessoas="-1" aria-label="Menos uma pessoa">${I.menos}</button>
                <output data-pessoas-n>6</output>
                <button type="button" data-pessoas="1" aria-label="Mais uma pessoa">${I.mais}</button>
              </div>
            </div>
          </fieldset>
          </div>
          <fieldset>
            <legend>Qual a ocasião?</legend>
            <div class="ocasioes">${C.ocasioes.map((o, i) => `<label><input type="radio" name="ocasiao" value="${o}"${i === 0 ? ' checked' : ''}><span>${o}</span></label>`).join('')}</div>
          </fieldset>
          <div class="campos">
            <label>Seu nome<input name="nome" autocomplete="name" required></label>
            <label>WhatsApp<input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(61) 90000-0000" required></label>
            <label class="largo">Alguma observação?<textarea name="obs" rows="2" placeholder="Retirada ou entrega, endereço, cartão de presente..."></textarea></label>
            <div class="largo">${consentimento('enc')}</div>
          </div>
        </div>
        <aside class="comanda" aria-live="polite">
          <div class="comanda-papel">
            <img class="comanda-logo" src="assets/img/nome.png" alt="${M.nome}" width="380" height="122">
            <span class="comanda-sub">Pedido de encomenda</span>
            <dl data-comanda>
              <div><dt>Dia</dt><dd data-c="dia">a escolher</dd></div>
              <div><dt>Retirada</dt><dd data-c="hora">a escolher</dd></div>
              <div><dt>Empada</dt><dd data-c="produto">BigJohn Frango com Requeijão</dd></div>
              <div><dt>Quantidade</dt><dd data-c="qtd">1</dd></div>
              <div><dt>Pessoas</dt><dd data-c="pessoas">6</dd></div>
              <div><dt>Ocasião</dt><dd data-c="ocasiao">Aniversário</dd></div>
              <div><dt>Nome</dt><dd data-c="nome">...</dd></div>
              <div class="comanda-total"><dt>Total</dt><dd data-c="total">R$ 100</dd></div>
            </dl>
            <p class="comanda-nota">Encomendas com pelo menos 24 horas de antecedência. A loja confirma pelo WhatsApp.</p>
            <button class="btn btn-verde" type="submit" data-magnetic><span>${I.whats}Confirmar no WhatsApp</span></button>
            <p class="erro" data-erro role="alert"></p>
          </div>
        </aside>
      </form>
    </section>

    <footer class="rodape">
      <div class="contato" id="contato">
        <div class="contato-txt">
          <h2>Fala com <em>o John</em></h2>
          <p>Dúvida, pedido grande, evento da empresa ou parceria. Manda aqui que a gente responde pelo WhatsApp.</p>
          <img class="contato-john" src="assets/img/rosto-branco.png" alt="" width="260" height="260" loading="lazy">
        </div>
        <form class="contato-form" data-contato novalidate>
          <label>Nome<input name="nome" autocomplete="name" required></label>
          <label>WhatsApp<input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(61) 90000-0000" required></label>
          <label>Assunto<select name="assunto"><option>Pedido grande ou evento</option><option>Dúvida sobre o cardápio</option><option>Parceria</option><option>Outro assunto</option></select></label>
          <label class="largo">Mensagem<textarea name="msg" rows="3" required></textarea></label>
          <div class="largo">${consentimento('contato')}</div>
          <button class="btn btn-dourado largo" type="submit" data-magnetic><span>${I.whats}Enviar pelo WhatsApp</span></button>
          <p class="erro largo" data-erro-contato role="alert"></p>
        </form>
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
          <p>Loja na CLS 209 Sul e entrega pela região. Fora da área? Passa na loja e retira no balcão.</p>
          <ul class="bairros" data-iguais>${C.bairros.map(([b, ok]) => `<li${ok ? ' class="on"' : ''}>${b}${ok ? '' : '<small>consulte</small>'}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="rodape-cols">
        <div class="rodape-marca"><span class="logo" role="img" aria-label="${M.completo}">${logo}</span><p>${esc(M.slogan + ' ' + M.frase)}</p></div>
        <div><h3>Navegue</h3><ul><li><a href="#inicio" data-ir="inicio">Início</a></li><li><a href="#cardapio" data-ir="cardapio">Cardápio</a></li><li><a href="#encomenda" data-ir="encomenda">Encomenda</a></li><li><a href="#galeria">Galeria</a></li><li><a href="#faq">Perguntas</a></li></ul></div>
        <div><h3>Fale com a gente</h3><ul><li>WhatsApp ${M.whatsappTexto}</li><li>${M.endereco}</li><li>${M.cidade}</li><li><a href="${M.cardapioDigital}" target="_blank" rel="noopener">Cardápio digital</a></li></ul></div>
        <div><h3>Siga o John</h3><div class="redes"><a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${I.insta}</a><a href="${wa('Oi, Empajohn! Tudo bem?')}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whats}</a></div><p class="user">${M.instagramUser}</p></div>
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
        <a href="#galeria" data-fecha-menu>Galeria</a>
        <a href="#faq" data-fecha-menu>Perguntas</a>
        <a href="#contato" data-fecha-menu>Contato</a>`)}
  </nav>
  <a class="btn btn-dourado menu-acao" href="#cardapio" data-ir="cardapio"><span>Fazer pedido</span></a>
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
        <span class="m-rot">Tamanho <small>Mesmo recheio, outra fome</small></span>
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
  <p>Este site apresenta o cardápio, os horários e as formas de pedido da ${esc(M.completo)}. Os preços e a disponibilidade podem mudar sem aviso e valem os informados na confirmação pelo WhatsApp.</p>
  <p>O pedido só é aceito depois da resposta da loja. Fotos são ilustrativas e o empadão pode variar levemente de tamanho e acabamento, por ser feito à mão.</p>
  <p>O conteúdo do site, o nome Empajohn, o mascote John e as fotos pertencem à empresa e não podem ser usados sem autorização.</p>
</template>
<template id="legal-privacidade">
  <p>Usamos seus dados (nome, WhatsApp, endereço e mensagem) só para responder, preparar e entregar o seu pedido. Não vendemos nem compartilhamos com terceiros, além do necessário para a entrega.</p>
  <p>Você pode pedir a correção ou a exclusão dos seus dados a qualquer momento pelo WhatsApp ou pelo e-mail ${M.email}, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
  <h3>Cookies e armazenamento</h3>
  <p>O site guarda no seu navegador: a sua escolha sobre cookies, o tema claro ou escuro, os itens da sacola e se a abertura já foi vista nesta visita. A medição de visitas só liga se você escolher "Aceitar todos". Não usamos cookies de publicidade.</p>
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
<div class="cursor" data-cursor-el aria-hidden="true"><span class="cursor-anel">${I.empadaMini}</span><b class="cursor-txt"></b></div>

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
main { max-width: 620px; }
.num { display: flex; align-items: center; justify-content: center; gap: .1em; margin: 0; font: 700 clamp(110px, 24vw, 200px)/1 'Fredoka', 'Arial Rounded MT Bold', sans-serif; color: var(--verde); }
html[data-theme="dark"] .num { color: #7FD3A6; }
.num img { width: .95em; height: .95em; object-fit: contain; animation: corre 1.1s ease-in-out infinite alternate; }
@keyframes corre { from { transform: translateX(-6px) rotate(-4deg); } to { transform: translateX(6px) rotate(3deg); } }
h1 { margin: 10px 0 8px; font: 700 clamp(28px, 5vw, 42px)/1.05 'Fredoka', sans-serif; }
p { margin: 0 auto 26px; max-width: 42ch; color: var(--apoio); }
.acoes { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 12px; }
a { display: inline-flex; align-items: center; justify-content: center; min-height: 50px; padding: 0 24px; border-radius: 12px; font: 700 17px 'Fredoka', sans-serif; text-decoration: none; }
.prim { background: var(--verde); color: #fff; box-shadow: 0 5px 0 #033B24; }
.sec { background: var(--dourado); color: #0E1F16; box-shadow: 0 5px 0 #0E1F16; }
@media (max-width: 480px) { .acoes { grid-auto-flow: row; width: 100%; } }
html[data-theme="dark"] .num img { filter: brightness(0) invert(.88); }
@media (prefers-reduced-motion: reduce) { .num img { animation: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-hidden="true">4<img src="/assets/img/rosto.png" alt="">4</p>
  <h1>O John passou correndo e levou essa página junto.</h1>
  <p>O endereço que você abriu não existe ou mudou de lugar. A empada, essa continua quentinha no cardápio.</p>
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
  if (/\.(webp|jpg|png)$/.test(f)) fs.copyFileSync(path.join(__dirname, 'img', f), path.join(OUT, 'assets', 'img', f));
}
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('ok', path.relative(process.cwd(), OUT));
