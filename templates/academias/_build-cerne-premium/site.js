/* Cerne Premium: comportamento do site público (index.html). Usa window.Cerne (base.js) e window.CerneRender (render.js). */
(() => {
  'use strict';
  const K = window.Cerne;
  if (!K) return;
  const { $, $$, R, reduz, fino, limita } = K;
  const raiz = document.documentElement;

  // ===================== CONFIGURAÇÃO DO PAINEL: redesenha as listas =====================
  // sem configuração salva, fica o HTML gerado no build; com ela, cada lista é redesenhada com os dados e as seções ligadas
  const desenha = () => {
    const c = K.ctx();
    $$('[data-render]').forEach((el) => {
      const tipo = el.dataset.render;
      const fonte = { capitulos: c.d.modalidades, planos: c.d.planos, grade: c.d.grade, equipe: c.d.equipe, estrutura: c.d.galeria, galeria: c.d.galeria, evolucao: c.d.evolucao, depoimentos: c.d.depoimentos, unidades: c.d.unidades, conteudos: c.d.conteudos }[tipo];
      if (fonte && R[tipo]) el.innerHTML = R[tipo](fonte, c);
    });
    K.ligaMagneticos();
  };
  if (K.temConfig()) desenha();
  else {
    // o build marca segunda-feira; aqui a aba de horários abre no dia de hoje
    const hoje = new Date().getDay();
    $(`.gr-dias [role="tab"][aria-controls="gp-${hoje}"]`)?.click();
  }
  // mudou no painel (outra aba)? recarrega para aplicar tudo antes de pintar
  addEventListener('storage', (e) => { if (e.key === `${K.P}-config`) location.reload(); });
  const ativas = K.ativas();
  const dados = K.dados();
  const por = (lista, id) => lista.find((x) => x.id === id);

  // ===================== ABAS (horários, evolução, unidades, regras) =====================
  const ativaAba = (aba, foco = false) => {
    const lista = aba.closest('[role="tablist"]');
    $$('[role="tab"]', lista).forEach((a) => {
      const sim = a === aba;
      a.setAttribute('aria-selected', String(sim));
      a.tabIndex = sim ? 0 : -1;
      const painel = document.getElementById(a.getAttribute('aria-controls'));
      if (!painel) return;
      painel.hidden = !sim;
      if (sim) { painel.classList.remove('entra'); void painel.offsetWidth; painel.classList.add('entra'); }
    });
    if (foco) aba.focus();
    K.coletaCenas(); K.rola();
  };
  document.addEventListener('click', (e) => { const a = e.target.closest('[role="tab"]'); if (a && !a.closest('.app')) ativaAba(a); });
  document.addEventListener('keydown', (e) => {
    const a = e.target.closest?.('[role="tab"]');
    if (!a) return;
    const abas = $$('[role="tab"]', a.closest('[role="tablist"]')), k = abas.indexOf(a);
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: -k, End: abas.length - 1 - k }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    ativaAba(abas[(k + d + abas.length) % abas.length], true);
  });
  // links "ler as regras" abrem a aba certa
  document.addEventListener('click', (e) => { const l = e.target.closest('[data-pol]'); if (l) { const aba = $(`[data-pol-aba="${l.dataset.pol}"]`); if (aba) ativaAba(aba); } });

  // ===================== CAPA: a janela afunda e o fundo se afasta na rolagem =====================
  const capa = $('.capa');
  if (capa && !reduz) K.posRolagem.push((y, vh) => capa.style.setProperty('--h', limita(y / (vh * 0.9)).toFixed(3)));

  // ===================== MODALIDADES: filme horizontal guiado pela rolagem =====================
  const filme = $('[data-filme]'), trilho = $('.filme-trilho'), prog = $('[data-filme-prog]');
  const grande = matchMedia('(min-width: 900px)');
  let percurso = 0;
  const mede = () => {
    if (!filme || !trilho) return;
    if (grande.matches && !reduz) {
      percurso = Math.max(0, trilho.scrollWidth - innerWidth);
      filme.style.height = `${percurso + innerHeight}px`;
      filme.classList.add('filme-preso');
    } else { filme.style.height = ''; filme.classList.remove('filme-preso'); trilho.style.translate = ''; }
  };
  mede();
  addEventListener('resize', mede);
  document.fonts?.ready.then(mede);
  if (filme) {
    K.posRolagem.push(() => {
      if (!filme.classList.contains('filme-preso')) return;
      const r = filme.getBoundingClientRect();
      const k = limita(-r.top / Math.max(1, percurso));
      trilho.style.translate = `${(-k * percurso).toFixed(1)}px 0`;
      prog?.style.setProperty('--k', k.toFixed(4));
      // o capítulo no centro da tela acende; os vizinhos ficam em segundo plano
      const meio = innerWidth / 2;
      $$('.cap', trilho).forEach((c) => { const b = c.getBoundingClientRect(); c.classList.toggle('no-centro', b.left < meio && b.right > meio); });
    });
    trilho.addEventListener('scroll', () => { if (!filme.classList.contains('filme-preso')) prog?.style.setProperty('--k', (trilho.scrollLeft / Math.max(1, trilho.scrollWidth - trilho.clientWidth)).toFixed(4)); }, { passive: true });
    // índice: no computador, rola até a posição vertical em que o capítulo passa pelo centro
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#mod-"]');
      if (!a) return;
      const cap = document.getElementById(a.hash.slice(1));
      if (!cap || !trilho.contains(cap)) return;
      e.preventDefault();
      if (filme.classList.contains('filme-preso')) {
        const alvo = filme.getBoundingClientRect().top + scrollY + Math.min(percurso, Math.max(0, cap.offsetLeft - 80));
        scrollTo({ top: alvo, behavior: reduz ? 'auto' : 'smooth' });
      } else {
        filme.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
        trilho.scrollTo({ left: cap.offsetLeft - 16, behavior: reduz ? 'auto' : 'smooth' });
      }
    });
  }

  // ===================== HORÁRIOS: filtro por unidade e "aberto agora" =====================
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-gr-un]');
    if (!b) return;
    $$('[data-gr-un]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('.gr-aula').forEach((li) => { li.hidden = b.dataset.grUn !== 'todas' && li.dataset.un !== b.dataset.grUn; });
    K.rola();
  });
  const aberto = () => {
    const ag = new Date(), [a, f] = dados.horario[ag.getDay()];
    const min = ag.getHours() * 60 + ag.getMinutes(), m = (t) => { const [h, mm] = t.split(':').map(Number); return h * 60 + mm; };
    const txt = min >= m(a) && min < m(f) ? `Aberto agora, até ${R.fala(f)}.` : `Fechado agora. Hoje abre ${R.fala(a)} e fecha ${R.fala(f)}.`;
    $$('[data-aberto]').forEach((p) => { p.textContent = txt; });
    $(`[data-fn-dia="${ag.getDay()}"]`)?.classList.add('hoje');
  };
  aberto();

  // ===================== EQUIPE: foto que segue o mouse e ficha que abre =====================
  const flutua = $('.eq-flutua'), flutuaImg = $('.eq-flutua img');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.eq-nome');
    if (!b) return;
    const aberto = b.getAttribute('aria-expanded') === 'true';
    $$('.eq-nome[aria-expanded="true"]').forEach((x) => { x.setAttribute('aria-expanded', 'false'); document.getElementById(x.getAttribute('aria-controls')).hidden = true; });
    if (!aberto) { b.setAttribute('aria-expanded', 'true'); document.getElementById(b.getAttribute('aria-controls')).hidden = false; }
    K.rola();
  });
  if (fino && !reduz && flutua) {
    document.addEventListener('pointerover', (e) => {
      const li = e.target.closest?.('.eq-item');
      if (!li || li.querySelector('.eq-nome[aria-expanded="true"]')) { flutua.classList.remove('mostra'); return; }
      if (flutuaImg.getAttribute('src') !== li.dataset.foto) flutuaImg.src = li.dataset.foto;
      flutua.classList.add('mostra');
    });
    document.addEventListener('pointermove', (e) => {
      if (!flutua.classList.contains('mostra')) return;
      if (!e.target.closest?.('.eq-item')) { flutua.classList.remove('mostra'); return; }
      flutua.style.translate = `${e.clientX + 28}px ${e.clientY - 140}px`;
    }, { passive: true });
  }
  // conteúdos: a foto do texto acompanha o mouse na lista
  const postFlutua = $('.post-flutua'), postImg = $('.post-flutua img');
  if (fino && !reduz && postFlutua) {
    document.addEventListener('pointermove', (e) => {
      const li = e.target.closest?.('.post');
      if (!li) { postFlutua.classList.remove('mostra'); return; }
      if (postImg.getAttribute('src') !== li.dataset.foto) postImg.src = li.dataset.foto;
      postFlutua.classList.add('mostra');
      postFlutua.style.translate = `${e.clientX + 24}px ${e.clientY - 110}px`;
    }, { passive: true });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-post]');
    if (!b) return;
    const li = b.closest('.post'), j = $('[data-jan-post]');
    $('[data-jp-meta]', j).textContent = $('.post-meta', li).textContent.trim().replace(/\s+/g, ' ');
    $('[data-jp-tit]', j).textContent = $('.post-tit', li).textContent;
    $('[data-jp-corpo]', j).innerHTML = $('.post-corpo', li).innerHTML;
    K.abreJanela(j);
  });

  // ===================== ESTRUTURA: carrossel com setas, arraste e pausa no mouse =====================
  $$('[data-carrossel]').forEach((car) => {
    const tr = $('.car-trilho', car), barra = $('[data-car-prog]', car);
    const passo = () => ($('.est-slide', tr)?.getBoundingClientRect().width || 400) + 24;
    const vai = (d) => {
      const fim = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 4;
      tr.scrollTo({ left: d > 0 && fim ? 0 : tr.scrollLeft + d * passo(), behavior: reduz ? 'auto' : 'smooth' });
    };
    $('[data-car-ant]', car).addEventListener('click', () => vai(-1));
    $('[data-car-prox]', car).addEventListener('click', () => vai(1));
    tr.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); vai(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); vai(-1); } });
    tr.addEventListener('scroll', () => barra?.style.setProperty('--k', (tr.scrollLeft / Math.max(1, tr.scrollWidth - tr.clientWidth)).toFixed(4)), { passive: true });
    // arrastar com o mouse (no toque, a rolagem lateral já é nativa)
    let x0 = 0, s0 = 0, arrasta = false, moveu = false;
    tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; arrasta = true; moveu = false; x0 = e.clientX; s0 = tr.scrollLeft; tr.setPointerCapture(e.pointerId); });
    tr.addEventListener('pointermove', (e) => { if (!arrasta) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) { moveu = true; tr.classList.add('arrastando'); } tr.scrollLeft = s0 - dx; });
    const solta = () => { arrasta = false; tr.classList.remove('arrastando'); };
    tr.addEventListener('pointerup', solta); tr.addEventListener('pointercancel', solta);
    tr.addEventListener('click', (e) => { if (moveu) { e.preventDefault(); e.stopPropagation(); moveu = false; } }, true);
    // avança sozinho só enquanto aparece na tela, sem o mouse em cima e sem foco dentro
    if (!reduz) {
      let visivel = false, pausa = false;
      new IntersectionObserver(([en]) => { visivel = en.isIntersecting; }, { threshold: 0.4 }).observe(car);
      car.addEventListener('pointerenter', () => { pausa = true; });
      car.addEventListener('pointerleave', () => { pausa = false; });
      car.addEventListener('focusin', () => { pausa = true; });
      car.addEventListener('focusout', () => { pausa = false; });
      setInterval(() => { if (visivel && !pausa && !document.hidden) vai(1); }, 5200);
    }
  });

  // ===================== GALERIA: filtro por categoria =====================
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b || !b.closest('.gal-cats')) return;
    $$('.gal-cats [data-cat]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('.gal-item').forEach((li) => {
      const mostra = b.dataset.cat === 'todas' || li.dataset.cat === b.dataset.cat;
      if (mostra && li.hidden) { li.hidden = false; li.classList.remove('entra'); void li.offsetWidth; li.classList.add('entra'); } else if (!mostra) li.hidden = true;
    });
    K.rola();
  });

  // ===================== EVOLUÇÃO: comparar antes e depois =====================
  const posComp = (comp, v) => { comp.style.setProperty('--pos', `${limita(v, 0, 100)}%`); const r = $('.comp-range', comp); if (r && +r.value !== Math.round(v)) r.value = Math.round(v); };
  document.addEventListener('input', (e) => { if (e.target.matches('.comp-range')) posComp(e.target.closest('[data-comp]'), +e.target.value); });
  // arrastar em qualquer ponto da foto (mouse ou toque); o range continua para teclado e leitores de tela
  let compAtivo = null;
  document.addEventListener('pointerdown', (e) => {
    const comp = e.target.closest('[data-comp]');
    if (!comp) return;
    compAtivo = comp;
    const r = comp.getBoundingClientRect();
    posComp(comp, ((e.clientX - r.left) / r.width) * 100);
    comp.classList.add('arrastando');
  });
  addEventListener('pointermove', (e) => { if (!compAtivo) return; const r = compAtivo.getBoundingClientRect(); posComp(compAtivo, ((e.clientX - r.left) / r.width) * 100); }, { passive: true });
  addEventListener('pointerup', () => { compAtivo?.classList.remove('arrastando'); compAtivo = null; });
  // primeira vez que a comparação aparece, o controle faz um vai e vem curto para mostrar que dá para arrastar
  if (!reduz && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const comp = en.target, ini = performance.now();
      const anda = (t) => { const k = (t - ini) / 1400; if (k >= 1 || compAtivo) return posComp(comp, 50); posComp(comp, 50 + Math.sin(k * Math.PI * 2) * 18 * (1 - k)); requestAnimationFrame(anda); };
      requestAnimationFrame(anda);
    }), { threshold: 0.6 });
    $$('[data-comp]').forEach((c) => io.observe(c));
  }

  // ===================== IMC =====================
  const fImc = $('[data-imc]');
  fImc?.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('[data-msg]', fImc);
    const peso = parseFloat(String(fImc.peso.value).replace(',', '.')), alt = parseFloat(String(fImc.altura.value).replace(',', '.'));
    const erro = !(peso >= 30 && peso <= 300) ? ['peso', 'Digite o peso entre 30 e 300 kg.'] : !(alt >= 120 && alt <= 230) ? ['altura', 'Digite a altura em centímetros, entre 120 e 230.'] : null;
    fImc.peso.toggleAttribute('aria-invalid', erro?.[0] === 'peso');
    fImc.altura.toggleAttribute('aria-invalid', erro?.[0] === 'altura');
    if (erro) { msg.textContent = erro[1]; fImc[erro[0]].focus(); return; }
    msg.textContent = '';
    const r = K.imc(peso, alt);
    const res = $('[data-imc-res]');
    res.classList.remove('calculado'); void res.offsetWidth; res.classList.add('calculado');
    // o número sobe até o valor
    const alvo = r.valor, ini = performance.now(), v = $('[data-imc-valor]');
    const conta = (t) => { const k = reduz ? 1 : limita((t - ini) / 900); v.textContent = (alvo * (1 - (1 - k) ** 3)).toFixed(1).replace('.', ','); if (k < 1) requestAnimationFrame(conta); };
    requestAnimationFrame(conta);
    $('[data-imc-classe]').textContent = r.classe;
    $('[data-imc-marca]').style.setProperty('--x', r.pos.toFixed(3));
    $('[data-imc-msg]').textContent = `${r.explica} Lembre: o IMC é uma referência geral e não avalia sozinho a composição corporal ou a condição física.`;
    $('[data-imc-cta]').hidden = false;
    K.iguala();
  });

  // ===================== UNIDADES: troca de foto com cortina =====================
  // (as abas usam o mesmo ativaAba; a classe "entra" dispara a máscara no CSS)

  // ===================== AULA EXPERIMENTAL: modalidade, professor, dia e horário =====================
  const fExp = $('[data-exp]');
  if (fExp) {
    const selMod = $('[data-exp-sel="mod"]'), selProf = $('[data-exp-sel="prof"]');
    const boxDias = $('[data-exp-dias]'), boxHoras = $('[data-exp-horas]');
    const mods = dados.modalidades.filter((m) => ativas.has(m.id));
    selMod.insertAdjacentHTML('beforeend', mods.map((m) => `<option value="${m.id}">${R.esc(m.nome)}</option>`).join(''));
    const DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    const resumo = (k, v) => { $(`[data-r="${k}"]`).textContent = v; };
    // horários possíveis: as turmas da grade; sem turma (musculação e personal), horas cheias do funcionamento
    const horasDo = (mod, prof, dt) => {
      const turmas = dados.grade.filter((g) => g.mod === mod && g.prof === prof && g.dias.includes(dt.getDay()));
      if (turmas.length) return turmas.map((g) => ({ hora: g.hora, un: g.un }));
      if (dados.grade.some((g) => g.mod === mod)) return [];
      const [a, f] = dados.horario[dt.getDay()];
      const h0 = Math.ceil(+a.split(':')[0] + (+a.split(':')[1] ? 1 : 0)), h1 = +f.split(':')[0] - 1;
      return Array.from({ length: Math.max(0, h1 - h0 + 1) }, (_, i) => ({ hora: `${String(h0 + i).padStart(2, '0')}:00`, un: dados.unidades.find((u) => u.tem.includes(mod))?.id }));
    };
    const pintaProfs = (pre) => {
      const m = selMod.value;
      const profs = dados.equipe.filter((p) => p.mods.includes(m));
      selProf.innerHTML = m ? `<option value="">Escolha o professor</option>${profs.map((p) => `<option value="${p.id}">${R.esc(p.nome)}</option>`).join('')}` : '<option value="">Escolha a modalidade primeiro</option>';
      selProf.disabled = !m;
      if (pre && profs.some((p) => p.id === pre)) selProf.value = pre;
      else if (profs.length === 1) selProf.value = profs[0].id;
      resumo('mod', m ? por(dados.modalidades, m).nome : 'Escolha a modalidade');
      pintaDias();
    };
    const pintaDias = () => {
      const m = selMod.value, p = selProf.value;
      resumo('prof', p ? por(dados.equipe, p).nome : 'Escolha o professor');
      resumo('quando', 'Escolha dia e horário'); resumo('un', 'Definido pela aula');
      boxHoras.innerHTML = '<p class="dica">Escolha o dia.</p>';
      if (!m || !p) { boxDias.innerHTML = '<p class="dica">Escolha o professor para ver os próximos dias.</p>'; return; }
      const dias = [];
      for (let i = 1; i <= 21 && dias.length < 8; i++) { const dt = new Date(); dt.setDate(dt.getDate() + i); if (horasDo(m, p, dt).length) dias.push(dt); }
      boxDias.innerHTML = dias.length ? `<div class="opcoes opcoes-dias">${dias.map((dt) => `<label><input type="radio" name="dia" value="${K.chave(dt)}" required><span><b>${dt.getDate()}/${dt.getMonth() + 1}</b><small>${DIA[dt.getDay()]}</small></span></label>`).join('')}</div>` : '<p class="dica">Sem turmas nas próximas semanas. Fale com a recepção pelo WhatsApp.</p>';
    };
    boxDias.addEventListener('change', () => {
      const v = $('[name="dia"]:checked', boxDias)?.value;
      if (!v) return;
      const [a, mm, d] = v.split('-').map(Number), dt = new Date(a, mm - 1, d);
      const horas = horasDo(selMod.value, selProf.value, dt);
      boxHoras.innerHTML = `<div class="opcoes opcoes-horas">${horas.map((h) => `<label><input type="radio" name="hora" value="${h.hora}" data-un="${h.un}" required><span>${R.fala(h.hora)}</span></label>`).join('')}</div>`;
      resumo('quando', `${DIA[dt.getDay()]}, ${d}/${mm}`);
    });
    boxHoras.addEventListener('change', () => {
      const h = $('[name="hora"]:checked', boxHoras);
      if (!h) return;
      const dia = $('[name="dia"]:checked', boxDias).value.split('-');
      resumo('quando', `${R.CURTO[new Date(+dia[0], dia[1] - 1, +dia[2]).getDay()]} ${+dia[2]}/${+dia[1]} às ${R.fala(h.value)}`);
      resumo('un', por(dados.unidades, h.dataset.un)?.nome || 'A combinar');
    });
    selMod.addEventListener('change', () => pintaProfs());
    selProf.addEventListener('change', pintaDias);
    // botões "aula experimental" espalhados pelo site já chegam com a modalidade, o professor ou a unidade
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-exp-mod], [data-exp-prof], [data-exp-un]');
      if (!b || b.closest('form')) return;
      e.preventDefault();
      let mod = b.dataset.expMod;
      if (!mod && b.dataset.expUn) mod = por(dados.unidades, b.dataset.expUn)?.tem.find((id) => ativas.has(id));
      if (mod && ativas.has(mod)) { selMod.value = mod; pintaProfs(b.dataset.expProf); }
      $('#experimental')?.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth' });
      setTimeout(() => (selMod.value ? selProf : selMod).focus({ preventScroll: true }), reduz ? 0 : 700);
    });
    fExp.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!K.valida(fExp)) return;
      const f = new FormData(fExp);
      const m = por(dados.modalidades, f.get('mod')), p = por(dados.equipe, f.get('prof'));
      const h = $('[name="hora"]:checked', boxHoras), [a, mm, d] = String(f.get('dia')).split('-');
      const un = por(dados.unidades, h.dataset.un);
      const texto = `Olá! Quero agendar uma aula experimental pela Cerne.\nModalidade: ${m.nome}\nProfessor: ${p.nome}\nDia: ${+d}/${+mm}/${a} às ${R.fala(f.get('hora'))}\nUnidade: ${un?.nome || 'a combinar'}\nNome: ${String(f.get('nome')).trim()}\nWhatsApp: ${f.get('fone')}`;
      open(K.wa(texto), '_blank', 'noopener');
      $('[data-msg]', fExp).textContent = `Pedido montado no WhatsApp. A recepção confirma a aula de ${m.nome} em até 2 horas, no horário de funcionamento.`;
      K.toast('Abrimos o WhatsApp com o seu pedido pronto.');
    });
  }

  // ===================== CONTATO =====================
  const fCt = $('[data-contato]');
  fCt?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!K.valida(fCt)) return;
    const protocolo = `CRN-${Date.now().toString(36).slice(-6).toUpperCase()}`;
    $('[data-protocolo]', fCt).textContent = protocolo;
    $('[data-ok]', fCt).hidden = false;
    $$('.form-grade, .retorno, .campo, .aceite, button[type="submit"]', fCt).forEach((x) => { x.hidden = true; });
    K.toast(`Pedido ${protocolo} recebido.`);
  });

  // menu do topo marca a seção que está na tela
  if ('IntersectionObserver' in window) {
    const links = $$('.nav [data-nav]');
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.toggleAttribute('aria-current', a.dataset.nav === en.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main > [data-secao]').forEach((s) => io.observe(s));
  }
  raiz.classList.add('site-pronto');
})();
