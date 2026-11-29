// Gera o Vilela Standard Atendimento (advocacia, página única) em templates/escritorios/standard/vilela-standard-atendimento/.
// Uso: node templates/escritorios/_build-vilela-standard-atendimento/build.js
// Mesma marca do Vilela Standard (Vilela Rocha Advocacia), com desenho próprio: preto, branco e dourado,
// retratos em lâminas na capa e com cantoneiras douradas na equipe. Foco em quem atende (com a OAB de cada um), canais de contato e primeiro atendimento.
// Fotos, mapa, ícones e emblema vêm do _build-vilela-standard; textos no content.js.
const fs = require('fs');
const path = require('path');
const C = require('./content');
const { I, emblema } = require('../_build-vilela-standard/icons');
const T = require('../../_comum/tema-balanca');

const M = C.marca;
const BASE = path.join(__dirname, '..', '_build-vilela-standard');
const SAIDA = path.join(__dirname, '..', 'standard', 'vilela-standard-atendimento');
const PREFIXO = 'vilela-at'; // chaves do navegador: vilela-at-tema e vilela-at-cookies
const COR_CLARO = '#FAFAF8';
const COR_ESCURO = '#0A0A0B';
const MAPA = 'mapa_caminho-das-arvores.webp';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (msg) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(msg)}`;
const WA_PADRAO = wa(`Olá! Vim pelo site da ${M.completo} e gostaria de marcar o primeiro atendimento.`);
const foto = (nome) => `assets/img/fotos/${nome}.webp`;
const ar = Object.fromEntries(C.areas.map((a) => [a.id, a]));
const areas = C.ordemAreas.map((id) => ar[id]);
const curto = (a) => a.curto || a.nome;
const primeiro = (p) => p.nome.split(' ')[0];
const endereco = `${M.rua}, ${M.bairro}, ${M.cidade}, ${M.uf}`;
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const listaDias = (dias) => { const n = dias.map((d) => DIAS[d]); return `${n.slice(0, -1).join(', ')} e ${n.at(-1)}`; };

// fotos usadas nesta página (só elas são copiadas para o site)
const usadas = new Set([
  ...C.equipe.map((p) => p.foto),
  ...C.areas.map((a) => a.foto),
  ...C.carrossel.map((f) => f.foto),
  ...C.galeria.map((f) => f.foto),
  ...C.instagram.map((f) => f.foto),
]);
const creditos = JSON.parse(fs.readFileSync(path.join(BASE, 'img', 'creditos.json'), 'utf8')).filter((c) => usadas.has(c.arq));

// o § dourado, usado como marcador de lista (não é ícone em caixinha)
const ARCO = '<span class="para-ic" aria-hidden="true">§</span>';
const btn = (href, txt, cls = 'btn-latao', extra = '') => `<a class="btn ${cls}" href="${href}"${extra}><span>${txt}</span>${I.dir}</a>`;
const cabecalho = (apoio, id, titulo, texto = '') => `<div class="sec-cab" data-rev>
      <p class="apoio">${apoio}</p>
      <h2 id="${id}">${titulo}</h2>
      ${texto ? `<p>${texto}</p>` : ''}
    </div>`;

// ---------- head e topo ----------
const NAV = [
  ['#areas', 'Áreas'],
  ['#advogados', 'Advogados'],
  ['#atendimento', 'Primeiro atendimento'],
  ['#canais', 'Canais'],
  ['#duvidas', 'Dúvidas'],
];

const TITULO = `${M.completo} | Advogados em ${M.cidade}, presencial e por vídeo`;
const DESC = `Conheça os advogados da ${M.completo}, com registro na OAB, os canais de contato e como funciona o primeiro atendimento. Família, previdenciário, trabalhista, cível e empresarial em ${M.cidade}, ${M.uf}, e por vídeo.`;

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
<meta property="og:title" content="${esc(TITULO)}">
<meta property="og:description" content="${esc(DESC)}">
<meta property="og:image" content="${M.dominio}/${foto('recepcao')}">
<link rel="icon" href="assets/img/emblema.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600&family=Gloock&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
${T.head(`${PREFIXO}-tema`)}
</head>`;

const topo = `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <div class="topo-in">
    <a class="logo" href="#inicio" aria-label="${M.completo}, início">${emblema()}<span class="logo-txt"><b>${M.nome}</b><small>Advocacia</small></span></a>
    <nav class="nav" aria-label="Seções da página">${NAV.map(([h, n]) => `<a href="${h}" data-spy>${n}</a>`).join('')}</nav>
    <a class="btn btn-latao btn-p topo-cta" href="#agendar"><span>Agendar atendimento</span>${I.dir}</a>
    ${T.balanca('tema-topo', 'claro')}
    <button type="button" class="menu-btn" data-menu aria-expanded="false" aria-controls="menu-cel" aria-label="Abrir menu">${I.menu}</button>
  </div>
  <div class="menu-cel" id="menu-cel" hidden>
    <nav aria-label="Menu do celular">${NAV.map(([h, n]) => `<a href="${h}">${n}</a>`).join('')}<a href="#contato">Contato</a></nav>
    <a class="btn btn-latao" href="#agendar"><span>Agendar atendimento</span>${I.dir}</a>
    <p class="menu-info">${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></p>
  </div>
</header>
${T.balanca('tema-lado', 'claro')}`;

