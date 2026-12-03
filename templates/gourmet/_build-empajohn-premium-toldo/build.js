// Gera o Empajohn Premium Toldo em templates/gourmet/premium/empajohn-premium-toldo/
// Uso: node templates/gourmet/_build-empajohn-premium-toldo/build.js
// Mesma Empajohn dos dois primeiros Premium (conteúdo, ícones, fotos e vídeos vêm deles), com outro desenho:
// o vídeo abre em tela cheia, a câmera recua e ele vira a vitrine da loja, embaixo do toldo laranja.
const fs = require('fs');
const path = require('path');
const C = require('./content');
const I = require('../_build-empajohn-premium/icons');
const T = require('../../_comum/tema-lanches');

const BASE = path.join(__dirname, '..', '_build-empajohn-premium');
const LETREIRO = path.join(__dirname, '..', '_build-empajohn-premium-letreiro');
const OUT = path.join(__dirname, '..', 'premium', 'empajohn-premium-toldo');
const M = C.marca;
const TEMA_KEY = 'empajohn-toldo-tema';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',').replace(',00', '');
const wa = (txt) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(txt)}`;
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(M.mapsQuery)}`;
const rotaUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(M.mapsQuery)}`;
const img = (id) => `assets/img/${id}.webp`;
const NOME_CAT = Object.fromEntries(C.categorias.map((c) => [c.id, c.nome]));
const ORDEM = ['mini', 'empajohn', 'big'];
const tamanhosDe = (sabor) => C.itens.filter((x) => x.sabor === sabor).sort((a, b) => ORDEM.indexOf(a.cat) - ORDEM.indexOf(b.cat));
const lista = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : a[0] || '');
const tracoIco = (d) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const seta45 = tracoIco('<path d="M7 17L17 7M9 7h8v8"/>');
const setaBaixo = tracoIco('<path d="M12 4.5v14M6.5 13l5.5 5.5 5.5-5.5"/>');

// selo recortado em ondinhas, como o adesivo que vai em cima de cada empada
const selo = (n = 14, r = 88, onda = 7) => {
  const pts = Array.from({ length: n * 16 }, (_, k) => {
    const a = (k / (n * 16)) * Math.PI * 2;
    const raio = r + Math.cos(a * n) * onda;
    return `${(100 + Math.cos(a) * raio).toFixed(0)} ${(100 + Math.sin(a) * raio).toFixed(0)}`;
  });
  return `M${pts.join('L')}Z`;
};
// o contorno é desenhado uma vez só na página e reaproveitado com <use>
const SELO_DEF = `<svg class="so-leitor" aria-hidden="true"><symbol id="selo" viewBox="0 0 200 200"><path d="${selo()}"/></symbol></svg>`;
const SELO = '<svg class="selo-forma" viewBox="0 0 200 200" aria-hidden="true"><use href="#selo"/></svg>';

// grupos de cada item nas abas do cardápio
const grupos = (it) => {
  if (['bebida', 'cafe'].includes(it.cat)) return ['bebida'];
  return [it.tags.includes('doce') ? 'doce' : 'salgada', ...(it.tags.includes('veg') ? ['veg'] : [])];
};
const TAGS = { veg: 'vegetariana', semporco: 'sem carne suína' };
const curta = (t) => t.replace('Massa podre especial do John, recheada', 'Recheada').replace('Massa podre doce especial do John, recheada', 'Doce, recheada').replace(/^A massa podre especial do John em versão doce e crocante.*cream cheese\./, 'Massa doce e crocante com recheio cremoso de cream cheese.');

// cardápio em leque: uma carta por recheio; a frente é a foto, o verso tem os tamanhos e os preços
const cartas = [];
for (const it of C.itens) {
  const chave = it.sabor || it.id;
  if (cartas.some((c) => c.chave === chave)) continue;
  const tams = it.sabor ? tamanhosDe(it.sabor) : [it];
  cartas.push({ chave, tams, capa: tams.find((x) => x.cat === 'empajohn') || tams[0] });
}
const menorPreco = (c) => Math.min(...c.tams.map((x) => x.preco));
const carta = (c) => {
  const tags = [...new Set(c.tams.flatMap((x) => x.tags))].filter((t) => TAGS[t]).map((t) => TAGS[t]).join(', ');
  return `
      <article class="carta" data-carta data-grupos="${grupos(c.capa).join(' ')}" aria-label="${esc(c.capa.nome)}">
        <div class="carta-vira">
          <button class="carta-frente" type="button" data-vira aria-label="${esc(c.capa.nome)}: ver tamanhos e preços">
            <img src="${img(c.capa.id)}" alt="" width="760" height="760" loading="lazy" draggable="false">
            <span class="carta-nome">${esc(c.capa.nome)}<small>${c.tams.length > 1 ? 'a partir de ' : ''}${brl(menorPreco(c))}</small></span>
          </button>
          <div class="carta-verso" inert>
            <h3>${esc(c.capa.nome)}</h3>
            ${tags ? `<p class="carta-tags">${tags}</p>` : ''}
            <p class="carta-desc">${esc(curta(c.capa.desc))}</p>
            <div class="carta-tams">${c.tams.map((x) => `<button type="button" data-rapido="${x.id}" aria-label="Pôr ${esc([x.nome, ORDEM.includes(x.cat) ? NOME_CAT[x.cat] : '', x.peso].filter(Boolean).join(' '))} na sacola, ${brl(x.preco)}"><span>${ORDEM.includes(x.cat) ? `${NOME_CAT[x.cat]} <small>${x.peso}</small>` : esc(x.peso || 'Unidade')}</span><b>${brl(x.preco)}</b>${I.mais}</button>`).join('')}</div>
            <div class="carta-pe"><button type="button" class="link-sub" data-abrir="${c.capa.id}">Ver detalhes</button><button type="button" class="link-sub" data-vira>Voltar à foto</button></div>
          </div>
        </div>
      </article>`;
};

// logo padrão: o nome em cima do avatar preto e branco com contorno branco
const logo = `<span class="logo-pilha"><img class="logo-nome" src="assets/img/nome.png" alt="" width="380" height="122"><img class="logo-rosto" src="assets/img/rosto-logo.png" alt="" width="260" height="316"></span>`;
// carregando: a mesma logo; um olho aberto em CSS cobre o olho da piscadela e depois some
const logoViva = `<div class="logo-viva"><img class="ab-nome" src="assets/img/nome.png" alt="" width="380" height="122"><div class="lv-rosto"><img src="assets/img/rosto-logo.png" alt="" width="260" height="316"><i class="lv-olho"></i></div></div>`;
const logoIfood = fs.readFileSync(path.join(BASE, 'marca', 'ifood.svg'), 'utf8').replace(/<title>.*?<\/title>/, '').replace(/fill="#ea1d2c"/g, 'fill="currentColor"').replace('<svg ', '<svg class="ifood-logo" role="img" aria-label="iFood" ');
const disco = '<button class="disco" type="button" data-tema-troca aria-pressed="false" aria-label="Ativar tema escuro"><i aria-hidden="true"></i></button>';

// capa: abas do toldo (cada uma balança sozinha com o mouse)
const abasToldo = Array.from({ length: 13 }, () => '<i class="aba-toldo" data-aba></i>').join('');
const flores = `<span class="placa-flores" aria-hidden="true">${SELO}${SELO}</span>`;
const fita = (cls) => `<div class="fita ${cls}" aria-hidden="true"><div class="fita-trilho">${Array.from({ length: 5 }, () => C.fitas.map((f) => `<span>${f}</span>${SELO}`).join('')).join('')}</div></div>`;

// botões de tamanho: texto com sublinhado, sem caixinha
const seletor = (tams, escolhido, attr) => `<div class="tams" role="radiogroup" aria-label="Tamanho da ${esc(tams[0].nome)}">${tams.map((x) => `<button type="button" role="radio" aria-checked="${x === escolhido}" ${attr}="${x.id}" data-cat="${x.cat}">${NOME_CAT[x.cat]}<small>${x.peso}</small></button>`).join('')}</div>`;

// as queridinhas: uma tela por recheio
const prato = (p) => {
  const tams = tamanhosDe(p.sabor);
  return `
    <article class="prato prato-${p.cor}" data-prato>
      <div class="prato-tela">
        <h3 class="prato-nome" style="--n:${tams[0].nome.length}">${esc(tams[0].nome)}</h3>
        <div class="prato-meio">
          <div class="prato-solo" data-solo>
            <div class="migalhas" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
            <img src="${img(`rec-${p.sabor}`)}" alt="Empada ${esc(tams[0].nome)} na forminha, com o selo do sabor" width="720" height="490" loading="lazy" draggable="false">
          </div>
          <p class="prato-preco" aria-live="polite">${SELO}<b data-prato-preco>${brl(tams[0].preco)}</b></p>
        </div>
        <p class="prato-frase">${esc(p.frase)}</p>
        ${seletor(tams, tams[0], 'data-prato-tam')}
        <button class="btn prato-add" type="button" data-prato-add data-magnetic><span>Pôr na sacola ${I.mais}</span></button>
      </div>
    </article>`;
};

const iniciais = (n) => n.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('');
const estrela = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 16.8 6.4 20l1.3-6.3L2.9 9.4l6.4-.7z"/></svg>';
const estrelas = `<span class="estrelas" role="img" aria-label="5 de 5 estrelas">${estrela.repeat(5)}</span>`;

const ass = C.assinatura;
const assTams = tamanhosDe(ass.sabor);
const assPadrao = assTams.find((x) => x.cat === 'empajohn');
const hojeTxt = 'Seg a qui 12h às 20h, sex 10h às 17h, dom 10h às 15h';

// visite: uma barra por dia, numa régua das 9h às 21h
const REGUA = [9, 21];
const pct = (h) => ((h - REGUA[0]) / (REGUA[1] - REGUA[0])) * 100;
const DIAS = [[1, 'Segunda'], [2, 'Terça'], [3, 'Quarta'], [4, 'Quinta'], [5, 'Sexta'], [6, 'Sábado'], [0, 'Domingo']];
const diaRegua = ([d, nome]) => {
  const t = C.horarios[d][0];
  return `<li data-dia="${d}"><b>${nome}</b><span class="regua-trilho">${t ? `<i style="left:${pct(t[0]).toFixed(1)}%;width:${(pct(t[1]) - pct(t[0])).toFixed(1)}%"></i>` : ''}</span><em>${t ? `${t[0]}h às ${t[1]}h` : 'Fechado'}</em></li>`;
};

// caminho que o John percorre na história: um desenho para telas largas e outro para o celular
const TRILHAS = [
  ['larga', '0 0 1200 1560', 'M430 330C640 330 600 470 560 620S470 860 560 1000 420 1110 250 1120 100 1240 130 1370 420 1530 600 1500 700 1440 735 1380'],
  ['fina', '0 0 360 2300', 'M60 420C330 430 340 470 330 560S40 780 30 900 330 1120 335 1260 30 1500 30 1640 320 1830 330 1930 260 2010 200 2030'],
];
const trilha = ([cls, vb, d]) => `<svg class="trilha trilha-${cls}" viewBox="${vb}" aria-hidden="true"><path class="trilha-base" d="${d}"/><mask id="m-${cls}" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="2300"><path data-trilha d="${d}"/></mask><path class="trilha-viva" d="${d}" mask="url(#m-${cls})"/></svg>`;

// folhas desfocadas que passam na frente do perfil do Instagram
const folha = (cls) => `<svg class="pf-folha pf-${cls}" viewBox="0 0 100 160" aria-hidden="true"><path class="pf-lamina" d="M50 4C84 34 92 78 50 132 8 78 16 34 50 4z"/><path class="pf-nervo" d="M50 20V158M50 52L72 40M50 52L28 40M50 80L74 66M50 80L26 66M50 106L68 94M50 106L32 94"/></svg>`;

const dados = {
  marca: { nome: M.nome, whatsapp: M.whatsapp, minimo: M.entregaMinima },
  itens: C.itens.map(({ id, cat, sabor, nome, peso, preco, tags, desc }) => ({ id, cat, sabor, nome, peso, preco, tags, desc })),
  horarios: C.horarios,
  regua: REGUA,
};

const ld = {
  '@context': 'https://schema.org', '@type': 'Bakery', name: M.completo, slogan: M.slogan, servesCuisine: ['Empadas', 'Brasileira'],
  url: M.url, telephone: M.telefone, priceRange: '$$', image: M.url + 'assets/img/og.jpg',
  address: { '@type': 'PostalAddress', streetAddress: M.endereco, addressLocality: 'Brasília', addressRegion: 'DF', addressCountry: 'BR' },
  openingHours: ['Mo-Th 12:00-20:00', 'Fr 10:00-17:00', 'Su 10:00-15:00'],
  hasMenu: M.url + '#cardapio',
};

const NAV = [['#cardapio', 'Cardápio'], ['#historia', 'História'], ['#loja', 'A loja'], ['#avaliacoes', 'Avaliações'], ['#visite', 'Visite']];

const head = (titulo, desc, raiz = '') => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${titulo}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#FBF6E9" data-escuro="#07170F">
${T.head(TEMA_KEY)}
<link rel="icon" href="${raiz}assets/img/favicon.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Londrina+Solid:wght@400;900&family=Hanken+Grotesk:ital,wght@0,400..700;1,500&display=swap" rel="stylesheet">`;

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

