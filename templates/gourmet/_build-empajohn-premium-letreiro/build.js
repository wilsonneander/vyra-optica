// Gera o Empajohn Premium Letreiro em templates/gourmet/premium/empajohn-premium-letreiro/
// Uso: node templates/gourmet/_build-empajohn-premium-letreiro/build.js
// Mesma Empajohn do primeiro Premium (conteúdo, ícones, fotos e vídeos vêm de _build-empajohn-premium),
// com outro desenho: página única que abre como a porta da loja, a partir do letreiro EMPAJOHN.
const fs = require('fs');
const path = require('path');
const C = require('./content');
const I = require('../_build-empajohn-premium/icons');
const T = require('../../_comum/tema-lanches');

const BASE = path.join(__dirname, '..', '_build-empajohn-premium');
const OUT = path.join(__dirname, '..', 'premium', 'empajohn-premium-letreiro');
const M = C.marca;
const TEMA_KEY = 'empajohn-letreiro-tema';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',').replace(',00', '');
const wa = (txt) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(txt)}`;
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(M.mapsQuery)}`;
const rotaUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(M.mapsQuery)}`;
const item = (id) => C.itens.find((i) => i.id === id);
const img = (id) => `assets/img/${id}.webp`;
const NOME_CAT = Object.fromEntries(C.categorias.map((c) => [c.id, c.nome]));
const ORDEM = ['mini', 'empajohn', 'big'];
const tamanhoDe = (it) => [ORDEM.includes(it.cat) ? NOME_CAT[it.cat] : '', it.peso].filter(Boolean).join(' ');
const lista = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0] || '');
const seta45 = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
const setaBaixo = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5v14M6.5 13l5.5 5.5 5.5-5.5"/></svg>';

// grupos de cada item nas abas do cardápio
const grupos = (it) => {
  if (['bebida', 'cafe'].includes(it.cat)) return ['bebida'];
  return [it.tags.includes('doce') ? 'doce' : 'salgada', ...(it.tags.includes('veg') ? ['veg'] : [])];
};
const TAGS = { veg: 'vegetariana', semporco: 'sem carne suína' };
const tagsTxt = (t) => t.filter((k) => TAGS[k]).map((k) => `<small class="selo-${k}">${TAGS[k]}</small>`).join('');

// cardápio em vitrine: cada recheio numa linha com foto e os tamanhos lado a lado; no computador,
// o palco à esquerda mostra a foto grande do recheio que está no meio da tela ou sob o mouse
const linhas = [];
for (const it of C.itens) {
  const chave = it.sabor || it.id;
  if (linhas.some((l) => l.chave === chave)) continue;
  const tams = it.sabor ? C.itens.filter((x) => x.sabor === it.sabor).sort((a, b) => ORDEM.indexOf(a.cat) - ORDEM.indexOf(b.cat)) : [it];
  const capa = tams.find((x) => x.cat === 'empajohn') || tams[0];
  linhas.push({ chave, tams, capa, foto: capa.id });
}
const curta = (t) => t.replace('Massa podre especial do John, recheada', 'Recheada').replace('Massa podre doce especial do John, recheada', 'Doce, recheada');
const resumo = (l) => lista(l.tams.map((x) => `${ORDEM.includes(x.cat) ? NOME_CAT[x.cat] + ' ' : ''}${brl(x.preco)}`));
const linha = (l) => {
  const c = l.capa;
  const tagsLinha = [...new Set(l.tams.flatMap((x) => x.tags))];
  return `
          <article class="linha" data-grupos="${grupos(c).join(' ')}" data-chave="${l.chave}" data-nome="${esc(c.nome)}" data-det="${esc(resumo(l))}">
            <button class="linha-foto" type="button" data-abrir="${c.id}" aria-label="Ver ${esc(c.nome)}"><img src="${img(l.foto)}" alt="" width="760" height="760" loading="lazy"></button>
            <div class="linha-txt">
              <h3>${esc(c.nome)}${tagsTxt(tagsLinha)}</h3>
              <p>${esc(curta(c.desc))}</p>
              <div class="linha-tams">${l.tams.map((x) => `<button type="button" data-rapido="${x.id}" aria-label="Pôr ${esc(`${x.nome} ${tamanhoDe(x)}`.trim())} na sacola, ${brl(x.preco)}"><span>${ORDEM.includes(x.cat) ? NOME_CAT[x.cat] : esc(x.peso || 'unidade')}<small>${ORDEM.includes(x.cat) ? x.peso : ''}</small></span><b>${brl(x.preco)}</b>${I.mais}</button>`).join('')}</div>
            </div>
          </article>`;
};

// logo padrão: o nome em cima do avatar preto e branco com contorno branco
const logo = `<span class="logo-pilha"><img class="logo-nome" src="assets/img/nome.png" alt="" width="380" height="122"><img class="logo-rosto" src="assets/img/rosto-logo.png" alt="" width="260" height="316"></span>`;
// carregando: a mesma logo; um olho aberto em CSS cobre o olho da piscadela e depois some
const logoViva = `<div class="logo-viva"><img class="ab-nome" src="assets/img/nome.png" alt="" width="380" height="122"><div class="lv-rosto"><img src="assets/img/rosto-logo.png" alt="" width="260" height="316"><i class="lv-olho"></i></div></div>`;
const logoIfood = fs.readFileSync(path.join(BASE, 'marca', 'ifood.svg'), 'utf8').replace(/<title>.*?<\/title>/, '').replace(/fill="#ea1d2c"/g, 'fill="currentColor"').replace('<svg ', '<svg class="ifood-logo" role="img" aria-label="iFood" ');

// botão de tema: um disco só, em degradê, que vira lua (a troca é do _comum/tema-lanches)
const disco = '<button class="disco" type="button" data-tema-troca aria-pressed="false" aria-label="Ativar tema escuro"><i aria-hidden="true"></i></button>';

// o letreiro EMPAJOHN em SVG: estica na largura exata do quadro em qualquer tela
const letreiro = (cls) => `<svg class="letreiro ${cls}" viewBox="0 0 1000 176" preserveAspectRatio="none" aria-hidden="true"><text x="2" y="170" textLength="996" lengthAdjust="spacingAndGlyphs">EMPAJOHN</text></svg>`;
const capaFoto = (f, k) => `<figure class="cf cf-${k + 1}" style="--k:${k}"><img src="${img(f.id)}" alt="${esc(f.alt)}" width="760" height="950"${k > 1 ? ' loading="lazy"' : ''}></figure>`;
const folha = (lado) => `
        <div class="folha folha-${lado}" aria-hidden="${lado === 'd'}">
          <div class="folha-miolo">
            ${letreiro('letreiro-verde')}
            ${C.capaFotos.map((f, k) => (f.lado === lado ? capaFoto(f, k) : '')).join('')}
            ${lado === 'e'
    ? `<p class="porta-sobre">Empadaria artesanal na CLS 209 Sul. Massa podre feita na casa, recheio até a borda e um John piscando pra você.</p>`
    : `<div class="porta-onde"><p><b>${I.pino}${esc(M.endereco)}, Brasília</b><span data-hoje>Seg a qui 12h às 20h</span></p></div>`}
          </div>
        </div>`;

// avaliações: as duas fitas que correm em sentidos opostos
const iniciais = (n) => n.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('');
const estrela = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 16.8 6.4 20l1.3-6.3L2.9 9.4l6.4-.7z"/></svg>';
const estrelas = `<span class="estrelas" role="img" aria-label="5 de 5 estrelas">${estrela.repeat(5)}</span>`;
const fitaCurta = (a, oculto) => `<figure class="recado"${oculto ? ' aria-hidden="true"' : ''}><span class="avatar">${iniciais(a.nome)}</span><blockquote>“${esc(a.destaque)}”</blockquote><figcaption>${esc(a.nome.split(' ')[0])} ${esc(a.nome.split(' ')[1] ? a.nome.split(' ')[1][0] + '.' : '')}</figcaption></figure>`;
const fitaLonga = (a, oculto) => `<figure class="recado recado-longo"${oculto ? ' aria-hidden="true"' : ''}><blockquote>${esc(a.texto).replace(esc(a.destaque), `<mark>${esc(a.destaque)}</mark>`)}</blockquote><figcaption><span class="avatar">${iniciais(a.nome)}</span>${esc(a.nome)}<small>no Google, ${esc(a.quando)}</small></figcaption></figure>`;

const ass = C.assinatura;
const assTams = C.itens.filter((x) => x.sabor === ass.sabor).sort((a, b) => ORDEM.indexOf(a.cat) - ORDEM.indexOf(b.cat));
const assPadrao = assTams.find((x) => x.cat === 'empajohn');
const hojeTxt = 'Seg a qui 12h às 20h, sex 10h às 17h, dom 10h às 15h';

const dados = {
  marca: { nome: M.nome, whatsapp: M.whatsapp, minimo: M.entregaMinima },
  itens: C.itens.map(({ id, cat, sabor, nome, peso, preco, tags, desc }) => ({ id, cat, sabor, nome, peso, preco, tags, desc })),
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

const NAV = [['#cardapio', 'Cardápio'], ['#loja', 'A loja'], ['#historia', 'História'], ['#avaliacoes', 'Avaliações'], ['#visite', 'Visite']];

const head = (titulo, desc, raiz = '') => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#F4ECD6" data-escuro="#0B1912">
${T.head(TEMA_KEY)}
<link rel="icon" href="${raiz}assets/img/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Figtree:ital,wght@0,400;0,500;0,600;1,500&display=swap" rel="stylesheet">`;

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
<link rel="preload" as="image" href="assets/img/video-capa.webp">
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>