// ---------- capa: os advogados em lâminas que se abrem ----------
const capa = `<section class="capa" id="inicio" aria-labelledby="capa-tit">
  <div class="capa-in">
    <div class="capa-txt">
      <p class="apoio">${C.capa.apoio}</p>
      <h1 id="capa-tit">${C.capa.titulo.split(' ').map((p, i) => `<span class="pal" style="--i:${i}">${p}</span>`).join(' ')}</h1>
      <p class="capa-lead">${C.capa.texto}</p>
      <div class="capa-btns">${btn('#agendar', 'Agendar o primeiro atendimento')}${btn('#advogados', 'Conhecer os advogados', 'btn-vazado')}</div>
      <p class="capa-nota">${I.whats}<span>${C.capa.nota}</span></p>
    </div>
    <div class="fachada" aria-label="Advogados do escritório">
      ${C.equipe.map((p, i) => `<a class="porta" href="#adv-${p.id}" style="--i:${i}">
        <span class="porta-arco"><img src="${foto(p.foto)}" alt="${p.nome}" width="880" height="1100"${i > 1 ? ' loading="lazy"' : ''}></span>
        <span class="porta-lombada" aria-hidden="true">${p.nome}</span>
        <span class="porta-placa"><b>${p.nome}</b><small>${p.oab}</small></span>
      </a>`).join('')}
    </div>
  </div>
  <p class="capa-resp">Responsável técnica: ${M.responsavel}. ${M.registroSociedade}.</p>
  <ul class="capa-faixa">
    ${C.faixa.map((f) => `<li>${ARCO}<span><b>${f.titulo}</b>${f.texto}</span></li>`).join('')}
  </ul>
</section>`;

// ---------- áreas: mosaico que escolhe a área + serviços da área ----------
const cartaoServico = (a, s) => `<article class="serv" data-area="${a.id}">
  <p class="serv-para">${s.para}</p>
  <h4>${s.nome}</h4>
  <ul class="serv-inclui">${s.inclui.map((x) => `<li>${x}</li>`).join('')}</ul>
  <dl class="serv-dados">
    <div><dt>Primeira reunião</dt><dd>50 minutos, presencial ou vídeo</dd></div>
    <div><dt>Leve, se tiver</dt><dd>${s.docs}</dd></div>
    <div><dt>Honorários</dt><dd>Proposta por escrito depois da reunião</dd></div>
  </dl>
  <button type="button" class="btn btn-linha btn-p" data-agendar-area="${a.id}" data-agendar-serv="${esc(s.nome)}"><span>Agendar sobre este assunto</span>${I.dir}</button>
</article>`;

const secAreas = `<section class="areas" id="areas" aria-labelledby="areas-tit">
  <div class="sec-in">
    <div class="areas-cab">
      ${cabecalho('Áreas de atuação', 'areas-tit', 'Em que podemos ajudar você.', 'Escolha a área para ver os serviços, o que cada um inclui e o que levar na primeira reunião.')}
    </div>
    <div class="mosaico" role="group" aria-label="Escolha a área">
      ${areas.map((a, i) => `<button type="button" class="quadro quadro-${i}" data-quadro="${a.id}" aria-pressed="${i === 0}" aria-controls="servicos" data-rev style="--d:${i * 70}ms">
        <img src="${foto(a.foto)}" alt="" width="1500" height="1000" loading="lazy">
        <span class="quadro-txt">
          <span class="quadro-nome">${a.nome}</span>
          <span class="quadro-res">${a.resumo}</span>
          <span class="quadro-temas">${a.servicos.map((s) => `<span>${s.nome}</span>`).join('')}</span>
        </span>
        <span class="quadro-seta" aria-hidden="true">${I.baixo}</span>
      </button>`).join('')}
      <a class="quadro quadro-outras" href="${wa('Olá! Vim pelo site da Vilela Rocha Advocacia. Meu assunto é de outra área e queria saber se vocês atendem.')}" target="_blank" rel="noopener" data-rev>
        <span class="quadro-txt"><span class="quadro-nome">Outras áreas do Direito</span><span class="quadro-res">Seu assunto é de outra área? Conte qual é pelo WhatsApp. Se não for conosco, dizemos onde procurar.</span></span>
        <span class="quadro-seta" aria-hidden="true">${I.dir}</span>
      </a>
    </div>
    <div class="servicos" id="servicos" aria-live="polite">
      <div class="serv-cab"><p class="apoio">Serviços em</p><h3 data-serv-tit>${areas[0].nome}</h3></div>
      <div class="serv-grade">
        ${areas.map((a) => a.servicos.map((s) => cartaoServico(a, s)).join('')).join('')}
      </div>
      <dl class="condicoes">
        <div><dt>Reunião</dt><dd>${C.condicoes.reuniao}</dd></div>
        <div><dt>Retorno</dt><dd>${C.condicoes.retorno}</dd></div>
        <div><dt>Honorários</dt><dd>${C.condicoes.honorarios}</dd></div>
        <div><dt>Remarcação e cancelamento</dt><dd>${C.condicoes.remarcar}</dd></div>
      </dl>
    </div>
  </div>
</section>`;

