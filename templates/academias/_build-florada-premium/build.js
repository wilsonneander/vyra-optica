// Gera o Florada Premium (clube feminino de bem-estar, Florianópolis) em templates/academias/premium/florada-premium/.
// Uso: node templates/academias/_build-florada-premium/build.js
// Página única (index.html) contada como um dia no clube, mais a 404. Os dados que o navegador usa (modalidades,
// equipe, grade, roteiros do "Monte o seu dia" e galeria) vão num <script type="application/json"> lido pelo app.js.
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('./content');
const { I, flor, logo, favicon } = require('./icons');
const T = require('../../_comum/tema-florada');

const M = C.marca;
const S = C.sede;
const P = 'florada'; // prefixo das chaves do navegador: florada-tema, florada-cookies
const SAIDA = path.join(__dirname, '..', 'premium', 'florada-premium');
const COR_CLARO = '#FFFFFF';
const COR_ESCURO = '#1A0912';
const MAPA = 'mapa_lagoa.webp';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (msg) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(msg)}`;
const WA_PADRAO = wa(`Olá! Vim pelo site do ${M.completo} e quero saber mais.`);
const WA_EXPERIMENTAL = wa('Olá! Vim pelo site e gostaria de agendar uma aula experimental.');
const foto = (n) => `assets/img/fotos/${n}.webp`;
const MOD = Object.fromEntries(C.modalidades.map((m) => [m.id, m]));
const PROF = Object.fromEntries(C.equipe.map((p) => [p.id, p]));
const fontes = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Ibarra+Real+Nova:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap" rel="stylesheet">';

// ---------- peças comuns ----------
// botão da marca: o texto aparece duas vezes, letra por letra, para trocar numa onda no hover, enquanto o
// preenchimento amarelo nasce no ponto onde o mouse entra (o app.js mede esse ponto)
const letras = (txt) => [...txt].map((l, i) => `<span class="lt" style="--i:${i}">${l}</span>`).join('');
const btn = (href, txt, { cls = '', ic = 'seta', attrs = '', tag = 'a' } = {}) => {
  const dentro = `<span class="btn-petala" aria-hidden="true"></span><span class="sr">${txt}</span><span class="btn-txt" aria-hidden="true"><span>${letras(txt)}</span><span aria-hidden="true">${letras(txt)}</span></span>${ic ? I[ic] : ''}`;
  return tag === 'a'
    ? `<a class="btn ${cls}" href="${href}" data-magnetic${attrs}>${dentro}</a>`
    : `<button type="button" class="btn ${cls}" data-magnetic${attrs}>${dentro}</button>`;
};
// título com palavras que sobem uma a uma; *texto* vira itálico rosa
const palavras = (t) => {
  let ital = false, k = 0;
  return t.split(/\s+/).map((p) => {
    const abre = p.startsWith('*'), fecha = p.endsWith('*');
    if (abre) ital = true;
    const limpa = p.replace(/\*/g, '');
    const html = `<span class="pal${ital ? ' ital' : ''}" style="--k:${k++}"><span>${esc(limpa)}</span></span>`;
    if (fecha) ital = false;
    return html;
  }).join(' ');
};
const semMarca = (t) => t.replace(/\*/g, '');
const titulo = (t, id, tag = 'h2', cls = 'tit') => `<${tag} class="${cls}" id="${id}" aria-label="${esc(semMarca(t))}" data-tit><span aria-hidden="true">${palavras(t)}</span></${tag}>`;
const cab = (apoio, tit, id, texto = '', extra = '') => `<header class="sec-cab" data-r>
    <p class="apoio">${esc(apoio)}</p>
    ${titulo(tit, id)}
    ${texto ? `<p class="sec-texto">${esc(texto)}</p>` : ''}${extra}
  </header>`;
const img = (n, alt, w, h, extra = '') => `<img src="${foto(n)}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"${extra}>`;
// foto de fundo sangrada da seção, que anda mais devagar que a página (parallax)
const fundoFoto = (n) => `<div class="sec-fundo" data-parallax="-0.14" aria-hidden="true">${img(n, '', 1920, 1100)}</div>`;

// ---------- abertura, cortina e cursor ----------
const PETALA = 'M60 60C47 49 43 26 53 15C56 18 58 18.5 60 16C62 18.5 64 18 67 15C77 26 73 49 60 60Z';
const abertura = `<div class="abertura" id="abertura" aria-hidden="true">
  <svg class="ab-flor" viewBox="0 0 120 120">${[0, 72, 144, 216, 288].map((g, k) => `<path class="ab-petala" d="${PETALA}" style="--g:${g}deg;--k:${k}"/>`).join('')}<circle class="ab-miolo" cx="60" cy="60" r="9"/></svg>
  <p class="ab-nome">${[...'Florada'].map((l, k) => `<span style="--k:${k}">${l}</span>`).join('')}</p>
  <p class="ab-conta"><span data-ab-conta>0</span>%</p>