<!-- carregando: o John aparece, dá a piscadela da logo e o letreiro sobe -->
<div class="abertura" data-abertura aria-hidden="true">
  ${logoViva}
  <span class="ab-cortina"></span>
</div>

<header class="topo" data-topo>
  <a class="logo" href="#inicio" aria-label="${M.completo}, início">${logo}</a>
  <nav class="nav" aria-label="Principal">
    ${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('\n    ')}
  </nav>
  <div class="topo-dir">
    <p class="forno" data-forno>Conferindo o horário...</p>
    <button class="sacola-btn" type="button" data-sacola data-magnetic aria-label="Abrir sacola">${I.sacola}<b data-qtd>0</b><span data-total>Sacola</span></button>
    <button class="menu-btn" type="button" data-menu aria-expanded="false" aria-controls="menu-cel">${I.menu}<span>Menu</span></button>
  </div>
</header>

<main id="conteudo">

  <!-- CAPA: o letreiro EMPAJOHN com fotos de empada; ao rolar, as duas folhas abrem como a porta da loja -->
  <section class="porta" id="inicio" data-porta aria-labelledby="t-capa">
    <div class="porta-cena" data-porta-cena>
      <div class="porta-quadro">
        <div class="porta-fundo">
          <video class="fundo-foto" data-video-capa muted loop playsinline preload="none" poster="assets/img/video-capa.webp" width="1280" height="720" aria-label="Vídeo: mãos pegam a MiniJohn, a Empajohn e a BigJohn, uma de cada vez, sobre a tábua de madeira"><source src="assets/img/video-capa.mp4" type="video/mp4"></video>
          ${letreiro('letreiro-claro')}
          <div class="fundo-txt">
            <h1 id="t-capa"><span class="h1-grito">Empada não...</span><span class="h1-marca">Empajohn!</span></h1>
            <p>${esc(M.slogan)} Massa que desmancha, recheio até a borda.</p>
          </div>
          <div class="fundo-info">
            <p><b>${I.pino}${esc(M.endereco)}, Brasília</b><span data-hoje>${hojeTxt}</span></p>
            <div class="fundo-btns">
              <a class="btn btn-creme" href="#cardapio" data-magnetic><span>Ver o cardápio ${seta45}</span></a>
              <a class="link-sub" href="#visite">Como chegar ${setaBaixo}</a>
            </div>
          </div>
        </div>
        ${folha('e')}
        ${folha('d')}
        <p class="porta-dica" aria-hidden="true">Role para abrir ${setaBaixo}</p>
      </div>
    </div>
  </section>

  <!-- MAIS PEDIDOS -->
  <section class="favs" id="favoritos" aria-labelledby="t-favs">
    <div class="cab cab-lado">
      <div>
        <p class="rotulo">Mais pedidos</p>
        <h2 id="t-favs" class="tit">As queridinhas da casa.</h2>
      </div>
      <div class="cab-apoio">
        <p>Assadas todo dia na CLS 209 Sul. Salgadas e doces, em três tamanhos.</p>
        <a class="btn btn-contorno" href="#cardapio" data-magnetic><span>Cardápio completo ${seta45}</span></a>
      </div>
    </div>
    <div class="favs-varal">
      ${C.favoritos.map((id, k) => {
    const it = item(id);
    return `<article class="fav" style="--k:${k}">
        <button class="fav-foto" type="button" data-abrir="${id}" aria-label="Ver ${esc(`${it.nome} ${tamanhoDe(it)}`)}"><img src="${img(id)}" alt="${esc(`${it.nome} ${tamanhoDe(it)}`)}" width="760" height="760" loading="lazy"></button>
        <h3>${esc(it.nome)}<small>${tamanhoDe(it)}</small></h3>
        <p>${esc(it.desc.replace('Massa podre especial do John, recheada', 'Recheada'))}</p>
        <div class="fav-pe"><span class="fav-preco">${brl(it.preco)}</span><button class="mais" type="button" data-rapido="${id}" aria-label="Pôr ${esc(`${it.nome} ${tamanhoDe(it)}`)} na sacola">${I.mais}</button></div>
      </article>`;
  }).join('\n      ')}
    </div>
  </section>

  <!-- ASSINATURA: o mesmo recheio nos três tamanhos -->
  <section class="ass" id="assinatura" aria-labelledby="t-ass">
    <div class="ass-fotos">
      <img class="ass-grande" src="${img(ass.foto)}" alt="Garfada de Empajohn de carne na cerveja, com o recheio aparecendo" width="1000" height="1252" loading="lazy">
      <figure class="ass-tam"><img data-ass-img src="${img(assPadrao.id)}" alt="${esc(`${assPadrao.nome} ${tamanhoDe(assPadrao)}`)}" width="760" height="760" loading="lazy"><figcaption data-ass-leg>${tamanhoDe(assPadrao)}</figcaption></figure>
    </div>
    <div class="ass-txt">
      <p class="rotulo">Assinatura do John</p>
      <h2 id="t-ass" class="tit">${esc(ass.titulo)}</h2>
      <div class="ass-tams" role="radiogroup" aria-label="Tamanho">
        ${assTams.map((x) => `<button type="button" role="radio" aria-checked="${x === assPadrao}" data-ass-tam="${x.id}">${NOME_CAT[x.cat]}<small>${x.peso}</small></button>`).join('\n        ')}
        <i class="ass-luz" aria-hidden="true"></i>
      </div>
      <p class="ass-nome"><b data-ass-nome>${esc(`${NOME_CAT[assPadrao.cat]} ${assPadrao.nome}`)}</b><i class="pontos" aria-hidden="true"></i><span data-ass-preco>${brl(assPadrao.preco)}</span></p>
      <ul class="ass-ing">
        ${ass.ingredientes.map(([a, b]) => `<li><span>+ ${a}</span><i class="pontos" aria-hidden="true"></i><small>${b}</small></li>`).join('\n        ')}
      </ul>
      <p class="ass-frase">${esc(ass.frase)}</p>
      <button class="btn-seta" type="button" data-ass-add data-magnetic><span>Pôr na sacola</span><i>${I.mais}</i></button>
    </div>
  </section>

  <!-- A LOJA: metade foto da fachada, metade cartão -->
  <section class="loja" id="loja" aria-labelledby="t-loja">
    <figure class="loja-foto">
      <img src="assets/img/fachada-horizontal.webp" alt="Fachada da Empajohn na CLS 209 Sul: letreiro verde com o John, toldo laranja e o balcão com a vitrine de empadas" width="1672" height="941" loading="lazy">
    </figure>
    <div class="loja-cartao">
      <p class="rotulo">A loja</p>
      <h2 id="t-loja" class="tit">${esc(C.loja.titulo)}</h2>
      <p class="loja-leg">${esc(C.loja.legenda)}</p>
      <ul>${C.loja.itens.map((x) => `<li>${I.empadaMini}${x}</li>`).join('')}</ul>
      <a class="btn-seta btn-seta-verde" href="#visite" data-magnetic><span>Planejar a visita</span><i>${setaBaixo}</i></a>
    </div>
  </section>

  <!-- HISTÓRIA: faixa "feito à mão" que corre com a rolagem, o vídeo do John no meio com duas fotos soltas e os fatos ao lado -->
  <section class="hist" id="historia" aria-labelledby="t-hist">
    <div class="hist-faixa" aria-hidden="true"><div class="hist-faixa-trilho" data-hist-faixa>${Array.from({ length: 6 }, () => `<span>Feito à mão</span>${I.empadaMini}<span>Massa da casa</span>${I.empadaMini}<span>Recheio até a borda</span>${I.empadaMini}`).join('')}</div></div>
    <div class="hist-grade">
      <div class="hist-txt">
        <p class="rotulo">Nossa história</p>
        <h2 id="t-hist" class="tit">${esc(C.historia.titulo)}</h2>
        <p class="hist-p">${esc(C.historia.texto)}</p>
      </div>
      <div class="hist-meio">
        <img class="hist-solta hist-solta-a" src="assets/img/foto-variadas.webp" alt="Empadas salgadas e doces em vários tamanhos" width="1200" height="1500" loading="lazy">
        <img class="hist-solta hist-solta-b" src="assets/img/foto-brownie.webp" alt="Empada doce de brownie com paçoca" width="1200" height="2133" loading="lazy">
        <figure class="hist-video">
          <video data-video-historia muted loop playsinline preload="none" poster="assets/img/video-historia.webp" aria-label="O John conta a história da Empajohn na cozinha da loja">
            <source src="assets/img/video-historia.mp4" type="video/mp4">
          </video>
          <button type="button" class="som" data-som aria-pressed="false">Ouvir o John</button>
          <svg class="selo" viewBox="0 0 200 200" aria-hidden="true">
            <defs><path id="giro" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0"/></defs>
            <circle cx="100" cy="100" r="97"/>
            <text><textPath href="#giro" textLength="470" lengthAdjust="spacing">a empada mais amada de bsb   a empada mais amada de bsb   </textPath></text>
            <image href="assets/img/rosto-logo.png" x="55" y="50" width="90" height="100"/>
          </svg>
        </figure>
      </div>
      <dl class="hist-fatos">
        ${C.historia.fatos.map(([a, b]) => `<div>${I.empadaMini}<dt>${a}</dt><dd>${b}</dd></div>`).join('\n        ')}
      </dl>
    </div>
  </section>

  <!-- GALERIA por categoria: fotos em degraus, com legenda em itálico -->
  <section class="dia" id="galeria" aria-labelledby="t-dia">
    <div class="cab cab-lado">
      <div>
        <p class="rotulo">Todo dia na Empajohn</p>
        <h2 id="t-dia" class="tit">Empada boa, sem pressa.</h2>
      </div>
      <p class="cab-frase">Massa aberta de manhã, forno ligado à tarde e o balcão cheio de gente boa.</p>
    </div>
    <div class="dia-filtro" role="tablist" aria-label="Categorias da galeria">
      ${C.galeriaCats.map(([id, t], k) => `<button type="button" role="tab" aria-selected="${!k}" data-gal-cat="${id}">${t}<small>${id === 'tudo' ? C.galeria.length : C.galeria.filter((g) => g.cats.includes(id)).length}</small></button>`).join('\n      ')}
    </div>
    <div class="dia-fotos" data-gal>
      ${C.galeria.map((g, k) => `<figure class="dia-item${g.alta ? ' alta' : ''}" data-cats="${g.cats.join(' ')}" style="--k:${k}">
        <button type="button" data-foto="${k}" aria-label="Ampliar: ${esc(g.alt)}"><img src="${img(g.id)}" alt="${esc(g.alt)}" width="${g.alta ? 800 : 760}" height="${g.alta ? 1000 : 760}" loading="lazy"></button>
        ${g.leg ? `<figcaption>${esc(g.leg)}</figcaption>` : ''}
      </figure>`).join('\n      ')}
    </div>
  </section>

  <!-- AVALIAÇÕES: duas fitas de recados que correm em sentidos opostos -->
  <section class="aval" id="avaliacoes" aria-labelledby="t-aval">
    <p class="rotulo">Avaliações no Google</p>
    <h2 id="t-aval" class="tit">Quem prova.<br>Volta.</h2>
    <p class="aval-nota"><b>${C.google.nota}</b>${estrelas}<span>${C.google.total} avaliações</span><a href="${C.google.link}" target="_blank" rel="noopener">Ver no Google ${seta45}</a></p>
    <div class="fita" data-fita>
      <div class="fita-trilho">${C.avaliacoes.map((a) => fitaCurta(a)).join('')}${C.avaliacoes.map((a) => fitaCurta(a, true)).join('')}</div>
    </div>
    <div class="fita fita-volta" data-fita>
      <div class="fita-trilho">${C.avaliacoes.map((a) => fitaLonga(a)).join('')}${C.avaliacoes.map((a) => fitaLonga(a, true)).join('')}</div>
    </div>
  </section>

  <!-- INSTAGRAM: faixa inclinada de posts -->
  <section class="insta" aria-labelledby="t-insta">
    <div class="insta-cab">
      <h2 id="t-insta" class="tit-m">No Instagram</h2>
      <a class="link-sub" href="${M.instagram}" target="_blank" rel="noopener">${esc(M.instagramUser)} ${seta45}</a>
    </div>
    <div class="insta-faixa">
      ${C.insta.map(([id, leg]) => `<a href="${M.instagram}" target="_blank" rel="noopener" class="insta-post"><img src="${img(id)}" alt="Post do Instagram da Empajohn: ${esc(leg)}" width="760" height="760" loading="lazy">${I.insta}</a>`).join('\n      ')}
    </div>
  </section>

  <!-- CARDÁPIO em vitrine: palco com a foto grande à esquerda e os recheios com foto à direita -->
  <section class="cardapio" id="cardapio" aria-labelledby="t-card">
    <div class="cab cab-lado">
      <div>
        <p class="rotulo">Cardápio</p>
        <h2 id="t-card" class="tit">O cardápio inteiro.</h2>
      </div>
      <p class="cab-frase">Preços do nosso cardápio digital. Toque no tamanho para pôr na sacola; na foto, para ver de perto.</p>
    </div>
    <div class="abas" role="tablist" aria-label="Categorias do cardápio">
      ${C.grupos.map((g, k) => `<button type="button" role="tab" class="aba" data-grupo="${g.id}" aria-selected="${k === 0}">${g.nome}<small>${linhas.filter((l) => grupos(l.capa).includes(g.id)).length}</small></button>`).join('\n      ')}
      <i class="aba-luz" aria-hidden="true"></i>
    </div>
    <div class="vitrine" data-quadro>
      <figure class="palco-foto" aria-hidden="true">
        <div class="pf-fotos">${linhas.map((l, k) => `<img src="${img(l.foto)}" alt="" width="760" height="760" data-palco="${l.chave}"${k ? ' loading="lazy"' : ' class="on"'}>`).join('')}</div>
        <figcaption><b data-palco-nome>${esc(linhas[0].capa.nome)}</b><small data-palco-det>${esc(resumo(linhas[0]))}</small></figcaption>
      </figure>
      <div class="vit-lista">${linhas.map(linha).join('')}
      </div>
    </div>
  </section>

  <!-- VISITE: a comanda com horário, endereço e entrega -->
  <section class="visita" id="visite" aria-labelledby="t-vis">
    <img class="vis-foto vis-e" src="assets/img/capa-mesa.webp" alt="Empajohn servida na mesa, com suco e refrigerante" width="1000" height="1298" loading="lazy">
    <img class="vis-foto vis-d" src="assets/img/fachada.webp" alt="Fachada da Empajohn com o toldo laranja" width="900" height="1350" loading="lazy">
    <article class="comanda">
      <p class="com-status" data-status>Conferindo o horário</p>
      <h2 id="t-vis">Empajohn<small>${esc(M.endereco)}</small></h2>
      <table class="horarios">
        ${C.horariosTexto.map(([d, h]) => `<tr data-dia="${esc(d)}"><th>${d}</th><td>${h}</td></tr>`).join('\n        ')}
      </table>
      <dl class="com-dados">
        <div><dt>Endereço</dt><dd>${esc(M.endereco)}, ${esc(M.cidade)}</dd></div>
        <div><dt>Entrega</dt><dd>${M.tempoEntrega}, pedido mínimo de ${brl(M.entregaMinima)}</dd></div>
        <div><dt>Pagamento</dt><dd>${lista(C.pagamento.map((p, k) => (k ? p.toLowerCase() : p)))}</dd></div>
      </dl>
      <p class="com-links"><a href="${rotaUrl}" target="_blank" rel="noopener">Como chegar ${seta45}</a><a href="${wa('Oi, Empajohn! Vim pelo site e quero fazer um pedido.')}" target="_blank" rel="noopener">WhatsApp ${seta45}</a></p>
      <div class="com-pe"><span class="carimbo" data-carimbo>Forno ligado</span><span class="com-assina">Valeu!<small>volta sempre</small></span></div>
    </article>
  </section>

  <!-- iFOOD -->
  <a class="ifood" href="${M.ifood}" target="_blank" rel="noopener" aria-label="Pedir a Empajohn no iFood">
    ${logoIfood}
    <span class="ifood-txt"><b>Também entregamos pelo iFood</b><span>A mesma Empajohn, quentinha, com o app que você já usa.</span></span>
    <span class="ifood-btn">Pedir no iFood ${I.seta}</span>
    <span class="ifood-rua" aria-hidden="true">
      <svg class="ifood-moto" viewBox="0 0 120 70"><circle cx="24" cy="54" r="12"/><circle cx="96" cy="54" r="12"/><circle class="aro" cx="24" cy="54" r="5"/><circle class="aro" cx="96" cy="54" r="5"/><path class="quadro-moto" d="M24 54h30l14-20h18l10 20M60 34l-6-12h-8M86 34l4-10h10"/><rect class="bau" x="8" y="14" width="34" height="28" rx="5"/><g transform="translate(25 28) scale(.2)">${I.empada(46)}</g></svg>
    </span>
  </a>

  <!-- ANTES DE PEDIR: escolher uma pergunta faz a resposta chegar na conversa; embaixo, os combinados -->
  <section class="faq" id="faq" aria-labelledby="t-faq">
    <div class="faq-lado">
      <p class="rotulo">Antes de pedir</p>
      <h2 id="t-faq" class="tit">Pergunta pro John.</h2>
      <div class="faq-perguntas">
        ${C.faq.map(([p, resp], k) => `<button type="button" data-faq aria-pressed="${!k}" data-resposta="${esc(resp)}"><span>${p}</span>${I.seta}</button>`).join('\n        ')}
      </div>
    </div>
    <div class="conversa">
      <div class="conv-topo"><img src="assets/img/rosto-logo.png" alt="" width="260" height="316"><p><b>John</b><small>respostas prontas da loja</small></p></div>
      <div class="conv-corpo" data-conversa role="log" aria-live="polite" tabindex="0" aria-label="Conversa com as respostas da loja">
        <p class="balao balao-eu">${C.faq[0][0]}</p>
        <p class="balao balao-john">${C.faq[0][1]}</p>
      </div>
      <a class="conv-pe" href="${wa('Oi, Empajohn! Tenho uma dúvida.')}" target="_blank" rel="noopener"><span>Tem outra pergunta? Chama no WhatsApp</span>${I.whats}</a>
    </div>
    <dl class="combinados">
      ${C.politicas.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('\n      ')}
    </dl>
  </section>

  <!-- PARADINHA: mapa padrão do OpenStreetMap e onde entregamos -->
  <section class="parada" id="mapa" aria-labelledby="t-parada">
    <h2 id="t-parada" class="tit">${esc(C.rodape.titulo)}</h2>
    <p class="parada-p">${esc(C.rodape.texto)}</p>
    <div class="mapa-onde">
      <div class="map-box">
        <img src="assets/img/mapa_asa-sul.webp" alt="Mapa da Asa Sul, Brasília, com a localização da Empajohn na CLS 209/210" width="1240" height="760" loading="lazy">
        <span class="pin" style="left:68%" aria-hidden="true"><b>${M.nome}</b></span>
        <div class="map-info"><b>${M.completo}</b><span>${M.endereco}, ${M.cidade}</span><span>${hojeTxt}</span>
          <div class="mbtns"><a href="${mapsUrl}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a class="sq" href="${rotaUrl}" target="_blank" rel="noopener" aria-label="Como chegar">${I.seta}</a></div>
        </div>
        <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="onde">
        <p class="rotulo">Onde entregamos</p>
        <ul class="bairros">${C.bairros.map(([b, ok]) => `<li${ok ? ' class="on"' : ''}><span>${b}</span><small>${ok ? 'entrega' : 'consulte'}</small></li>`).join('')}</ul>
        <a class="btn-seta btn-seta-verde" href="${rotaUrl}" target="_blank" rel="noopener" data-magnetic><span>Como chegar</span><i>${seta45}</i></a>
      </div>
    </div>
  </section>