// ---------- advogados: retrato com cantoneiras e selo da OAB, OAB conferível, dias de atendimento ----------
const secAdvogados = `<section class="advogados" id="advogados" aria-labelledby="adv-tit">
  <div class="sec-in">
    ${cabecalho('Quem atende', 'adv-tit', 'Os advogados, com nome e registro na OAB.', `Cada cliente tem um advogado de referência, que conduz a reunião e acompanha o caso. A inscrição de qualquer um pode ser conferida no <a href="${C.cna}" target="_blank" rel="noopener">Cadastro Nacional dos Advogados</a>.`)}
    <div class="adv-grade">
      ${C.equipe.map((p, i) => `<article class="adv" id="adv-${p.id}" data-rev style="--d:${i * 80}ms">
        <div class="adv-arco"><div class="adv-foto"><img src="${foto(p.foto)}" alt="Retrato de ${p.nome}" width="880" height="1100" loading="lazy"></div><span class="adv-selo" aria-hidden="true">${p.oab}</span></div>
        <div class="adv-txt">
          <p class="adv-cargo">${p.cargo}${p.nome === M.responsavel.split(',')[0] ? ', responsável técnica' : ''}</p>
          <h3>${p.nome}</h3>
          <p class="adv-oab"><b>${p.oab}</b><a href="${C.cna}" target="_blank" rel="noopener">Consultar no CNA</a></p>
          <p class="adv-areas">${p.areas.map((id) => curto(ar[id])).join(' e ')}</p>
          <blockquote class="adv-frase">${p.frase}</blockquote>
          <p class="adv-agenda">${I.relogio}<span>Atende ${listaDias(p.agenda)}, presencial e por vídeo</span></p>
          <details class="adv-mais"><summary>Formação e trajetória ${I.baixo}</summary>
            ${p.bio.map((b) => `<p>${b}</p>`).join('')}
            <ul>${p.formacao.map((f) => `<li>${f}</li>`).join('')}</ul>
          </details>
          <button type="button" class="btn btn-tinta btn-p" data-agendar-adv="${p.id}"><span>Agendar com ${primeiro(p)}</span>${I.dir}</button>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>`;

// ---------- primeiro atendimento: passos, o que sai sabendo e o que levar ----------
const secAtendimento = `<section class="atendimento" id="atendimento" aria-labelledby="at-tit">
  <div class="bloco-escuro">
    <div class="sec-in">
      ${cabecalho('Primeiro atendimento', 'at-tit', 'Do primeiro oi à proposta por escrito, sem surpresa no caminho.', 'Você sabe o que acontece em cada etapa, quem cuida do seu caso e quando vai ter notícia. Nada é cobrado antes de você receber a proposta e decidir.')}
      <ol class="passos">
        ${C.atendimento.map((e, i) => `<li class="passo" data-rev style="--d:${i * 110}ms">
          <h3>${e.titulo}</h3><p>${e.texto}</p><p class="passo-nota">${e.nota}</p>
        </li>`).join('')}
      </ol>
      <div class="at-baixo">
        <div class="sai-sabendo" data-rev>
          <h3>Da primeira reunião, você sai sabendo</h3>
          <ul>${C.saiSabendo.map((s) => `<li>${ARCO}<span>${s}</span></li>`).join('')}</ul>
        </div>
        <div class="levar" data-rev style="--d:120ms">
          <h3>Não precisa ter tudo. Se tiver, leve:</h3>
          <ul class="levar-lista" data-iguais>${C.oQueLevar.map((x) => `<li>${x}</li>`).join('')}</ul>
          <p class="levar-nota">Pelo site, só o assunto. Documentos ficam para a reunião, sob sigilo profissional.</p>
        </div>
      </div>
      <div class="compromissos">
        ${C.compromissos.map((c, i) => `<div class="comp" data-rev style="--d:${i * 90}ms"><h3>${c.titulo}</h3><p>${c.texto}</p></div>`).join('')}
      </div>
    </div>
  </div>
