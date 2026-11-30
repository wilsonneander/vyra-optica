// Gera o Arranque Standard (academia, página única) em templates/academias/standard/arranque-standard/.
// Uso: node templates/academias/_build-arranque-standard/build.js
// Marca de demonstração Arranque Academia (Goiânia, três unidades): preto, branco e azul elétrico, com grafite e cinza claro.
// A capa é um carrossel de 3 slides (campanha, planos e modalidades) que troca sozinho, com setas, abas e arraste.
// O slide da campanha mostra a oferta entre as datas do content.js e um texto de matrícula fora delas.
// Textos e dados no content.js; fotos e mapa em img/ (preparar-imagens.js e gerar-mapa.js).
const fs = require('fs');
const path = require('path');
const C = require('./content');
const { I, simbolo, favicon } = require('./icons');
const T = require('../../_comum/tema-arranque');

const M = C.marca;
const K = C.campanha;
const SAIDA = path.join(__dirname, '..', 'standard', 'arranque-standard');
const PREFIXO = 'arranque'; // chaves do navegador: arranque-tema e arranque-cookies
const COR_CLARO = '#FFFFFF';
const COR_ESCURO = '#0B0B0B';
const MAPA = 'mapa_bueno.webp';
const SEDE = C.unidades[0];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (msg) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(msg)}`;
const WA_PADRAO = wa(`Olá! Vim pelo site da ${M.completo} e quero saber mais sobre os planos.`);
const WA_EXPERIMENTAL = wa('Olá! Gostaria de agendar uma aula experimental.');
const WA_CAMPANHA = wa(`Olá! Vim pelo site e quero me matricular na ${K.nome} (${K.oferta.toLowerCase()}).`);
const foto = (nome) => `assets/img/fotos/${nome}.webp`;
const mod = Object.fromEntries(C.modalidades.map((m) => [m.id, m]));
const un = Object.fromEntries(C.unidades.map((u) => [u.id, u]));
const endereco = (u) => `${u.rua}, ${u.bairro}, ${M.cidade}, ${M.uf}`;
const mapsBusca = (u) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${M.completo} ${endereco(u)}`)}`;
const primeiro = (p) => p.nome.split(' ')[0];
const listaE = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);
const fala = (t) => t.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const menorPreco = [...C.planos].sort((a, b) => parseFloat(a.preco.replace(',', '.')) - parseFloat(b.preco.replace(',', '.')))[0].preco;

// fotos usadas nesta página (só elas são copiadas para o site); as da capa levam também a versão do celular
const CAPA = ['capa-campanha', 'capa-planos', 'capa-aulas'];
const usadas = new Set([
  ...CAPA, ...CAPA.map((c) => `${c}-cel`), 'sobre-treino', 'sobre-salao',
  ...C.modalidades.map((m) => m.foto), ...C.equipe.map((p) => p.foto), ...C.unidades.map((u) => u.foto),
  ...C.galeria.map((f) => f.foto), ...C.instagram.map((f) => f.foto),
]);
const creditos = JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'creditos.json'), 'utf8')).filter((c) => usadas.has(c.arq));

const btn = (href, txt, cls = 'btn-azul', extra = '', ic = I.sobe) => `<a class="btn ${cls}" href="${href}"${extra}><span>${txt}</span>${ic}</a>`;
const cabecalho = (apoio, id, titulo, texto = '') => `<div class="sec-cab" data-rev>
      <p class="apoio">${apoio}</p>
      <h2 id="${id}">${titulo}</h2>
      ${texto ? `<p class="sec-texto">${texto}</p>` : ''}
    </div>`;

// ---------- head ----------
const NAV = [
  ['#academia', 'Academia'],
  ['#modalidades', 'Modalidades'],
  ['#estrutura', 'Estrutura'],
  ['#unidades', 'Unidades'],
  ['#planos', 'Planos'],
  ['#horario', 'Horários'],
];

const TITULO = `${M.completo} | Musculação, lutas, pilates e dança em ${M.cidade}`;
const DESC = `Academia em ${M.cidade} com três unidades (${C.unidades.map((u) => u.nome).join(', ')}): musculação, funcional, Muay Thai, boxe, pilates e dança. Planos a partir de R$ ${menorPreco} por mês e aula experimental grátis.`;

// dados estruturados para buscadores: uma academia por unidade
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': C.unidades.map((u) => ({
    '@type': 'ExerciseGym',
    name: `${M.completo} ${u.nome}`,
    url: `${M.dominio}/#unidade-${u.id}`,
    telephone: M.telefoneLink,
    image: `${M.dominio}/${foto(u.foto)}`,
    priceRange: `R$ ${menorPreco} a R$ ${C.planos.at(-1).preco}`,
    address: { '@type': 'PostalAddress', streetAddress: u.rua, addressLocality: M.cidade, addressRegion: M.uf, postalCode: u.cep, addressCountry: 'BR' },
    geo: { '@type': 'GeoCoordinates', latitude: u.lat, longitude: u.lon },
    openingHoursSpecification: Object.entries(C.horario).map(([d, [a, f]]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]}`, opens: a, closes: f })),
  })),
};

const fontes = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Anybody:ital,wdth,wght@0,50..150,500..900;1,50..150,700..900&family=Schibsted+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">';

const head = `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(TITULO)}</title>
<meta name="description" content="${esc(DESC)}">
<meta name="theme-color" content="${COR_CLARO}">
<link rel="canonical" href="${M.dominio}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(`${M.completo}: ${M.slogan}`)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:image" content="${M.dominio}/${foto('capa-campanha')}">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="${foto('capa-campanha-cel')}" media="(max-width: 700px)">
<link rel="preload" as="image" href="${foto('capa-campanha')}" media="(min-width: 701px)">
${fontes}
<link rel="stylesheet" href="assets/style.css">
<script>document.documentElement.classList.add("js")</script>
${T.head(`${PREFIXO}-tema`)}
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>`;

// ---------- aviso da campanha e topo ----------
const logo = (onde) => `<a class="logo" href="#inicio" aria-label="${M.completo}, início">${simbolo(onde)}<span class="logo-txt"><b>${M.nome}</b><small>academia</small></span></a>`;

const aviso = `<div class="aviso" data-so-campanha>
  <p><b class="aviso-nome">${K.nome}:</b> <b class="aviso-oferta">${K.oferta}.</b> <span class="aviso-cont" data-contagem hidden>Termina em <b data-c="d">0</b>d <b data-c="h">00</b>h <b data-c="m">00</b>min <b data-c="s">00</b>s</span></p>
  <a href="#politicas" data-pol="matricula">Ver regras</a>