<!-- carregando: o John dá a piscadela da logo e o toldo sobe -->
<div class="abertura" data-abertura aria-hidden="true">
  <span class="ab-toldo"></span>
  ${logoViva}
</div>

<header class="topo sobre" data-topo>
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

${SELO_DEF}
<main id="conteudo">

  <!-- CAPA: o vídeo em tela cheia; rolando, a câmera recua e ele vira a vitrine da loja, embaixo do toldo -->
  <section class="capa" id="inicio" data-capa aria-labelledby="t-capa">
    <div class="capa-cena" data-cena>
      <div class="loja-cena">
        <div class="placa">${flores}<span class="placa-logo">${logo}</span>${flores}<b>empadaria artesanal</b></div>
        <div class="calcada"></div>
        <div class="vitrine">
          <video data-video-capa muted loop playsinline preload="auto" poster="assets/img/video-capa.webp" width="1280" height="720" aria-label="Vídeo: mãos pegam a MiniJohn, a Empajohn e a BigJohn, uma de cada vez, sobre a tábua de madeira"><source src="assets/img/video-capa.mp4" type="video/mp4"></video>
        </div>
        <div class="balcao"><img src="assets/img/rosto-logo.png" alt="" width="260" height="316"></div>
        <svg class="vaso" viewBox="0 0 120 210" aria-hidden="true"><path class="vaso-folha" d="M60 130C20 110 6 70 14 30c34 14 48 50 46 100zM60 130c40-20 54-60 46-100-34 14-48 50-46 100zM60 130C44 90 44 40 60 4c16 36 16 86 0 126z"/><path class="vaso-pote" d="M24 130h72l-10 76H34z"/></svg>
        <svg class="banco" viewBox="0 0 110 190" aria-hidden="true"><path class="banco-pe" d="M32 24L14 188M78 24l18 164M24 100h62M19 144h72"/><rect class="banco-assento" x="14" y="6" width="82" height="22" rx="9"/></svg>
        <div class="toldo"><span class="toldo-pano"></span><span class="toldo-abas" data-abas>${abasToldo}</span></div>
      </div>
      <div class="capa-sombra"></div>
      <div class="capa-grito">
        <h1 id="t-capa"><span>Empada não...</span><span class="grito-2">Empajohn!</span></h1>
        <p>${esc(M.slogan)} Massa que desmancha, recheio até a borda.</p>
      </div>
      <p class="capa-dica" aria-hidden="true">Role para ver a loja ${setaBaixo}</p>
      <div class="capa-lado capa-lado-e">
        <p class="capa-frase">${esc(M.slogan)}</p>
        <a class="btn btn-laranja" href="#cardapio" data-magnetic><span>Ver o cardápio ${seta45}</span></a>
      </div>
      <div class="capa-lado capa-lado-d">
        <p><b>${esc(M.endereco)}, Brasília</b><span data-hoje>${hojeTxt}</span></p>
        <a class="link-sub" href="#visite">Como chegar ${setaBaixo}</a>
      </div>
      ${C.adesivos.map(([a, b], k) => `<span class="adesivo adesivo-${k + 1}" data-adesivo aria-hidden="true">${SELO}<b>${a}<br>${b}</b></span>`).join('\n      ')}
    </div>
  </section>

  <!-- FITAS que se cruzam e correm com a rolagem -->
  <div class="fitas" data-fitas>${fita('fita-verde')}${fita('fita-laranja')}</div>

  <!-- CARDÁPIO em leque: arraste as cartas; a do meio vira e mostra os preços -->
  <section class="cardapio" id="cardapio" aria-labelledby="t-card">
    <div class="cab">
      <h2 id="t-card" class="tit">O cardápio <u class="onda">inteiro</u>.</h2>
      <div class="filtro" role="tablist" aria-label="Categorias do cardápio">${C.grupos.map((g, k) => `<button type="button" role="tab" aria-selected="${!k}" data-grupo="${g.id}">${g.nome}</button>`).join('')}</div>
    </div>
    <div class="leque" data-leque>${cartas.map(carta).join('')}
    </div>
    <div class="leque-pe"><button type="button" class="seta-btn seta-volta" data-leque-ir="-1" aria-label="Recheio anterior">${I.seta}</button><p>Arraste para escolher. Toque na carta para ver os preços.</p><button type="button" class="seta-btn" data-leque-ir="1" aria-label="Próximo recheio">${I.seta}</button></div>
  </section>

  <!-- HISTÓRIA: o John corre pelo caminho tracejado conforme a rolagem -->
  <section class="hist" id="historia" aria-labelledby="t-hist">
    <div class="hist-mapa" data-hist>
      ${TRILHAS.map(trilha).join('\n      ')}
      <div class="hist-txt">
        <h2 id="t-hist" class="tit">Da nossa massa até a <u class="onda">sua mesa</u>.</h2>
        <p>${esc(C.historia.texto)}</p>
      </div>
      ${C.historia.paradas.map((p, k) => `<figure class="pausa pausa-${k + 1}"><img src="${img(p.foto)}" alt="${esc(p.alt)}" width="1200" height="1500" loading="lazy"><figcaption><b>${C.historia.fatos[k][0]}</b>${esc(C.historia.fatos[k][1])}</figcaption></figure>`).join('\n      ')}
      <figure class="hist-video">
        <video data-video-historia muted loop playsinline preload="none" poster="assets/img/video-historia.webp" aria-label="O John conta a história da Empajohn na cozinha da loja"><source src="assets/img/video-historia.mp4" type="video/mp4"></video>
        <button type="button" class="som" data-som aria-pressed="false">Ouvir o John</button>
      </figure>
      <figure class="pausa pausa-fim"><img src="${img(C.historia.chegada.foto)}" alt="${esc(C.historia.chegada.alt)}" width="1200" height="1600" loading="lazy"><figcaption><b>${esc(C.historia.chegada.texto)}</b></figcaption></figure>
      <img class="corredor" data-corredor src="assets/img/mascote.png" alt="" width="720" height="656">
    </div>
  </section>

  <!-- AS QUERIDINHAS: uma tela por recheio, que sobe por cima da anterior -->
  <section class="queridinhas" id="favoritos" aria-labelledby="t-favs">
    <div class="cab">
      <h2 id="t-favs" class="tit">As <u class="onda">queridinhas</u> da casa.</h2>
      <p class="cab-frase">Escolha o tamanho e veja a empada crescer. Assadas todo dia na CLS 209 Sul.</p>
    </div>
    ${C.pratos.map(prato).join('')}
  </section>

  <!-- A LOJA: a porta de enrolar sobe e mostra a fachada -->
  <section class="loja" id="loja" data-loja aria-labelledby="t-loja">
    <div class="loja-tela">
      <img class="loja-foto" src="assets/img/fachada-horizontal.webp" alt="Fachada da Empajohn na CLS 209 Sul: letreiro verde com o John, toldo laranja e o balcão com a vitrine de empadas" width="1672" height="941" loading="lazy">
      <button class="enrolar" type="button" data-enrolar aria-pressed="false" aria-label="Abrir a porta da loja"><span class="enrolar-pintura"><img src="assets/img/nome.png" alt="" width="380" height="122"><img src="assets/img/rosto-logo.png" alt="" width="260" height="316"></span><span class="enrolar-pe"><i></i></span></button>
      <div class="loja-pe">
        <h2 id="t-loja" class="tit">${esc(C.loja.titulo)}</h2>
        <div class="loja-info"><p>${esc(C.loja.legenda)}</p><ul>${C.loja.itens.map((x) => `<li>${x}</li>`).join('')}</ul></div>
        <a class="btn btn-laranja" href="#visite" data-magnetic><span>Planejar a visita ${setaBaixo}</span></a>
      </div>
    </div>
  </section>

  <!-- ASSINATURA: a empada em camadas, em 3D -->
  <section class="ass" id="assinatura" data-ass aria-labelledby="t-ass">
    <div class="ass-tela">
      <div class="ass-cab"><h2 id="t-ass" class="tit">${esc(ass.titulo)}</h2><p>${esc(ass.frase)}</p></div>
      <div class="ass-palco" data-gira aria-hidden="true">
        <div class="empada3d" data-empada3d>
          <span class="sombra3d"></span>
          ${C.camadas.map(([id], k) => `<div class="cam cam-${id}" style="--n:${C.camadas.length - 1 - k}">${'<i></i>'.repeat(6)}<b></b></div>`).join('\n          ')}
        </div>
        <p class="ass-arraste">Arraste para girar</p>
      </div>
      <ul class="ass-camadas">${C.camadas.map(([id, a, b]) => `<li data-camada="${id}"><b>${a}</b><span>${b}</span></li>`).join('')}</ul>
      <div class="ass-compra">
        ${seletor(assTams, assPadrao, 'data-ass-tam')}
        <button class="btn btn-laranja" type="button" data-ass-add data-magnetic><span>Pôr na sacola <b data-ass-preco>${brl(assPadrao.preco)}</b></span></button>
      </div>
    </div>
  </section>

  <!-- GALERIA em persianas: a foto sob o mouse se abre -->
  <section class="gal" id="galeria" aria-labelledby="t-gal">
    <div class="cab">
      <h2 id="t-gal" class="tit">Empada boa, <u class="onda">sem pressa</u>.</h2>
      <div class="filtro" role="tablist" aria-label="Categorias da galeria">${C.galeriaCats.map(([id, t], k) => `<button type="button" role="tab" aria-selected="${!k}" data-gal-cat="${id}">${t}</button>`).join('')}</div>
    </div>
    <div class="persianas" data-gal>
      ${C.galeria.map((g, k) => `<button type="button" class="persiana${k ? '' : ' aberta'}" data-cats="${g.cats.join(' ')}" aria-label="Ampliar: ${esc(g.alt)}"><img src="${img(g.id)}" alt="${esc(g.alt)}" width="1200" height="1500" loading="lazy"><span>${esc(g.leg || 'Ver de perto.')}</span></button>`).join('\n      ')}
    </div>
  </section>

  <!-- AVALIAÇÕES: monte de recados que se joga para o lado -->
  <section class="aval" id="avaliacoes" aria-labelledby="t-aval">
    <div class="aval-lado">
      <h2 id="t-aval" class="tit">Quem prova, volta.</h2>
      <a class="aval-nota" href="${C.google.link}" target="_blank" rel="noopener" aria-label="Nota ${C.google.nota} no Google, ${C.google.total} avaliações"><span class="aval-selo">${SELO}<b>${C.google.nota}</b></span><span class="aval-txt">${estrelas}<span>${C.google.total} avaliações no Google ${seta45}</span></span></a>
      <button type="button" class="btn btn-noite" data-monte-prox data-magnetic><span>Próximo recado ${I.seta}</span></button>
    </div>
    <div class="monte" data-monte>
      ${C.avaliacoes.map((a) => `<figure class="bilhete" data-bilhete><blockquote>${esc(a.texto).replace(esc(a.destaque), `<mark>${esc(a.destaque)}</mark>`)}</blockquote><figcaption><span class="avatar" aria-hidden="true">${iniciais(a.nome)}</span><b>${esc(a.nome)}</b><small>no Google, ${esc(a.quando)}</small></figcaption></figure>`).join('\n      ')}
    </div>
  </section>

  <!-- INSTAGRAM: o perfil de fundo, com um facho de luz no mouse -->
  <section class="perfil" id="instagram" data-perfil aria-labelledby="t-perfil">
    <div class="perfil-arte" aria-hidden="true"><img src="assets/img/perfil-instagram.webp" alt="" width="1672" height="941" loading="lazy"><img class="perfil-luz" src="assets/img/perfil-instagram.webp" alt="" width="1672" height="941" loading="lazy"></div>
    ${['a', 'b', 'c', 'd', 'e', 'f'].map(folha).join('')}
    <div class="perfil-txt">
      <span class="perfil-ico" aria-hidden="true">${I.insta}</span>
      <h2 id="t-perfil" class="tit">${esc(C.perfil.titulo)}</h2>
      <p>${esc(C.perfil.texto)}</p>
      <a class="btn btn-laranja" href="${M.instagram}" target="_blank" rel="noopener" data-magnetic><span>${esc(C.perfil.botao)} ${seta45}</span></a>
    </div>
  </section>

  <!-- VISITE: a plaquinha pendurada e a régua da semana -->
  <section class="visita" id="visite" aria-labelledby="t-vis">
    <div class="pendurada" data-pendulo><svg class="cordas" viewBox="0 0 300 90" aria-hidden="true"><path d="M150 6L30 90M150 6l120 84"/><circle cx="150" cy="8" r="7"/></svg><p class="pl-miolo"><b data-placa>Aberto</b><span data-status>Conferindo o horário</span></p></div>
    <div class="vis-dados">
      <h2 id="t-vis" class="tit">Passa <u class="onda">aqui</u>.</h2>
      <ul class="regua">${DIAS.map(diaRegua).join('')}</ul>
      <dl class="vis-lista">
        <div><dt>Endereço</dt><dd>${esc(M.endereco)}, ${esc(M.cidade)}</dd></div>
        <div><dt>Entrega</dt><dd>${M.tempoEntrega}, pedido mínimo de ${brl(M.entregaMinima)}</dd></div>
        <div><dt>Pagamento</dt><dd>${lista(C.pagamento.map((p, k) => (k ? p.toLowerCase() : p)))}</dd></div>
      </dl>
      <p class="vis-links"><a class="btn btn-verde" href="${rotaUrl}" target="_blank" rel="noopener" data-magnetic><span>Como chegar ${seta45}</span></a><a class="link-sub" href="${wa('Oi, Empajohn! Vim pelo site e quero fazer um pedido.')}" target="_blank" rel="noopener">Pedir no WhatsApp ${seta45}</a></p>
    </div>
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

  <!-- ANTES DE PEDIR: comandas penduradas no trilho da cozinha -->
  <section class="faq" id="faq" aria-labelledby="t-faq">
    <div class="cab"><h2 id="t-faq" class="tit">Antes de pedir.</h2><p class="cab-frase">Toque na comanda para ler a resposta do John.</p></div>
    <div class="trilho">
      ${C.faq.map(([p, r]) => `<div class="comanda" data-pendulo><button type="button" data-comanda aria-expanded="false"><span class="com-face com-frente">${p}</span><span class="com-face com-verso">${r}</span></button></div>`).join('\n      ')}
    </div>
    <dl class="combinados">
      ${C.politicas.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('\n      ')}
    </dl>
  </section>

  <!-- MAPA padrão do OpenStreetMap e onde entregamos -->
  <section class="parada" id="mapa" aria-labelledby="t-parada">
    <div class="cab"><h2 id="t-parada" class="tit">${esc(C.rodape.titulo)}</h2><p class="cab-frase">${esc(C.rodape.texto)}</p></div>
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
        <h3>Onde entregamos</h3>
        <ul class="bairros">${C.bairros.map(([b, ok]) => `<li${ok ? ' class="on"' : ''}><span>${b}</span><small>${ok ? 'entrega' : 'consulte'}</small></li>`).join('')}</ul>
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