</section>`;

// ---------- agendamento: área, advogado, formato, dia e horário ----------
const secAgendar = `<section class="agendar" id="agendar" aria-labelledby="ag-tit">
  <div class="sec-in ag-grade">
    <div class="ag-txt" data-rev>
      <p class="apoio">Agendamento</p>
      <h2 id="ag-tit">Marque o primeiro atendimento com o advogado da área.</h2>
      <p>Escolha o assunto, quem vai atender, o formato e o melhor horário. O pedido chega à equipe pelo WhatsApp e a confirmação vem em até 1 dia útil.</p>
      <div class="ag-resumo" aria-live="polite">
        <p class="ag-r-tit">Seu pedido</p>
        <dl>
          <div><dt>Assunto</dt><dd data-r="area">Escolha a área</dd></div>
          <div><dt>Com</dt><dd data-r="adv">Escolha o advogado</dd></div>
          <div><dt>Formato</dt><dd data-r="formato">Presencial</dd></div>
          <div><dt>Quando</dt><dd data-r="quando">Escolha dia e horário</dd></div>
        </dl>
        <p class="ag-r-nota">Remarcação ou cancelamento sem custo com 24 horas de antecedência.</p>
      </div>
    </div>
    <form class="form ag-form" data-agenda novalidate>
      <fieldset><legend>Assunto</legend>
        <div class="ag-opcoes ag-areas">${areas.map((a) => `<label><input type="radio" name="area" value="${a.id}" required><span>${curto(a)}</span></label>`).join('')}</div>
        <input type="hidden" name="servico" value="">
        <p class="ag-serv" data-ag-serv hidden></p>
      </fieldset>
      <fieldset><legend>Advogado</legend><div class="ag-opcoes ag-advs" data-ag-advs><p class="ag-dica">Escolha a área para ver quem atende.</p></div></fieldset>
      <fieldset><legend>Formato</legend><div class="ag-opcoes ag-formato" data-iguais>
        <label><input type="radio" name="formato" value="Presencial" checked><span>${I.predio}Presencial</span></label>
        <label><input type="radio" name="formato" value="Videochamada"><span>${I.video}Videochamada</span></label>
      </div></fieldset>
      <fieldset><legend>Dia</legend><div class="ag-dias" data-ag-dias><p class="ag-dica">Escolha o advogado para ver os dias livres.</p></div></fieldset>
      <fieldset><legend>Horário</legend><div class="ag-horas" data-ag-horas><p class="ag-dica">Escolha o dia.</p></div></fieldset>
      <div class="form-grade">
        <label class="campo"><span>Nome completo</span><input name="nome" autocomplete="name" required></label>
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(71) 90000-0000" data-mascara required></label>
      </div>
      <p class="sigilo">${I.cadeado}<span>Não descreva o caso aqui. O advogado ouve os detalhes na reunião, sob sigilo profissional.</span></p>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e a <a href="#politicas" data-pol="agenda">política de agendamento e cancelamento</a>.</span></label>
      <button class="btn btn-tinta" type="submit"><span>Enviar pedido pelo WhatsApp</span>${I.whats}</button>
      <p class="form-msg" data-msg role="status"></p>
    </form>
  </div>
</section>`;

// ---------- canais de contato ----------
const hrefCanal = (c) => ({
  whats: [WA_PADRAO, ' target="_blank" rel="noopener"'],
  fone: [`tel:${M.telefoneLink}`, ''],
  email: [`mailto:${M.email}`, ''],
  predio: [M.rotaUrl, ' target="_blank" rel="noopener"'],
  video: ['#agendar', ' data-formato-video'],
}[c.tipo]);

const secCanais = `<section class="canais" id="canais" aria-labelledby="canais-tit">
  <div class="sec-in canais-grade">
    <div class="canais-lado">
      ${cabecalho('Canais de contato', 'canais-tit', 'Fale pelo canal que for mais fácil para você.', 'Todos chegam à mesma equipe. Cada um tem um uso e um prazo de resposta, para você saber o que esperar.')}
      <div class="horario" data-rev>
        <p class="aberto" data-aberto></p>
        <h3>Horário de atendimento</h3>
        <ul>${C.horarioTexto.map((h) => `<li>${h}</li>`).join('')}</ul>
      </div>
      <p class="urgente" data-rev>${I.relogio}<span><b>Prazo correndo ou audiência marcada?</b> Ligue ou mande "prazo" no WhatsApp. O formulário do site não é o canal para urgências.</span></p>
    </div>
    <ul class="canais-lista">
      ${C.canais.map((c, i) => { const [href, extra] = hrefCanal(c); return `<li class="canal" data-rev style="--d:${i * 60}ms">
        <a href="${href}"${extra}>
          <span class="canal-ic">${I[c.tipo]}</span>
          <span class="canal-nome">${c.nome}</span>
          <span class="canal-valor">${c.valor}</span>
          <span class="canal-para">${c.para}</span>
          <span class="canal-prazo">${c.prazo}</span>
          <span class="canal-seta" aria-hidden="true">${I.dir}</span>
        </a>
      </li>`; }).join('')}
    </ul>
  </div>
</section>`;

// ---------- o escritório: números, carrossel e galeria ----------
const secEscritorio = `<section class="escritorio" id="escritorio" aria-labelledby="esc-tit">
  <div class="sec-in">
    <div class="esc-topo">
      <div class="esc-txt" data-rev>
        <p class="apoio">O escritório</p>
        <h2 id="esc-tit">Uma sala no ${M.bairro}. E outra, por vídeo, onde você estiver.</h2>
        <p>Desde ${M.desde}, a ${M.completo} atende pessoas e empresas com hora marcada, em salas reservadas para que a conversa fique entre você e o advogado.</p>
        <ul class="numeros">
          ${C.numeros.map((n) => `<li><b data-conta="${n.valor}"${n.ano ? ' data-ano-conta' : ''}>${n.valor}</b><span>${n.texto}</span></li>`).join('')}
        </ul>
      </div>
      <div class="carrossel" data-carrossel aria-roledescription="carrossel" aria-label="Fotos do escritório" tabindex="0">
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
    <div class="galeria">
      <div class="gal-cab">
        <h3>Galeria</h3>
        <div class="filtros" data-filtro-gal data-iguais role="group" aria-label="Filtrar fotos por categoria">
          ${['todas', ...new Set(C.galeria.map((g) => g.cat))].map((c, i) => `<button type="button" data-cat="${c}" aria-pressed="${i === 0}">${c === 'todas' ? 'Todas' : c}</button>`).join('')}
        </div>
      </div>
      <ul class="gal-grade">
        ${C.galeria.map((g) => `<li data-cat="${g.cat}"><button type="button" data-ampliar="${foto(g.foto)}" data-leg="${esc(g.legenda)}" aria-label="Ampliar: ${esc(g.legenda)}"><img src="${foto(g.foto)}" alt="${g.legenda}" width="1500" height="1000" loading="lazy"><span>${g.legenda}</span></button></li>`).join('')}
      </ul>
    </div>
  </div>