</div>`;

const topo = `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${aviso}
<header class="topo" data-topo>
  <div class="topo-in">
    ${logo('sb-topo')}
    <nav class="nav" aria-label="Seções da página">${NAV.map(([h, n]) => `<a href="${h}" data-spy>${n}</a>`).join('')}</nav>
    ${btn('#planos', 'Matricule-se', 'btn-azul btn-p topo-cta')}
    <button type="button" class="menu-btn" data-menu aria-expanded="false" aria-controls="menu-cel" aria-label="Abrir menu">${I.menu}</button>
  </div>
  <div class="menu-cel" id="menu-cel" hidden>
    <nav aria-label="Menu do celular">${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}<a href="#experimental">Aula experimental</a><a href="#contato">Contato</a></nav>
    ${btn('#planos', 'Matricule-se já', 'btn-azul menu-cta')}
    <div class="menu-tema"><span>Tema claro ou escuro</span>${T.rack('tema-menu', 'claro')}</div>
  </div>
</header>
${T.rack('tema-lado', 'claro')}`;

// ---------- capa: carrossel de 3 slides ----------
const imgCapa = (nome, alt, i) => `<picture>
        <source media="(max-width: 700px)" srcset="${foto(`${nome}-cel`)}" width="900" height="1400">
        <img src="${foto(nome)}" alt="${alt}" width="1920" height="1080"${i ? ' loading="lazy"' : ' fetchpriority="high"'} draggable="false">
      </picture>`;

const SLIDES = [
  {
    id: 'campanha', aba: 'Black Friday', foto: 'capa-campanha', alt: 'Aluna sorrindo durante o treino no leg press da Arranque',
    corpo: `<div class="sl-camp" data-camp-on>
          <p class="apoio sl-apoio">${K.nome}</p>
          <h1 class="sl-tit"><span>Pague só</span> <span>em <em>2027</em></span></h1>
          <p class="sl-texto">${K.texto}</p>
          <div class="sl-etiquetas">
            <p class="etiqueta etq-azul"><b>${K.apoio}</b><span>${K.periodo}</span></p>
            <p class="etiqueta etq-branca" data-contagem-capa hidden><span>Termina em</span><b data-cc="d">0</b>d <b data-cc="h">00</b>h <b data-cc="m">00</b>min</p>
          </div>
          <div class="sl-btns">${btn(WA_CAMPANHA, 'Matricule-se já!', 'btn-azul btn-g', ' target="_blank" rel="noopener"', I.whats)}${btn('#politicas', 'Regras da campanha', 'btn-claro btn-g', ' data-pol="matricula"', I.dir)}</div>
        </div>
        <div class="sl-camp" data-camp-off hidden>
          <p class="apoio sl-apoio">${K.depois.apoio}</p>
          <p class="sl-tit sl-tit-h1" role="heading" aria-level="1">${K.depois.titulo}</p>
          <p class="sl-texto">${K.depois.texto}</p>
          <div class="sl-btns">${btn(wa(`Olá! Vim pelo site e quero me matricular na ${M.completo}.`), 'Matricule-se já!', 'btn-azul btn-g', ' target="_blank" rel="noopener"', I.whats)}${btn('#planos', 'Ver os planos', 'btn-claro btn-g', '', I.dir)}</div>
        </div>`,
  },
  {
    id: 'planos', aba: 'Planos', foto: 'capa-planos', alt: 'Aluna e aluno treinando peito nas máquinas de musculação, de frente para a janela',
    corpo: `<p class="apoio sl-apoio">Planos e preços</p>
        <h2 class="sl-tit"><span>Treine a partir de</span></h2>
        <p class="sl-preco" aria-label="R$ ${menorPreco} por mês"><small>R$</small><b>${menorPreco.split(',')[0]}</b><span>,${menorPreco.split(',')[1]}<em>por mês</em></span></p>
        <ul class="sl-lista">
          <li>${I.check}<span>Avaliação física e ficha de treino</span></li>
          <li>${I.check}<span>Professor no salão o dia todo</span></li>
          <li>${I.check}<span>Funcional, dança e lutas no plano Anual</span></li>
        </ul>
        <div class="sl-btns">${btn('#planos', 'Conheça nossos planos', 'btn-azul btn-g', '', I.dir)}</div>`,
  },
  {
    id: 'aulas', aba: 'Modalidades', foto: 'capa-aulas', alt: 'Turma de aula coletiva alongando no salão da Arranque',
    corpo: `<p class="apoio sl-apoio">Modalidades e estrutura</p>
        <h2 class="sl-tit"><span>Seis jeitos</span> <span>de começar</span></h2>
        <ul class="sl-mods">${C.modalidades.map((m) => `<li>${m.nome}</li>`).join('')}</ul>
        <p class="sl-texto">A primeira aula é por nossa conta: escolha a modalidade e a unidade e venha treinar com a gente.</p>
        <div class="sl-btns">${btn(WA_EXPERIMENTAL, 'Agende sua aula', 'btn-azul btn-g', ' target="_blank" rel="noopener"', I.whats)}${btn('#modalidades', 'Ver modalidades', 'btn-claro btn-g', '', I.dir)}</div>`,
  },
];

const capa = `<section class="capa" id="inicio" aria-roledescription="carrossel" aria-label="Destaques da ${M.completo}" data-capa data-inicio="${K.inicio}" data-fim="${K.fim}">
  <div class="capa-slides" data-slides aria-live="off">
    ${SLIDES.map((s, i) => `<article class="slide sl-${s.id}${i ? '' : ' atual'}" id="slide-${s.id}" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${SLIDES.length}: ${s.aba}"${i ? ' aria-hidden="true" inert' : ''}>
      <div class="sl-foto">${imgCapa(s.foto, s.alt, i)}</div>
      <div class="sl-in"><div class="sl-txt">
        ${s.corpo}
      </div></div>
    </article>`).join('\n    ')}
  </div>
  <span class="capa-risco" aria-hidden="true"></span>
  <div class="capa-ctrl">
    <div class="capa-abas" role="group" aria-label="Escolha o destaque">
      ${SLIDES.map((s, i) => `<button type="button" data-ir="${i}" aria-controls="slide-${s.id}" aria-current="${i === 0}"><span>${s.aba}</span><i aria-hidden="true"></i></button>`).join('')}
    </div>
    <div class="capa-setas">
      <button type="button" class="capa-pausa" data-pausa aria-label="Pausar a troca automática">${I.pausa}${I.play}</button>
      <button type="button" data-ant aria-label="Destaque anterior">${I.esq}</button>
      <button type="button" data-prox aria-label="Próximo destaque">${I.dir}</button>
    </div>
  </div>