// página 404: a empada que acabou, embaixo do toldo
const html404 = `<!doctype html>
<html lang="pt-BR">
<head>
${head(`Página não encontrada | ${M.completo}`, 'Essa página não existe. Volte ao início da Empajohn.', '/')}
<style>
:root { --fundo: #FBF6E9; --txt: #0C2418; --verde: #055434; --apoio: #4E5F53; --laranja: #F26A21; }
html[data-theme="dark"] { --fundo: #07170F; --txt: #FBF6E9; --verde: #8FD9B0; --apoio: #B5C4B9; color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100dvh; display: grid; place-items: center; padding: 120px 20px 40px; background: var(--fundo); color: var(--txt); font: 400 17px/1.5 'Hanken Grotesk', 'Segoe UI', sans-serif; text-align: center; overflow-x: hidden; }
.toldo { --m: linear-gradient(#000 0 0) 0 0 / 100% 60px no-repeat, radial-gradient(circle 24px at 50% 0, #000 98%, transparent) 0 60px / 48px 24px repeat-x; position: fixed; inset: 0 0 auto; height: 84px; background: repeating-linear-gradient(90deg, var(--laranja) 0 48px, #FFF7E8 48px 96px); -webkit-mask: var(--m); mask: var(--m); }
.zero { display: flex; align-items: center; justify-content: center; gap: .08em; font: 900 clamp(130px, 28vw, 280px)/.8 'Londrina Solid', sans-serif; color: var(--verde); }
.zero img { width: .62em; animation: espia 2.6s ease-in-out infinite; }
@keyframes espia { 0%, 100% { rotate: -7deg; } 50% { rotate: 7deg; } }
h1 { margin: 34px 0 6px; font: 900 clamp(34px, 5vw, 56px)/1 'Londrina Solid', sans-serif; }
p { margin: 0 auto 26px; max-width: 42ch; color: var(--apoio); }
.acoes { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 12px; }
a { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 24px; border-radius: 12px; font: 600 16px 'Hanken Grotesk', sans-serif; text-decoration: none; }
.prim { background: var(--laranja); color: #0C2418; }
.sec { box-shadow: inset 0 0 0 2px currentColor; color: var(--txt); }
@media (max-width: 480px) { .acoes { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .zero img { animation: none; } }
</style>
</head>
<body>
<div class="toldo" aria-hidden="true"></div>
<main>
  <div class="zero" aria-hidden="true"><span>4</span><img src="/assets/img/rosto-logo.png" alt=""><span>4</span></div>
  <h1>Essa empada acabou.</h1>
  <p>O endereço não existe ou mudou de lugar. Volta pro balcão que o John separa outra.</p>
  <div class="acoes"><a class="prim" href="/">Voltar ao início</a><a class="sec" href="/#cardapio">Ver o cardápio</a></div>
</main>
</body>
</html>
`;

fs.mkdirSync(path.join(OUT, 'assets', 'img'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, '404.html'), html404);
fs.copyFileSync(path.join(__dirname, 'style.css'), path.join(OUT, 'assets', 'style.css'));
fs.writeFileSync(path.join(OUT, 'assets', 'app.js'), fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8') + T.js(TEMA_KEY));
// fotos, marca, vídeos e mapa dos dois primeiros modelos + as imagens próprias deste
for (const pasta of [path.join(BASE, 'img'), path.join(LETREIRO, 'img'), path.join(__dirname, 'img')]) {
  for (const f of fs.readdirSync(pasta)) {
    if (/\.(webp|jpg|png|mp4)$/.test(f)) fs.copyFileSync(path.join(pasta, f), path.join(OUT, 'assets', 'img', f));
  }
}
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log('ok', path.relative(process.cwd(), OUT));