</section>`;

// ---------- depoimentos (só sobre o atendimento) ----------
const secDepoimentos = C.depoimentos.mostrar ? `<section class="depoimentos" aria-labelledby="dep-tit">
  <div class="sec-in">
    ${cabecalho('Quem já foi atendido', 'dep-tit', 'Sobre o atendimento, nunca sobre resultados.')}
    <ul class="dep-lista">
      ${C.depoimentos.itens.map((d, i) => `<li class="dep" data-rev style="--d:${i * 80}ms">${I.aspas}<blockquote>${d.texto}</blockquote><p><b>${d.nome}</b>${d.sobre}</p></li>`).join('')}
    </ul>
    <p class="dep-aviso">${C.depoimentos.aviso}</p>
  </div>
</section>` : '';

// ---------- políticas em abas ----------
const secPoliticas = `<section class="politicas" id="politicas" aria-labelledby="pol-tit">
  <div class="sec-in">
    ${cabecalho('Políticas', 'pol-tit', 'Atendimento, honorários e confidencialidade, por escrito.', 'O que vale para todos os clientes, antes mesmo da primeira reunião.')}
    <div class="pol-abas">
      <div class="pol-lista" role="tablist" aria-label="Políticas do escritório">
        ${C.politicas.map((p, i) => `<button type="button" role="tab" id="pt-${p.id}" aria-controls="pp-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-pol-aba="${p.id}"${p.destaque ? ' class="pol-destaque"' : ''}>${p.titulo}</button>`).join('')}
      </div>
      ${C.politicas.map((p, i) => `<div class="pol-painel${p.destaque ? ' pol-destaque' : ''}" role="tabpanel" id="pp-${p.id}" aria-labelledby="pt-${p.id}" tabindex="0"${i ? ' hidden' : ''}>
        <h3>${p.titulo}</h3>
        <ul>${p.itens.map((x) => `<li>${ARCO}<span>${x}</span></li>`).join('')}</ul>
      </div>`).join('')}
    </div>
  </div>
</section>`;

// ---------- Instagram (perfil fictício) ----------
const secInstagram = `<section class="insta" aria-labelledby="insta-tit">
  <div class="sec-in">
    <div class="insta-cab" data-rev>
      <div><p class="apoio">Instagram</p><h2 id="insta-tit">Direito em linguagem simples, toda semana.</h2></div>
      ${btn(M.instagram, `Seguir ${M.instagramUser}`, 'btn-linha', ' target="_blank" rel="noopener"')}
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
      <p class="apoio">Dúvidas comuns</p>
      <h2 id="faq-tit">Antes de marcar o primeiro atendimento.</h2>
      <p>Não achou a sua? Pergunte pelo WhatsApp.</p>
      ${btn(wa('Olá! Tenho uma dúvida antes de marcar o primeiro atendimento.'), 'Perguntar no WhatsApp', 'btn-linha', ' target="_blank" rel="noopener"')}
    </div>
    <div class="faq" data-faq>
      ${C.faq.map(([p, r], i) => `<div class="faq-item">
        <h3><button type="button" aria-expanded="false" aria-controls="faq-${i}" id="faq-b${i}">${p}<span class="faq-ic">${I.mais}</span></button></h3>
        <div class="faq-resp" id="faq-${i}" role="region" aria-labelledby="faq-b${i}"><div><p>${r}</p></div></div>
      </div>`).join('')}
    </div>
  </div>