</section>`;

// ---------- faixa de destaques ----------
const secDestaques = `<section class="destaques" aria-label="A ${M.nome} em números">
  <ul class="dq-lista">
    ${C.destaques.map((d, i) => `<li data-rev style="--d:${i * 80}ms"><b>${d.valor}</b><span>${d.texto}</span></li>`).join('')}
  </ul>
</section>`;

// ---------- a academia ----------
const secAcademia = `<section class="academia" id="academia" aria-labelledby="acad-tit">
  <div class="sec-in acad-grade">
    <div class="acad-txt" data-rev>
      <p class="apoio">Sobre a ${M.nome}</p>
      <h2 id="acad-tit">${C.academia.titulo}</h2>
      ${C.academia.texto.map((t) => `<p>${t}</p>`).join('')}
      ${btn('#experimental', 'Conhecer com uma aula grátis', 'btn-linha')}
    </div>
    <div class="acad-fotos" data-rev>
      <figure class="af-1"><img src="${foto('sobre-salao')}" alt="Alunos treinando no salão de musculação, entre racks e anilhas" width="1500" height="1000" loading="lazy"></figure>
      <figure class="af-2"><img src="${foto('sobre-treino')}" alt="Duas alunas comemorando no meio do treino funcional" width="1500" height="1000" loading="lazy"></figure>
      <p class="af-selo"><b>${M.desde}</b><span>treinando Goiânia</span></p>
    </div>
  </div>
  <ul class="sec-in difs">
    ${C.academia.diferenciais.map((d, i) => `<li class="dif" data-rev style="--d:${i * 90}ms"><h3>${d.titulo}</h3><p>${d.texto}</p></li>`).join('')}
  </ul>
