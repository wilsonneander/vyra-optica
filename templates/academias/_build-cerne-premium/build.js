// Gera o Cerne Premium (clube de treino, São Paulo) em templates/academias/premium/cerne-premium/.
// Uso: node templates/academias/_build-cerne-premium/build.js
// Páginas: site público modular (index.html), Portal do Aluno (aluno.html), painel administrativo (painel.html) e 404.
// O site é montado por seções com data-secao; o painel liga, desliga, renomeia e reordena cada uma (e cada modalidade)
// gravando a configuração no navegador (chave cerne-config). Um script curto aplica a configuração antes de pintar.
// As listas editáveis são desenhadas por render.js, o mesmo arquivo usado no navegador.
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('./content');
const R = require('./render');
const { I, simbolo, logo, favicon } = require('./icons');
const T = require('../../_comum/tema-cerne');

const M = C.marca;
const P = 'cerne'; // prefixo das chaves do navegador: cerne-tema, cerne-cookies, cerne-config...
const SAIDA = path.join(__dirname, '..', 'premium', 'cerne-premium');
const COR_CLARO = '#F2EDE4';
const COR_ESCURO = '#0E0D0B';
const MAPA = 'mapa_jardins.webp';
const SEDE = C.unidades[0];
const esc = R.esc;
const wa = (msg) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(msg)}`;
const WA_PADRAO = wa(`Olá! Vim pelo site da ${M.completo} e quero saber mais sobre os planos.`);
const WA_EXPERIMENTAL = wa('Olá! Vim pelo site e gostaria de agendar uma aula experimental.');
const WA_MATRICULA = wa(`Olá! Vim pelo site e quero fazer minha matrícula na ${M.completo}.`);
const foto = (n) => (/^data:|\//.test(n) ? n : `assets/img/fotos/${n}.webp`);
const SEC = Object.fromEntries(C.secoes.map((s) => [s.id, s]));
const ctx = { I, foto, wa, ativas: new Set(C.secoes.map((s) => s.id)), d: C, hoje: 1 };
const btn = (href, txt, op) => R.btn(ctx, href, txt, op);
const fontes = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&family=Fragment+Mono&family=Wix+Madefor+Text:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">';

// fotos usadas (só elas vão para o site); o painel pode reaproveitar qualquer uma delas
const fotosUsadas = new Set(['capa-retrato', 'aula-kettlebell', ...C.secoes.map((s) => s.img).filter(Boolean), ...C.modalidades.map((m) => m.foto), ...C.equipe.map((p) => p.foto), ...C.unidades.map((u) => u.foto), ...C.galeria.map((g) => g.foto), ...C.evolucao.flatMap((h) => [h.antes, h.depois]), ...C.conteudos.map((p) => p.foto), ...C.instagram.map((p) => p.foto)]);
const creditos = JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'creditos.json'), 'utf8')).filter((c) => fotosUsadas.has(c.arq));

// ---------- configuração aplicada antes de pintar ----------
// no <head>: cor de acento e seções desligadas (somem do site e do menu sem deixar espaço vazio)
const cfgHead = `<script>try{var c=JSON.parse(localStorage.getItem("${P}-config")||"null");if(c){var css="";if(c.acento&&/^#[0-9a-f]{6}$/i.test(c.acento))css+=":root{--acento:"+c.acento+"}";(c.secoes||[]).forEach(function(s){if(s.ativo===false&&/^[a-z-]+$/.test(s.id))css+="[data-secao=\\""+s.id+"\\"],[data-nav=\\""+s.id+"\\"],[data-mod=\\""+s.id+"\\"]{display:none!important}"});var st=document.createElement("style");st.id="cfg-css";st.textContent=css;document.head.appendChild(st)}}catch(e){}</script>`;
// logo depois do <main>: ordem, nomes, títulos, textos e fotos das seções
const cfgCorpo = `<script>(function(){try{var c=JSON.parse(localStorage.getItem("${P}-config")||"null");if(!c||!c.secoes)return;var main=document.getElementById("conteudo"),navs=document.querySelectorAll("[data-navs]");
var e=function(t){var d=document.createElement("i");d.textContent=t;return d.innerHTML};
c.secoes.forEach(function(s){var el=main.querySelector(":scope>[data-secao=\\""+s.id+"\\"]");if(el)main.appendChild(el);navs.forEach(function(n){var a=n.querySelector("[data-nav=\\""+s.id+"\\"]");if(a){n.appendChild(a);if(s.nome)a.textContent=s.nome}});
var sec=document.querySelector("[data-secao=\\""+s.id+"\\"]");if(!sec)return;var q=function(k){return sec.querySelector("[data-campo=\\""+k+"\\"]")};
if(s.nome&&q("nome"))q("nome").textContent=s.nome;
if(s.titulo&&q("titulo")){var h=q("titulo"),tom=false,k=0;h.setAttribute("aria-label",s.titulo.replace(/\\s*\\|\\s*/g," ").trim());h.innerHTML="<span aria-hidden=\\"true\\">"+s.titulo.split(/\\s+/).map(function(p){if(p==="|"){tom=true;return""}return "<span class=\\"pal"+(tom?" tom":"")+"\\" style=\\"--k:"+(k++)+"\\"><span>"+e(p)+"</span></span>"}).filter(Boolean).join(" ")+"</span>"}
if(typeof s.texto==="string"&&q("texto")){q("texto").textContent=s.texto;q("texto").hidden=!s.texto}
if(s.img&&q("img")){var im=q("img");im.src=/^data:|\\//.test(s.img)?s.img:"assets/img/fotos/"+s.img+".webp"}})}catch(err){}})();</script>`;

// ---------- peças comuns ----------
const tituloAnim = (t, id, tag = 'h2', cls = 'tit') => `<${tag} class="${cls}" id="${id}" data-campo="titulo" aria-label="${esc(R.semMarca(t))}"><span aria-hidden="true">${R.palavras(t)}</span></${tag}>`;
const cab = (id, { extra = '', lado = '' } = {}) => {
  const s = SEC[id];
  return `<header class="sec-cab${lado ? ` ${lado}` : ''}">
    <p class="apoio" data-campo="nome">${esc(s.nome)}</p>
    ${tituloAnim(s.titulo, `t-${id}`)}
    <p class="sec-texto" data-campo="texto"${s.texto ? '' : ' hidden'}>${esc(s.texto)}</p>
    ${extra}
  </header>`;
};
const secao = (id, corpo, cls = '') => `<section class="sec sec-${id}${cls ? ` ${cls}` : ''}" id="${id}" data-secao="${id}" aria-labelledby="t-${id}">
${corpo}
</section>`;

// menu do topo: seções com nav; o script de configuração reordena e renomeia
const NAV = C.secoes.filter((s) => s.nav).map((s) => [s.id, s.nome]);
const abertura = `<div class="abertura" id="abertura" aria-hidden="true">
  <div class="ab-centro">
    <svg class="ab-aneis" viewBox="0 0 200 200">${[92, 76, 60, 44].map((r, k) => `<circle cx="100" cy="100" r="${r}" style="--k:${k}"/>`).join('')}</svg>
    <span class="ab-cerne"><i data-ab-nivel></i></span>
  </div>
  <p class="ab-nome">${[...'CERNE'].map((l, k) => `<span style="--k:${k}">${l}</span>`).join('')}</p>
  <p class="ab-conta"><span data-ab-conta>0</span></p>
</div>`;
const cortina = `<div class="cortina" aria-hidden="true"><span class="cortina-cerne"></span></div>`;
const cursor = '<div class="cursor" aria-hidden="true"><span class="cur-anel"><b class="cur-txt"></b></span><span class="cur-ponto"></span></div>';

const topo = (pg) => {
  const ini = pg === 'inicio' ? '' : 'index.html';
  return `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <div class="topo-in">
    <a class="logo" href="${ini || '#capa'}" aria-label="${M.completo}, início">${logo()}</a>
    <nav class="nav" aria-label="Seções" data-navs>${NAV.map(([id, n]) => `<a href="${ini}#${id}" data-nav="${id}">${esc(n)}</a>`).join('')}</nav>
    <div class="topo-acoes">
      <a class="topo-portal" href="aluno.html" data-nav="area">${I.usuario}<span>Portal do Aluno</span></a>
      ${btn(WA_MATRICULA, 'Matricule-se', { cls: 'btn-cheio btn-p', ic: '', attrs: ' target="_blank" rel="noopener" data-cursor="Matrícula"' })}
    </div>
    <button type="button" class="menu-btn" data-menu aria-expanded="false" aria-controls="menu-cel" aria-label="Abrir o menu">${I.menu}</button>
  </div>
</header>
<div class="menu-cel" id="menu-cel" hidden>
  <nav aria-label="Menu do celular" data-navs>${NAV.map(([id, n]) => `<a href="${ini}#${id}" data-nav="${id}">${esc(n)}</a>`).join('')}<a href="${ini}#experimental" data-nav="experimental">Aula experimental</a><a href="${ini}#contato" data-nav="contato">Contato</a><a href="aluno.html" data-nav="area">Portal do Aluno</a></nav>
  <div class="menu-pe">
    ${btn(WA_MATRICULA, 'Matricule-se já', { cls: 'btn-cheio menu-cta', attrs: ' target="_blank" rel="noopener"' })}
    <div class="menu-tema"><span>Tema claro ou escuro</span>${T.capsula('tema-menu', 'claro', true)}</div>
  </div>
</div>
${T.capsula('tema-lado', 'claro')}`;
};

// ---------- capa ----------
const S = (id) => SEC[id];
// foto sangrada de ponta a ponta (no celular, a versão em pé); nada de moldura em forma de janela
const secCapa = `<section class="capa escura" id="capa" data-secao="capa" aria-labelledby="t-capa">
  <picture class="capa-fundo">
    <source media="(max-width: 700px)" srcset="${foto('capa-retrato')}" width="1000" height="1400">
    <img src="${foto(S('capa').img)}" data-campo="img" alt="Aluna encaixando a anilha na barra antes do levantamento" width="1920" height="1080" fetchpriority="high" draggable="false">
  </picture>
  <div class="capa-in">
    <ul class="capa-tags"><li>Treino acompanhado</li><li>Turma pequena</li><li>Evolução medida</li></ul>
    ${tituloAnim(S('capa').titulo, 't-capa', 'h1', 'tit capa-tit')}
    <p class="capa-texto" data-campo="texto">${esc(S('capa').texto)}</p>
    <div class="capa-btns">
      ${btn(WA_MATRICULA, 'Fazer minha matrícula', { attrs: ' target="_blank" rel="noopener" data-cursor="Matrícula"', ic: 'whats' })}
      ${btn('#planos', 'Conhecer os planos', { cls: 'btn-linha', attrs: ' data-cursor="Planos"' })}
    </div>
    <div class="capa-pe"><span>Força</span><span>Movimento</span><span>Lutas</span><a class="capa-desce" href="#sobre">Role para conhecer${I.baixo}</a></div>
  </div>
  <p class="capa-marca" aria-hidden="true">Cerne</p>
</section>`;

// ---------- o clube: fita inclinada, manifesto que acende na rolagem, números e o método ----------
const fita = [...C.sobre.fita, ...C.sobre.fita].map((t) => `<span>${esc(t)}</span>`).join('');
const secSobre = secao('sobre', `<div class="fita" aria-hidden="true"><div class="fita-trilho">${fita}${fita}</div></div>
<div class="sec-in sobre-topo">
  <p class="apoio">Método Cerne</p>
  <p class="manifesto" data-manifesto>${C.sobre.manifesto.split(' ').map((p) => `<span>${esc(p)}</span>`).join(' ')}</p>
  <ul class="numeros">${C.destaques.map((d) => `<li><b data-conta-ate="${d.valor}">${d.valor}</b><span>${esc(d.texto)}</span></li>`).join('')}</ul>
</div>
<div class="sec-in sobre-grade">
  ${cab('sobre')}
  <div class="sobre-txt">${C.sobre.texto.map((t) => `<p>${esc(t)}</p>`).join('')}<a class="link-seta" href="#experimental">Conhecer com uma aula grátis${I.seta}</a></div>
</div>
<div class="metodo escura">
  <div class="sec-in metodo-in">
    <div class="metodo-cab">
      <p class="apoio">Como treinamos</p>
      <h3 class="tit" aria-label="Um método feito para evoluir."><span aria-hidden="true">${R.palavras('Um método | feito para evoluir.')}</span></h3>
      <p>Seu corpo não precisa de mais um treino aleatório. Precisa de um plano que acompanha você.</p>
    </div>
    <ol class="metodo-passos">${C.sobre.metodo.map((p) => `<li><h4>${esc(p.titulo)}</h4><p>${esc(p.texto)}</p></li>`).join('')}</ol>
  </div>
  <figure class="metodo-foto mascara"><img src="${foto(S('sobre').img)}" data-campo="img" alt="Professor e aluna revisando a ficha de treino depois da avaliação" width="1500" height="1000" loading="lazy"></figure>
</div>`);

// ---------- modalidades: índice + cartões empilhados que grudam no topo ----------
const secModalidades = secao('modalidades', `<div class="sec-in">
  ${cab('modalidades')}
  <nav class="mod-indice" aria-label="Ir para a modalidade" data-mod-indice>${C.segmentos.map((s) => `<div class="mi-grupo"><p>${esc(s.nome)}</p>${C.modalidades.filter((m) => m.seg === s.id).map((m) => `<a href="#mod-${m.id}" data-mod="${m.id}">${esc(m.nome)}</a>`).join('')}</div>`).join('')}</nav>
  <div class="caps" data-render="capitulos">${R.capitulos(C.modalidades, ctx)}</div>
</div>`);

// ---------- planos ----------
const secPlanos = secao('planos', `<div class="sec-in">
  ${cab('planos')}
  <div data-render="planos">${R.planos(C.planos, ctx)}</div>
  <dl class="pl-condicoes">
    <div><dt>Pagamento</dt><dd>${esc(C.condicoes.pagamento)}</dd></div>
    <div><dt>Cancelamento</dt><dd>${esc(C.condicoes.cancelamento)}</dd></div>
    <div><dt>Congelamento</dt><dd>${esc(C.condicoes.congelamento)}</dd></div>
  </dl>
  <p class="pl-mais"><a href="#politicas" class="link-seta" data-pol="cancelamento">Ler todas as regras de matrícula${I.seta}</a></p>
</div>`);

// ---------- horários ----------
const hm = (t) => { const [h, m] = t.split(':').map(Number); return h + m / 60; };
const secHorarios = secao('horarios', `<div class="sec-in">
  ${cab('horarios')}
  <div class="gr" data-render="grade">${R.grade(C.grade, ctx)}</div>
  <div class="funcionamento">
    <p class="apoio">Funcionamento das unidades</p>
    <ol class="fn-dias">${[1, 2, 3, 4, 5, 6, 0].map((d) => { const [a, f] = C.horario[d]; return `<li data-fn-dia="${d}"><b>${R.LONGO[d]}</b><span class="fn-barra" aria-hidden="true"><i style="--ini:${hm(a) / 24};--fim:${hm(f) / 24}"></i></span><span>${R.fala(a)} às ${R.fala(f)}</span></li>`; }).join('')}</ol>
    <p class="aberto" data-aberto></p>
  </div>
</div>`);

// ---------- equipe ----------
const secEquipe = secao('equipe', `<div class="sec-in">
  ${cab('equipe')}
  <div data-render="equipe">${R.equipe(C.equipe, ctx)}</div>
  <p class="eq-resp">Responsável técnico: ${esc(M.responsavel)}.</p>
</div>
<div class="eq-flutua" aria-hidden="true"><img src="" alt=""></div>`, 'escura');

// ---------- estrutura: carrossel ----------
const secEstrutura = secao('estrutura', `<div class="sec-in">${cab('estrutura')}</div>
<div class="carrossel" data-carrossel aria-roledescription="carrossel" aria-label="Fotos da estrutura">
  <ul class="car-trilho" data-render="estrutura" tabindex="0">${R.estrutura(C.galeria, ctx)}</ul>
  <div class="sec-in car-ctrl">
    <span class="car-barra" aria-hidden="true"><i data-car-prog></i></span>
    <div class="car-setas"><button type="button" data-car-ant aria-label="Foto anterior" data-magnetic>${I.esq}</button><button type="button" data-car-prox aria-label="Próxima foto" data-magnetic>${I.dir}</button></div>
  </div>
</div>`);

// ---------- galeria ----------
const secGaleria = secao('galeria', `<div class="sec-in">
  ${cab('galeria')}
  <div class="gal" data-render="galeria">${R.galeria(C.galeria, ctx)}</div>
</div>`);

// ---------- evolução ----------
const secEvolucao = secao('evolucao', `<div class="sec-in">
  ${cab('evolucao')}
  <div class="evo-palco" data-render="evolucao">${R.evolucao(C.evolucao, ctx)}</div>
  <p class="evo-aviso">Imagens de demonstração do modelo. No site da academia, só fotos e relatos com termo de autorização assinado pelo aluno. Resultados variam de pessoa para pessoa e não são promessa.</p>
</div>`);

// ---------- IMC ----------
// escala visual de 15 a 45 (a marca fica presa nas pontas fora disso)
const FAIXAS = [['Abaixo do peso', 15, 18.5], ['Peso adequado', 18.5, 25], ['Sobrepeso', 25, 30], ['Obesidade grau I', 30, 35], ['Obesidade grau II', 35, 40], ['Obesidade grau III', 40, 45]];
const secImc = secao('imc', `<div class="sec-in imc-grade">
  ${cab('imc')}
  <form class="imc-form" data-imc novalidate>
    <label class="campo"><span>Peso (kg)</span><input name="peso" type="number" inputmode="decimal" min="30" max="300" step="0.1" placeholder="Ex.: 72,5" required></label>
    <label class="campo"><span>Altura (cm)</span><input name="altura" type="number" inputmode="numeric" min="120" max="230" step="1" placeholder="Ex.: 170" required></label>
    ${R.btn(ctx, '', 'Calcular', { tag: 'button', ic: 'balanca', attrs: ' data-imc-calc' }).replace('type="button"', 'type="submit"')}
    <p class="form-msg" data-msg role="status"></p>
  </form>
  <div class="imc-res" data-imc-res aria-live="polite">
    <p class="imc-num"><span data-imc-valor>00,0</span><small>kg/m²</small></p>
    <p class="imc-classe" data-imc-classe>Preencha peso e altura</p>
    <div class="imc-escala" aria-hidden="true">${FAIXAS.map(([n, a, b]) => `<span style="--l:${b - a}"><i>${n}</i></span>`).join('')}<b class="imc-marca" data-imc-marca></b></div>
    <p class="imc-msg" data-imc-msg>O índice de massa corporal relaciona peso e altura. Sozinho, ele não mostra quanto do peso é músculo, gordura ou osso.</p>
    <div class="imc-cta" data-imc-cta hidden>
      <p><b>Quer melhorar sua saúde e performance?</b> Conheça nossos planos e comece sua jornada.</p>
      <div class="imc-btns">${btn('#planos', 'Conhecer os planos', { cls: 'btn-cheio' })}${btn(wa('Olá! Calculei meu IMC no site da Cerne e quero conversar sobre um plano de treino.'), 'Falar no WhatsApp', { cls: 'btn-linha', ic: 'whats', attrs: ' target="_blank" rel="noopener"' })}</div>
    </div>
  </div>
  <p class="imc-aviso">Ferramenta informativa, não é diagnóstico médico. Faixas da Organização Mundial da Saúde para adultos de 20 a 59 anos; não vale para gestantes, crianças, adolescentes e idosos, que têm referências próprias. O IMC não avalia sozinho a composição corporal nem a condição física: a avaliação completa é feita com o professor. Nada do que você digita aqui é enviado ou guardado. <a href="aluno.html" data-nav="area">No Portal do Aluno, você pode guardar o histórico se quiser.</a></p>
</div>`);

// ---------- depoimentos ----------
// letreiro grande: uma linha cheia e uma vazada, correndo em sentidos opostos
const lemas = [...C.sobre.lemas, ...C.sobre.lemas].map((t) => `<span>${esc(t)}</span>`).join('');
const secDepoimentos = secao('depoimentos', `<div class="letreiro" aria-hidden="true"><p class="lt-cheio"><span class="lt-trilho">${lemas}${lemas}</span></p><p class="lt-vazado"><span class="lt-trilho">${lemas}${lemas}</span></p></div>
<div class="sec-in">${cab('depoimentos')}</div>
<div class="dep-faixa" data-render="depoimentos">${R.depoimentos(C.depoimentos, ctx)}</div>`);

// ---------- unidades ----------
const secUnidades = secao('unidades', `<div class="sec-in">
  ${cab('unidades')}
  <div class="uns" data-render="unidades">${R.unidades(C.unidades, ctx)}</div>
</div>`);

// ---------- conteúdos ----------
const secConteudos = secao('conteudos', `<div class="sec-in">
  ${cab('conteudos')}
  <ul class="posts" data-render="conteudos">${R.conteudos(C.conteudos, ctx)}</ul>
</div>
<div class="post-flutua" aria-hidden="true"><img src="" alt=""></div>`);

// ---------- aula experimental (agendamento: modalidade, professor, dia e horário) ----------
const secExperimental = secao('experimental', `<div class="exp-faixa">
  <figure class="exp-foto"><img src="${foto(S('experimental').img)}" data-campo="img" alt="Aluna saltando na caixa com o professor acompanhando" width="1500" height="1000" loading="lazy"></figure>
  <div class="sec-in exp-grade">
    ${cab('experimental', { extra: `<div class="exp-resumo" aria-live="polite">
      <p class="apoio">Sua aula</p>
      <dl>
        <div><dt>Modalidade</dt><dd data-r="mod">Escolha a modalidade</dd></div>
        <div><dt>Com</dt><dd data-r="prof">Escolha o professor</dd></div>
        <div><dt>Quando</dt><dd data-r="quando">Escolha dia e horário</dd></div>
        <div><dt>Onde</dt><dd data-r="un">Definido pela aula</dd></div>
      </dl>
      <p class="exp-nota">Não pode ir? Desmarque até 2 horas antes pelo mesmo WhatsApp.</p>
    </div>` })}
    <form class="form exp-form" data-exp novalidate>
      <label class="campo"><span>Modalidade</span><select name="mod" required data-exp-sel="mod"><option value="">Escolha a modalidade</option></select></label>
      <label class="campo"><span>Professor</span><select name="prof" required data-exp-sel="prof" disabled><option value="">Escolha a modalidade primeiro</option></select></label>
      <fieldset class="exp-dias-f"><legend>Dia</legend><div class="exp-dias" data-exp-dias><p class="dica">Escolha o professor para ver os próximos dias.</p></div></fieldset>
      <fieldset class="exp-horas-f"><legend>Horário</legend><div class="exp-horas" data-exp-horas><p class="dica">Escolha o dia.</p></div></fieldset>
      <div class="form-grade">
        <label class="campo"><span>Nome</span><input name="nome" autocomplete="name" required maxlength="80"></label>
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000" data-mascara required></label>
      </div>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e as <a href="#politicas" data-pol="aulas">regras de aulas</a>.</span></label>
      ${R.btn(ctx, '', 'Enviar pelo WhatsApp', { tag: 'button', ic: 'whats' }).replace('type="button"', 'type="submit"')}
      <p class="form-msg" data-msg role="status"></p>
    </form>
  </div>
</div>`);

// ---------- chamada do Portal do Aluno ----------
const secArea = secao('area', `<div class="sec-in area-grade">
  ${cab('area', { extra: `<ul class="area-lista">${['Plano, matrícula e renovação', 'Reserva e cancelamento de aulas', 'Peso, medidas e gráficos de evolução', 'Histórico de IMC, só se você quiser guardar', 'Avisos do clube e WhatsApp da recepção'].map((t) => `<li>${I.check}<span>${t}</span></li>`).join('')}</ul>
    <div class="area-btns">${btn('aluno.html', 'Entrar no Portal do Aluno', { attrs: ' data-cursor="Entrar"', ic: 'cadeado' })}${btn('aluno.html#demo', 'Ver a demonstração', { cls: 'btn-texto' })}</div>` })}
  <div class="area-tela" aria-hidden="true">
    <div class="at-topo"><span>${simbolo('simbolo at-simb')}</span><b>Olá, Marina</b><i>Plano Completo, ativo</i></div>
    <div class="at-grade">
      <div class="at-card at-prox"><small>Próxima aula</small><b>Pilates, terça 7h</b><span>Jardins, com Júlia</span></div>
      <div class="at-card at-imc"><small>IMC</small><b>23,8</b><span>Peso adequado</span></div>
      <div class="at-card at-graf"><small>Cintura (cm)</small><svg viewBox="0 0 200 70"><polyline points="8,14 70,26 132,46 194,54" /><circle cx="8" cy="14" r="4"/><circle cx="70" cy="26" r="4"/><circle cx="132" cy="46" r="4"/><circle cx="194" cy="54" r="4"/></svg><span>79 para 74 em 9 meses</span></div>
    </div>
  </div>
</div>`);

// ---------- Instagram, dúvidas e regras ----------
const secInstagram = secao('instagram', `<div class="sec-in">
  <header class="sec-cab insta-cab"><p class="apoio" data-campo="nome">Instagram</p>${tituloAnim(S('instagram').titulo, 't-instagram')}${btn(M.instagram, 'Seguir no Instagram', { cls: 'btn-linha', ic: 'insta', attrs: ' target="_blank" rel="noopener"' })}</header>
  <ul class="insta-grade">${C.instagram.map((p) => `<li><a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Post no Instagram: ${esc(p.texto)}" data-cursor="Ver"><img src="${foto(p.foto)}" alt="" width="1500" height="1000" loading="lazy"><span>${esc(p.texto)}</span></a></li>`).join('')}</ul>
</div>`);

const secDuvidas = secao('duvidas', `<div class="sec-in faq-grade">
  ${cab('duvidas', { extra: btn(wa(`Olá! Vim pelo site da ${M.completo} e tenho uma dúvida.`), 'Perguntar no WhatsApp', { cls: 'btn-linha', ic: 'whats', attrs: ' target="_blank" rel="noopener"' }) })}
  <div class="faq">${C.faq.map(([p, r]) => `<details class="faq-item"><summary>${esc(p)}<span class="faq-ic">${I.mais}</span></summary><div class="faq-resp"><p>${esc(r)}</p></div></details>`).join('')}</div>
</div>`);

const secPoliticas = secao('politicas', `<div class="sec-in">
  ${cab('politicas')}
  <div class="pol">
    <div class="pol-lista" role="tablist" aria-label="Regras do clube">${C.politicas.map((p, i) => `<button type="button" role="tab" id="pt-${p.id}" aria-controls="pp-${p.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-pol-aba="${p.id}"${p.destaque ? ' class="pol-destaque"' : ''}>${esc(p.titulo)}</button>`).join('')}</div>
    ${C.politicas.map((p, i) => `<div class="pol-painel${p.destaque ? ' pol-destaque' : ''}" role="tabpanel" id="pp-${p.id}" aria-labelledby="pt-${p.id}" tabindex="0"${i ? ' hidden' : ''}>${p.destaque ? '<p class="pol-alerta">Leia com atenção</p>' : ''}<h3>${esc(p.titulo)}</h3><ul class="lista-check">${p.itens.map((x) => `<li>${I.check}<span>${esc(x)}</span></li>`).join('')}</ul></div>`).join('')}
  </div>
</div>`);

// ---------- contato ----------
const secContato = secao('contato', `<div class="sec-in contato-grade">
  ${cab('contato', { extra: `<ul class="contato-canais">
      <li>${I.whats}<a href="${WA_PADRAO}" target="_blank" rel="noopener">WhatsApp ${M.whatsappTexto}</a></li>
      <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
      <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
      <li>${I.insta}<a href="${M.instagram}" target="_blank" rel="noopener">${M.instagramUser}</a></li>
    </ul>` })}
  <form class="form" data-contato novalidate>
    <div class="form-grade">
      <label class="campo"><span>Nome</span><input name="nome" autocomplete="name" required maxlength="80"></label>
      <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required maxlength="120"></label>
      <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(11) 90000-0000" data-mascara required></label>
      <label class="campo"><span>Assunto</span><select name="assunto" required><option value="">Escolha o assunto</option><option>Matrícula e planos</option><option>Aula experimental</option><option>Horários e modalidades</option><option>Sou aluno e preciso de ajuda</option><option>Trabalhe conosco</option><option>Outro assunto</option></select></label>
    </div>
    <fieldset class="retorno"><legend>Prefere a resposta por</legend><div class="opcoes">${['WhatsApp', 'E-mail', 'Telefone'].map((o, i) => `<label><input type="radio" name="retorno" value="${o}"${i ? '' : ' checked'}><span>${o}</span></label>`).join('')}</div></fieldset>
    <label class="campo"><span>Mensagem</span><textarea name="msg" rows="3" maxlength="400" placeholder="Ex.: quero treinar de manhã nos Jardins"></textarea><small class="contador" data-contador>0 de 400</small></label>
    <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e autorizo o contato sobre este pedido.</span></label>
    ${R.btn(ctx, '', 'Enviar pedido', { tag: 'button' }).replace('type="button"', 'type="submit"')}
    <p class="form-msg" data-msg role="status"></p>
    <div class="form-ok" data-ok hidden><h3>Pedido recebido</h3><p>Protocolo <b data-protocolo></b>. A recepção responde ainda hoje pelo canal escolhido.</p></div>
  </form>
</div>`);

// ---------- rodapé, WhatsApp, cookies e janelas ----------
const rodape = (pg) => {
  const ini = pg === 'inicio' ? '' : 'index.html';
  return `<section class="cta-final" aria-labelledby="cta-tit">
  <div class="cta-in">
    <div class="cta-txt">
      <p class="apoio">Aula experimental grátis</p>
      <h2 class="tit" id="cta-tit" aria-label="Pronto para treinar com método?"><span aria-hidden="true">${R.palavras('Pronto para | treinar com método?')}</span></h2>
      <div class="cta-btns">${btn(`${ini}#experimental`, 'Agendar minha aula', { cls: 'btn-escuro', attrs: ' data-cursor="Agendar"' })}${btn(WA_EXPERIMENTAL, 'Falar no WhatsApp', { cls: 'btn-linha', ic: 'whats', attrs: ' target="_blank" rel="noopener"' })}</div>
    </div>
    <figure class="cta-foto"><img src="${foto('aula-kettlebell')}" alt="Aluno e aluna levantando kettlebells juntos no treino" width="1500" height="1000" loading="lazy"></figure>
  </div>
</section>
<footer class="rodape escura">
  <div class="rod-in">
    <div class="rod-topo">
      <div class="rod-marca">
        <a class="logo" href="${ini || '#capa'}" aria-label="${M.completo}, início">${logo()}</a>
        <p>${esc(M.slogan)}</p>
        <div class="redes">
          <a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram ${M.instagramUser}">${I.insta}</a>
          <a href="${M.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${I.facebook}</a>
          <a href="${M.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${I.linkedin}</a>
          <a href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whats}</a>
        </div>
      </div>
      <div class="rod-cols">
        <div><h3>Clube</h3><ul>${NAV.map(([id, n]) => `<li data-secao="${id}"><a href="${ini}#${id}">${esc(n)}</a></li>`).join('')}</ul></div>
        <div><h3>Modalidades</h3><ul>${C.modalidades.map((m) => `<li data-mod="${m.id}"><a href="${ini}#mod-${m.id}">${esc(m.nome)}</a></li>`).join('')}</ul></div>
        <div><h3>Contato</h3><ul>
          <li><a href="${WA_PADRAO}" target="_blank" rel="noopener">${I.whats}${M.whatsappTexto}</a></li>
          <li><a href="tel:${M.telefoneLink}">${I.fone}${M.telefone}</a></li>
          <li><a href="mailto:${M.email}">${I.email}${M.email}</a></li>
        </ul></div>
        <div><h3>Acesso</h3><ul><li data-nav="area"><a href="aluno.html">Portal do Aluno</a></li><li><a href="painel.html">Painel da equipe</a></li></ul><p class="aberto" data-aberto></p></div>
      </div>
    </div>
    <div class="mapa-linha">
      <div class="map-box">
        <img src="assets/img/${MAPA}" alt="Mapa do ${SEDE.bairro}, em ${M.cidade}, com a localização da ${M.completo} ${SEDE.nome}" width="1240" height="760" loading="lazy">
        <span class="pin" style="left:68%" aria-hidden="true"></span>
        <div class="map-info"><b>${M.completo} ${SEDE.nome}</b><span>${SEDE.rua}, ${SEDE.bairro}, ${M.cidade}, ${M.uf}, CEP ${SEDE.cep}</span><span>Segunda a sexta, das 5h30 às 23h. Sábado, das 7h às 19h. Domingo, das 8h às 14h</span>
          <div class="mbtns"><a href="https://www.openstreetmap.org/?mlat=${SEDE.lat}&mlon=${SEDE.lon}#map=17/${SEDE.lat}/${SEDE.lon}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a href="https://www.openstreetmap.org/directions?to=${SEDE.lat}%2C${SEDE.lon}" target="_blank" rel="noopener">${I.rota}Como chegar</a></div>
        </div>
        <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="onde">
        <h2>Onde atendemos</h2>
        <p>Três unidades na zona oeste e sul de ${M.cidade}. No plano Completo, a matrícula vale nas três.</p>
        <ul class="cidades">${C.unidades.map((u) => `<li><b>${u.nome}</b><span>${u.rua}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="rod-legal">
      <p><b>${M.razao}</b>, CNPJ ${M.cnpj}. Responsável técnico: ${M.responsavel}.<br>${SEDE.rua}, ${SEDE.bairro}, ${M.cidade}, ${M.uf}, CEP ${SEDE.cep}. ${M.telefone}. ${M.email}.</p>
      <ul class="rod-links">
        <li><button type="button" class="link" data-legal="uso">Termos de uso</button></li>
        <li><button type="button" class="link" data-legal="privacidade">Política de privacidade</button></li>
        <li><a href="${ini}#politicas">Regras do clube</a></li>
        <li><button type="button" class="link" data-cookies>Preferências de cookies</button></li>
      </ul>
      <p>© 2026 ${M.completo}. Modelo de site com marca, pessoas, registros, preços e relatos fictícios.</p>
      <details class="creditos"><summary>Créditos das imagens</summary><ul>${creditos.map((c) => `<li>${c.arq}: <a href="${c.url}" target="_blank" rel="noopener">${esc(c.autor)}</a>, ${c.fonte}</li>`).join('')}<li>Mapa: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a></li></ul></details>
    </div>
  </div>
  <p class="rod-gigante" aria-hidden="true">Cerne</p>
</footer>
<a class="whats-flutua" href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp" data-magnetic>${I.whats}<span>WhatsApp</span></a>
<div class="cookies" id="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Guardamos no seu navegador o tema, esta escolha e, se você usar, a configuração do painel e os dados do portal de demonstração. A medição de visitas só liga se você aceitar. <button type="button" class="link" data-legal="privacidade">Saiba mais</button></p>
  <div class="ck-btns">${R.btn(ctx, '', 'Aceitar todos', { tag: 'button', ic: '', attrs: ' data-ck="todos"' })}${R.btn(ctx, '', 'Só os essenciais', { tag: 'button', ic: '', cls: 'btn-linha', attrs: ' data-ck="essenciais"' })}</div>
</div>
<div class="toast" data-toast role="status" aria-live="polite"></div>`;
};

const LEGAIS = {
  uso: ['Termos de uso', `
    <p>Ao usar este site, você concorda com estes termos. O site da ${M.completo} apresenta o clube, os planos e as aulas, e serve para marcar a aula experimental, falar com a recepção e acessar o Portal do Aluno.</p>
    <h3>Preços e condições</h3><p>Preços e planos valem nas condições informadas e podem mudar para novas matrículas. O que vale para cada aluno é o contrato assinado.</p>
    <h3>Aula experimental</h3><p>Uma aula por modalidade e por pessoa, confirmada pela recepção. É preciso responder ao questionário de saúde antes de começar.</p>
    <h3>Calculadora de IMC</h3><p>É informativa e não substitui avaliação médica ou física. O cálculo é feito no seu aparelho e nada é enviado.</p>
    <h3>Portal do Aluno</h3><p>O acesso é pessoal e intransferível. Não compartilhe a sua senha. As informações físicas são suas e só os professores autorizados as veem.</p>
    <h3>Propriedade</h3><p>Textos, marca e imagens pertencem ao clube ou aos autores indicados nos créditos.</p>`],
  privacidade: ['Política de privacidade', `
    <p>A ${M.razao}, CNPJ ${M.cnpj}, é a controladora dos dados enviados por este site e os trata conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
    <h3>Dados que coletamos</h3><p>Nome, e-mail, telefone, a mensagem dos formulários e a aula escolhida no agendamento. No Portal do Aluno, os dados da matrícula e, se você registrar, peso, altura, medidas e histórico de IMC.</p>
    <h3>Dados de saúde</h3><p>Medidas e avaliações são dados sensíveis. São guardados com acesso restrito a você e aos professores autorizados, só com o seu consentimento, e você pode apagar o histórico a qualquer momento no portal.</p>
    <h3>Para que usamos</h3><p>Para responder ao seu pedido, marcar aulas, montar e ajustar o seu treino. Não vendemos nem compartilhamos dados para publicidade.</p>
    <h3>Imagens de alunos</h3><p>Fotos e relatos de evolução só são publicados com termo de autorização assinado, que pode ser revogado a qualquer momento.</p>
    <h3>Seus direitos</h3><p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e retirar o consentimento, pelo e-mail ${M.email}.</p>
    <h3>Cookies e armazenamento</h3><p>O site guarda no seu navegador a escolha de cookies (${P}-cookies) e o tema (${P}-tema). Nesta demonstração, o painel guarda a configuração do site (${P}-config) e o Portal do Aluno guarda as contas e os registros de teste (${P}-contas, ${P}-aluno-*) no próprio aparelho. A medição de visitas só liga depois de "Aceitar todos". Não usamos cookies de publicidade. Mude a escolha em "Preferências de cookies", no rodapé.</p>`],
};
const janelas = `${Object.entries(LEGAIS).map(([id, [titulo, corpo]]) => `<dialog class="janela jan-legal" data-jan-legal="${id}" aria-labelledby="jl-${id}">
  <div class="jan-in"><button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button><h2 id="jl-${id}">${titulo}</h2><div class="jan-texto">${corpo}</div></div>
</dialog>`).join('\n')}
<dialog class="janela jan-foto" data-jan-foto aria-label="Foto ampliada"><button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button><figure><img data-jf-img src="" alt=""><figcaption data-jf-leg></figcaption></figure></dialog>
<dialog class="janela jan-legal jan-post" data-jan-post aria-labelledby="jp-tit"><div class="jan-in"><button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button><p class="apoio" data-jp-meta></p><h2 id="jp-tit" data-jp-tit></h2><div class="jan-texto" data-jp-corpo></div></div></dialog>`;

// dados lidos no navegador (padrão do modelo; o painel grava por cima em cerne-config)
const dadosBase = {
  prefixo: P, marca: { nome: M.nome, completo: M.completo, whatsapp: M.whatsapp, whatsappTexto: M.whatsappTexto, email: M.email, telefone: M.telefone },
  secoes: C.secoes, perfis: C.perfis, segmentos: C.segmentos, modalidades: C.modalidades, planos: C.planos, condicoes: C.condicoes,
  equipe: C.equipe, unidades: C.unidades, horario: C.horario, grade: C.grade, galeria: C.galeria, evolucao: C.evolucao,
  depoimentos: C.depoimentos, conteudos: C.conteudos, acentos: C.acentos, area: C.area,
  fotos: [...fotosUsadas].sort(),
  I,
};

// ---------- SEO ----------
const menorPreco = C.planos.map((p) => p.preco).sort((a, b) => parseFloat(a.replace('.', '').replace(',', '.')) - parseFloat(b.replace('.', '').replace(',', '.')))[0];
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${M.dominio}/#org`, name: M.completo, url: `${M.dominio}/`, logo: `${M.dominio}/assets/img/favicon.svg`, sameAs: [M.instagram, M.facebook, M.linkedin] },
    ...C.unidades.map((u) => ({
      '@type': 'ExerciseGym', name: `${M.completo} ${u.nome}`, url: `${M.dominio}/#unidades`, telephone: M.telefoneLink, parentOrganization: { '@id': `${M.dominio}/#org` },
      image: `${M.dominio}/${foto(u.foto)}`, priceRange: `A partir de R$ ${menorPreco}`,
      address: { '@type': 'PostalAddress', streetAddress: u.rua, addressLocality: M.cidade, addressRegion: M.uf, postalCode: u.cep, addressCountry: 'BR' },
      geo: { '@type': 'GeoCoordinates', latitude: u.lat, longitude: u.lon },
      openingHoursSpecification: Object.entries(C.horario).map(([d, [a, f]]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d]}`, opens: a, closes: f })),
    })),
    { '@type': 'FAQPage', mainEntity: C.faq.map(([q, r]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: r } })) },
  ],
};

// ---------- montagem das páginas ----------
const headIntro = (intro) => `<script>try{var h=document.documentElement,r=matchMedia("(prefers-reduced-motion: reduce)").matches;${intro ? `if(!r&&!sessionStorage.getItem("${P}-intro"))h.classList.add("intro");` : ''}if(!r&&sessionStorage.getItem("${P}-nav")){h.classList.add("chegando");sessionStorage.removeItem("${P}-nav")}}catch(e){}</script>`;

const pagina = ({ pg, titulo, descricao, corpo, scripts, indexar = true, intro = false, ld = null, preload = '' }) => `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
${indexar ? `<link rel="canonical" href="${M.dominio}/${pg === 'inicio' ? '' : `${pg}.html`}">` : '<meta name="robots" content="noindex, nofollow">'}
<meta property="og:type" content="website"><meta property="og:site_name" content="${M.completo}"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}"><meta property="og:image" content="${M.dominio}/${foto('capa-retrato')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${COR_CLARO}">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
${preload}
${fontes}
<link rel="stylesheet" href="assets/style.css">
${T.head(`${P}-tema`)}
${cfgHead}
${headIntro(intro)}
<script>document.documentElement.classList.add("js")</script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="pg-${pg}">
${pg === 'inicio' ? abertura : ''}
${cortina}
${cursor}
${corpo}
<script type="application/json" id="dados">${JSON.stringify(dadosBase).replace(/</g, '\\u003c')}</script>
<script src="assets/render.js" defer></script>
<script src="assets/base.js" defer></script>
${scripts.map((s) => `<script src="assets/${s}.js" defer></script>`).join('\n')}
</body>
</html>
`;

const index = pagina({
  pg: 'inicio', intro: true, ld: jsonLd,
  titulo: `${M.completo} | Academia premium nos Jardins, Pinheiros e Vila Nova Conceição`,
  descricao: `Clube de treino em ${M.cidade}: musculação, pilates, Muay Thai, boxe, dança, CrossFit e personal trainer em turmas pequenas. Três unidades, aula experimental grátis, calculadora de IMC e Portal do Aluno.`,
  preload: `<link rel="preload" as="image" href="${foto('capa-retrato')}">`,
  scripts: ['site'],
  corpo: `${topo('inicio')}
<main id="conteudo">
${secCapa}
${secSobre}
${secModalidades}
${secPlanos}
${secHorarios}
${secEquipe}
${secEstrutura}
${secGaleria}
${secEvolucao}
${secImc}
${secDepoimentos}
${secUnidades}
${secConteudos}
${secExperimental}
${secArea}
${secInstagram}
${secDuvidas}
${secPoliticas}
${secContato}
</main>
${cfgCorpo}
${rodape('inicio')}
${janelas}`,
});

// ---------- Portal do Aluno ----------
const formLogin = `<form class="form ac-form" data-login novalidate>
  <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="username" required></label>
  <label class="campo"><span>Senha</span><input name="senha" type="password" autocomplete="current-password" required minlength="6"></label>
  ${R.btn(ctx, '', 'Entrar', { tag: 'button', ic: 'cadeado' }).replace('type="button"', 'type="submit"')}
  <p class="form-msg" data-msg role="alert"></p>
  <div class="ac-demo" id="demo"><p><b>Demonstração:</b> aluna Marina, e-mail <code>aluna@cerneclube.com.br</code>, senha <code>cerne2026</code>.</p><button type="button" class="link" data-preenche>Preencher para mim</button></div>
</form>`;
const formAtivar = `<form class="form ac-form" data-ativar novalidate hidden>
  <p class="ac-intro">Já é aluno e ainda não tem acesso? Use o código de matrícula que está no seu contrato ou no e-mail de boas-vindas.</p>
  <label class="campo"><span>Nome completo</span><input name="nome" autocomplete="name" required maxlength="80"></label>
  <label class="campo"><span>Código de matrícula</span><input name="codigo" required placeholder="CRN-000000" maxlength="10"></label>
  <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label>
  <label class="campo"><span>Crie uma senha</span><input name="senha" type="password" autocomplete="new-password" required minlength="8"><small>Mínimo de 8 caracteres, com letras e números.</small></label>
  <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito os <button type="button" class="link" data-legal="uso">Termos de uso</button> e a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button>.</span></label>
  ${R.btn(ctx, '', 'Ativar minha conta', { tag: 'button' }).replace('type="button"', 'type="submit"')}
  <p class="form-msg" data-msg role="alert"></p>
</form>`;
const formRecuperar = `<form class="form ac-form" data-recuperar novalidate hidden>
  <p class="ac-intro">Digite o e-mail da matrícula. Enviamos um link para criar uma senha nova, válido por 30 minutos.</p>
  <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label>
  ${R.btn(ctx, '', 'Enviar link', { tag: 'button', ic: 'email' }).replace('type="button"', 'type="submit"')}
  <p class="form-msg" data-msg role="status"></p>
</form>`;

const ABAS_ALUNO = [['inicio', 'Início', 'usuario'], ['evolucao', 'Evolução', 'grafico'], ['imc', 'Histórico de IMC', 'balanca'], ['plano', 'Plano e matrícula', 'cadeado'], ['agenda', 'Agenda e aulas', 'calendario'], ['contato', 'Comunicação', 'mensagem']];
const aluno = pagina({
  pg: 'aluno', indexar: false, scripts: ['aluno'],
  titulo: `Portal do Aluno | ${M.completo}`,
  descricao: 'Plano, matrícula, agenda de aulas, evolução física e histórico de IMC dos alunos da Cerne.',
  corpo: `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo topo-app" data-topo>
  <div class="topo-in">
    <a class="logo" href="index.html" aria-label="Voltar ao site da ${M.completo}">${logo()}</a>
    <p class="app-nome">Portal do Aluno</p>
    <div class="topo-acoes"><a class="link-seta" href="index.html">${I.esq}Voltar ao site</a><button type="button" class="link-seta" data-sair hidden>${I.sair}Sair</button></div>
  </div>
</header>
${T.capsula('tema-lado', 'claro')}
<main id="conteudo" class="app">
  <section class="ac-entrar" data-entrar aria-labelledby="ac-tit">
    <div class="ac-foto"><img src="${foto('est-pilates')}" alt="" width="1500" height="1000"><p class="ac-frase">${esc(M.slogan)}</p></div>
    <div class="ac-caixa">
      <h1 class="ac-tit" id="ac-tit">Portal do Aluno</h1>
      <div class="ac-abas" role="tablist" aria-label="Acesso">
        <button type="button" role="tab" aria-selected="true" data-ac="login">Entrar</button>
        <button type="button" role="tab" aria-selected="false" data-ac="ativar">Ativar conta</button>
        <button type="button" role="tab" aria-selected="false" data-ac="recuperar">Esqueci a senha</button>
      </div>
      ${formLogin}${formAtivar}${formRecuperar}
      <p class="ac-seg">${I.cadeado}<span>Conexão protegida. Seus dados físicos são privados: só você e os professores autorizados acessam. Nesta demonstração, tudo fica guardado só neste aparelho.</span></p>
    </div>
  </section>
  <div class="painel-app" data-app hidden>
    <nav class="app-nav" aria-label="Portal do Aluno"><ul>${ABAS_ALUNO.map(([id, n, ic], i) => `<li><button type="button" data-aba="${id}" aria-current="${i === 0 ? 'page' : 'false'}">${I[ic]}<span>${n}</span></button></li>`).join('')}</ul></nav>
    <div class="app-corpo" data-app-corpo tabindex="-1"></div>
  </div>
</main>
<footer class="rod-app"><p>${M.razao}, CNPJ ${M.cnpj}. <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> <button type="button" class="link" data-legal="uso">Termos de uso</button> <button type="button" class="link" data-cookies>Preferências de cookies</button></p></footer>
<a class="whats-flutua" href="${wa('Olá! Sou aluno da Cerne e preciso de ajuda pelo Portal do Aluno.')}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp" data-magnetic>${I.whats}<span>WhatsApp</span></a>
<div class="cookies" id="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Guardamos no seu navegador o tema, esta escolha e os dados de teste do portal. A medição de visitas só liga se você aceitar. <button type="button" class="link" data-legal="privacidade">Saiba mais</button></p>
  <div class="ck-btns">${R.btn(ctx, '', 'Aceitar todos', { tag: 'button', ic: '', attrs: ' data-ck="todos"' })}${R.btn(ctx, '', 'Só os essenciais', { tag: 'button', ic: '', cls: 'btn-linha', attrs: ' data-ck="essenciais"' })}</div>
</div>
<div class="toast" data-toast role="status" aria-live="polite"></div>
${janelas}`,
});

// ---------- Painel administrativo ----------
const ABAS_PAINEL = [
  ['secoes', 'Seções do site', 'olho', 'admin'], ['identidade', 'Cores e identidade', 'imagem', 'admin'],
  ['planos', 'Planos', 'cadeado', 'admin'], ['modalidades', 'Modalidades', 'grafico', 'admin'], ['grade', 'Horários', 'relogio', 'admin equipe'],
  ['equipe', 'Professores', 'usuario', 'admin'], ['unidades', 'Unidades', 'pino', 'admin'], ['evolucao', 'Histórias de evolução', 'arrasta', 'admin'],
  ['depoimentos', 'Depoimentos', 'mensagem', 'admin'], ['galeria', 'Galeria', 'imagem', 'admin'], ['conteudos', 'Conteúdos', 'editar', 'admin'],
  ['avisos', 'Avisos do portal', 'mensagem', 'admin equipe'], ['alunos', 'Alunos e avaliações', 'regua', 'admin equipe'], ['permissoes', 'Permissões', 'cadeado', 'admin equipe'],
];
const painel = pagina({
  pg: 'painel', indexar: false, scripts: ['painel'],
  titulo: `Painel administrativo | ${M.completo}`,
  descricao: 'Painel da equipe da Cerne: seções do site, planos, modalidades, horários, professores, galeria, histórias e Portal do Aluno.',
  corpo: `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo topo-app" data-topo>
  <div class="topo-in">
    <a class="logo" href="index.html" aria-label="Voltar ao site da ${M.completo}">${logo()}</a>
    <p class="app-nome">Painel <span data-papel-nome></span></p>
    <div class="topo-acoes"><a class="link-seta" href="index.html" target="_blank" rel="noopener">${I.olho}Ver o site</a><button type="button" class="link-seta" data-sair hidden>${I.sair}Sair</button></div>
  </div>
</header>
${T.capsula('tema-lado', 'claro')}
<main id="conteudo" class="app">
  <section class="ac-entrar ac-painel" data-entrar aria-labelledby="pn-tit">
    <div class="ac-foto"><img src="${foto('est-lounge')}" alt="" width="1500" height="1000"><p class="ac-frase">Painel da equipe</p></div>
    <div class="ac-caixa">
      <h1 class="ac-tit" id="pn-tit">Painel administrativo</h1>
      <form class="form ac-form" data-login novalidate>
        <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="username" required></label>
        <label class="campo"><span>Senha</span><input name="senha" type="password" autocomplete="current-password" required></label>
        ${R.btn(ctx, '', 'Entrar no painel', { tag: 'button', ic: 'cadeado' }).replace('type="button"', 'type="submit"')}
        <p class="form-msg" data-msg role="alert"></p>
        <div class="ac-demo"><p><b>Demonstração:</b> administrador <code>admin@cerneclube.com.br</code> e senha <code>admin2026</code>; equipe <code>equipe@cerneclube.com.br</code> e senha <code>equipe2026</code>. Alunos entram pelo <a href="aluno.html">Portal do Aluno</a>.</p><div class="ac-demo-btns"><button type="button" class="link" data-preenche="admin">Entrar como administrador</button><button type="button" class="link" data-preenche="equipe">Entrar como equipe</button></div></div>
      </form>
    </div>
  </section>
  <div class="painel-app" data-app hidden>
    <nav class="app-nav" aria-label="Painel"><ul>${ABAS_PAINEL.map(([id, n, ic, papeis]) => `<li data-papeis="${papeis}"><button type="button" data-aba="${id}">${I[ic]}<span>${n}</span></button></li>`).join('')}</ul></nav>
    <div class="app-corpo" data-app-corpo tabindex="-1"></div>
  </div>
</main>
<footer class="rod-app"><p>${M.razao}, CNPJ ${M.cnpj}. As alterações desta demonstração ficam salvas só neste navegador.</p></footer>
<div class="toast" data-toast role="status" aria-live="polite"></div>
${janelas}`,
});

// ---------- 404: arquivo único com o CSS dentro, links a partir da raiz ----------
// o zero é o símbolo: o anel gira e o cerne cai no lugar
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
:root { --fundo: #F2EDE4; --tinta: #0E0D0B; --texto: #4A443C; --acento: #D2833A; --linha: rgba(14,13,11,.2); color-scheme: light; }
[data-tema="escuro"] { --fundo: #0E0D0B; --tinta: #F2EDE4; --texto: #B9B0A3; --linha: rgba(242,237,228,.22); color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: var(--fundo); color: var(--texto); font: 400 17px/1.6 "Wix Madefor Text", Arial, sans-serif; text-align: center; overflow-x: hidden; }
main { max-width: 620px; }
.num { display: flex; align-items: center; justify-content: center; gap: .08em; font: 800 clamp(110px, 28vw, 220px)/1 "Archivo", Arial, sans-serif; font-stretch: 125%; color: var(--tinta); }
.zero { width: .78em; height: .78em; }
.zero .anel { transform-origin: 24px 24px; animation: gira 6s linear infinite; }
.zero .cerne { animation: cai 2.6s cubic-bezier(.6,0,.3,1.3) infinite; transform-box: fill-box; }
@keyframes gira { to { rotate: 360deg; } }
@keyframes cai { 0%, 10% { translate: 0 -60%; opacity: 0; } 40%, 100% { translate: 0 0; opacity: 1; } }
h1 { font: 800 clamp(28px, 5vw, 42px)/1.05 "Archivo", Arial, sans-serif; font-stretch: 125%; text-transform: uppercase; letter-spacing: -.02em; color: var(--tinta); margin: 24px 0 12px; }
p { margin: 0 auto 28px; max-width: 44ch; }
.btns { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
a { display: inline-flex; align-items: center; justify-content: center; height: 54px; padding: 0 26px; border-radius: 27px; text-decoration: none; font-weight: 600; transition: translate .25s; }
.a1 { background: var(--acento); color: #140C04; } .a2 { border: 1px solid var(--linha); color: var(--tinta); }
a:hover { translate: 0 -3px; }
.atalhos { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; margin-top: 28px; font-size: 15px; }
.atalhos a { height: auto; padding: 0; color: var(--tinta); text-decoration: underline; text-underline-offset: 4px; }
@media (max-width: 480px) { .btns { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .zero .anel, .zero .cerne { animation: none; } a { transition: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-label="404"><span>4</span><svg class="zero" viewBox="0 0 48 48" aria-hidden="true"><path class="anel" d="M38.6 13.2A18 18 0 1 0 38.6 34.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect class="cerne" x="19.5" y="12" width="9" height="24" rx="4.5" fill="#D2833A"/></svg><span>4</span></p>
  <h1>Esse exercício não está na ficha.</h1>
  <p>O endereço mudou ou nunca existiu. Volte ao início para ver os planos e as modalidades, ou chame a recepção no WhatsApp.</p>
  <div class="btns"><a class="a1" href="/">Voltar ao início</a><a class="a2" href="${WA_PADRAO}" target="_blank" rel="noopener">Falar no WhatsApp</a></div>
  <p class="atalhos"><a href="/#planos">Planos</a><a href="/#modalidades">Modalidades</a><a href="/#horarios">Horários</a><a href="/aluno.html">Portal do Aluno</a></p>
</main>
</body>
</html>
`;

// ---------- grava ----------
// limpa o conteúdo sem apagar a pasta (o Windows nega remover pasta aberta no editor ou no terminal)
fs.mkdirSync(SAIDA, { recursive: true });
for (const f of fs.readdirSync(SAIDA)) fs.rmSync(path.join(SAIDA, f), { recursive: true, force: true });
fs.mkdirSync(path.join(SAIDA, 'assets', 'img', 'fotos'), { recursive: true });
for (const n of fotosUsadas) fs.copyFileSync(path.join(__dirname, 'img', 'fotos', `${n}.webp`), path.join(SAIDA, 'assets', 'img', 'fotos', `${n}.webp`));
fs.copyFileSync(path.join(__dirname, 'img', MAPA), path.join(SAIDA, 'assets', 'img', MAPA));
fs.writeFileSync(path.join(SAIDA, 'assets', 'img', 'favicon.svg'), favicon);
const ler = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
fs.writeFileSync(path.join(SAIDA, 'assets', 'style.css'), ler('style.css') + T.css);
fs.writeFileSync(path.join(SAIDA, 'assets', 'render.js'), ler('render.js'));
fs.writeFileSync(path.join(SAIDA, 'assets', 'base.js'), ler('base.js') + T.js(`${P}-tema`, COR_CLARO, COR_ESCURO));
for (const f of ['site', 'aluno', 'painel']) fs.writeFileSync(path.join(SAIDA, 'assets', `${f}.js`), ler(`${f}.js`));
fs.writeFileSync(path.join(SAIDA, 'index.html'), index);
fs.writeFileSync(path.join(SAIDA, 'aluno.html'), aluno);
fs.writeFileSync(path.join(SAIDA, 'painel.html'), painel);
fs.writeFileSync(path.join(SAIDA, '404.html'), pagina404);
fs.writeFileSync(path.join(SAIDA, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /aluno.html\nDisallow: /painel.html\nSitemap: ${M.dominio}/sitemap.xml\n`);
fs.writeFileSync(path.join(SAIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${M.dominio}/</loc></url>\n</urlset>\n`);
console.log('ok', path.relative(process.cwd(), SAIDA));