</section>`;

// ---------- contato com consentimento LGPD ----------
const secContato = `<section class="contato" id="contato" aria-labelledby="contato-tit">
  <div class="bloco-escuro">
    <div class="sec-in contato-in">
      <div class="contato-txt" data-rev>
        <p class="apoio">Contato</p>
        <h2 id="contato-tit">Conte qual é o assunto. Do seu jeito.</h2>
        <p>A equipe responde em até 1 dia útil para marcar a reunião com o advogado da área. Prefere falar? Mande um áudio no WhatsApp.</p>
        <ul class="contato-canais">
          <li>${I.whats}<a href="${WA_PADRAO}" target="_blank" rel="noopener">WhatsApp ${M.whatsappTexto}</a></li>
          <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
          <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
          <li>${I.pino}<span>${M.rua}, ${M.bairro}, ${M.cidade}</span></li>
        </ul>
      </div>
      <form class="form form-claro" data-contato novalidate>
        <div class="form-grade">
          <label class="campo"><span>Nome completo</span><input name="nome" autocomplete="name" required></label>
          <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label>
          <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(71) 90000-0000" data-mascara required></label>
          <label class="campo"><span>Assunto</span><select name="assunto" required><option value="">Escolha a área</option>${areas.map((a) => `<option>${a.nome}</option>`).join('')}<option>Outro assunto</option></select></label>
        </div>
        <fieldset class="opcoes"><legend>Prefere o retorno por</legend><div class="opcoes-in" data-iguais>
          <label><input type="radio" name="retorno" value="WhatsApp" checked><span>WhatsApp</span></label>
          <label><input type="radio" name="retorno" value="E-mail"><span>E-mail</span></label>
          <label><input type="radio" name="retorno" value="Telefone"><span>Telefone</span></label>
        </div></fieldset>
        <label class="campo"><span>Em poucas linhas, sobre o que é</span><textarea name="msg" rows="3" maxlength="400" placeholder="Ex.: dúvida sobre guarda compartilhada"></textarea><small class="contador" data-contador>0 de 400</small></label>
        <p class="sigilo">${I.cadeado}<span>Os dados enviados são confidenciais e usados só para responder a você. Não inclua documentos, números de processo ou detalhes sigilosos.</span></p>
        <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e autorizo o contato sobre este pedido.</span></label>
        <button class="btn btn-tinta" type="submit"><span>Enviar pedido de contato</span>${I.dir}</button>
        <p class="form-msg" data-msg role="status"></p>
        <div class="form-ok" data-ok hidden>
          <h3>Pedido recebido</h3>
          <p>Protocolo <b data-protocolo></b>. A equipe responde em até 1 dia útil pelo canal escolhido.</p>
          <a class="btn btn-linha" data-ok-wa href="#" target="_blank" rel="noopener"><span>Adiantar pelo WhatsApp</span>${I.whats}</a>
        </div>
      </form>
    </div>
  </div>