</section>`;

// ---------- modalidades: índice tipográfico por segmento; a escolhida abre ao lado (no celular, logo abaixo) ----------
const horariosDe = (m) => {
  if (m.livre) return [['Seg a Sex', '5h30 às 23h'], ['Sábado', '7h às 17h'], ['Domingo', '8h às 13h']];
  return C.grade.filter((a) => a.mod === m.id).map((a) => [listaE(a.dias.map((d) => CURTO[d])), `${fala(a.hora)}, ${un[a.un].nome}`]);
};
const itemMod = (m, aberto) => `<div class="mod" data-seg="${m.seg}" id="mod-${m.id}">
        <h3><button type="button" class="mod-nome" id="mb-${m.id}" aria-expanded="${aberto}" aria-controls="mp-${m.id}"><span class="mn-txt">${m.nome}</span><span class="mn-info">${m.duracao}</span>${I.sobe}</button></h3>
        <div class="mod-painel" id="mp-${m.id}" role="region" aria-labelledby="mb-${m.id}"${aberto ? '' : ' hidden'}>
          <div class="mp-foto"><img src="${foto(m.foto)}" alt="Aula de ${m.nome.toLowerCase()} na ${M.nome}" width="1200" height="900" loading="lazy"><p class="mp-nome" aria-hidden="true">${m.nome}</p></div>
          <p class="mp-res">${m.resumo}</p>
          <div class="mp-cols">
            <div><p class="mp-tit">O que inclui</p><ul class="mod-inclui">${m.inclui.map((x) => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul></div>
            <div><p class="mp-tit">${I.relogio}<span>Horários das aulas</span></p><dl class="mp-hor">${horariosDe(m).map(([d, h]) => `<div><dt>${d}</dt><dd>${h}</dd></div>`).join('')}</dl></div>
          </div>
          <div class="mp-rodape">
            <dl class="mp-dados"><div><dt>Duração</dt><dd>${m.duracao}</dd></div><div><dt>Valor</dt><dd>${m.valor}</dd></div></dl>
            <button type="button" class="btn btn-azul" data-exp-mod="${m.id}"><span>Aula experimental</span>${I.sobe}</button>
          </div>
        </div>
      </div>`;

const secModalidades = `<section class="modalidades" id="modalidades" aria-labelledby="mod-tit">
  <div class="sec-in">
    ${cabecalho('Modalidades e aulas', 'mod-tit', 'Escolha por onde começar.', 'Seis modalidades em três jeitos de treinar. Toque no nome para ver o que inclui, os horários e o valor.')}
    <div class="mod-palco" data-mods>
      ${C.segmentos.map((s) => `<p class="mod-grupo">${s.nome}</p>
      ${C.modalidades.filter((m) => m.seg === s.id).map((m) => itemMod(m, m === C.modalidades[0])).join('\n      ')}`).join('\n      ')}
    </div>
  </div>
</section>`;

// ---------- equipe ----------
const secEquipe = `<section class="equipe" id="equipe" aria-labelledby="eq-tit">
  <div class="sec-in">
    ${cabecalho('Professores', 'eq-tit', 'Quem vai treinar com você.', `Formados, registrados e no salão todos os dias. Responsável técnico: ${M.responsavel}.`)}
    <ul class="eq-grade">
      ${C.equipe.map((p, i) => `<li class="prof" id="prof-${p.id}" data-rev style="--d:${i * 80}ms">
        <div class="prof-foto"><img src="${foto(p.foto)}" alt="Retrato de ${p.nome}" width="800" height="1000" loading="lazy"><span class="prof-cref">${p.cref}</span></div>
        <div class="prof-txt">
          <h3>${p.nome}</h3>
          <p class="prof-cargo">${p.cargo}</p>
          <p class="prof-esp">${listaE(p.especialidades)}</p>
          <button type="button" class="prof-btn" data-exp-prof="${p.id}"><span>Treinar com ${primeiro(p)}</span>${I.sobe}</button>
        </div>
      </li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- estrutura e galeria: faixa de fotos que corre para o lado, categorias em texto ----------
const CATS = [...new Set(C.galeria.map((g) => g.cat))];
const secEstrutura = `<section class="estrutura" id="estrutura" aria-labelledby="est-tit">
  <div class="sec-in gal-topo">
    ${cabecalho('Estrutura e galeria', 'est-tit', 'Por dentro das unidades.', 'Arraste para o lado ou use as setas. Toque na foto para ampliar.')}
    <div class="gal-cats" data-gal-cats role="group" aria-label="Filtrar fotos por categoria">
      ${[['todas', 'Todas', C.galeria.length], ...CATS.map((c) => [c, c, C.galeria.filter((g) => g.cat === c).length])].map(([v, n, q], i) => `<button type="button" data-cat="${v}" aria-pressed="${i === 0}">${n}<sup>${q}</sup></button>`).join('')}
    </div>
  </div>
  <div class="gal-faixa" data-faixa tabindex="0" role="region" aria-label="Fotos da estrutura">
    <ul class="gal-trilho">
      ${C.galeria.map((g) => `<li class="gal-item" data-cat="${g.cat}"><button type="button" data-ampliar="${foto(g.foto)}" data-leg="${esc(g.legenda)}" aria-label="Ampliar: ${esc(g.legenda)}"><img src="${foto(g.foto)}" alt="${g.legenda}" width="1500" height="1000" loading="lazy" draggable="false"></button><p><small>${g.cat}</small>${g.legenda}</p></li>`).join('')}
    </ul>
  </div>
  <div class="sec-in gal-ctrl">
    <span class="gal-prog" aria-hidden="true"><i data-gal-prog></i></span>
    <div class="gal-setas"><button type="button" data-gal-ant aria-label="Fotos anteriores">${I.esq}</button><button type="button" data-gal-prox aria-label="Próximas fotos">${I.dir}</button></div>
  </div>
</section>`;

// ---------- unidades ----------
const secUnidades = `<section class="unidades" id="unidades" aria-labelledby="un-tit">
  <div class="sec-in">
    ${cabecalho('Unidades', 'un-tit', `Três endereços em ${M.cidade}.`, 'Escolha a mais perto de casa ou do trabalho. No plano Total, treine nas três.')}
    <ul class="un-grade">
      ${C.unidades.map((u, i) => `<li class="un" id="unidade-${u.id}" data-rev style="--d:${i * 90}ms">
        <div class="un-foto"><img src="${foto(u.foto)}" alt="Fachada da unidade ${u.nome}" width="1500" height="1000" loading="lazy"></div>
        <div class="un-txt">
          <h3>${u.nome}</h3>
          <p class="un-end">${I.pino}<span>${u.rua}, ${u.bairro}<br>${M.cidade}, ${M.uf}, CEP ${u.cep}</span></p>
          <p class="un-nota">${u.nota}</p>
          <p class="un-mods"><b>Modalidades:</b> ${listaE(u.tem.map((id) => mod[id].nome))}</p>
          <div class="un-btns"><a class="btn btn-azul btn-p" href="${mapsBusca(u)}" target="_blank" rel="noopener"><span>Abrir no Google Maps</span>${I.rota}</a><button type="button" class="btn btn-linha btn-p" data-exp-un="${u.id}"><span>Agendar aqui</span>${I.sobe}</button></div>
        </div>
      </li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- planos ----------
const secPlanos = `<section class="planos" id="planos" aria-labelledby="pl-tit">
  <div class="sec-in">
    ${cabecalho('Planos e preços', 'pl-tit', 'Escolha o plano e comece no mesmo dia.', 'Matrícula pelo WhatsApp em poucos minutos. Na primeira visita, avaliação física e ficha de treino.')}
    <ul class="pl-grade">
      ${C.planos.map((p, i) => `<li class="plano${p.destaque ? ' plano-destaque' : ''}" data-rev style="--d:${i * 90}ms">
        ${p.destaque ? `<p class="pl-selo">${p.destaque}</p>` : ''}
        <h3><small>Plano</small>${p.nome}</h3>
        <p class="pl-res">${p.resumo}</p>
        <p class="pl-preco"><small>R$</small><b>${p.preco.split(',')[0]}</b><span>,${p.preco.split(',')[1]}<em>por mês</em></span></p>
        <p class="pl-fid">${p.fidelidade}</p>
        <p class="pl-camp" data-so-campanha>${p.campanha}</p>
        <ul class="pl-ben">${p.beneficios.map((b) => `<li>${I.check}<span>${b}</span></li>`).join('')}</ul>
        <p class="pl-cond">${p.condicoes}</p>
        <a class="btn ${p.destaque ? 'btn-branco' : 'btn-azul'}" href="${wa(`Olá! Vim pelo site e quero me matricular no plano ${p.nome} (R$ ${p.preco} por mês).`)}" target="_blank" rel="noopener"><span>Matricular pelo WhatsApp</span>${I.whats}</a>
      </li>`).join('')}
    </ul>
    <dl class="pl-condicoes">
      <div><dt>Pagamento</dt><dd>${C.condicoes.pagamento}</dd></div>
      <div><dt>Cancelamento</dt><dd>${C.condicoes.cancelamento}</dd></div>
      <div><dt>Congelamento</dt><dd>${C.condicoes.congelamento}</dd></div>
    </dl>
    <p class="pl-mais"><a href="#politicas" data-pol="cancelamento">Ler as regras de matrícula, cancelamento e congelamento</a></p>
  </div>
</section>`;

// ---------- horário de funcionamento: cada dia é uma coluna do relógio, das 0h (em cima) às 24h (embaixo) ----------
const hm = (t) => { const [h, m] = t.split(':').map(Number); return h + m / 60; };
const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];
const secHorario = `<section class="horario" id="horario" aria-labelledby="hor-tit">
  <div class="sec-in hor-grade">
    <div class="hor-txt" data-rev>
      <p class="apoio">Horário de funcionamento</p>
      <h2 id="hor-tit">Aberto cedo, fechado tarde.</h2>
      <p>O mesmo horário nas três unidades. ${C.horarioNota}</p>
      <p class="aberto" data-aberto></p>
    </div>
    <ol class="hor-semana" data-rev>
      ${ORDEM_DIAS.map((d) => { const [a, f] = C.horario[d]; return `<li data-hor-dia="${d}">
        <b><span class="hs-longo">${DIAS[d]}</span><span class="hs-curto" aria-hidden="true">${CURTO[d]}</span></b>
        <span class="hor-col" aria-hidden="true"><i style="--ini:${hm(a) / 24};--fim:${hm(f) / 24}"></i></span>
        <span class="hor-faixa">${fala(a)} às ${fala(f)}</span>
      </li>`; }).join('')}
    </ol>
  </div>
</section>`;

// ---------- aula experimental: chamada e agendamento (modalidade, unidade, professor, dia e horário) ----------
const opcoes = (nome, itens) => `<div class="opcoes" data-grupo="${nome}">${itens.map(([v, t]) => `<label><input type="radio" name="${nome}" value="${v}" required><span>${t}</span></label>`).join('')}</div>`;
const secExperimental = `<section class="experimental" id="experimental" aria-labelledby="exp-tit">
  <div class="exp-chamada">
    <div class="sec-in exp-ch-in" data-rev>
      <p class="apoio">Aula experimental grátis</p>
      <h2 id="exp-tit">Comece hoje a transformar sua rotina.</h2>
      <p>Uma aula por modalidade, sem compromisso e sem cartão. A recepção confirma pelo WhatsApp.</p>
      ${btn(WA_EXPERIMENTAL, 'Agendar pelo WhatsApp', 'btn-branco btn-g', ' target="_blank" rel="noopener"', I.whats)}
    </div>
  </div>
  <div class="sec-in exp-grade">
    <div class="exp-txt" data-rev>
      <p class="apoio">Ou monte aqui</p>
      <h3>Escolha e mande pronto.</h3>
      <p>O pedido chega à recepção pelo WhatsApp e a confirmação vem em até 2 horas, no horário de funcionamento.</p>
      <div class="exp-resumo" aria-live="polite">
        <p class="exp-r-tit">Sua aula experimental</p>
        <dl>
          <div><dt>Modalidade</dt><dd data-r="mod">Escolha a modalidade</dd></div>
          <div><dt>Unidade</dt><dd data-r="un">Escolha a unidade</dd></div>
          <div><dt>Com</dt><dd data-r="prof">Escolha o professor</dd></div>
          <div><dt>Quando</dt><dd data-r="quando">Escolha dia e horário</dd></div>
        </dl>
        <p class="exp-r-nota">Não pode ir? Desmarque até 2 horas antes, pelo mesmo WhatsApp.</p>
      </div>
    </div>
    <form class="form exp-form" data-exp novalidate>
      <fieldset><legend>Modalidade</legend>${opcoes('mod', C.modalidades.map((m) => [m.id, m.nome]))}</fieldset>
      <fieldset><legend>Unidade</legend>${opcoes('un', C.unidades.map((u) => [u.id, u.nome]))}</fieldset>
      <fieldset><legend>Professor</legend><div class="opcoes exp-profs" data-exp-profs><p class="dica">Escolha a modalidade e a unidade para ver quem dá a aula.</p></div></fieldset>
      <fieldset><legend>Dia</legend><div class="exp-dias" data-exp-dias><p class="dica">Escolha o professor para ver os dias.</p></div></fieldset>
      <fieldset><legend>Horário</legend><div class="exp-horas" data-exp-horas><p class="dica">Escolha o dia.</p></div></fieldset>
      <div class="form-grade">
        <label class="campo"><span>Nome</span><input name="nome" autocomplete="name" required></label>
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(62) 90000-0000" data-mascara required></label>
      </div>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e as <a href="#politicas" data-pol="aulas">regras de aulas e reservas</a>.</span></label>
      <button class="btn btn-azul" type="submit"><span>Enviar pelo WhatsApp</span>${I.whats}</button>
      <p class="form-msg" data-msg role="status"></p>
    </form>
  </div>
</section>`;

// ---------- depoimentos ----------
const secDepoimentos = `<section class="depoimentos" aria-labelledby="dep-tit">
  <div class="sec-in">
    ${cabecalho('Quem treina aqui', 'dep-tit', 'Gente que começou e ficou.')}
    <ul class="dep-lista">
      ${C.depoimentos.map((d, i) => `<li class="dep" data-rev style="--d:${i * 80}ms">${I.aspas}<blockquote>${d.texto}</blockquote><p><b>${d.nome}</b><span>${d.sobre}</span></p></li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- Instagram (perfil fictício) ----------
const secInstagram = `<section class="insta" aria-labelledby="insta-tit">
  <div class="sec-in">
    <div class="insta-cab" data-rev>
      <div><p class="apoio">Instagram</p><h2 id="insta-tit">${M.instagramUser}</h2></div>
      ${btn(M.instagram, 'Seguir no Instagram', 'btn-linha', ' target="_blank" rel="noopener"', I.insta)}
    </div>
    <ul class="insta-grade">
      ${C.instagram.map((p) => `<li><a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Post no Instagram: ${esc(p.texto)}"><img src="${foto(p.foto)}" alt="" width="1500" height="1000" loading="lazy"><span>${p.texto}</span></a></li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- dúvidas ----------
const secDuvidas = `<section class="duvidas" id="duvidas" aria-labelledby="faq-tit">
  <div class="sec-in faq-grade">
    <div class="sec-cab" data-rev>
      <p class="apoio">Dúvidas</p>
      <h2 id="faq-tit">Antes da primeira visita.</h2>
      <p class="sec-texto">Não achou a sua? Pergunte no WhatsApp, a recepção responde.</p>
      ${btn(wa(`Olá! Vim pelo site da ${M.completo} e tenho uma dúvida.`), 'Perguntar no WhatsApp', 'btn-linha', ' target="_blank" rel="noopener"', I.whats)}
    </div>
    <div class="faq" data-faq>
      ${C.faq.map(([p, r], i) => `<div class="faq-item">
        <h3><button type="button" aria-expanded="false" aria-controls="faq-${i}" id="faq-b${i}">${p}<span class="faq-ic">${I.mais}</span></button></h3>
        <div class="faq-resp" id="faq-${i}" role="region" aria-labelledby="faq-b${i}"><div><p>${r}</p></div></div>
      </div>`).join('')}
    </div>
  </div>
</section>`;

// ---------- políticas em abas ----------
const secPoliticas = `<section class="politicas" id="politicas" aria-labelledby="pol-tit">
  <div class="sec-in">
    ${cabecalho('Regras da casa', 'pol-tit', 'Matrícula, aulas e saúde, por escrito.', 'O que vale para todos os alunos, antes mesmo do primeiro treino.')}
    <div class="pol-abas">
      <div class="pol-lista" role="tablist" aria-label="Políticas da academia">
        ${C.politicas.map((p, i) => `<button type="button" role="tab" id="pt-${p.id}" aria-controls="pp-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-pol-aba="${p.id}"${p.destaque ? ' class="pol-destaque"' : ''}>${p.titulo}</button>`).join('')}
      </div>
      ${C.politicas.map((p, i) => `<div class="pol-painel${p.destaque ? ' pol-destaque' : ''}" role="tabpanel" id="pp-${p.id}" aria-labelledby="pt-${p.id}" tabindex="0"${i ? ' hidden' : ''}>
        <h3>${p.titulo}</h3>
        <ul>${p.itens.map((x) => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul>
      </div>`).join('')}
    </div>
  </div>
</section>`;

// ---------- contato com consentimento LGPD ----------
const secContato = `<section class="contato" id="contato" aria-labelledby="contato-tit">
  <div class="sec-in contato-in">
    <div class="contato-txt" data-rev>
      <p class="apoio">Contato</p>
      <h2 id="contato-tit">Fale com a recepção.</h2>
      <p>Dúvida de plano, matrícula, horário ou modalidade? Deixe o pedido e a equipe responde no mesmo dia, pelo canal que você escolher.</p>
      <ul class="contato-canais">
        <li>${I.whats}<a href="${WA_PADRAO}" target="_blank" rel="noopener">WhatsApp ${M.whatsappTexto}</a></li>
        <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
        <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
        <li>${I.insta}<a href="${M.instagram}" target="_blank" rel="noopener">${M.instagramUser}</a></li>
      </ul>
    </div>
    <form class="form" data-contato novalidate>
      <div class="form-grade">
        <label class="campo"><span>Nome</span><input name="nome" autocomplete="name" required></label>
        <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label>
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(62) 90000-0000" data-mascara required></label>
        <label class="campo"><span>Unidade</span><select name="unidade" required><option value="">Escolha a unidade</option>${C.unidades.map((u) => `<option>${u.nome}</option>`).join('')}<option>Ainda não sei</option></select></label>
      </div>
      <label class="campo"><span>Assunto</span><select name="assunto" required><option value="">Escolha o assunto</option><option>Matrícula e planos</option><option>Black Friday</option><option>Horários e modalidades</option><option>Sou aluno e preciso de ajuda</option><option>Outro assunto</option></select></label>
      <fieldset class="opcoes-grupo"><legend>Prefere a resposta por</legend><div class="opcoes">
        <label><input type="radio" name="retorno" value="WhatsApp" checked><span>WhatsApp</span></label>
        <label><input type="radio" name="retorno" value="E-mail"><span>E-mail</span></label>
        <label><input type="radio" name="retorno" value="Telefone"><span>Telefone</span></label>
      </div></fieldset>
      <label class="campo"><span>Mensagem</span><textarea name="msg" rows="3" maxlength="400" placeholder="Ex.: quero treinar de manhã no Setor Bueno"></textarea><small class="contador" data-contador>0 de 400</small></label>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e autorizo o contato sobre este pedido.</span></label>
      <button class="btn btn-azul" type="submit"><span>Enviar pedido</span>${I.sobe}</button>
      <p class="form-msg" data-msg role="status"></p>
      <div class="form-ok" data-ok hidden>
        <h3>Pedido recebido</h3>
        <p>Protocolo <b data-protocolo></b>. A recepção responde ainda hoje pelo canal escolhido.</p>
        <a class="btn btn-linha" data-ok-wa href="#" target="_blank" rel="noopener"><span>Adiantar pelo WhatsApp</span>${I.whats}</a>
      </div>
    </form>
  </div>
</section>`;

// ---------- rodapé, WhatsApp e cookies ----------
const rodape = `<footer class="rodape">
  <div class="rod-in">
    <div class="rod-topo">
      <div class="rod-marca">
        ${logo('sb-rod')}
        <p class="rod-frase">${M.slogan}</p>
        <div class="redes">
          <a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram ${M.instagramUser}">${I.insta}</a>
          <a href="${M.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${I.facebook}</a>
          <a href="${M.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${I.linkedin}</a>
          <a href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whats}</a>
        </div>
      </div>
      <div class="rod-cols">
        <div><h3>Modalidades</h3><ul>${C.modalidades.map((m) => `<li><a href="#mod-${m.id}">${m.nome}</a></li>`).join('')}</ul></div>
        <div><h3>Unidades</h3><ul class="rod-uns">${C.unidades.map((u) => `<li><a href="#unidade-${u.id}">${u.nome}</a><small>${u.rua}</small></li>`).join('')}</ul></div>
        <div><h3>Contato</h3><ul class="rod-canais">
          <li>${I.whats}<a href="${WA_PADRAO}" target="_blank" rel="noopener">${M.whatsappTexto}</a></li>
          <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
          <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
        </ul></div>
        <div><h3>Horário</h3><ul class="rod-horario"><li>Segunda a sexta, das 5h30 às 23h</li><li>Sábado, das 7h às 17h</li><li>Domingo e feriados, das 8h às 13h</li></ul><p class="aberto" data-aberto></p></div>
      </div>
    </div>
    <div class="mapa-linha">
      <div class="map-box">
        <img src="assets/img/${MAPA}" alt="Mapa do ${SEDE.bairro}, em ${M.cidade}, com a localização da ${M.completo} ${SEDE.nome}" width="1240" height="760" loading="lazy">
        <span class="pin" style="left:68%" aria-hidden="true"></span>
        <div class="map-info"><b>${M.completo} ${SEDE.nome}</b><span>${endereco(SEDE)}, CEP ${SEDE.cep}</span><span>Segunda a sexta, das 5h30 às 23h. Sábado, das 7h às 17h</span>
          <div class="mbtns"><a href="https://www.openstreetmap.org/?mlat=${SEDE.lat}&mlon=${SEDE.lon}#map=17/${SEDE.lat}/${SEDE.lon}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a href="https://www.openstreetmap.org/directions?to=${SEDE.lat}%2C${SEDE.lon}" target="_blank" rel="noopener">${I.rota}Como chegar</a></div>
        </div>
        <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="onde">
        <h2>Onde atendemos</h2>
        <p>Três unidades em ${M.cidade}. No plano Total, o mesmo plano vale nas três.</p>
        <ul class="cidades">${C.unidades.map((u) => `<li><a href="#unidade-${u.id}">${u.nome}</a></li>`).join('')}</ul>
      </div>
    </div>
    <div class="rod-legal">
      <p><b>${M.razao}</b>, CNPJ ${M.cnpj}. Responsável técnico: ${M.responsavel}.<br>${endereco(SEDE)}, CEP ${SEDE.cep}. ${M.telefone}. ${M.email}.</p>
      <ul class="rod-links">
        <li><button type="button" class="link" data-legal="uso">Termos de uso</button></li>
        <li><button type="button" class="link" data-legal="privacidade">Política de privacidade</button></li>
        <li><a href="#politicas">Regras da casa</a></li>
        <li><button type="button" class="link" data-cookies>Preferências de cookies</button></li>
      </ul>
      <p>© <span data-ano>2026</span> ${M.completo}. Preços e condições de demonstração.</p>
      <details class="creditos"><summary>Créditos das imagens</summary><ul>${creditos.map((c) => `<li>${c.arq}: <a href="${c.url}" target="_blank" rel="noopener">${esc(c.autor)}</a>, ${c.fonte}</li>`).join('')}<li>Mapa: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a></li></ul></details>
    </div>
  </div>
</footer>
<a class="whats-flutua" href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${I.whats}<span>WhatsApp</span></a>
<div class="cookies" id="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Guardamos no seu navegador o tema escolhido e esta preferência. A medição de visitas só é ligada se você aceitar. <button type="button" class="link" data-legal="privacidade">Saiba mais</button></p>
  <div class="ck-btns"><button type="button" class="btn btn-azul" data-ck="todos"><span>Aceitar todos</span></button><button type="button" class="btn btn-linha" data-ck="essenciais"><span>Só os essenciais</span></button></div>
</div>`;

// ---------- janelas legais e foto ampliada ----------
const LEGAIS = {
  uso: ['Termos de uso', `
    <p>Ao usar este site, você concorda com estes termos. O site da ${M.completo} apresenta a academia, os planos e as aulas, e serve para marcar a aula experimental e falar com a recepção.</p>
    <h3>Preços e campanhas</h3><p>Preços, planos e campanhas valem nas datas e condições informadas e podem mudar sem aviso para novas matrículas. O que vale para cada aluno é o contrato assinado na matrícula.</p>
    <h3>Aula experimental</h3><p>Uma aula por modalidade e por pessoa, com agendamento confirmado pela recepção. É preciso responder ao questionário de saúde antes de começar.</p>
    <h3>Formulários</h3><p>Use os formulários só para pedidos de contato e agendamento. Não envie dados de saúde por eles: o questionário de saúde é respondido na unidade.</p>
    <h3>Propriedade</h3><p>Textos, marca e imagens pertencem à academia ou aos autores indicados nos créditos.</p>
    <h3>Links externos</h3><p>Links para mapas, WhatsApp e redes sociais abrem em nova aba e seguem as regras desses serviços.</p>`],
  privacidade: ['Política de privacidade', `
    <p>A ${M.razao}, CNPJ ${M.cnpj}, é a controladora dos dados enviados por este site e os trata conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
    <h3>Dados que coletamos</h3><p>Nome, e-mail, telefone ou WhatsApp, unidade de interesse e a mensagem que você escrever nos formulários de contato e de aula experimental.</p>
    <h3>Para que usamos</h3><p>Só para responder ao seu pedido, marcar a aula experimental e, se você quiser, fazer a matrícula. Não vendemos nem compartilhamos dados para publicidade.</p>
    <h3>Dados de saúde</h3><p>O questionário de saúde e a avaliação física são feitos na unidade, guardados com acesso restrito aos professores e usados só para montar o treino com segurança.</p>
    <h3>Por quanto tempo guardamos</h3><p>Pedidos que não viram matrícula são apagados em até 6 meses. Dados de alunos são guardados enquanto durar o contrato e pelo tempo exigido por lei.</p>
    <h3>Seus direitos</h3><p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e retirar o consentimento, pelo e-mail ${M.email}.</p>
    <h3>Cookies e armazenamento</h3><p>O site guarda no seu navegador a escolha de cookies (${PREFIXO}-cookies) e o tema claro ou escuro (${PREFIXO}-tema). A medição de visitas, quando existir, só é ligada depois de "Aceitar todos". Não usamos cookies de publicidade. Você pode mudar a escolha em "Preferências de cookies", no rodapé.</p>`],
};

const janelas = `${Object.entries(LEGAIS).map(([id, [titulo, corpo]]) => `<dialog class="janela jan-legal" data-jan-legal="${id}" aria-labelledby="jl-${id}">
  <div class="jan-in"><button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button>
    <h2 id="jl-${id}">${titulo}</h2><div class="jan-texto">${corpo}</div></div>
</dialog>`).join('\n')}
<dialog class="janela jan-foto" data-jan-foto aria-label="Foto ampliada">
  <button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button>
  <figure><img data-jf-img src="" alt=""><figcaption data-jf-leg></figcaption></figure>
</dialog>`;

// dados lidos pelo app.js
const dados = {
  wa: M.whatsapp,
  prefixo: PREFIXO,
  horario: C.horario,
  modalidades: C.modalidades.map(({ id, nome }) => ({ id, nome })),
  unidades: C.unidades.map(({ id, nome, tem }) => ({ id, nome, tem })),
  equipe: C.equipe.map(({ id, nome, modalidades, foto: f }) => ({ id, nome, modalidades, foto: foto(f) })),
  grade: C.grade.map(({ dias, hora, mod: m, prof: p, un: u }) => ({ dias, hora, mod: m, prof: p, un: u })),
};

const pagina = `${head}
<body>
${topo}
<main id="conteudo">
${capa}
${secDestaques}
${secAcademia}
${secModalidades}
${secEquipe}
${secEstrutura}
${secUnidades}
${secPlanos}
${secHorario}
${secExperimental}
${secDepoimentos}
${secInstagram}
${secDuvidas}
${secPoliticas}
${secContato}
</main>
${rodape}
${janelas}
<script type="application/json" id="arranque-dados">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

// ---------- 404 (arquivo único, CSS dentro, links a partir da raiz) ----------
// o zero é o símbolo: a barra cai do alto e o A segura no fim
const pagina404 = `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página não encontrada | ${M.completo}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
${fontes}
${T.head(`${PREFIXO}-tema`)}
<style>
:root { --fundo: #FFFFFF; --tinta: #0B0B0B; --texto: #3A3A3A; --azul: #1749FF; --linha: rgba(11,11,11,.18); color-scheme: light; }
[data-tema="escuro"] { --fundo: #0B0B0B; --tinta: #FFFFFF; --texto: #C8C8C8; --linha: rgba(255,255,255,.22); color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: var(--fundo); color: var(--texto); font: 400 17px/1.6 "Schibsted Grotesk", Arial, sans-serif; text-align: center; overflow-x: hidden; }
main { max-width: 620px; }
.num { display: flex; align-items: flex-end; justify-content: center; gap: .04em; font: italic 900 clamp(120px, 30vw, 230px)/.82 "Anybody", "Arial Narrow", sans-serif; font-stretch: 62%; color: var(--tinta); }
.zero { width: .74em; height: .9em; color: var(--tinta); }
.zero .barra { animation: cai 2.8s cubic-bezier(.55, 0, .3, 1.4) infinite; transform-box: fill-box; }
@keyframes cai { 0%, 12% { translate: 0 -40%; opacity: 0; } 40% { translate: 0 0; opacity: 1; } 55% { translate: 0 6%; } 70%, 100% { translate: 0 0; opacity: 1; } }
h1 { font: italic 900 clamp(32px, 6vw, 50px)/1 "Anybody", "Arial Narrow", sans-serif; font-stretch: 70%; text-transform: uppercase; color: var(--tinta); margin: 28px 0 12px; }
p { margin: 0 auto 28px; max-width: 44ch; }
.btns { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
a { display: inline-flex; align-items: center; justify-content: center; height: 54px; padding: 0 26px; border-radius: 4px; text-decoration: none; font-weight: 700; transition: translate .25s, background-color .25s; }
.a1 { background: var(--azul); color: #fff; } .a2 { border: 2px solid var(--linha); color: var(--tinta); }
a:hover { translate: 0 -3px; }
@media (max-width: 480px) { .btns { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .zero .barra { animation: none; } a { transition: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-label="404"><span>4</span><svg class="zero" viewBox="0 0 48 58" aria-hidden="true"><g class="barra"><rect x="1" y="8" width="46" height="3.6" fill="currentColor"/><rect x="4" y="2.5" width="5.5" height="14.6" fill="#1749FF"/><rect x="38.5" y="2.5" width="5.5" height="14.6" fill="#1749FF"/></g><path d="M8.5 56 24 20l15.5 36" fill="none" stroke="currentColor" stroke-width="7"/><rect x="14.5" y="40" width="19" height="5" fill="#1749FF"/></svg><span>4</span></p>
  <h1>Essa série não existe.</h1>
  <p>O endereço mudou ou nunca esteve aqui. Volte ao início para ver os planos e as modalidades, ou chame a recepção no WhatsApp.</p>
  <div class="btns"><a class="a1" href="/">Voltar ao início</a><a class="a2" href="${WA_PADRAO}" target="_blank" rel="noopener">Falar no WhatsApp</a></div>
</main>
</body>
</html>
`;

// ---------- grava ----------
// limpa o conteúdo sem apagar a pasta (o Windows nega remover pasta aberta no editor ou no terminal)
fs.mkdirSync(SAIDA, { recursive: true });
for (const f of fs.readdirSync(SAIDA)) fs.rmSync(path.join(SAIDA, f), { recursive: true, force: true });
fs.mkdirSync(path.join(SAIDA, 'assets', 'img', 'fotos'), { recursive: true });
for (const nome of usadas) fs.copyFileSync(path.join(__dirname, 'img', 'fotos', `${nome}.webp`), path.join(SAIDA, 'assets', 'img', 'fotos', `${nome}.webp`));
fs.copyFileSync(path.join(__dirname, 'img', MAPA), path.join(SAIDA, 'assets', 'img', MAPA));
fs.writeFileSync(path.join(SAIDA, 'assets', 'img', 'favicon.svg'), favicon);
fs.writeFileSync(path.join(SAIDA, 'assets', 'style.css'), fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8') + T.css);
fs.writeFileSync(path.join(SAIDA, 'assets', 'app.js'), fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8') + T.js(`${PREFIXO}-tema`, COR_CLARO, COR_ESCURO));
fs.writeFileSync(path.join(SAIDA, 'index.html'), pagina);
fs.writeFileSync(path.join(SAIDA, '404.html'), pagina404);
fs.writeFileSync(path.join(SAIDA, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${M.dominio}/sitemap.xml\n`);
fs.writeFileSync(path.join(SAIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${M.dominio}/</loc></url>\n</urlset>\n`);
console.log('ok', path.relative(process.cwd(), SAIDA));