</div>`;
const cursor = '<div class="cursor" aria-hidden="true"><span class="cur-anel"><b class="cur-txt"></b></span><span class="cur-ponto"></span></div>';

// ---------- topo ----------
const NAV = [['seu-dia', 'Seu dia'], ['modalidades', 'Modalidades'], ['espacos', 'O clube'], ['planos', 'Planos'], ['equipe', 'Equipe']];
const topo = `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <div class="topo-in">
    <a class="logo" href="#capa" aria-label="${M.completo}, início">${logo()}</a>
    <nav class="nav" aria-label="Seções">${NAV.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')}</nav>
    ${btn('#agendar', 'Agendar aula', { cls: 'btn-topo', attrs: ' data-cursor="Agendar"' })}
    <button type="button" class="menu-btn" data-menu aria-expanded="false" aria-controls="menu-cel" aria-label="Abrir o menu">${I.menu}</button>
  </div>
</header>
<div class="menu-cel" id="menu-cel" hidden>
  <nav aria-label="Menu do celular">${NAV.map(([id, n]) => `<a href="#${id}">${n}</a>`).join('')}<a href="#pausa">Uma pausa</a><a href="#duvidas">Dúvidas</a><a href="#contato">Contato</a></nav>
  <div class="menu-pe">
    ${btn('#agendar', 'Agendar aula experimental', { cls: 'menu-cta' })}
    <div class="menu-tema"><span>Tema claro ou escuro</span>${T.capsula('tema-menu', 'claro', true)}</div>
  </div>
</div>
${T.capsula('tema-lado', 'claro')}`;

// ---------- capa: um dia no clube, da manhã ao fim da tarde, guiado pela rolagem ----------
const QUADROS = [
  ['capa-manha', '6h40', 'Ioga na beira da lagoa', 'Cinco alunas na postura da árvore na areia, de braços para cima, com a água ao fundo'],
  ['capa-tarde', '12h10', 'Nado na piscina externa', 'Aluna boiando de braços abertos na piscina azul, vista de cima'],
  ['capa-noite', '17h30', 'Dança no gramado', 'Silhuetas de alunas dançando de braços para cima no pôr do sol'],
];
const secCapa = `<section class="capa" id="capa" aria-labelledby="t-capa" data-capa>
  <div class="capa-palco">
    <div class="capa-janela" data-cursor="Role">
      ${QUADROS.map(([n, , , alt], k) => `<picture class="capa-quadro" style="--k:${k}"><source media="(max-width: 700px)" srcset="${foto(`${n}-cel`)}" width="900" height="1500"><img src="${foto(n)}" alt="${esc(alt)}" width="1920" height="1080"${k ? ' loading="lazy"' : ' fetchpriority="high"'} draggable="false"></picture>`).join('')}
      <span class="capa-veu" aria-hidden="true"></span>
    </div>
    <canvas class="petalas" data-petalas aria-hidden="true"></canvas>
    <div class="capa-txt">
      <p class="capa-apoio">Clube feminino de bem-estar na Lagoa da Conceição</p>
      <h1 class="capa-tit" id="t-capa"><span class="l1">Seu tempo</span> <span class="l2">de <em>florescer.</em></span></h1>
    </div>
    <ul class="capa-dia" aria-label="Um dia no clube">${QUADROS.map(([, h, t], k) => `<li style="--k:${k}"><b>${h}</b><span>${t}</span></li>`).join('')}</ul>
    <svg class="capa-sol" viewBox="0 0 200 60" aria-hidden="true"><path d="M8 56A92 92 0 0 1 192 56" fill="none"/><circle r="5" cx="8" cy="56"/></svg>
    <div class="capa-btns">
      ${btn('#agendar', 'Agendar aula experimental', { attrs: ' data-cursor="Agendar"' })}
      ${btn('#seu-dia', 'Montar o meu dia', { cls: 'btn-claro', ic: 'baixo', attrs: ' data-cursor="Montar"' })}
    </div>
  </div>
</section>`;

// ---------- manifesto: as palavras ganham cor com a rolagem, e os números do clube ----------
const MANIFESTO = 'Um clube só de mulheres, com o céu como teto. Aqui o treino respira: ioga com a lagoa na frente, pilates com quem entende de corpo, dança na grama, água morna, calor da sauna e comida de verdade. Sem pressa, sem espelho por todo lado, sem cobrança. Só o seu tempo.';
// três fotos em volta do texto, em alturas diferentes, que andam em velocidades diferentes na rolagem
const MANIF_FOTOS = [
  ['manif-deck', 'Aluna alongando a perna no deck, de frente para o mar'],
  ['manif-dupla', 'Duas alunas em postura de guerreira no gramado'],
  ['manif-estudio', 'Aluna fazendo agachamento no estúdio com luz natural'],
];
const secManifesto = `<section class="sec manifesto" id="manifesto" aria-labelledby="t-manifesto">
  <div class="sec-in">
    <div class="manif-grade">
      ${MANIF_FOTOS.map(([n, alt], k) => `<figure class="manif-foto mf-${k}" data-parallax="${[0.18, -0.12, 0.08][k]}">${img(n, alt, 900, 1200, ' data-mascara')}</figure>`).join('')}
      <div class="manif-centro">
        <p class="apoio" data-r>Desde ${M.desde}, na Lagoa da Conceição</p>
        <h2 class="manif-txt" id="t-manifesto" aria-label="${esc(MANIFESTO)}" data-manifesto><span aria-hidden="true">${MANIFESTO.split(' ').map((p) => `<span class="mw">${esc(p)}</span>`).join(' ')}</span></h2>
      </div>
    </div>
    <ul class="numeros">${C.numeros.map((n, k) => `<li data-r style="--d:${k}"><b><span data-conta-ate="${n.valor}">${n.valor.toLocaleString('pt-BR')}</span>${n.fim}</b><span>${esc(n.texto)}</span></li>`).join('')}</ul>
  </div>
</section>`;

// ---------- Monte o seu dia: a experiência dentro do site ----------
// 06:40 vira 6h40 e 18:00 vira 18h
const hora = (h) => { const [a, b] = h.split(':'); return `${+a}h${b === '00' ? '' : b}`; };
const passoHtml = (p) => {
  const m = MOD[p.mod];
  return `<li class="passo" data-passo data-mod="${m.id}" data-hora="${p.hora}" data-foto="${foto(m.foto)}" tabindex="0"><time>${hora(p.hora)}</time><div><h4>${esc(p.titulo)}</h4><p>${esc(p.texto)}</p><span class="passo-lugar">${esc(m.nome)} ${esc(m.lugar)}</span></div></li>`;
};
const D0 = C.dias[0];
const secDia = `<section class="sec dia com-foto" id="seu-dia" aria-labelledby="t-dia">
  ${fundoFoto('dia-fundo')}
  <div class="sec-in">
    ${cab('Experimente antes de vir', 'Monte o seu *dia* no clube.', 't-dia', 'Escolha como você quer se sentir hoje. A gente desenha um roteiro pelo clube, da primeira aula ao último chá.')}
    <div class="dia-grade">
      <div class="dia-escolha" role="radiogroup" aria-label="Como você quer se sentir hoje?" data-r>
        <p class="dia-pergunta">Como você quer se sentir hoje?</p>
        ${C.dias.map((d, k) => `<button type="button" role="radio" class="dia-op" data-dia="${d.id}" aria-checked="${k === 0}" data-cursor="Escolher">${esc(d.nome)}</button>`).join('')}
      </div>
      <div class="dia-ceu" data-ceu data-r aria-hidden="true">
        <img class="dia-foto" data-ceu-foto src="${foto(MOD[D0.passos[0].mod].foto)}" alt="" width="900" height="1350" loading="lazy">
        <svg class="dia-arco" viewBox="0 0 400 200"><path d="M20 190A180 180 0 0 1 380 190" fill="none"/><circle data-ceu-sol r="11" cx="20" cy="190"/></svg>
        <p class="dia-hora" data-ceu-hora>${hora(D0.passos[0].hora)}</p>
      </div>
      <div class="dia-roteiro" data-r>
        <p class="dia-frase" data-dia-frase aria-live="polite">${esc(D0.frase)}</p>
        <ol class="passos" data-passos>${D0.passos.map(passoHtml).join('')}</ol>
        ${btn('#agendar', 'Quero viver este dia', { attrs: ` data-dia-agendar data-cursor="Agendar"` })}
      </div>
    </div>
  </div>
</section>`;

// ---------- modalidades por segmento: faixa de fotos que se abre (acordeão horizontal) ----------
const modHtml = (m, k) => {
  const p = PROF[m.prof];
  return `<article class="mod${k === 0 ? ' aberta' : ''}" data-mod-card="${m.id}" data-seg="${m.seg}" style="--k:${k}">
    <button type="button" class="mod-cab" aria-expanded="${k === 0}" aria-controls="mod-${m.id}" data-cursor="Abrir">
      ${img(m.foto, `${m.nome} ${m.lugar}`, 900, 1350, ' draggable="false"')}
      <span class="mod-nome"><b>${esc(m.nome)}</b><small>${esc(m.lugar)}</small></span>
    </button>
    <div class="mod-info" id="mod-${m.id}">
      <p class="mod-texto">${esc(m.texto)}</p>
      <ul class="mod-inclui">${m.inclui.map((x) => `<li>${I.check}${esc(x)}</li>`).join('')}</ul>
      <dl class="mod-dados">
        <div><dt>Duração</dt><dd>${m.duracao}</dd></div>
        <div><dt>Aula avulsa</dt><dd>a partir de ${m.valor}</dd></div>
        <div><dt>Com</dt><dd>${esc(p.nome)}</dd></div>
      </dl>
      <ul class="mod-horas">${m.horarios.map(([d, h]) => `<li><span>${d}</span><span>${h}</span></li>`).join('')}</ul>
      ${m.cuidado ? `<p class="mod-cuidado">${esc(m.cuidado)}</p>` : ''}
      ${btn('#agendar', 'Agendar experimental', { cls: 'btn-claro btn-p', attrs: ` data-agendar="${m.id}" data-cursor="Agendar"` })}
    </div>
  </article>`;
};
const secModalidades = `<section class="sec mods-sec" id="modalidades" aria-labelledby="t-modalidades">
  <div class="sec-in">
    ${cab('Seis jeitos de cuidar do corpo', 'Movimento, *água* e cuidado.', 't-modalidades', 'Escolha um segmento e abra cada modalidade para ver o que está incluído, quanto tempo dura, os horários e o valor da aula avulsa. No plano, tudo fica mais leve.', `
    <div class="filtro" role="tablist" aria-label="Segmentos">
      <button type="button" role="tab" aria-selected="true" data-seg-ir="todos">Todas</button>
      ${C.segmentos.map((s) => `<button type="button" role="tab" aria-selected="false" data-seg-ir="${s.id}">${s.nome}</button>`).join('')}
    </div>`)}
    <div class="mods" data-mods>${C.modalidades.map(modHtml).join('')}</div>
  </div>
</section>`;

// ---------- o clube: carrossel dos espaços ----------
const secEspacos = `<section class="sec espacos" id="espacos" aria-labelledby="t-espacos">
  <div class="sec-in">
    ${cab('Dentro e fora', 'Um clube aberto *para o céu.*', 't-espacos', 'Seis mil metros quadrados entre deck, gramado, piscina e estúdios com luz do dia.')}
  </div>
  <div class="carrossel" data-carrossel aria-roledescription="carrossel" aria-label="Espaços do clube" data-cursor="Arrastar">
    <div class="car-trilho" data-car-trilho>
      ${C.espacos.map((e, k) => `<figure class="car-slide" role="group" aria-roledescription="slide" aria-label="${esc(e.titulo)}" data-slide="${k}">
        <div class="car-foto">${img(e.foto, `${e.titulo}: ${e.texto}`, 1400, 940, ' draggable="false"')}</div>
        <figcaption><b>${esc(e.titulo)}</b><span>${esc(e.texto)}</span></figcaption>
      </figure>`).join('')}
    </div>
    <div class="car-ctrl">
      <button type="button" class="car-seta" data-car-ant aria-label="Espaço anterior" data-magnetic>${I.esq}</button>
      <div class="car-barras" role="group" aria-label="Escolher espaço">${C.espacos.map((e, k) => `<button type="button" data-car-ir="${k}" aria-label="${esc(e.titulo)}"${k === 0 ? ' aria-current="true"' : ''}><i></i></button>`).join('')}</div>
      <button type="button" class="car-seta" data-car-prox aria-label="Próximo espaço" data-magnetic>${I.dir}</button>
    </div>
  </div>
</section>`;

// ---------- uma pausa de um minuto: respirar com a flor ----------
const secPausa = `<section class="sec pausa escura com-foto" id="pausa" aria-labelledby="t-pausa">
  ${fundoFoto('pausa-fundo')}
  <div class="sec-in pausa-in">
    <div class="pausa-txt" data-r>
      <p class="apoio">Antes de seguir</p>
      ${titulo('Uma pausa de *um minuto.*', 't-pausa')}
      <p class="sec-texto">Respire com a flor. Inspire enquanto ela abre, segure, e solte o ar enquanto ela fecha. Quatro ciclos, e você volta para a página mais leve.</p>
      ${btn('', 'Começar a pausa', { tag: 'button', ic: 'play', cls: 'btn-claro', attrs: ' data-pausa-btn data-cursor="Respirar"' })}
      <p class="pausa-estado" data-pausa-estado aria-live="polite">Pronta quando você quiser.</p>
    </div>
    <div class="pausa-flor" data-pausa-flor data-r aria-hidden="true">
      <svg viewBox="0 0 240 240">
        <circle class="pf-anel" cx="120" cy="120" r="112"/><circle class="pf-tempo" data-pausa-tempo cx="120" cy="120" r="112"/>
        <g class="pf-petalas">${[0, 72, 144, 216, 288].map((g) => `<path class="pf-petala" style="--g:${g}deg" d="M120 120C100 102 94 64 110 44C114 50 117 51 120 46C123 51 126 50 130 44C146 64 140 102 120 120Z"/>`).join('')}</g>
        <circle class="pf-miolo" cx="120" cy="120" r="13"/>
      </svg>
      <p class="pf-fase" data-pausa-fase></p>
    </div>
  </div>
</section>`;

// ---------- planos, pagamento e cancelamento ----------
const secPlanos = `<section class="sec planos" id="planos" aria-labelledby="t-planos">
  <div class="sec-in">
    ${cab('Planos', 'Escolha o seu *ritmo.*', 't-planos', 'Todos os planos incluem a avaliação de entrada, o questionário de saúde e acesso ao gramado e ao deck nos horários livres.', `
    <div class="periodo" role="radiogroup" aria-label="Forma do plano">
      <button type="button" role="radio" aria-checked="true" data-periodo="anual">Plano anual</button>
      <button type="button" role="radio" aria-checked="false" data-periodo="mensal">Plano mensal</button>
    </div>`)}
    <div class="pl-corpo">
    <figure class="pl-foto" data-r>${img('planos-turma', 'Turma de alunas fazendo exercício no solo, sobre tapetes rosa', 900, 1200, ' data-mascara')}<figcaption>Aula de solo, sábado às 9h</figcaption></figure>
    <ul class="pl-lista">${C.planos.map((p, k) => `<li class="plano${p.destaque ? ' destaque' : ''}" data-r style="--d:${k}">
      <div class="pl-nome"><h3>${esc(p.nome)}</h3>${p.destaque ? '<p class="pl-selo">O mais escolhido</p>' : ''}<p>${esc(p.frase)}</p></div>
      <ul class="pl-itens">${p.itens.map((x) => `<li>${I.folha}${esc(x)}</li>`).join('')}</ul>
      <div class="pl-preco"><p><small>R$</small><b data-preco data-anual="${p.anual}" data-mensal="${p.mensal}">${p.anual}</b><small>por mês</small></p><p class="pl-obs" data-preco-obs>no plano anual</p>
        ${btn(wa(`Olá! Vim pelo site e quero o plano ${p.nome} do ${M.completo}.`), `Quero o ${p.nome}`, { cls: p.destaque ? 'btn-amarelo' : '', attrs: ' target="_blank" rel="noopener" data-cursor="WhatsApp"' })}</div>
    </li>`).join('')}</ul>
    </div>
    <div class="condicoes" data-r>
      <div><h3>Formas de pagamento</h3><ul>${C.condicoes.pagamento.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div><h3>Cancelamento e congelamento</h3><ul>${C.condicoes.cancelamento.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><a class="link-seta" href="#politicas">Ler as políticas do clube${I.seta}</a></div>
    </div>
  </div>
</section>`;

// ---------- faixa de foto entre os planos e a equipe: um respiro com uma frase ----------
const secFaixa = `<section class="faixa-foto" aria-label="O clube ao ar livre">
  ${fundoFoto('faixa-parque')}
  <div class="sec-in"><p class="faixa-frase" data-r>Treinar com o céu em cima <em>muda o humor do dia.</em></p></div>
</section>`;

// ---------- equipe: leque de retratos que se abre com a rolagem ----------
const secEquipe = `<section class="sec equipe" id="equipe" aria-labelledby="t-equipe">
  <div class="sec-in">
    ${cab('Equipe', 'Mulheres que cuidam de *mulheres.*', 't-equipe', 'Passe o mouse ou toque em cada retrato para conhecer a professora, a formação e as especialidades.')}
    <div class="leque-area">
      <ul class="leque" data-leque>${C.equipe.map((p, k) => `<li class="carta${k === 0 ? ' ativa' : ''}" style="--i:${k - (C.equipe.length - 1) / 2}" data-carta="${p.id}">
        <button type="button" aria-pressed="${k === 0}" aria-label="${esc(p.nome)}, ${esc(p.funcao)}" data-cursor="Conhecer">${img(p.foto, `Retrato de ${p.nome}`, 900, 1200, ' draggable="false"')}</button>
        <div class="carta-info"><h3>${esc(p.nome)}</h3><p class="carta-funcao">${esc(p.funcao)}</p><p class="carta-reg">${esc(p.registro)}</p><p class="carta-espec">${p.espec.map(esc).join(', ')}</p>
          <a class="link-seta" href="#agendar" data-agendar="${p.mods[0]}" data-prof="${p.id}">Agendar com ${esc(p.nome.split(' ')[0])}${I.seta}</a></div>
      </li>`).join('')}</ul>
      <div class="leque-painel" data-leque-painel aria-live="polite"></div>
    </div>
  </div>
</section>`;

// ---------- galeria por categoria ----------
const secGaleria = `<section class="sec galeria" id="galeria" aria-labelledby="t-galeria">
  <div class="sec-in">
    ${cab('Galeria', 'O clube em *fotos.*', 't-galeria', '', `
    <div class="filtro" role="tablist" aria-label="Categorias da galeria">
      <button type="button" role="tab" aria-selected="true" data-cat-ir="todas">Todas</button>
      ${C.galeriaCats.map((c) => `<button type="button" role="tab" aria-selected="false" data-cat-ir="${c.id}">${c.nome}</button>`).join('')}
    </div>`)}
    <ul class="gal-grade" data-gal>${C.galeria.map((g, k) => `<li data-cat="${g.cat}"${g.alto ? ' class="alto"' : ''}><button type="button" data-gal-abre="${k}" data-cursor="Ver" aria-label="Ampliar: ${esc(g.alt)}">${img(g.foto, g.alt, g.alto ? 900 : 1400, g.alto ? 1200 : 940, ' data-mascara')}</button></li>`).join('')}</ul>
  </div>
</section>`;

// ---------- depoimentos: duas faixas que correm em sentidos opostos ----------
const citacao = (d) => `<figure class="cita"><blockquote>${esc(d.texto)}</blockquote><figcaption><b>${esc(d.nome)}</b>, ${esc(d.info)}</figcaption></figure>`;
const faixa = (lista, cls) => `<div class="faixa ${cls}"><div class="faixa-trilho">${lista.map(citacao).join('')}<div class="faixa-copia" aria-hidden="true">${lista.map(citacao).join('')}</div></div></div>`;
const secDepoimentos = `<section class="sec depo escura com-foto" id="depoimentos" aria-labelledby="t-depo">
  ${fundoFoto('depo-fundo')}
  <div class="sec-in">${cab('Quem treina aqui', 'Contado por *elas.*', 't-depo')}</div>
  <div class="faixas" data-r>${faixa(C.depoimentos.slice(0, 3), 'f-ida')}${faixa(C.depoimentos.slice(3), 'f-volta')}</div>
</section>`;

// ---------- agendamento: modalidade, professora, dia e horário, fecha no WhatsApp ----------
const consentimento = (id) => `<label class="consente"><input type="checkbox" name="consente" required id="${id}"><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e autorizo o contato do clube sobre este pedido.</span></label>`;
const secAgendar = `<section class="sec agendar escura" id="agendar" aria-labelledby="t-agendar">
  <div class="ag-fundo" data-ag-fundo>${img('agenda-fundo', '', 1920, 1100, ' aria-hidden="true"')}</div>
  <div class="sec-in ag-in">
    <form class="ag-form form" data-agenda novalidate data-r>
      <p class="apoio">Aula experimental grátis</p>
      ${titulo('Venha *sentir* o clube.', 't-agendar')}
      <p class="sec-texto">Uma aula grátis por modalidade. Escolha e a recepção confirma pelo WhatsApp.</p>
      <div class="campos2">
        <label class="campo"><span>Modalidade</span><select name="mod" required data-ag-mod>${C.modalidades.map((m) => `<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</select></label>
        <label class="campo"><span>Professora</span><select name="prof" data-ag-prof></select></label>
      </div>
      <fieldset class="ag-dias"><legend>Dia</legend><div class="ag-lista" data-ag-dias data-iguais></div></fieldset>
      <fieldset class="ag-horas"><legend>Horário</legend><div class="ag-lista" data-ag-horas data-iguais><p class="ag-vazio">Escolha um dia.</p></div></fieldset>
      <div class="campos2">
        <label class="campo"><span>Seu nome</span><input name="nome" autocomplete="name" required maxlength="80"></label>
        <label class="campo"><span>WhatsApp</span><input name="tel" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" placeholder="(48) 90000-0000"></label>
      </div>
      ${consentimento('ag-consente')}
      ${btn('', 'Pedir pelo WhatsApp', { tag: 'button', ic: 'whats', cls: 'btn-amarelo', attrs: ' data-ag-enviar' }).replace('type="button"', 'type="submit"')}
      <p class="form-msg" data-msg role="alert"></p>
    </form>
  </div>
</section>`;

// ---------- dúvidas e políticas do clube ----------
const secDuvidas = `<section class="sec duvidas" id="duvidas" aria-labelledby="t-duvidas">
  <div class="sec-in duv-in">
    <figure class="duv-foto" data-r>${img('duvidas', 'Aluna de roupa rosa alongando os braços na varanda, de frente para o mar', 900, 1200, ' data-mascara')}</figure>
    <div class="duv-txt">
      ${cab('Dúvidas', 'Tudo o que você *quer saber.*', 't-duvidas')}
      <div class="faq" data-r>${C.faq.map(([q, r]) => `<details><summary>${esc(q)}${I.mais}</summary><p>${esc(r)}</p></details>`).join('')}</div>
      <div class="politicas" id="politicas" data-r>
        <h3>Políticas do clube</h3>
        <div class="pol-abas" role="tablist" aria-label="Políticas">${C.politicas.map((p, k) => `<button type="button" role="tab" id="pa-${k}" aria-controls="pp-${k}" aria-selected="${k === 0}"${p.destaque ? ' class="pol-destaque"' : ''}>${esc(p.titulo)}</button>`).join('')}</div>
        ${C.politicas.map((p, k) => `<div class="pol-painel${p.destaque ? ' pol-destaque' : ''}" role="tabpanel" id="pp-${k}" aria-labelledby="pa-${k}"${k ? ' hidden' : ''}>${p.destaque ? '<p class="pol-aviso">Leia com atenção antes da primeira aula.</p>' : ''}<ul>${p.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
      </div>
    </div>
  </div>
</section>`;

// ---------- Instagram ----------
const secInsta = `<section class="sec insta" id="instagram" aria-labelledby="t-insta">
  <div class="sec-in">
    <div class="insta-cab" data-r><p class="apoio">No Instagram</p><h2 class="tit" id="t-insta"><a href="${M.instagram}" target="_blank" rel="noopener">${M.instagramUser}</a></h2>${btn(M.instagram, 'Seguir no Instagram', { cls: 'btn-linha', ic: 'insta', attrs: ' target="_blank" rel="noopener"' })}</div>
    <ul class="insta-grade">${C.instagram.map((p, k) => `<li data-r style="--d:${k}"><a href="${M.instagram}" target="_blank" rel="noopener" data-cursor="Abrir">${img(p.foto, p.texto, 720, 720)}<span>${esc(p.texto)}</span></a></li>`).join('')}</ul>
  </div>
</section>`;

// ---------- contato ----------
const secContato = `<section class="sec contato" id="contato" aria-labelledby="t-contato">
  <div class="sec-in ct-in">
    <figure class="ct-foto" data-r>${img('contato-foto', 'Aluna em equilíbrio com a perna estendida para o alto, no jardim', 900, 1200, ' data-mascara')}</figure>
    <div class="ct-txt">
      ${cab('Contato', 'Fale com a *recepção.*', 't-contato', 'Conte o que você procura. A gente responde no mesmo dia, de segunda a sábado.')}
      <ul class="ct-lista" data-r>
        <li>${I.whats}<a href="${WA_PADRAO}" target="_blank" rel="noopener">${M.whatsappTexto}</a></li>
        <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
        <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
        <li>${I.pino}<span>${S.rua}, ${S.bairro}, ${M.cidade}, ${M.uf}</span></li>
        <li>${I.relogio}<span>${S.horario}</span></li>
      </ul>
    </div>
    <form class="form ct-form" data-contato novalidate data-r>
      <div class="campos2">
        <label class="campo"><span>Nome</span><input name="nome" autocomplete="name" required maxlength="80"></label>
        <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required maxlength="120"></label>
      </div>
      <div class="campos2">
        <label class="campo"><span>Telefone</span><input name="tel" type="tel" autocomplete="tel" inputmode="tel" maxlength="20"></label>
        <label class="campo"><span>Assunto</span><select name="assunto"><option>Matrícula e planos</option><option>Aula experimental</option><option>Consulta de nutrição</option><option>Outro assunto</option></select></label>
      </div>
      <label class="campo"><span>Mensagem</span><textarea name="msg" rows="4" required maxlength="1000"></textarea></label>
      ${consentimento('ct-consente')}
      ${btn('', 'Enviar mensagem', { tag: 'button' }).replace('type="button"', 'type="submit"')}
      <p class="form-msg" data-msg role="alert"></p>
    </form>
  </div>
</section>`;

// ---------- rodapé, WhatsApp, cookies e janelas ----------
const creditos = JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'creditos.json'), 'utf8'));
const rodape = `<footer class="rodape escura">
  <div class="rod-palco" data-rod>
    ${img('rodape-ipe', 'Copa de ipê-rosa florido contra o céu azul', 1920, 1100, ' aria-hidden="true"')}
    <p class="rod-gigante" aria-hidden="true"><span>Flor</span><span>ada</span></p>
  </div>
  <div class="rod-in">
    <div class="rod-topo">
      <div class="rod-marca">
        <a class="logo" href="#capa" aria-label="${M.completo}, início">${logo()}</a>
        <p>${esc(M.slogan)} Clube feminino de ioga, pilates, dança ao ar livre, natação, saunas e nutrição.</p>
        <div class="redes">
          <a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram ${M.instagramUser}">${I.insta}</a>
          <a href="${M.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${I.facebook}</a>
          <a href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whats}</a>
        </div>
      </div>
      <div class="rod-cols">
        <div><h3>Clube</h3><ul>${NAV.map(([id, n]) => `<li><a href="#${id}">${n}</a></li>`).join('')}<li><a href="#galeria">Galeria</a></li></ul></div>
        <div><h3>Modalidades</h3><ul>${C.modalidades.map((m) => `<li><a href="#modalidades" data-abre-mod="${m.id}">${esc(m.nome)}</a></li>`).join('')}</ul></div>
        <div><h3>Contato</h3><ul>
          <li><a href="${WA_PADRAO}" target="_blank" rel="noopener">${M.whatsappTexto}</a></li>
          <li><a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
          <li><a href="mailto:${M.email}">${M.email}</a></li>
        </ul><p class="aberto" data-aberto></p></div>
      </div>
    </div>
    <div class="mapa-linha">
      <div class="map-box">
        <img src="assets/img/${MAPA}" alt="Mapa da ${S.bairro}, em ${M.cidade}, com a localização do ${M.completo}" width="1240" height="760" loading="lazy">
        <span class="pin" style="left:68%" aria-hidden="true"></span>
        <div class="map-info"><b>${M.completo}</b><span>${S.rua}, ${S.bairro}, ${M.cidade}, ${M.uf}, CEP ${S.cep}</span><span>${S.horario}</span>
          <div class="mbtns"><a href="https://www.openstreetmap.org/?mlat=${S.lat}&mlon=${S.lon}#map=17/${S.lat}/${S.lon}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a href="https://www.openstreetmap.org/directions?to=${S.lat}%2C${S.lon}" target="_blank" rel="noopener">${I.rota}Como chegar</a></div>
        </div>
        <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="onde">
        <h2>Onde atendemos</h2>
        <p>Uma sede só, de frente para a lagoa. As alunas vêm destes bairros, quase todas em menos de 20 minutos.</p>
        <ul class="cidades">${C.bairros.map((b) => `<li>${b}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="rod-legal">
      <p><b>${M.razao}</b>, CNPJ ${M.cnpj}. Responsável técnica: ${M.responsavel}.<br>${S.rua}, ${S.bairro}, ${M.cidade}, ${M.uf}, CEP ${S.cep}. ${M.telefone}. ${M.email}.</p>
      <ul class="rod-links">
        <li><button type="button" class="link" data-legal="uso">Termos de uso</button></li>
        <li><button type="button" class="link" data-legal="privacidade">Política de privacidade</button></li>
        <li><a class="link" href="#politicas">Políticas do clube</a></li>
        <li><button type="button" class="link" data-cookies>Preferências de cookies</button></li>
      </ul>
      <p>© 2026 ${M.completo}. Modelo de site com marca, pessoas, preços e relatos fictícios.</p>
      <details class="creditos"><summary>Créditos das imagens</summary><ul>${creditos.map((c) => `<li><a href="${c.url}" target="_blank" rel="noopener">${esc(c.autor)}</a>, ${c.fonte}</li>`).join('')}<li>Mapa: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a></li></ul></details>
    </div>
  </div>
</footer>
<a class="whats-flutua" href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp" data-magnetic>${I.whats}<span>WhatsApp</span></a>
<div class="cookies" id="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Guardamos no seu navegador só o tema e esta escolha. A medição de visitas liga apenas se você aceitar. <button type="button" class="link" data-legal="privacidade">Saiba mais</button></p>
  <div class="ck-btns">${btn('', 'Aceitar todos', { tag: 'button', ic: '', cls: 'btn-p', attrs: ' data-ck="todos"' })}${btn('', 'Só os essenciais', { tag: 'button', ic: '', cls: 'btn-p btn-linha', attrs: ' data-ck="essenciais"' })}</div>
</div>
<div class="toast" data-toast role="status" aria-live="polite"></div>`;

const LEGAIS = {
  uso: ['Termos de uso', `
    <p>Ao usar este site, você concorda com estes termos. O site do ${M.completo} apresenta o clube, as modalidades e os planos, e serve para pedir a aula experimental e falar com a recepção.</p>
    <h3>Preços e condições</h3><p>Preços e planos valem nas condições informadas e podem mudar para novas matrículas. O que vale para cada aluna é o contrato assinado.</p>
    <h3>Aula experimental</h3><p>Uma aula grátis por modalidade e por pessoa, confirmada pela recepção. É preciso responder ao questionário de saúde antes de começar.</p>
    <h3>Monte o seu dia e a pausa</h3><p>O roteiro e a respiração guiada são sugestões para conhecer o clube. Não substituem orientação médica, de fisioterapia ou de nutrição.</p>
    <h3>Propriedade</h3><p>Textos, marca e imagens pertencem ao clube ou aos autores indicados nos créditos.</p>`],
  privacidade: ['Política de privacidade', `
    <p>A ${M.razao}, CNPJ ${M.cnpj}, é a controladora dos dados enviados por este site e os trata conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
    <h3>Dados que coletamos</h3><p>Nome, e-mail, telefone, a mensagem do formulário de contato e a aula escolhida no agendamento.</p>
    <h3>Para que usamos</h3><p>Só para responder ao seu pedido e confirmar a aula. Não vendemos nem compartilhamos dados para publicidade.</p>
    <h3>Dados de saúde</h3><p>O questionário de saúde é preenchido na recepção, guardado com acesso restrito às professoras e usado só para a sua segurança nas aulas.</p>
    <h3>Seus direitos</h3><p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e retirar o consentimento, pelo e-mail ${M.email}.</p>
    <h3>Cookies e armazenamento</h3><p>O site guarda no seu navegador a escolha de cookies (${P}-cookies), o tema (${P}-tema) e, só nesta visita, se a abertura já foi vista. A medição de visitas só liga depois de "Aceitar todos". Não usamos cookies de publicidade. Mude a escolha em "Preferências de cookies", no rodapé.</p>`],
};
const janelas = `${Object.entries(LEGAIS).map(([id, [tit, corpo]]) => `<dialog class="janela jan-legal" data-jan-legal="${id}" aria-labelledby="jl-${id}">
  <div class="jan-in"><button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button><h2 id="jl-${id}">${tit}</h2><div class="jan-texto">${corpo}</div></div>
</dialog>`).join('\n')}
<dialog class="janela jan-foto" data-jan-foto aria-label="Foto ampliada">
  <button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button>
  <button type="button" class="jf-seta jf-ant" data-jf-ant aria-label="Foto anterior">${I.esq}</button>
  <figure><img data-jf-img src="" alt=""><figcaption data-jf-leg></figcaption></figure>
  <button type="button" class="jf-seta jf-prox" data-jf-prox aria-label="Próxima foto">${I.dir}</button>
</dialog>`;

// ---------- dados para o navegador ----------
const dados = {
  prefixo: P, whatsapp: M.whatsapp, completo: M.completo,
  modalidades: C.modalidades.map(({ id, nome, foto: f, prof, seg }) => ({ id, nome, foto: foto(f), prof, seg })),
  equipe: C.equipe.map(({ id, nome, mods }) => ({ id, nome, mods })),
  grade: C.grade, dias: C.dias,
  galeria: C.galeria.map((g) => ({ src: foto(g.foto), alt: g.alt, alto: !!g.alto })),
  icones: { play: I.play, pausa: I.pausa, menu: I.menu, fechar: I.fechar },
};

// ---------- SEO ----------
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'ExerciseGym', '@id': `${M.dominio}/#clube`, name: M.completo, url: `${M.dominio}/`, logo: `${M.dominio}/assets/img/favicon.svg`, image: `${M.dominio}/${foto('capa-manha')}`, telephone: M.telefoneLink, email: M.email, priceRange: `A partir de R$ ${C.planos[0].anual}`, sameAs: [M.instagram, M.facebook],
      address: { '@type': 'PostalAddress', streetAddress: S.rua, addressLocality: M.cidade, addressRegion: M.uf, postalCode: S.cep, addressCountry: 'BR' },
      geo: { '@type': 'GeoCoordinates', latitude: S.lat, longitude: S.lon },
      openingHoursSpecification: [
        { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '06:00', closes: '22:00' },
        { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '07:00', closes: '18:00' },
        { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '08:00', closes: '13:00' },
      ] },
    { '@type': 'FAQPage', mainEntity: C.faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) },
  ],
};

const DESCRICAO = 'Clube feminino de bem-estar na Lagoa da Conceição, em Florianópolis: ioga no deck, pilates, dança ao ar livre, natação em piscina aquecida, saunas e nutrição. Agende a aula experimental grátis.';
const index = `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${M.completo} | Ioga, pilates, dança, natação e saunas em Florianópolis</title>
<meta name="description" content="${DESCRICAO}">
<meta name="theme-color" content="${COR_CLARO}">
<link rel="canonical" href="${M.dominio}/">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:title" content="${M.completo}"><meta property="og:description" content="${DESCRICAO}"><meta property="og:image" content="${M.dominio}/${foto('capa-manha')}"><meta property="og:url" content="${M.dominio}/">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="${foto('capa-manha')}" media="(min-width: 701px)"><link rel="preload" as="image" href="${foto('capa-manha-cel')}" media="(max-width: 700px)">
${fontes}
<link rel="stylesheet" href="assets/style.css">
${T.head(`${P}-tema`)}
<script>try{if(sessionStorage.getItem("${P}-abertura"))document.documentElement.classList.add("sem-abertura")}catch(e){}</script>
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
<script src="assets/app.js" defer></script>
</head>
<body>
${abertura}
${cursor}
${topo}
<main id="conteudo">
${secCapa}
${secManifesto}
${secDia}
${secModalidades}
${secEspacos}
${secPausa}
${secPlanos}
${secFaixa}
${secEquipe}
${secGaleria}
${secDepoimentos}
${secDuvidas}
${secAgendar}
${secInsta}
${secContato}
</main>
${rodape}
${janelas}
<script type="application/json" id="dados">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;

// ---------- 404: arquivo único com o CSS dentro, links a partir da raiz ----------
// o zero é uma flor de ipê que gira devagar, e uma pétala solta cai no lugar
const pagina404 = `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página não encontrada | ${M.completo}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
${fontes}
${T.head(`${P}-tema`)}
<style>
:root { --fundo: #FCEEF2; --tinta: #4A0F2C; --texto: #6B4458; --rosa: #D94F82; --amarelo: #F2C230; --btn: #6E1840; --sobre-btn: #FFFFFF; --linha: rgba(74,15,44,.25); color-scheme: light; }
[data-tema="escuro"] { --fundo: #1A0912; --tinta: #FFE9F1; --texto: #E2BFCD; --rosa: #F07AA5; --btn: #F07AA5; --sobre-btn: #1A0912; --linha: rgba(255,233,241,.25); color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: var(--fundo); color: var(--texto); font: 400 17px/1.6 "Hanken Grotesk", Arial, sans-serif; text-align: center; overflow-x: hidden; }
main { max-width: 620px; }
.num { display: flex; align-items: center; justify-content: center; gap: .06em; font: 500 clamp(110px, 28vw, 220px)/1 "Ibarra Real Nova", Georgia, serif; color: var(--tinta); }
.zero { width: .8em; height: .8em; overflow: visible; }
.zero .gira { transform-origin: 60px 60px; animation: gira 14s linear infinite; }
.zero path { fill: var(--rosa); } .zero circle { fill: var(--amarelo); }
.zero .solta { transform-box: fill-box; transform-origin: center; animation: cai 3.2s cubic-bezier(.5,0,.4,1) infinite; }
@keyframes gira { to { rotate: 360deg; } }
@keyframes cai { 0% { translate: 0 -70px; rotate: -40deg; opacity: 0; } 20% { opacity: 1; } 70%, 100% { translate: 0 0; rotate: 0deg; opacity: 1; } }
h1 { font: 500 clamp(30px, 5.4vw, 46px)/1.1 "Ibarra Real Nova", Georgia, serif; color: var(--tinta); margin: 20px 0 12px; }
h1 em { color: var(--rosa); }
p { margin: 0 auto 28px; max-width: 44ch; }
.btns { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
a { display: inline-flex; align-items: center; justify-content: center; height: 54px; padding: 0 26px; border-radius: 28px; text-decoration: none; font-weight: 600; transition: translate .25s; }
.a1 { background: var(--btn); color: var(--sobre-btn); } .a2 { border: 1px solid var(--linha); color: var(--tinta); }
a:hover { translate: 0 -3px; }
.atalhos { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; margin-top: 28px; font-size: 15px; }
.atalhos a { height: auto; padding: 0; color: var(--tinta); text-decoration: underline; text-underline-offset: 4px; }
@media (max-width: 480px) { .btns { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .zero .gira, .zero .solta { animation: none; } a { transition: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-label="404"><span>4</span><svg class="zero" viewBox="0 0 120 120" aria-hidden="true"><g class="gira">${[0, 72, 144, 216].map((g) => `<path d="${PETALA}" transform="rotate(${g} 60 60)"/>`).join('')}<circle cx="60" cy="60" r="9"/></g><path class="solta" d="${PETALA}" transform="rotate(288 60 60)"/></svg><span>4</span></p>
  <h1>Esta página ainda <em>não floresceu.</em></h1>
  <p>O endereço mudou ou nunca existiu. Volte ao início para montar o seu dia no clube, ou chame a recepção no WhatsApp.</p>
  <div class="btns"><a class="a1" href="/">Voltar ao início</a><a class="a2" href="${WA_PADRAO}" target="_blank" rel="noopener">Falar no WhatsApp</a></div>
  <p class="atalhos"><a href="/#modalidades">Modalidades</a><a href="/#planos">Planos</a><a href="/#agendar">Aula experimental</a></p>
</main>
</body>
</html>
`;

// ---------- grava ----------
// limpa o conteúdo sem apagar a pasta (o Windows nega remover pasta aberta no editor ou no terminal)
const usadas = new Set([...index.matchAll(/assets\/img\/fotos\/([a-z0-9-]+)\.webp/g)].map((m) => m[1]));
fs.mkdirSync(SAIDA, { recursive: true });
for (const f of fs.readdirSync(SAIDA)) fs.rmSync(path.join(SAIDA, f), { recursive: true, force: true });
fs.mkdirSync(path.join(SAIDA, 'assets', 'img', 'fotos'), { recursive: true });
for (const n of usadas) fs.copyFileSync(path.join(__dirname, 'img', 'fotos', `${n}.webp`), path.join(SAIDA, 'assets', 'img', 'fotos', `${n}.webp`));
fs.copyFileSync(path.join(__dirname, 'img', MAPA), path.join(SAIDA, 'assets', 'img', MAPA));
fs.writeFileSync(path.join(SAIDA, 'assets', 'img', 'favicon.svg'), favicon);
const ler = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
fs.writeFileSync(path.join(SAIDA, 'assets', 'style.css'), ler('style.css') + T.css);
fs.writeFileSync(path.join(SAIDA, 'assets', 'app.js'), ler('app.js') + T.js(`${P}-tema`, COR_CLARO, COR_ESCURO));
fs.writeFileSync(path.join(SAIDA, 'index.html'), index);
fs.writeFileSync(path.join(SAIDA, '404.html'), pagina404);
fs.writeFileSync(path.join(SAIDA, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${M.dominio}/sitemap.xml\n`);
fs.writeFileSync(path.join(SAIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${M.dominio}/</loc></url>\n</urlset>\n`);
const nao = fs.readdirSync(path.join(__dirname, 'img', 'fotos')).map((f) => f.replace('.webp', '')).filter((n) => !usadas.has(n));
if (nao.length) console.warn('fotos preparadas e não usadas:', nao.join(', '));
console.log('ok', path.relative(process.cwd(), SAIDA), usadas.size, 'fotos');