</section>`;

// ---------- rodapé, WhatsApp e cookies ----------
const rodape = `<footer class="rodape">
  <div class="rod-in">
    <div class="rod-topo">
      <div class="rod-marca">
        <a class="logo" href="#inicio" aria-label="${M.completo}, início">${emblema()}<span class="logo-txt"><b>${M.nome}</b><small>Advocacia</small></span></a>
        <p class="rod-frase">Advocacia que explica antes de agir.</p>
        <div class="redes"><a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram ${M.instagramUser}">${I.insta}</a><a href="${M.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${I.linkedin}</a><a href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whats}</a></div>
      </div>
      <div class="rod-cols">
        <div><h3>Advogados</h3><ul>${C.equipe.map((p) => `<li><a href="#adv-${p.id}">${p.nome}</a><small>${p.oab}</small></li>`).join('')}</ul></div>
        <div><h3>Áreas</h3><ul>${areas.map((a) => `<li><a href="#areas" data-ir-area="${a.id}">${a.nome}</a></li>`).join('')}</ul></div>
        <div><h3>Canais de atendimento</h3><ul class="rod-canais">
          <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
          <li>${I.whats}<a href="${WA_PADRAO}" target="_blank" rel="noopener">WhatsApp ${M.whatsappTexto}</a></li>
          <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
          <li>${I.predio}<span>Presencial, com hora marcada</span></li>
          <li>${I.video}<span>Videochamada para todo o Brasil</span></li>
        </ul></div>
        <div><h3>Horário</h3><ul class="rod-horario">${C.horarioTexto.map((h) => `<li>${h}</li>`).join('')}</ul><p class="aberto" data-aberto></p></div>
      </div>
    </div>
    <div class="mapa-linha">
      <div class="map-box">
        <img src="assets/img/${MAPA}" alt="Mapa do ${M.bairro}, em ${M.cidade}, com a localização da ${M.completo}" width="1240" height="760" loading="lazy">
        <span class="pin" style="left:68%" aria-hidden="true"></span>
        <div class="map-info"><b>${M.completo}</b><span>${endereco}, CEP ${M.cep}</span><span>${C.horarioTexto.slice(0, 2).join('. ')}</span>
          <div class="mbtns"><a href="${M.mapsUrl}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a href="${M.rotaUrl}" target="_blank" rel="noopener">${I.rota}Como chegar</a></div>
        </div>
        <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="onde">
        <h2>Onde atendemos</h2>
        <p>No escritório, no ${M.bairro}, com estacionamento no prédio. Por videochamada, em todo o Brasil.</p>
        <ul class="cidades" data-iguais>${C.cidades.map((c) => `<li>${c}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="rod-legal">
      <p><b>${M.razao}</b>, CNPJ ${M.cnpj}. ${M.registroSociedade}. Responsável técnica: ${M.responsavel}.<br>${endereco}, CEP ${M.cep}. ${M.telefone}. ${M.email}.</p>
      <ul class="rod-links">
        <li><button type="button" class="link" data-legal="servico">Termos de prestação de serviço</button></li>
        <li><button type="button" class="link" data-legal="uso">Termos de uso</button></li>
        <li><button type="button" class="link" data-legal="privacidade">Política de privacidade</button></li>
        <li><a href="#politicas">Atendimento, honorários e confidencialidade</a></li>
        <li><button type="button" class="link" data-cookies>Preferências de cookies</button></li>
      </ul>
      <p class="rod-aviso">Este site tem caráter informativo, conforme o Código de Ética e Disciplina da OAB e o Provimento 205/2021. Não divulga valores e não promete resultados.</p>
      <p>© <span data-ano>2026</span> ${M.completo}.</p>
      <details class="creditos"><summary>Créditos das imagens</summary><ul>${creditos.map((c) => `<li>${c.arq}: <a href="${c.url}" target="_blank" rel="noopener">${esc(c.autor)}</a>, ${c.fonte}</li>`).join('')}<li>Mapa: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a></li></ul></details>
    </div>
  </div>
</footer>
<a class="whats-flutua" href="${WA_PADRAO}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${I.whats}<span>WhatsApp</span></a>
<div class="cookies" id="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Guardamos no seu navegador o tema escolhido e esta preferência. A medição de visitas só é ligada se você aceitar. <button type="button" class="link" data-legal="privacidade">Saiba mais</button></p>
  <div class="ck-btns" data-iguais><button type="button" class="btn btn-tinta" data-ck="todos"><span>Aceitar todos</span></button><button type="button" class="btn btn-linha" data-ck="essenciais"><span>Só os essenciais</span></button></div>
</div>`;

// ---------- janelas legais e foto ampliada ----------
const LEGAIS = {
  servico: ['Termos de prestação de serviço', `
    <p>Estes termos resumem como a ${M.razao} presta serviços advocatícios. O que vale para cada cliente é o contrato de honorários assinado, que prevalece sobre este resumo.</p>
    <h3>Primeiro atendimento</h3><p>O primeiro contato serve para entender o assunto e marcar a reunião. Orientação sobre o caso só é dada na reunião, pelo advogado responsável, que se identifica com nome e número de inscrição na OAB.</p>
    <h3>Contratação</h3><p>O serviço começa depois da reunião de análise, da proposta por escrito e do contrato assinado pelas duas partes. O contrato descreve o objeto, as etapas previstas, os honorários conforme a tabela da OAB/BA, as despesas e o advogado de referência.</p>
    <h3>Obrigação de meio</h3><p>A advocacia é obrigação de meio: o escritório se compromete a atuar com técnica, diligência e ética, mas não pode garantir o resultado, que depende das provas, da lei e de decisões de terceiros.</p>
    <h3>Deveres do cliente</h3><p>Fornecer informações verdadeiras e documentos completos, avisar mudanças de endereço ou contato e comparecer quando sua presença for necessária.</p>
    <h3>Comunicação</h3><p>As atualizações são enviadas pelos canais combinados no contrato. Prazos e audiências são confirmados por escrito.</p>
    <h3>Sigilo</h3><p>O escritório guarda sigilo sobre tudo o que souber em razão do trabalho, nos termos do Estatuto da Advocacia (Lei 8.906/1994) e do Código de Ética e Disciplina da OAB.</p>
    <h3>Encerramento</h3><p>O cliente pode revogar o mandato e o escritório pode renunciar a ele, nas formas previstas em lei e no contrato, com aviso e entrega dos documentos.</p>`],
  uso: ['Termos de uso', `
    <p>Ao usar este site, você concorda com estes termos. O site da ${M.completo} tem caráter informativo e segue o Código de Ética e Disciplina da OAB e o Provimento 205/2021 do Conselho Federal.</p>
    <h3>Conteúdo informativo</h3><p>Os textos do site explicam temas jurídicos de forma geral e não substituem a orientação para o seu caso. Ler o site ou enviar o formulário não cria relação entre cliente e advogado.</p>
    <h3>Sem promessa de resultado</h3><p>Nenhuma informação do site é promessa ou garantia de resultado.</p>
    <h3>Formulários</h3><p>Use os formulários só para dizer o assunto e combinar o contato. Não envie documentos nem detalhes sigilosos por eles. Urgências e prazos correndo devem ser informados por telefone ou WhatsApp.</p>
    <h3>Propriedade</h3><p>Textos, marca e imagens pertencem ao escritório ou aos autores indicados nos créditos.</p>
    <h3>Links externos</h3><p>Links para outros sites, como o Cadastro Nacional dos Advogados, mapas e redes sociais, abrem em nova aba e seguem as regras desses serviços.</p>`],
  privacidade: ['Política de privacidade', `
    <p>A ${M.razao}, CNPJ ${M.cnpj}, é a controladora dos dados enviados por este site e os trata conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018) e o sigilo profissional da advocacia.</p>
    <h3>Dados que coletamos</h3><p>Nome, e-mail, telefone ou WhatsApp, assunto e a mensagem que você escrever nos formulários de contato e de agendamento.</p>
    <h3>Para que usamos</h3><p>Só para responder ao seu pedido e marcar a reunião. Não vendemos nem compartilhamos dados para publicidade.</p>
    <h3>Confidencialidade</h3><p>Os dados enviados são tratados como confidenciais e acessados apenas pela equipe que vai atender você. Dados de saúde e de família são tratados como dados sensíveis, com acesso ainda mais restrito.</p>
    <h3>Por quanto tempo guardamos</h3><p>Pedidos que não viram contratação são apagados em até 6 meses. Dados de clientes são guardados pelo tempo exigido por lei e pelas regras da OAB.</p>
    <h3>Seus direitos</h3><p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e retirar o consentimento, pelo e-mail ${M.email}. Encarregada de dados: ${M.responsavel.split(',')[0]}.</p>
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
  equipe: C.equipe.map(({ id, nome, oab, areas: a, agenda, foto: f }) => ({ id, nome, oab, areas: a, agenda, foto: foto(f) })),
  areas: areas.map((a) => ({ id: a.id, nome: a.nome })),
};

const pagina = `${head}
<body>
${topo}
<main id="conteudo">
${capa}
${secAreas}
${secAdvogados}
${secAtendimento}
${secAgendar}
${secCanais}
${secEscritorio}
${secDepoimentos}
${secPoliticas}
${secInstagram}
${secDuvidas}
${secContato}
</main>
${rodape}
${janelas}
<script type="application/json" id="va-dados">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

// ---------- 404 (arquivo único, CSS dentro, links a partir da raiz) ----------
const pagina404 = `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página não encontrada | ${M.completo}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/img/emblema.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600&family=Gloock&display=swap" rel="stylesheet">
${T.head(`${PREFIXO}-tema`)}
<style>
:root { --fundo: #FAFAF8; --tinta: #111112; --texto: #3F3F42; --latao: #C6A15B; --toga: #0D0D0E; --linha: rgba(17,17,18,.16); color-scheme: light; }
[data-tema="escuro"] { --fundo: #0A0A0B; --tinta: #F5F3EE; --texto: #C9C7C2; --linha: rgba(245,243,238,.16); color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: var(--fundo); color: var(--texto); font: 400 17px/1.6 "Albert Sans", Arial, sans-serif; text-align: center; }
main { max-width: 560px; }
.num { display: flex; align-items: flex-end; justify-content: center; gap: 10px; font: 400 clamp(110px, 26vw, 180px)/.9 "Gloock", Georgia, serif; color: var(--tinta); }
.arco { position: relative; width: .78em; height: .78em; border: 3px solid var(--latao); border-radius: 50%; align-self: center; display: grid; place-items: center; }
.arco svg { width: 62%; color: var(--tinta); overflow: visible; }
.trav { transform-origin: 32px 28px; animation: pende 3.2s ease-in-out infinite; }
.prato-e, .prato-d { animation: contra 3.2s ease-in-out infinite; }
.prato-e { transform-origin: 16px 28px; } .prato-d { transform-origin: 48px 28px; }
@keyframes pende { 0%, 100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
@keyframes contra { 0%, 100% { transform: rotate(14deg); } 50% { transform: rotate(-14deg); } }
h1 { font: 400 clamp(30px, 5vw, 42px)/1.15 "Gloock", Georgia, serif; color: var(--tinta); margin: 26px 0 10px; }
p { margin: 0 auto 28px; max-width: 44ch; }
.btns { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
a { display: inline-flex; align-items: center; justify-content: center; height: 50px; padding: 0 22px; border-radius: 3px; text-decoration: none; font-weight: 600; }
.a1 { background: var(--latao); color: #0D0D0E; } .a2 { border: 1px solid var(--linha); color: var(--tinta); }
a:hover { background: var(--toga); color: #F5F3EE; border-color: var(--toga); }
@media (max-width: 480px) { .btns { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .trav, .prato-e, .prato-d { animation: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-label="404"><span>4</span><span class="arco"><svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32 6v40M22 46h20"/><g class="trav"><path d="M16 28h32"/><g class="prato-e"><path d="M16 28l-6 12M16 28l6 12M8.5 40a7.5 4 0 0 0 15 0Z"/></g><g class="prato-d"><path d="M48 28l-6 12M48 28l6 12M40.5 40a7.5 4 0 0 0 15 0Z"/></g></g></svg></span><span>4</span></p>
  <h1>Esta porta não leva a nenhuma sala.</h1>
  <p>O endereço não existe ou mudou de lugar. Volte ao início para falar com os advogados ou chame a equipe no WhatsApp.</p>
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
for (const nome of usadas) fs.copyFileSync(path.join(BASE, 'img', 'fotos', `${nome}.webp`), path.join(SAIDA, 'assets', 'img', 'fotos', `${nome}.webp`));
fs.copyFileSync(path.join(BASE, 'img', MAPA), path.join(SAIDA, 'assets', 'img', MAPA));
fs.writeFileSync(path.join(SAIDA, 'assets', 'img', 'emblema.svg'), emblema().replace('class="emblema "', 'xmlns="http://www.w3.org/2000/svg"').replace(/currentColor/g, '#0D0D0E'));
fs.writeFileSync(path.join(SAIDA, 'assets', 'style.css'), fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8') + T.css);
fs.writeFileSync(path.join(SAIDA, 'assets', 'app.js'), fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8') + T.js(`${PREFIXO}-tema`, COR_CLARO, COR_ESCURO));
fs.writeFileSync(path.join(SAIDA, 'index.html'), pagina);
fs.writeFileSync(path.join(SAIDA, '404.html'), pagina404);
fs.writeFileSync(path.join(SAIDA, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${M.dominio}/sitemap.xml\n`);
fs.writeFileSync(path.join(SAIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${M.dominio}/</loc></url>\n</urlset>\n`);
console.log('ok', path.relative(process.cwd(), SAIDA));