</main>

<footer class="rodape">
  <div class="rodape-cols">
    <div class="rodape-marca"><a class="logo" href="#inicio" aria-label="${M.completo}, voltar ao início">${logo}</a></div>
    <nav class="rodape-nav" aria-label="Rodapé">
      <h2>Navegue</h2>
      <ul>
        <li><a href="#inicio">Início</a></li><li><a href="#cardapio">Cardápio</a></li><li><a href="#favoritos">Mais pedidos</a></li>
        <li><a href="#historia">Nossa história</a></li><li><a href="#loja">A loja</a></li><li><a href="#visite">Visite</a></li>
      </ul>
    </nav>
    <div class="rodape-clube">
      <h2>${esc(C.rodape.clube)}</h2>
      <p>${esc(C.rodape.clubeTexto)}</p>
      <a class="link-sub" href="${M.grupoVip || wa('Oi, Empajohn! Quero entrar no Grupo VIP.')}" target="_blank" rel="noopener">Quero entrar ${seta45}</a>
    </div>
    <div class="rodape-oi">
      <h2>Fala com a gente</h2>
      <p>WhatsApp ${M.whatsappTexto}<br>${M.email}<br>${M.endereco}, ${M.cidade}</p>
      <div class="redes"><a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram da Empajohn">${I.insta}</a><a href="${M.facebook}" target="_blank" rel="noopener" aria-label="Facebook da Empajohn">${I.facebook}</a><a href="${wa('Oi, Empajohn! Tudo bem?')}" target="_blank" rel="noopener" aria-label="WhatsApp da Empajohn">${I.whats}</a></div>
    </div>
  </div>
  <div class="rodape-fim">
    <span>© <span data-ano>2026</span> ${esc(M.razao)}. CNPJ ${M.cnpj}.</span>
    <span class="legais"><button type="button" data-legal="termos">Termos de uso</button><button type="button" data-legal="privacidade">Política de privacidade</button><button type="button" data-legal="politicas">Encomendas e cancelamento</button><button type="button" data-cookies>Preferências de cookies</button></span>
  </div>
