// Gera o Carga Standard (academia, página única) em templates/academias/standard/carga-standard/.
// Uso: node templates/academias/_build-carga-standard/build.js
// Marca de demonstração Carga Academia (Campinas, três unidades): preto, branco e verde-limão, com grafite e verde-escuro
// nos detalhes. Capa da campanha Black Friday ("Pague só em 2027"), que some sozinha depois do fim (datas no content.js).
// Textos e dados no content.js; fotos e mapa em img/ (preparar-imagens.js e gerar-mapa.js).
const fs = require('fs');
const path = require('path');
const C = require('./content');
const { I, simbolo, favicon, anilha } = require('./icons');
const T = require('../../_comum/tema-anilha');

const M = C.marca;
const K = C.campanha;
const SAIDA = path.join(__dirname, '..', 'standard', 'carga-standard');
const PREFIXO = 'carga'; // chaves do navegador: carga-tema e carga-cookies
const COR_CLARO = '#FFFFFF';
const COR_ESCURO = '#000000';
const MAPA = 'mapa_cambui.webp';
const SEDE = C.unidades[0];

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (msg) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(msg)}`;
const WA_PADRAO = wa(`Olá! Vim pelo site da ${M.completo} e quero saber mais sobre os planos.`);
const WA_EXPERIMENTAL = wa('Olá! Gostaria de agendar uma aula experimental.');
const WA_BLACK = wa(`Olá! Vim pelo site e quero me matricular na ${K.nome} (${K.oferta.toLowerCase()}).`);
const foto = (nome) => `assets/img/fotos/${nome}.webp`;
const mod = Object.fromEntries(C.modalidades.map((m) => [m.id, m]));
const prof = Object.fromEntries(C.equipe.map((p) => [p.id, p]));
const un = Object.fromEntries(C.unidades.map((u) => [u.id, u]));
const endereco = (u) => `${u.rua}, ${u.bairro}, ${M.cidade}, ${M.uf}`;
const mapsBusca = (u) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${M.completo} ${endereco(u)}`)}`;
const primeiro = (p) => p.nome.split(' ')[0];
const listaE = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);
const fala = (t) => t.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

// fotos usadas nesta página (só elas são copiadas para o site)
const usadas = new Set([
  'capa-black', ...C.modalidades.map((m) => m.foto), ...C.equipe.map((p) => p.foto), ...C.unidades.map((u) => u.foto),
  ...C.carrossel.map((f) => f.foto), ...C.galeria.map((f) => f.foto), ...C.instagram.map((f) => f.foto),
]);
const creditos = JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'creditos.json'), 'utf8')).filter((c) => usadas.has(c.arq));

const btn = (href, txt, cls = 'btn-lima', extra = '') => `<a class="btn ${cls}" href="${href}"${extra}><span>${txt}</span>${I.dir}</a>`;
// filtro em botões no computador e em lista suspensa no celular; a lista só aciona o botão ou a opção que espelha
// lista própria (botão + listbox), porque a lista nativa do celular não aceita estilo; o primeiro item com valor '' é só o texto de "escolha"
let nLista = 0;
const listaCel = (rotulo, alvo, opcoes, nome = '') => {
  const n = ++nLista;
  const vazio = opcoes[0][0] === '' ? opcoes[0][1] : '';
  const itens = vazio ? opcoes.slice(1) : opcoes;
  return `<div class="sel-cel" data-espelho="${alvo}"${nome ? ` data-nome="${nome}"` : ''}${vazio ? ` data-vazio="${vazio}"` : ''}>
        <span class="sel-rot" id="sr-${n}">${rotulo}</span>
        <button type="button" class="sel-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="sl-${n}" aria-labelledby="sr-${n} sv-${n}"><span class="sel-valor" id="sv-${n}">${vazio || itens[0][1]}</span>${I.baixo}</button>
        <ul class="sel-lista" id="sl-${n}" role="listbox" aria-labelledby="sr-${n}" hidden>${itens.map(([v, t]) => `<li role="option" tabindex="-1" data-v="${v}" aria-selected="false"><span>${t}</span>${I.check}</li>`).join('')}</ul>
      </div>`;
};
const filtro = (grupo, chave, rotulo, curto, itens, cls = '') => `<div class="filtros tem-sel${cls}" data-${grupo} data-iguais role="group" aria-label="${rotulo}">
        ${itens.map(([v, n], i) => `<button type="button" data-${chave}="${v}" aria-pressed="${i === 0}">${n}</button>`).join('')}
      </div>
      ${listaCel(curto, `[data-${grupo}]`, itens.map(([, n], i) => [i, n]))}`;
const cabecalho = (apoio, id, titulo, texto = '') => `<div class="sec-cab" data-rev>
      <p class="apoio">${apoio}</p>
      <h2 id="${id}">${titulo}</h2>
      ${texto ? `<p>${texto}</p>` : ''}
    </div>`;

// ---------- head e topo ----------
const NAV = [
  ['#academia', 'Academia'],
  ['#modalidades', 'Modalidades'],
  ['#aulas', 'Aulas'],
  ['#unidades', 'Unidades'],
  ['#planos', 'Planos'],
  ['#duvidas', 'Dúvidas'],
];

const TITULO = `${M.completo} | Musculação, lutas, pilates e dança em ${M.cidade}`;
const DESC = `Academia em ${M.cidade} com três unidades (${C.unidades.map((u) => u.nome).join(', ')}): musculação, funcional, Muay Thai, boxe, pilates e dança. Planos a partir de R$ ${C.planos.map((p) => p.preco).sort()[0]} e aula experimental grátis.`;

// dados estruturados para buscadores: uma academia por unidade
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': C.unidades.map((u) => ({
    '@type': 'ExerciseGym',
    name: `${M.completo} ${u.nome}`,
    url: `${M.dominio}/#unidade-${u.id}`,
    telephone: M.telefoneLink,
    image: `${M.dominio}/${foto(u.foto)}`,
    priceRange: 'R$ 99,90 a R$ 149,90',
    address: { '@type': 'PostalAddress', streetAddress: u.rua, addressLocality: M.cidade, addressRegion: M.uf, postalCode: u.cep, addressCountry: 'BR' },
    geo: { '@type': 'GeoCoordinates', latitude: u.lat, longitude: u.lon },
    openingHoursSpecification: Object.entries(C.horario).map(([d, [a, f]]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]}`, opens: a, closes: f })),
  })),
};

const fontes = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Text:wght@400;500;700&family=Saira:ital,wdth,wght@0,62.5..100,500..900;1,62.5..100,700..900&display=swap" rel="stylesheet">';

const head = `<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(TITULO)}</title>
<meta name="description" content="${esc(DESC)}">
<meta name="theme-color" content="${COR_ESCURO}">
<link rel="canonical" href="${M.dominio}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(`${K.nome}: ${K.oferta.toLowerCase()}`)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:image" content="${M.dominio}/${foto('capa-black')}">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="${foto('capa-black')}">
${fontes}
<link rel="stylesheet" href="assets/style.css">
<script>document.documentElement.classList.add("js")</script>
${T.head(`${PREFIXO}-tema`)}
<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>
</head>`;

const logo = (onde) => `<a class="logo" href="#inicio" aria-label="${M.completo}, início">${simbolo(onde)}<span class="logo-txt"><b>${M.nome}</b><small>academia</small></span></a>`;

const topo = `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <div class="topo-in">
    ${logo('sb-topo')}
    <nav class="nav" aria-label="Seções da página">${NAV.map(([h, n]) => `<a href="${h}" data-spy>${n}</a>`).join('')}</nav>
    <a class="btn btn-lima btn-p topo-cta" href="#planos"><span>Matricule-se</span>${I.dir}</a>
    <button type="button" class="menu-btn" data-menu aria-expanded="false" aria-controls="menu-cel" aria-label="Abrir menu">${I.menu}</button>
  </div>
  <div class="menu-cel" id="menu-cel" hidden>
    <nav aria-label="Menu do celular">${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}<a href="#experimental">Aula experimental</a><a href="#contato">Contato</a></nav>
    <a class="btn btn-lima menu-cta" href="#planos"><span>Matricule-se já</span>${I.dir}</a>
    <div class="menu-tema"><span>Tema claro ou escuro</span>${T.anilha('tema-menu', 'escuro')}</div>
  </div>
