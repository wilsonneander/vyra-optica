/* Cerne Premium: desenho das listas editáveis (planos, modalidades, horários, equipe, galeria, evolução, depoimentos,
   unidades e conteúdos). O mesmo arquivo roda no build (Node, gera o HTML estático para buscadores) e no navegador
   (redesenha a lista quando o painel muda os dados ou desliga uma seção). Funções puras: recebem os dados e o contexto
   e devolvem HTML.
   ctx = { I: ícones, foto(nome), wa(mensagem), ativas: Set de seções e modalidades ligadas, d: dados completos } */
(function (raiz) {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const listaE = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}`);
  const CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const LONGO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  const fala = (t) => String(t).replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
  const por = (lista, id) => (lista || []).find((x) => x.id === id);
  const liga = (ctx, id) => ctx.ativas.has(id);
  const nomesMods = (ctx, ids) => (ids || []).filter((id) => liga(ctx, id)).map((id) => por(ctx.d.modalidades, id)?.nome).filter(Boolean);

  // títulos sobem palavra por palavra; o texto inteiro fica no aria-label
  // "|" no texto marca onde começa a parte em cinza do título (o caractere não aparece)
  const semMarca = (t) => String(t ?? '').replace(/\s*\|\s*/g, ' ').trim();
  const palavras = (t) => {
    let tom = false, k = 0;
    return String(t ?? '').split(/\s+/).filter(Boolean).map((p) => {
      if (p === '|') { tom = true; return ''; }
      return `<span class="pal${tom ? ' tom' : ''}" style="--k:${k++}"><span>${esc(p)}</span></span>`;
    }).filter(Boolean).join(' ');
  };

  // botão com o cerne que cresce por trás do texto e o texto que troca no hover
  const btn = (ctx, href, txt, { cls = 'btn-cheio', ic = 'seta', attrs = '', tag = 'a' } = {}) => {
    const corpo = `<span class="btn-fundo" aria-hidden="true"></span><span class="btn-txt" data-txt="${esc(txt)}"><span>${esc(txt)}</span></span>${ic ? ctx.I[ic] : ''}`;
    return tag === 'a'
      ? `<a class="btn ${cls}" href="${href}" data-magnetic${attrs}>${corpo}</a>`
      : `<button type="button" class="btn ${cls}" data-magnetic${attrs}>${corpo}</button>`;
  };

  const horariosDaMod = (ctx, m) => {
    const aulas = (ctx.d.grade || []).filter((g) => g.mod === m.id);
    if (!aulas.length) return m.horario ? [m.horario] : ['Horário combinado com o professor.'];
    return aulas.map((a) => `${listaE(a.dias.map((d) => CURTO[d]))}, ${fala(a.hora)}, ${por(ctx.d.unidades, a.un)?.nome || ''}`);
  };

  const R = {
    esc, palavras, semMarca, btn, listaE, fala, CURTO, LONGO,

    // ---------- modalidades: capítulos do filme horizontal ----------
    capitulos(mods, ctx) {
      const vis = mods.filter((m) => liga(ctx, m.id));
      if (!vis.length) return '<p class="vazio">Nenhuma modalidade ligada no painel.</p>';
      return vis.map((m) => {
        const prof = por(ctx.d.equipe, m.prof);
        const seg = por(ctx.d.segmentos, m.seg);
        // cartões empilhados: cada um gruda no topo e o próximo sobe por cima; foto retangular ao lado
        return `<article class="cap" id="mod-${esc(m.id)}" data-mod="${esc(m.id)}" aria-labelledby="cap-${esc(m.id)}">
  <div class="cap-txt">
    <p class="cap-topo"><span>${esc(seg?.nome || '')}</span><span>${esc(m.duracao)}</span></p>
    <h3 class="cap-nome" id="cap-${esc(m.id)}">${esc(m.nome)}</h3>
    <p class="cap-frase">${esc(m.frase || '')}</p>
    <p class="cap-desc">${esc(m.descricao)}</p>
    <p class="cap-rot">Inclui</p>
    <ul class="cap-inclui">${(m.inclui || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <dl class="cap-dados">
      ${prof ? `<div><dt>Professor</dt><dd>${esc(prof.nome)}</dd></div>` : ''}
      <div><dt>Nível</dt><dd>${esc(m.nivel)}</dd></div>
      <div><dt>Valor</dt><dd>${esc(m.valor)}</dd></div>
      <div><dt>Horários</dt><dd>${horariosDaMod(ctx, m).map(esc).join('<br>')}</dd></div>
    </dl>
    <div class="cap-btns">${btn(ctx, '#experimental', 'Aula experimental', { attrs: ` data-exp-mod="${esc(m.id)}" data-cursor="Agendar"` })}</div>
  </div>
  <figure class="cap-foto"><img src="${ctx.foto(m.foto)}" alt="Aula de ${esc(m.nome.toLowerCase())} na Cerne" width="1100" height="1400" loading="lazy"></figure>
</article>`;
      }).join('\n');
    },

    // ---------- planos: colunas que se abrem; só aparecem os planos com alguma modalidade ligada ----------
    planos(planos, ctx) {
      const vis = planos.filter((p) => nomesMods(ctx, p.mods).length);
      if (!vis.length) return '<p class="vazio">Nenhum plano com modalidades ligadas.</p>';
      return `<ul class="pl-lista" style="--n:${vis.length}">${vis.map((p) => {
        const [reais, cent = '00'] = String(p.preco).split(',');
        return `<li class="plano${p.destaque ? ' plano-destaque' : ''}" data-plano="${esc(p.id)}" tabindex="-1">
  <div class="pl-topo">
    ${p.destaque ? `<p class="pl-selo">${esc(p.destaque)}</p>` : ''}
    <h3 class="pl-nome">${esc(p.nome)}</h3>
    <p class="pl-res">${esc(p.resumo)}</p>
  </div>
  <p class="pl-preco" aria-label="R$ ${esc(p.preco)} ${esc(p.periodo)}"><small>R$</small><b>${esc(reais)}</b><span>,${esc(cent)}<em>${esc(p.periodo)}</em></span></p>
  <p class="pl-fid">${esc(p.fidelidade)}</p>
  <div class="pl-corpo">
    <p class="pl-rot">Modalidades incluídas</p>
    <p class="pl-mods">${esc(listaE(nomesMods(ctx, p.mods)))}</p>
    <p class="pl-rot">Benefícios</p>
    <ul class="lista-check">${(p.beneficios || []).map((b) => `<li>${ctx.I.check}<span>${esc(b)}</span></li>`).join('')}</ul>
    <p class="pl-cond">${esc(p.condicoes)}</p>
  </div>
  ${btn(ctx, ctx.wa(`Olá! Vim pelo site da Cerne e quero me matricular no plano ${p.nome} (R$ ${p.preco} ${p.periodo}).`), 'Matricular', { cls: p.destaque ? 'btn-cheio' : 'btn-linha', ic: 'whats', attrs: ' target="_blank" rel="noopener" data-cursor="Matrícula"' })}
</li>`;
      }).join('')}</ul>`;
    },

    // ---------- horários: abas por dia e filtro por unidade (texto sublinhado) ----------
    grade(grade, ctx) {
      const aulas = grade.filter((g) => liga(ctx, g.mod));
      const hoje = ctx.hoje ?? 1;
      const ordem = [1, 2, 3, 4, 5, 6, 0];
      const unsUsadas = ctx.d.unidades.filter((u) => aulas.some((a) => a.un === u.id));
      return `<div class="gr-filtros">
  <div class="gr-dias" role="tablist" aria-label="Dia da semana">${ordem.map((d) => `<button type="button" role="tab" id="gd-${d}" aria-controls="gp-${d}" aria-selected="${d === hoje}" tabindex="${d === hoje ? 0 : -1}"><span class="gd-l">${LONGO[d]}</span><span class="gd-c" aria-hidden="true">${CURTO[d]}</span><sup>${aulas.filter((a) => a.dias.includes(d)).length}</sup></button>`).join('')}</div>
  ${unsUsadas.length > 1 ? `<div class="gr-uns" role="group" aria-label="Filtrar por unidade"><button type="button" data-gr-un="todas" aria-pressed="true">Todas as unidades</button>${unsUsadas.map((u) => `<button type="button" data-gr-un="${esc(u.id)}" aria-pressed="false">${esc(u.nome)}</button>`).join('')}</div>` : ''}
</div>
${ordem.map((d) => {
        const doDia = aulas.filter((a) => a.dias.includes(d)).sort((a, b) => a.hora.localeCompare(b.hora));
        return `<div class="gr-painel" role="tabpanel" id="gp-${d}" aria-labelledby="gd-${d}"${d === hoje ? '' : ' hidden'}>
  ${doDia.length ? `<ol class="gr-lista">${doDia.map((a) => {
          const m = por(ctx.d.modalidades, a.mod), p = por(ctx.d.equipe, a.prof), u = por(ctx.d.unidades, a.un);
          return `<li class="gr-aula" data-un="${esc(a.un)}"><time>${esc(fala(a.hora))}</time><div class="gr-info"><b>${esc(a.nome || m?.nome || '')}</b><span>${esc(p?.nome || '')}, ${esc(u?.nome || '')}</span></div><span class="gr-vagas">${a.vagas} vagas</span><button type="button" class="link-seta" data-exp-mod="${esc(a.mod)}" data-exp-prof="${esc(a.prof)}">Experimentar${ctx.I.seta}</button></li>`;
        }).join('')}</ol>` : '<p class="vazio">Sem aulas de turma neste dia. O salão de musculação funciona no horário do clube.</p>'}
</div>`;
      }).join('\n')}`;
    },

    // ---------- equipe: nomes grandes; a foto segue o mouse e o nome abre a ficha ----------
    equipe(equipe, ctx) {
      const vis = equipe.filter((p) => nomesMods(ctx, p.mods).length);
      return `<ul class="eq-lista">${vis.map((p) => `<li class="eq-item" data-foto="${ctx.foto(p.foto)}">
  <h3><button type="button" class="eq-nome" aria-expanded="false" aria-controls="eq-${esc(p.id)}" data-cursor="Conhecer"><span class="eq-n">${esc(p.nome)}</span><span class="eq-cargo">${esc(p.cargo)}</span>${ctx.I.mais}</button></h3>
  <div class="eq-det" id="eq-${esc(p.id)}" hidden>
    <img src="${ctx.foto(p.foto)}" alt="Retrato de ${esc(p.nome)}" width="800" height="1000" loading="lazy">
    <div class="eq-det-txt">
      <p>${esc(p.texto)}</p>
      <dl><div><dt>Formação</dt><dd>${esc(p.formacao)}</dd></div><div><dt>Modalidades</dt><dd>${esc(listaE(nomesMods(ctx, p.mods)))}</dd></div><div><dt>Registro</dt><dd>${esc(p.cref)}</dd></div></dl>
      <button type="button" class="link-seta" data-exp-prof="${esc(p.id)}" data-exp-mod="${esc(p.mods.find((id) => liga(ctx, id)) || '')}">Treinar com ${esc(p.nome.split(' ')[0])}${ctx.I.seta}</button>
    </div>
  </div>
</li>`).join('')}</ul>`;
    },

    // ---------- estrutura: carrossel de fotos grandes ----------
    estrutura(galeria, ctx) {
      return galeria.filter((g) => g.estrutura).map((g, i) => `<li class="est-slide" aria-roledescription="slide" aria-label="${i + 1}: ${esc(g.legenda)}"><figure><img src="${ctx.foto(g.foto)}" alt="${esc(g.legenda)}" width="1500" height="1000" loading="lazy" draggable="false"><figcaption><b>${esc(g.cat)}</b>${esc(g.legenda)}</figcaption></figure></li>`).join('');
    },

    // ---------- galeria: colagem com categorias em texto ----------
    galeria(galeria, ctx) {
      const cats = [...new Set(galeria.map((g) => g.cat))];
      return `<div class="gal-cats" role="group" aria-label="Filtrar fotos por categoria">${[['todas', 'Todas', galeria.length], ...cats.map((c) => [c, c, galeria.filter((g) => g.cat === c).length])].map(([v, n, q], i) => `<button type="button" data-cat="${esc(v)}" aria-pressed="${i === 0}">${esc(n)}<sup>${q}</sup></button>`).join('')}</div>
<ul class="gal-colagem">${galeria.map((g, i) => `<li class="gal-item gi-${i % 7}" data-cat="${esc(g.cat)}"><button type="button" data-ampliar="${ctx.foto(g.foto)}" data-leg="${esc(g.legenda)}" aria-label="Ampliar: ${esc(g.legenda)}" data-cursor="Ampliar"><img src="${ctx.foto(g.foto)}" alt="${esc(g.legenda)}" width="1500" height="1000" loading="lazy"></button></li>`).join('')}</ul>`;
    },

    // ---------- evolução: comparação antes e depois com controle de arrastar ----------
    evolucao(hist, ctx) {
      const vis = hist.filter((h) => h.autorizado && liga(ctx, h.mod));
      if (!vis.length) return '<p class="vazio">Nenhuma história publicada para as modalidades ligadas.</p>';
      return `<div class="evo-nomes" role="tablist" aria-label="Histórias de evolução">${vis.map((h, i) => `<button type="button" role="tab" id="et-${esc(h.id)}" aria-controls="ep-${esc(h.id)}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><b>${esc(h.nome)}</b><span>${esc(por(ctx.d.modalidades, h.mod)?.nome || '')}</span></button>`).join('')}</div>
${vis.map((h, i) => {
        const prof = por(ctx.d.equipe, h.prof);
        return `<article class="evo" role="tabpanel" id="ep-${esc(h.id)}" aria-labelledby="et-${esc(h.id)}"${i ? ' hidden' : ''}>
  <div class="comp" style="--pos:50%" data-comp>
    <img class="comp-depois" src="${ctx.foto(h.depois)}" alt="${esc(h.nome)} em ${esc(h.rotDepois.toLowerCase())}" width="1100" height="1100" loading="lazy" draggable="false">
    <div class="comp-antes"><img src="${ctx.foto(h.antes)}" alt="${esc(h.nome)} em ${esc(h.rotAntes.toLowerCase())}" width="1100" height="1100" loading="lazy" draggable="false"></div>
    <span class="comp-rot comp-rot-a">${esc(h.rotAntes)}</span><span class="comp-rot comp-rot-d">${esc(h.rotDepois)}</span>
    <span class="comp-alca" aria-hidden="true">${ctx.I.arrasta}</span>
    <input class="comp-range" type="range" min="0" max="100" value="50" aria-label="Comparar ${esc(h.rotAntes.toLowerCase())} e ${esc(h.rotDepois.toLowerCase())} de ${esc(h.nome)}" data-cursor="Arrastar">
  </div>
  <div class="evo-txt">
    <p class="evo-quem">${esc(h.nome)}, ${esc(h.idade)} anos${prof ? `, com ${esc(prof.nome)}` : ''}</p>
    <h3 class="evo-res">${esc(h.resumo)}</h3>
    <p>${esc(h.jornada)}</p>
    <dl class="evo-marcos">${(h.marcos || []).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${h.depoimento ? `<blockquote class="evo-dep">${esc(h.depoimento)}</blockquote>` : ''}
  </div>
</article>`;
      }).join('\n')}`;
    },

    // ---------- depoimentos: faixa de citações que corre sozinha ----------
    depoimentos(dep, ctx) {
      const um = dep.map((d) => `<li class="dep"><p class="dep-nota" aria-label="Nota ${d.nota} de 5">${ctx.I.nota.repeat(d.nota)}</p><blockquote>${esc(d.texto)}</blockquote><p class="dep-quem"><b>${esc(d.nome)}</b><span>${esc(d.sobre)}</span></p></li>`).join('');
      // a lista se repete para a faixa correr sem emenda; a cópia fica escondida dos leitores de tela
      return `<ul class="dep-trilho">${um}</ul><ul class="dep-trilho" aria-hidden="true">${um}</ul>`;
    },

    // ---------- unidades: nomes à esquerda, foto e dados da escolhida à direita ----------
    unidades(uns, ctx) {
      return `<div class="un-nomes" role="tablist" aria-label="Unidades">${uns.map((u, i) => `<button type="button" role="tab" id="ut-${esc(u.id)}" aria-controls="up-${esc(u.id)}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><span>${esc(u.nome)}</span><small>${esc(u.bairro)}</small></button>`).join('')}</div>
<div class="un-palco">${uns.map((u, i) => `<article class="un" role="tabpanel" id="up-${esc(u.id)}" aria-labelledby="ut-${esc(u.id)}"${i ? ' hidden' : ''}>
  <figure class="un-foto"><img src="${ctx.foto(u.foto)}" alt="Unidade ${esc(u.nome)} da Cerne" width="1500" height="1000" loading="lazy"></figure>
  <div class="un-txt">
    <p class="un-end">${ctx.I.pino}<span>${esc(u.rua)}, ${esc(u.bairro)}<br>São Paulo, SP, CEP ${esc(u.cep)}</span></p>
    <p>${esc(u.nota)}</p>
    <p class="un-mods"><b>Modalidades:</b> ${esc(listaE(nomesMods(ctx, u.tem)))}</p>
    <div class="un-btns">${btn(ctx, `https://www.openstreetmap.org/directions?to=${u.lat}%2C${u.lon}`, 'Como chegar', { cls: 'btn-linha', ic: 'rota', attrs: ' target="_blank" rel="noopener"' })}${btn(ctx, '#experimental', 'Agendar aqui', { cls: 'btn-texto', attrs: ` data-exp-un="${esc(u.id)}"` })}</div>
  </div>
</article>`).join('')}</div>`;
    },

    // ---------- conteúdos: lista editorial; o texto completo abre numa janela ----------
    conteudos(posts, ctx) {
      return posts.map((p) => {
        const autor = por(ctx.d.equipe, p.autor);
        const [a, m, d] = String(p.data).split('-');
        return `<li class="post" data-foto="${ctx.foto(p.foto)}">
  <button type="button" class="post-btn" data-post="${esc(p.id)}" data-cursor="Ler">
    <span class="post-meta"><span>${esc(p.cat)}</span><time datetime="${esc(p.data)}">${+d}/${+m}/${a}</time></span>
    <span class="post-tit">${esc(p.titulo)}</span>
    <span class="post-res">${esc(p.resumo)}${autor ? ` Por ${esc(autor.nome)}.` : ''}</span>
  </button>
  <div class="post-corpo" hidden><img src="${ctx.foto(p.foto)}" alt="" width="1500" height="1000" loading="lazy">${(p.corpo || []).map((t) => `<p>${esc(t)}</p>`).join('')}</div>
</li>`;
      }).join('');
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  else raiz.CerneRender = R;
})(typeof window !== 'undefined' ? window : globalThis);