</footer>

<!-- MENU DO CELULAR -->
<div class="menu-cel" id="menu-cel" data-menu-cel hidden>
  <nav class="menu-nav" aria-label="Menu">
    ${NAV.map(([h, t]) => `<a href="${h}" data-fecha-menu>${t}</a>`).join('\n    ')}
  </nav>
  <a class="btn btn-verde menu-acao" href="${wa('Oi, Empajohn! Vim pelo site e quero fazer um pedido.')}" target="_blank" rel="noopener"><span>Pedir agora</span></a>
  <div class="menu-tema">${disco}<span>Tema claro ou escuro</span></div>
</div>

<!-- PRODUTO -->
<div class="modal" data-modal hidden>
  <div class="modal-fundo" data-fechar></div>
  <div class="modal-caixa" role="dialog" aria-modal="true" aria-labelledby="m-nome">
    <button class="fechar" type="button" data-fechar aria-label="Fechar">${I.x}</button>
    <div class="m-foto" data-m-foto><img data-m-img alt="" width="760" height="760"></div>
    <div class="m-corpo">
      <h2 id="m-nome" data-m-nome></h2>
      <p class="m-tags" data-m-tags></p>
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
    <div class="g-vazia" data-g-vazia>${I.caixa}<p>Sacola vazia. O John tá esperando.</p><a class="btn btn-verde" href="#cardapio" data-fechar-sacola><span>Ver o cardápio</span></a></div>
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
  <p>O site guarda no seu navegador a sua escolha sobre cookies, o tema claro ou escuro e os itens da sacola. A medição de visitas só liga se você escolher "Aceitar todos". Não usamos cookies de publicidade.</p>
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