</header>
${T.anilha('tema-lado', 'escuro')}`;

// ---------- capa: campanha Black Friday ----------
const SELO = `${K.oferta}   ${K.apoio}   `.toUpperCase(); // espaços fixos: no SVG os comuns se juntam
const capa = `<section class="capa" id="inicio" aria-labelledby="capa-tit" data-campanha data-inicio="${K.inicio}" data-fim="${K.fim}">
  <div class="capa-luz" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="capa-in">
    <div class="capa-txt">
      <p class="capa-marca">${K.nome}</p>
      <h1 id="capa-tit"><span class="bf-l1">Black</span><span class="bf-l2">Friday</span><span class="sr"> na ${M.completo}: ${K.oferta.toLowerCase()}. ${K.apoio}, ${K.periodo.toLowerCase()}.</span></h1>
      <p class="capa-oferta" aria-hidden="true"><small>Matricule agora e</small><b>${K.oferta}</b></p>
      <div class="capa-apoio">
        <p><b>${K.apoio}</b><span>${K.periodo}</span></p>
        <p class="contagem" data-contagem hidden><span>Termina em</span><b data-c="d">0</b><small>d</small><b data-c="h">00</b><small>h</small><b data-c="m">00</b><small>min</small><b data-c="s">00</b><small>s</small></p>
      </div>
      <p class="capa-texto">${K.texto}</p>
      <div class="capa-btns">${btn(WA_BLACK, 'Matricule-se já!', 'btn-lima btn-g', ' target="_blank" rel="noopener" data-cta-black')}${btn('#planos', 'Ver os planos', 'btn-vazado btn-g')}</div>
      <p class="capa-regra">${K.regra} <a href="#politicas" data-pol="matricula">Regras da campanha</a></p>
    </div>
    <div class="capa-foto">
      <div class="capa-moldura"><img src="${foto('capa-black')}" alt="Aluna sorrindo durante o treino na máquina de musculação da Carga" width="1100" height="1375" fetchpriority="high"></div>
      <svg class="capa-selo" viewBox="0 0 200 200" aria-hidden="true">
        <defs><path id="selo-c" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0"/></defs>
        <circle cx="100" cy="100" r="98" class="selo-fundo"/>
        <text class="selo-txt"><textPath href="#selo-c" textLength="486" lengthAdjust="spacing">${SELO}</textPath></text>
        <g class="selo-meio"><circle cx="100" cy="100" r="44" class="selo-anilha"/><circle cx="100" cy="100" r="11" class="selo-furo"/></g>
      </svg>
      <p class="capa-tag" aria-hidden="true"><b>R$ 0</b><span>até janeiro</span></p>
    </div>
  </div>
  <div class="corre" aria-hidden="true"><div class="corre-in">${Array.from({ length: 2 }, () => `<span>${[K.apoio, K.oferta, K.periodo, 'Aula experimental grátis', 'Três unidades em Campinas'].map((t) => `<b>${t}</b>${anilha}`).join('')}</span>`).join('')}</div></div>
