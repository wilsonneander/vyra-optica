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
          <button class="prato-foto" type="button" data-abrir="${it.id}" data-cursor="Ver" aria-label="Ver ${esc(it.nome)} ${tamanhoDe(it)}">
            <img src="${img(it.id)}" alt="${esc(`${it.nome} ${tamanhoDe(it)}`.trim())}" width="760" height="760" loading="lazy" decoding="async">
          </button>
          <div class="prato-info">
            <h3>${esc(it.nome)}${tamanhoDe(it) ? `<small>${tamanhoDe(it)}</small>` : ''}</h3>
            <span class="preco">${brl(it.preco)}</span>
          </div>
          ${tags(it.tags)}
          <button class="prato-mais" type="button" data-rapido="${it.id}" data-cursor="Pôr" aria-label="Pôr ${esc(it.nome)} na sacola">${I.mais}</button>
        </article>`;

const menorPreco = (cat) => Math.min(...C.itens.filter((i) => i.cat === cat).map((i) => i.preco));
const palavra = [...M.nome.toUpperCase()].map((l, i) => `<span style="--l:${i}">${l}</span>`).join('');
const logo = `<img class="logo-rosto" src="assets/img/rosto.png" alt="" width="260" height="260"><img class="logo-nome" src="assets/img/nome.png" alt="" width="380" height="122">`;

// galeria por categoria: fotos reais do cardápio e da loja
const GALERIA = [
  ['empadao', 'Empadões', ['ej-carne-cerveja', 'ej-frango-requeijao', 'ej-funghi', 'bj-caipira']],
  ['mini', 'MiniJohn', ['mj-caipira', 'mj-carne-sol', 'mj-palmijohn']],
  ['doce', 'Doces', ['ej-johnnybrown', 'mj-cheesecake']],
  ['loja', 'A loja', ['fachada', 'loja']],
];
const FOTO_LOJA = {
  fachada: { src: 'assets/img/fachada.webp', alt: 'Fachada da Empajohn na CLS 209 Sul, com toldo laranja e mesas na calçada' },
  loja: { src: 'assets/img/loja.webp', alt: 'MiniJohn, Empajohn e BigJohn lado a lado numa tábua' },
};
const galeria = GALERIA.flatMap(([cat, , ids]) => ids.map((id) => ({ cat, ...(FOTO_LOJA[id] || { src: img(id), alt: `${item(id).nome} ${tamanhoDe(item(id))}` }) })));

const CAPA = [
  ['ej-carne-cerveja', 'Empajohn Carne na Cerveja'],
  ['loja', 'MiniJohn, Empajohn e BigJohn'],
  ['ej-johnnybrown', 'JohnnyBrown, a doce da casa'],
  ['mj-carne-sol', 'MiniJohn Carne de Sol com Nata'],
];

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

const consentimento = `<label class="lgpd"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link-legal" data-legal="privacidade">Política de privacidade</button> e autorizo o contato pelo WhatsApp.</span></label>`;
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
<script>(function(){try{if(sessionStorage.getItem('empajohn-abertura')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.remove('carregando');}catch(e){}})();</script>
<link rel="preload" as="image" href="assets/img/fachada.webp">
<link rel="stylesheet" href="assets/style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body data-vista="inicio">
<a class="pular" href="#palco">Pular para o conteúdo</a>

<!-- carregando: o John atravessa a tela com a empada quentinha -->
<div class="abertura" data-abertura aria-hidden="true">
  <div class="ab-pista">
    <img class="ab-john" src="assets/img/mascote.png" alt="" width="720" height="656">
  </div>
  <img class="ab-nome" src="assets/img/nome.png" alt="" width="380" height="122">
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
      <p class="forno" data-forno>Conferindo o forno...</p>
    </div>

    <!-- no Início, a fachada da loja; no Cardápio, o vídeo da fachada -->
    <figure class="painel-midia">
      <img class="midia-inicio" src="assets/img/fachada.webp" alt="Fachada da Empajohn na CLS 209 Sul, com o letreiro verde, toldo laranja e mesas na calçada" width="900" height="1350">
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
        <div class="capa-slides" data-slides data-cursor="Arrastar">
          ${CAPA.map(([id, leg], k) => `<figure class="slide${k ? '' : ' ativo'}" aria-roledescription="slide" aria-label="${k + 1} de ${CAPA.length}: ${esc(leg)}"${k ? ' aria-hidden="true"' : ''}><img src="${id === 'loja' ? 'assets/img/loja.webp' : img(id)}" alt="${esc(leg)}" width="${id === 'loja' ? 1600 : 760}" height="${id === 'loja' ? 900 : 760}"${k ? ' loading="lazy"' : ''}><figcaption>${esc(leg)}</figcaption></figure>`).join('\n          ')}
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

      <section class="quem" id="quem-somos" aria-labelledby="t-quem">
        <figure class="quem-video">
          <video data-video-historia muted loop playsinline preload="none" poster="assets/img/video-historia.webp" aria-label="O John conta a história da Empajohn na cozinha da loja">
            <source src="assets/img/video-historia.mp4" type="video/mp4">
          </video>
          <button type="button" class="som" data-som aria-pressed="false" data-cursor="Ouvir">Ouvir o John</button>
        </figure>
        <div class="quem-txt">
          <p class="rotulo">Quem somos</p>
          <h2 id="t-quem">Empada não... <em>Empajohn!</em></h2>
          <p>A Empajohn nasceu de uma teimosia boa: fazer o empadão do jeito que a gente gosta de comer. Massa podre que desmancha e recheio cremoso até a borda, tudo feito na casa, na CLS 209 Sul.</p>
          <ul class="quem-fatos">
            <li><b>Massa da casa</b>aberta na mão todo dia</li>
            <li><b>Três tamanhos</b>200g, 700g e 1,5kg</li>
            <li><b>Salgadas e doces</b>do frango ao brownie</li>
          </ul>
        </div>
      </section>

      <section class="tamanhos" aria-labelledby="t-tam">
        <div class="sec-cab"><h2 id="t-tam">Escolha o tamanho <em>da fome</em></h2></div>
        <div class="escada">
          ${C.tamanhos.map((t, k) => {
            const foto = { mini: 'mj-carne-sol', empajohn: 'ej-frango-requeijao', big: 'bj-carne-cerveja' }[t.id];
            return `<a class="degrau degrau-${t.id}" href="#cardapio" data-ir="cardapio" data-cursor="Ver" style="--k:${k}">
            <span class="degrau-foto"><img src="${img(foto)}" alt="${esc(t.nome)} de ${t.peso}" width="760" height="760" loading="lazy"></span>
            <span class="degrau-txt"><b>${t.nome}</b><span class="degrau-peso">${t.peso}</span><span class="degrau-desc">${t.texto}</span><span class="degrau-preco">a partir de ${brl(menorPreco(t.id))}</span></span>
          </a>`;
          }).join('\n          ')}
        </div>
      </section>

      <section class="galeria" id="galeria" aria-labelledby="t-gal">
        <div class="sec-cab"><h2 id="t-gal">Direto do <em>forno</em></h2></div>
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
            <figcaption><img src="${img(d.item)}" alt="" width="56" height="56" loading="lazy"><span><b>${esc(d.nome)}</b><small>pediu ${esc(item(d.item).nome)} ${tamanhoDe(item(d.item))}</small></span></figcaption>
          </figure>`).join('\n          ')}
        </div>
        <div class="pilha-ctrl">
          <button type="button" class="btn btn-verde" data-pilha-prox data-magnetic><span>Próximo bilhete</span></button>
        </div>
      </section>

      <section class="insta" aria-labelledby="t-insta">
        <div class="sec-cab"><h2 id="t-insta">No Instagram <em>${esc(M.instagramUser)}</em></h2></div>
        <div class="insta-grade">
          ${['ej-carne-cerveja', 'mj-cheesecake', 'fachada', 'ej-funghi', 'mj-caipira', 'ej-johnnybrown'].map((id) => `<a href="${M.instagram}" target="_blank" rel="noopener" class="insta-post" data-cursor="Abrir"><img src="${FOTO_LOJA[id] ? FOTO_LOJA[id].src : img(id)}" alt="Post do Instagram da Empajohn: ${FOTO_LOJA[id] ? 'a fachada da loja' : esc(item(id).nome)}" width="760" height="760" loading="lazy">${I.insta}</a>`).join('')}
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
          <p>Pedido grande, evento ou parceria. A gente responde pelo WhatsApp.</p>
          <img class="contato-john" src="assets/img/rosto-branco.png" alt="" width="260" height="260" loading="lazy">
        </div>
        <form class="contato-form" data-contato novalidate>
          <label>Nome<input name="nome" autocomplete="name" required></label>
          <label>WhatsApp<input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(61) 90000-0000" required></label>
          <label>Assunto<select name="assunto"><option>Encomenda ou pedido grande</option><option>Dúvida sobre o cardápio</option><option>Parceria</option><option>Outro assunto</option></select></label>
          <label class="largo">Mensagem<textarea name="msg" rows="3" required></textarea></label>
          <div class="largo">${consentimento}</div>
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
          <ul class="bairros" data-iguais>${C.bairros.map(([b, ok]) => `<li${ok ? ' class="on"' : ''}>${b}${ok ? '' : '<small>consulte</small>'}</li>`).join('')}</ul>
        </div>
      </div>
      <div class="rodape-cols">
        <div class="rodape-marca"><span class="logo" role="img" aria-label="${M.completo}">${logo}</span><p>${esc(M.slogan)}</p></div>
        <div><h3>Navegue</h3><ul><li><a href="#inicio" data-ir="inicio">Início</a></li><li><a href="#cardapio" data-ir="cardapio">Cardápio</a></li><li><a href="#quem-somos">Quem somos</a></li><li><a href="#faq">Perguntas</a></li></ul></div>
        <div><h3>Fale com a gente</h3><ul><li>WhatsApp ${M.whatsappTexto}</li><li>${M.endereco}</li><li>${M.cidade}</li></ul></div>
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