<!-- tema claro e escuro: disco em degradê; o sol vira lua -->
<div class="tema-canto">${disco}</div>
<script>window.EMPAJOHN=${JSON.stringify(dados)};</script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

// página 404: a porta da loja fechada, com o John espiando pela fresta
const html404 = `<!doctype html>
<html lang="pt-BR">
<head>
${head(`Página não encontrada | ${M.completo}`, 'Essa página não existe. Volte ao início da Empajohn.', '/')}
<style>
:root { --verde: #055434; --creme: #F4ECD6; --painel: #ECDDB0; --breu: #10261A; --apoio: #4E5F53; }
html[data-theme="dark"] { --creme: #0B1912; --painel: #13271C; --breu: #F4ECD6; --apoio: #B5C4B9; color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 20px; background: var(--creme); color: var(--breu); font: 400 17px/1.5 'Figtree', 'Segoe UI', sans-serif; text-align: center; overflow-x: hidden; }
main { width: min(760px, 100%); }
.porta { position: relative; display: grid; grid-template-columns: 1fr 1fr; height: clamp(180px, 34vw, 260px); border-radius: 14px; overflow: hidden; }
.porta span { display: grid; place-items: center; background: var(--painel); font: 800 clamp(90px, 20vw, 170px)/1 'Bricolage Grotesque', sans-serif; color: var(--verde); letter-spacing: -.04em; }
html[data-theme="dark"] .porta span { color: #7FD3A6; }
.porta span:first-child { justify-items: end; padding-right: .1em; border-right: 1px solid rgba(5,84,52,.25); }
.porta span:last-child { justify-items: start; padding-left: .1em; }
.porta img { position: absolute; left: 50%; top: 50%; width: clamp(70px, 13vw, 110px); translate: -50% -50%; animation: espia 2.4s ease-in-out infinite; }
@keyframes espia { 0%, 100% { rotate: -6deg; } 50% { rotate: 6deg; } }
h1 { margin: 26px 0 8px; font: 700 clamp(26px, 4vw, 38px)/1.1 'Bricolage Grotesque', sans-serif; letter-spacing: -.02em; }
p { margin: 0 auto 26px; max-width: 42ch; color: var(--apoio); }
.acoes { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 12px; }
a { display: inline-flex; align-items: center; justify-content: center; min-height: 50px; padding: 0 24px; border-radius: 12px; font: 600 16px 'Figtree', sans-serif; text-decoration: none; }
.prim { background: var(--verde); color: #fff; }
.sec { box-shadow: inset 0 0 0 2px currentColor; color: var(--breu); }
@media (max-width: 480px) { .acoes { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .porta img { animation: none; } }
</style>
</head>
<body>
<main>
  <div class="porta" aria-hidden="true"><span>4</span><span>4</span><img src="/assets/img/rosto-logo.png" alt=""></div>
  <h1>Essa porta não abre.</h1>
  <p>O endereço não existe ou mudou de lugar. O John segura a porta da frente pra você.</p>
  <div class="acoes">
    <a class="prim" href="/">Voltar ao início</a>
    <a class="sec" href="/#cardapio">Ver o cardápio</a>
  </div>
</main>
</body>
</html>
`;

fs.mkdirSync(path.join(OUT, 'assets', 'img'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, '404.html'), html404);
fs.copyFileSync(path.join(__dirname, 'style.css'), path.join(OUT, 'assets', 'style.css'));
fs.writeFileSync(path.join(OUT, 'assets', 'app.js'), fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8') + T.js(TEMA_KEY));
// fotos, marca, vídeos e mapa do primeiro modelo + as fotos próprias deste
for (const pasta of [path.join(BASE, 'img'), path.join(__dirname, 'img')]) {
  for (const f of fs.readdirSync(pasta)) {
    if (/\.(webp|jpg|png|mp4)$/.test(f)) fs.copyFileSync(path.join(pasta, f), path.join(OUT, 'assets', 'img', f));
  }
}
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('ok', path.relative(process.cwd(), OUT));