</section>`;

// ---------- números ----------
const secNumeros = `<section class="numeros" aria-label="A Carga em números">
  <ul class="num-lista">
    ${C.numeros.map((n, i) => `<li data-rev style="--d:${i * 80}ms"><b data-conta="${n.valor}">${n.valor}</b><span>${n.texto}</span></li>`).join('')}
  </ul>
</section>`;

// ---------- a academia: texto, diferenciais e carrossel ----------
const secAcademia = `<section class="academia" id="academia" aria-labelledby="acad-tit">
  <div class="sec-in acad-grade">
    <div class="acad-txt" data-rev>
      <p class="apoio">A academia</p>
      <h2 id="acad-tit">${C.academia.titulo}</h2>
      ${C.academia.texto.map((t) => `<p>${t}</p>`).join('')}
      ${btn('#experimental', 'Conhecer com uma aula grátis', 'btn-linha')}
    </div>
    <div class="carrossel" data-carrossel aria-roledescription="carrossel" aria-label="Fotos por dentro da Carga" tabindex="0">
      <div class="car-janela"><ul class="car-trilho" data-trilho>
        ${C.carrossel.map((f, i) => `<li class="car-slide" aria-roledescription="slide" aria-label="${i + 1} de ${C.carrossel.length}"><img src="${foto(f.foto)}" alt="${f.legenda}" width="1500" height="1000" ${i ? 'loading="lazy"' : ''} draggable="false"><p>${f.legenda}</p></li>`).join('')}
      </ul></div>
      <div class="car-ctrl">
        <button type="button" class="car-seta" data-ant aria-label="Foto anterior">${I.esq}</button>
        <div class="car-barras">${C.carrossel.map((_, i) => `<button type="button" data-ir="${i}" aria-label="Ir para a foto ${i + 1}"><i></i></button>`).join('')}</div>
        <button type="button" class="car-seta" data-prox aria-label="Próxima foto">${I.dir}</button>
      </div>
    </div>
  </div>
  <ul class="sec-in difs">
    ${C.academia.diferenciais.map((d, i) => `<li class="dif" data-rev style="--d:${i * 90}ms"><h3>${d.titulo}</h3><p>${d.texto}</p></li>`).join('')}
  </ul>
</section>`;

// ---------- modalidades em cards, por segmento ----------
const cartaoMod = (m) => `<article class="mod" data-seg="${m.seg}" id="mod-${m.id}">
  <div class="mod-foto"><img src="${foto(m.foto)}" alt="Aula de ${m.nome.toLowerCase()} na Carga" width="1500" height="1000" loading="lazy"><span class="mod-seg">${C.segmentos.find((s) => s.id === m.seg).nome}</span></div>
  <div class="mod-txt">
    <h3>${m.nome}</h3>
    <p class="mod-res">${m.resumo}</p>
    <ul class="mod-inclui">${m.inclui.map((x) => `<li>${I.check}<span>${x}</span></li>`).join('')}</ul>
    <dl class="mod-dados">
      <div><dt>Duração</dt><dd>${m.duracao}</dd></div>
      <div><dt>Nível</dt><dd>${m.nivel}</dd></div>
      <div><dt>Valor</dt><dd>${m.valor}</dd></div>
      <div><dt>Onde</dt><dd>${listaE(C.unidades.filter((u) => u.tem.includes(m.id)).map((u) => u.nome))}</dd></div>
    </dl>
    <button type="button" class="btn btn-linha btn-p" data-exp-mod="${m.id}"><span>Aula experimental</span>${I.dir}</button>
  </div>
</article>`;

const secModalidades = `<section class="modalidades" id="modalidades" aria-labelledby="mod-tit">
  <div class="sec-in">
    <div class="mod-cab">
      ${cabecalho('Modalidades', 'mod-tit', 'Seis jeitos de treinar. Um plano só.', 'Misture na semana ou escolha uma e fique bom de verdade. Toda aula tem professor do começo ao fim.')}
      ${filtro('filtro-mod', 'seg', 'Filtrar modalidades', 'Tipo de treino', [['todas', 'Todas'], ...C.segmentos.map((s) => [s.id, s.nome])])}
    </div>
    <div class="mod-grade">${C.modalidades.map(cartaoMod).join('')}</div>
  </div>
</section>`;

// ---------- grade de aulas por dia ----------
const linhaAula = (a) => {
  const m = mod[a.mod], p = prof[a.prof], u = un[a.un];
  return `<li class="aula" data-dias="${a.dias.join(',')}" data-un="${a.un}">
    <time class="aula-hora">${a.hora}</time>
    <div class="aula-nome"><h3>${m.nome}</h3>${a.nota ? `<small>${a.nota}</small>` : ''}</div>
    <p class="aula-prof"><img src="${foto(p.foto)}" alt="" width="40" height="40" loading="lazy"><span>${p.nome}</span></p>
    <p class="aula-un">${I.pino}<span>${u.nome}</span></p>
    <p class="aula-dur">${a.dur} min</p>
    <button type="button" class="aula-btn" data-exp-aula data-mod="${a.mod}" data-un="${a.un}" data-prof="${a.prof}" data-hora="${a.hora}" aria-label="Agendar experimental de ${m.nome} às ${a.hora} na unidade ${u.nome}"><span>Experimentar</span>${I.dir}</button>
  </li>`;
};
const gradeOrdenada = [...C.grade].sort((a, b) => a.hora.localeCompare(b.hora));
const diasComAula = [1, 2, 3, 4, 5, 6];

const secAulas = `<section class="aulas" id="aulas" aria-labelledby="aulas-tit">
  <div class="sec-in">
    <div class="aulas-cab">
      ${cabecalho('Horários das aulas', 'aulas-tit', 'Na grade de hoje.', 'Aulas coletivas de segunda a sábado, cedo, no almoço e à noite. Musculação é livre, no horário de cada unidade.')}
      <div class="aulas-filtros">
        <div class="dias" data-grade-dias role="group" aria-label="Escolha o dia">
          ${diasComAula.map((d) => `<button type="button" data-dia="${d}" aria-pressed="false"><b>${CURTO[d]}</b><small data-hoje-txt></small></button>`).join('')}
        </div>
        ${filtro('filtro-un', 'un', 'Filtrar por unidade', 'Unidade', [['todas', 'Todas as unidades'], ...C.unidades.map((u) => [u.id, u.nome])], ' filtros-un')}
      </div>
    </div>
    <p class="aulas-dia" aria-live="polite" data-aulas-dia></p>
    <ul class="aulas-lista" data-aulas>${gradeOrdenada.map(linhaAula).join('')}</ul>
    <p class="aulas-vazio" data-aulas-vazio hidden>Sem aula coletiva nesse dia e nessa unidade. A musculação funciona normalmente.</p>
    <p class="aulas-nota">Pilates e lutas têm vagas limitadas: reserve pelo WhatsApp. Funcional e dança são por ordem de chegada.</p>
  </div>
</section>`;

// ---------- equipe ----------
const secEquipe = `<section class="equipe" id="equipe" aria-labelledby="eq-tit">
  <div class="sec-in">
    <div class="eq-cab">
      ${cabecalho('Professores', 'eq-tit', 'Quem vai corrigir a sua postura.', `Formados, registrados e no salão todos os dias. Responsável técnico: ${M.responsavel}.`)}
    </div>
    <ul class="eq-grade">
      ${C.equipe.map((p, i) => `<li class="prof" id="prof-${p.id}" data-rev style="--d:${i * 70}ms">
        <div class="prof-foto"><img src="${foto(p.foto)}" alt="Retrato de ${p.nome}" width="880" height="1100" loading="lazy"><span class="prof-cref">${p.cref}</span></div>
        <div class="prof-txt">
          <h3>${p.nome}</h3>
          <p class="prof-cargo">${p.cargo}</p>
          <p class="prof-mods">${listaE(p.modalidades.map((id) => mod[id].nome))}</p>
          <ul class="prof-esp">${p.especialidades.map((e) => `<li>${e}</li>`).join('')}</ul>
          <button type="button" class="btn btn-linha btn-p" data-exp-prof="${p.id}"><span>Treinar com ${primeiro(p)}</span>${I.dir}</button>
        </div>
      </li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- estrutura e galeria ----------
const secEstrutura = `<section class="estrutura" id="estrutura" aria-labelledby="est-tit">
  <div class="sec-in">
    <div class="gal-cab">
      ${cabecalho('Estrutura', 'est-tit', 'Por dentro da Carga.', 'Musculação, equipamentos, salas de aula, recepção e vestiário. Toque na foto para ampliar.')}
      ${filtro('filtro-gal', 'cat', 'Filtrar fotos por categoria', 'Categoria', ['todas', ...new Set(C.galeria.map((g) => g.cat))].map((c) => [c, c === 'todas' ? 'Todas' : c]))}
    </div>
    <ul class="gal-grade">
      ${C.galeria.map((g, i) => `<li data-cat="${g.cat}" class="gal-${i}"><button type="button" data-ampliar="${foto(g.foto)}" data-leg="${esc(g.legenda)}" aria-label="Ampliar: ${esc(g.legenda)}"><img src="${foto(g.foto)}" alt="${g.legenda}" width="1500" height="1000" loading="lazy"><span>${g.legenda}</span></button></li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- unidades ----------
const secUnidades = `<section class="unidades" id="unidades" aria-labelledby="un-tit">
  <div class="sec-in">
    ${cabecalho('Unidades', 'un-tit', 'Três endereços em Campinas.', 'Escolha a mais perto de casa ou do trabalho. No Carga Rede, treine nas três.')}
    <ul class="un-grade">
      ${C.unidades.map((u, i) => `<li class="un" id="unidade-${u.id}" data-rev style="--d:${i * 90}ms">
        <div class="un-foto"><img src="${foto(u.foto)}" alt="Fachada da unidade ${u.nome}" width="1500" height="1000" loading="lazy"><h3>${u.nome}</h3></div>
        <div class="un-txt">
          <p class="un-end">${I.pino}<span>${u.rua}<br>${u.bairro}, ${M.cidade}, CEP ${u.cep}</span></p>
          <p class="un-nota">${u.nota}</p>
          <p class="un-mods"><b>Modalidades:</b> ${listaE(u.tem.map((id) => mod[id].nome))}</p>
          <div class="un-btns"><a class="btn btn-lima btn-p" href="${mapsBusca(u)}" target="_blank" rel="noopener"><span>Abrir no Google Maps</span>${I.rota}</a><button type="button" class="btn btn-linha btn-p" data-exp-un="${u.id}"><span>Agendar aqui</span>${I.dir}</button></div>
        </div>
      </li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- planos ----------
const secPlanos = `<section class="planos" id="planos" aria-labelledby="pl-tit">
  <div class="sec-in">
    ${cabecalho('Planos', 'pl-tit', 'Planos simples. Sem letra miúda.', 'Escolha o plano, fale com a gente no WhatsApp e comece no mesmo dia.')}
    <ul class="pl-grade">
      ${C.planos.map((p, i) => `<li class="plano${p.destaque ? ' plano-destaque' : ''}" data-rev style="--d:${i * 90}ms">
        ${p.destaque ? `<p class="pl-selo">${p.destaque}</p>` : ''}
        <h3>${p.nome}</h3>
        <p class="pl-res">${p.resumo}</p>
        <p class="pl-preco"><small>R$</small><b>${p.preco.split(',')[0]}</b><span>,${p.preco.split(',')[1]}<em>por mês</em></span></p>
        <p class="pl-fid">${p.fidelidade}</p>
        <p class="pl-black" data-so-campanha>${p.black}</p>
        <ul class="pl-ben">${p.beneficios.map((b) => `<li>${I.check}<span>${b}</span></li>`).join('')}</ul>
        <p class="pl-cond">${p.condicoes}</p>
        <a class="btn ${p.destaque ? 'btn-preto' : 'btn-lima'}" href="${wa(`Olá! Vim pelo site e quero me matricular no plano ${p.nome} (R$ ${p.preco} por mês).`)}" target="_blank" rel="noopener" data-plano="${p.id}"><span>Matricular pelo WhatsApp</span>${I.whats}</a>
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

// ---------- horário de funcionamento: cada dia como uma barra no relógio de 24 horas ----------
const hm = (t) => { const [h, m] = t.split(':').map(Number); return h + m / 60; };
const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];
const secHorario = `<section class="horario" id="horario" aria-labelledby="hor-tit">
  <div class="sec-in hor-grade">
    <div class="hor-txt" data-rev>
      <p class="apoio">Horário de funcionamento</p>
      <h2 id="hor-tit">Das 5h às 23h. Antes do trabalho ou depois da aula.</h2>
      <p>O mesmo horário nas três unidades. A recepção atende das 6h às 22h.</p>
      <p class="aberto" data-aberto></p>
    </div>
    <div class="hor-tabela" data-rev>
      <div class="hor-escala" aria-hidden="true"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>24h</span></div>
      <ul>
        ${ORDEM_DIAS.map((d) => { const [a, f] = C.horario[d]; return `<li data-hor-dia="${d}"><b>${DIAS[d]}</b><span class="hor-trilho" aria-hidden="true"><i style="--ini:${hm(a) / 24};--fim:${hm(f) / 24}"></i></span><span class="hor-faixa">${fala(a)} às ${fala(f)}</span></li>`; }).join('')}
      </ul>
      <p class="hor-feriado">${C.horarioFeriado}</p>
    </div>
  </div>
</section>`;

// ---------- aula experimental: chamada e agendamento (modalidade, unidade, professor, dia e horário) ----------
const secExperimental = `<section class="experimental" id="experimental" aria-labelledby="exp-tit">
  <div class="exp-chamada">
    <div class="sec-in exp-ch-in">
      <h2 id="exp-tit">A primeira aula é por nossa conta.</h2>
      <p>Escolha a modalidade, a unidade e o horário. Sem compromisso e sem cartão.</p>
      <a class="btn btn-preto btn-g" href="${WA_EXPERIMENTAL}" target="_blank" rel="noopener"><span>Agendar pelo WhatsApp</span>${I.whats}</a>
    </div>
    <div class="exp-corre" aria-hidden="true"><span>Aula experimental grátis ${anilha} Aula experimental grátis ${anilha} Aula experimental grátis ${anilha} Aula experimental grátis ${anilha}</span></div>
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
      <fieldset><legend>Modalidade</legend>
        <div class="opcoes exp-mods tem-sel" data-iguais>${C.modalidades.map((m) => `<label><input type="radio" name="mod" value="${m.id}" required><span>${m.nome}</span></label>`).join('')}</div>
        ${listaCel('Modalidade', '[data-exp]', [['', 'Escolha a modalidade'], ...C.modalidades.map((m) => [m.id, m.nome])], 'mod')}
      </fieldset>
      <fieldset><legend>Unidade</legend>
        <div class="opcoes exp-uns tem-sel" data-iguais>${C.unidades.map((u) => `<label><input type="radio" name="un" value="${u.id}" required><span>${u.nome}</span></label>`).join('')}</div>
        ${listaCel('Unidade', '[data-exp]', [['', 'Escolha a unidade'], ...C.unidades.map((u) => [u.id, u.nome])], 'un')}
      </fieldset>
      <fieldset><legend>Professor</legend><div class="opcoes exp-profs" data-exp-profs><p class="dica">Escolha a modalidade e a unidade para ver quem dá a aula.</p></div></fieldset>
      <fieldset><legend>Dia</legend><div class="exp-dias" data-exp-dias><p class="dica">Escolha o professor para ver os dias.</p></div></fieldset>
      <fieldset><legend>Horário</legend><div class="exp-horas" data-exp-horas><p class="dica">Escolha o dia.</p></div></fieldset>
      <div class="form-grade">
        <label class="campo"><span>Nome</span><input name="nome" autocomplete="name" required></label>
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(19) 90000-0000" data-mascara required></label>
      </div>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e as <a href="#politicas" data-pol="aulas">regras de aulas e reservas</a>.</span></label>
      <button class="btn btn-lima" type="submit"><span>Enviar pelo WhatsApp</span>${I.whats}</button>
      <p class="form-msg" data-msg role="status"></p>
    </form>
  </div>
</section>`;

// ---------- depoimentos ----------
const secDepoimentos = `<section class="depoimentos" aria-labelledby="dep-tit">
  <div class="sec-in">
    ${cabecalho('Quem treina aqui', 'dep-tit', 'Gente que aparece. E volta.')}
    <ul class="dep-lista">
      ${C.depoimentos.map((d, i) => `<li class="dep" data-rev style="--d:${i * 80}ms">${I.aspas}<blockquote>${d.texto}</blockquote><p><b>${d.nome}</b>${d.sobre}</p></li>`).join('')}
    </ul>
  </div>
</section>`;

// ---------- Instagram (perfil fictício) ----------
const secInstagram = `<section class="insta" aria-labelledby="insta-tit">
  <div class="sec-in">
    <div class="insta-cab" data-rev>
      <div><p class="apoio">Instagram</p><h2 id="insta-tit">${M.instagramUser}</h2></div>
      ${btn(M.instagram, 'Seguir no Instagram', 'btn-linha', ' target="_blank" rel="noopener"')}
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
      <p>Não achou a sua? Pergunte no WhatsApp, a recepção responde.</p>
      ${btn(wa('Olá! Vim pelo site da Carga e tenho uma dúvida.'), 'Perguntar no WhatsApp', 'btn-linha', ' target="_blank" rel="noopener"')}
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
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(19) 90000-0000" data-mascara required></label>
        <label class="campo"><span>Unidade</span><select name="unidade" required><option value="">Escolha a unidade</option>${C.unidades.map((u) => `<option>${u.nome}</option>`).join('')}<option>Ainda não sei</option></select></label>
      </div>
      <label class="campo"><span>Assunto</span><select name="assunto" required><option value="">Escolha o assunto</option><option>Matrícula e planos</option><option>Black Friday</option><option>Horários e modalidades</option><option>Sou aluno e preciso de ajuda</option><option>Outro assunto</option></select></label>
      <fieldset class="opcoes-grupo"><legend>Prefere a resposta por</legend><div class="opcoes" data-iguais>
        <label><input type="radio" name="retorno" value="WhatsApp" checked><span>WhatsApp</span></label>
        <label><input type="radio" name="retorno" value="E-mail"><span>E-mail</span></label>
        <label><input type="radio" name="retorno" value="Telefone"><span>Telefone</span></label>
      </div></fieldset>
      <label class="campo"><span>Mensagem</span><textarea name="msg" rows="3" maxlength="400" placeholder="Ex.: quero treinar de manhã no Cambuí"></textarea><small class="contador" data-contador>0 de 400</small></label>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e autorizo o contato sobre este pedido.</span></label>
      <button class="btn btn-lima" type="submit"><span>Enviar pedido</span>${I.dir}</button>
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
        <div><h3>Horário</h3><ul class="rod-horario"><li>Segunda a sexta, das 5h às 23h</li><li>Sábado, das 8h às 18h</li><li>Domingo e feriados, das 8h às 14h</li></ul><p class="aberto" data-aberto></p></div>
      </div>
    </div>
    <div class="mapa-linha">
      <div class="map-box">
        <img src="assets/img/${MAPA}" alt="Mapa do ${SEDE.bairro}, em ${M.cidade}, com a localização da ${M.completo} ${SEDE.nome}" width="1240" height="760" loading="lazy">
        <span class="pin" style="left:68%" aria-hidden="true"></span>
        <div class="map-info"><b>${M.completo} ${SEDE.nome}</b><span>${endereco(SEDE)}, CEP ${SEDE.cep}</span><span>Segunda a sexta, das 5h às 23h. Sábado, das 8h às 18h</span>
          <div class="mbtns"><a href="https://www.openstreetmap.org/?mlat=${SEDE.lat}&mlon=${SEDE.lon}#map=17/${SEDE.lat}/${SEDE.lon}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a href="https://www.openstreetmap.org/directions?to=${SEDE.lat}%2C${SEDE.lon}" target="_blank" rel="noopener">${I.rota}Como chegar</a></div>
        </div>
        <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="onde">
        <h2>Onde atendemos</h2>
        <p>Três unidades em ${M.cidade}. No Carga Rede, o mesmo plano vale nas três.</p>
        <ul class="cidades" data-iguais>${C.unidades.map((u) => `<li><a href="#unidade-${u.id}">${u.nome}</a></li>`).join('')}</ul>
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
  <div class="ck-btns" data-iguais><button type="button" class="btn btn-lima" data-ck="todos"><span>Aceitar todos</span></button><button type="button" class="btn btn-linha" data-ck="essenciais"><span>Só os essenciais</span></button></div>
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
  marca: M.completo,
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
${secNumeros}
${secAcademia}
${secModalidades}
${secAulas}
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
<script type="application/json" id="carga-dados">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

// ---------- 404 (arquivo único, CSS dentro, links a partir da raiz) ----------
const pagina404 = `<!doctype html>
<html lang="pt-BR" data-tema="escuro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página não encontrada | ${M.completo}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
${fontes}
${T.head(`${PREFIXO}-tema`)}
<style>
:root { --fundo: #FFFFFF; --tinta: #000000; --texto: #2E3133; --lima: #A0E74B; --verde: #2F6B1E; --linha: rgba(0,0,0,.18); color-scheme: light; }
[data-tema="escuro"] { --fundo: #000000; --tinta: #FFFFFF; --texto: #C9CCC8; --verde: #A0E74B; --linha: rgba(255,255,255,.2); color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: var(--fundo); color: var(--texto); font: 400 17px/1.6 "Red Hat Text", Arial, sans-serif; text-align: center; overflow-x: hidden; }
main { max-width: 600px; }
.num { display: flex; align-items: center; justify-content: center; gap: .06em; font: italic 900 clamp(120px, 30vw, 220px)/.85 "Saira", "Arial Narrow", sans-serif; font-stretch: 68%; color: var(--tinta); }
.disco { width: .78em; height: .78em; animation: rola 3.2s cubic-bezier(.6, 0, .3, 1) infinite; }
@keyframes rola { 0%, 15% { rotate: 0deg; translate: 0 0; } 45% { translate: 0 -.08em; } 70%, 100% { rotate: 1turn; translate: 0 0; } }
h1 { font: italic 900 clamp(32px, 6vw, 48px)/1 "Saira", "Arial Narrow", sans-serif; font-stretch: 75%; text-transform: uppercase; color: var(--tinta); margin: 28px 0 12px; }
p { margin: 0 auto 28px; max-width: 44ch; }
.btns { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
a { display: inline-flex; align-items: center; justify-content: center; height: 52px; padding: 0 24px; border-radius: 4px; text-decoration: none; font-weight: 700; transition: translate .25s, background-color .25s; }
.a1 { background: var(--lima); color: #000; } .a2 { border: 2px solid var(--linha); color: var(--tinta); }
a:hover { translate: 0 -3px; }
@media (max-width: 480px) { .btns { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .disco { animation: none; } a { transition: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-label="404"><span>4</span><svg class="disco" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="none" stroke="#A0E74B" stroke-width="9"/><circle cx="24" cy="24" r="5.5" fill="currentColor"/><rect x="22.5" y="5" width="3" height="7" fill="#000" opacity=".35"/></svg><span>4</span></p>
  <h1>Essa série não existe.</h1>
  <p>O endereço mudou ou nunca esteve aqui. Volte ao início para ver os planos e a grade de aulas, ou chame a recepção no WhatsApp.</p>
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
