// Carga Standard: interações da página única. Sem biblioteca.
// Topo e menu, seção atual no menu, contagem da campanha, "Aberto agora", revelar ao rolar, números, carrossel,
// modalidades por segmento, grade de aulas por dia, galeria, políticas em abas, FAQ, aula experimental, formulários e cookies.
// O script do tema é acrescentado pelo build.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const D = JSON.parse($('#carga-dados').textContent);
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rola = (el) => el.scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'start' });
  const guarda = {
    ler(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch (e) { return padrao; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento, vale só nesta visita */ } },
  };
  const wa = (msg) => `https://wa.me/${D.wa}?text=${encodeURIComponent(msg)}`;
  const RELOGIO = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5h4"/></svg>';
  const reanima = (el, cls) => { el.classList.remove(cls); if (!parado) { void el.offsetWidth; el.classList.add(cls); } };

  // a capa anima depois que as fontes chegam, para o título não pular de fonte no meio
  Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, 1500))]).then(() => raiz.classList.add('pronto'));

  // ---------- grupos de botões com a mesma largura (a do item mais longo) ----------
  const iguala = () => $$('[data-iguais]').forEach((g) => {
    g.style.removeProperty('--larg-item');
    const exibe = getComputedStyle(g).display;
    if (exibe.includes('grid') || exibe === 'none') return; // na grade as colunas já são iguais; escondido (no celular vira lista) não mede
    const maior = Math.max(...[...g.children].map((c) => c.getBoundingClientRect().width));
    g.style.setProperty('--larg-item', `${Math.ceil(maior)}px`);
  });
  document.fonts.ready.then(iguala);
  let pedidoIgual;
  addEventListener('resize', () => { cancelAnimationFrame(pedidoIgual); pedidoIgual = requestAnimationFrame(iguala); });

  // ---------- topo, menu do celular e seção atual ----------
  const topo = $('[data-topo]');
  const marcaTopo = () => topo.classList.toggle('rolou', scrollY > 10);
  addEventListener('scroll', marcaTopo, { passive: true });
  marcaTopo();
  const menuBtn = $('[data-menu]');
  const menu = $('#menu-cel');
  const abreMenu = (abrir) => {
    menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !abrir;
  };
  menuBtn.addEventListener('click', () => abreMenu(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abreMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { abreMenu(false); menuBtn.focus(); } });

  const spy = $$('[data-spy]');
  const secoes = spy.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const marcaSecao = () => {
    const linha = innerHeight * 0.35;
    let atual = null;
    secoes.forEach((s) => { if (s.getBoundingClientRect().top <= linha) atual = s; });
    spy.forEach((a) => {
      const sim = atual && a.getAttribute('href') === `#${atual.id}` && atual.getBoundingClientRect().bottom > linha;
      if (sim) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  let pedidoSpy = false;
  addEventListener('scroll', () => { if (!pedidoSpy) { pedidoSpy = true; requestAnimationFrame(() => { marcaSecao(); pedidoSpy = false; }); } }, { passive: true });
  marcaSecao();

  // ---------- campanha: contagem até o fim; depois do fim, os avisos da campanha somem ----------
  const capa = $('[data-campanha]');
  const contagem = $('[data-contagem]');
  const inicio = new Date(capa.dataset.inicio), fim = new Date(capa.dataset.fim);
  const dois = (n) => String(n).padStart(2, '0');
  const tique = () => {
    const agora = new Date();
    if (agora > fim) {
      contagem.hidden = true;
      $$('[data-so-campanha]').forEach((el) => { el.hidden = true; });
      return false;
    }
    if (agora < inicio) { contagem.hidden = true; return true; }
    const s = Math.floor((fim - agora) / 1000);
    $('[data-c="d"]', contagem).textContent = Math.floor(s / 86400);
    $('[data-c="h"]', contagem).textContent = dois(Math.floor(s / 3600) % 24);
    $('[data-c="m"]', contagem).textContent = dois(Math.floor(s / 60) % 60);
    $('[data-c="s"]', contagem).textContent = dois(s % 60);
    contagem.hidden = false;
    return true;
  };
  if (tique()) { const relogio = setInterval(() => { if (!tique()) clearInterval(relogio); }, 1000); }

  // ---------- aberto agora e o dia de hoje na tabela de horário ----------
  const hm = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const fala = (t) => t.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
  const status = () => {
    const agora = new Date();
    const hoje = D.horario[agora.getDay()];
    const min = agora.getHours() * 60 + agora.getMinutes();
    if (hoje && min >= hm(hoje[0]) && min < hm(hoje[1])) return `${RELOGIO}<span><b>Aberto agora</b>, até as ${fala(hoje[1])}</span>`;
    for (let i = 0; i < 7; i++) {
      const d = new Date(agora); d.setDate(d.getDate() + i);
      const h = D.horario[d.getDay()];
      if (!h || (i === 0 && min >= hm(h[0]))) continue;
      const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : d.toLocaleDateString('pt-BR', { weekday: 'long' });
      return `${RELOGIO}<span>Fechado agora. Abre ${quando} às ${fala(h[0])}</span>`;
    }
    return '';
  };
  $$('[data-aberto]').forEach((el) => { el.innerHTML = status(); });
  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  const agora = new Date();
  const linhaHoje = $(`[data-hor-dia="${agora.getDay()}"]`);
  if (linhaHoje) {
    linhaHoje.classList.add('hoje');
    const marca = document.createElement('span');
    marca.className = 'hor-agora';
    marca.style.setProperty('--agora', (agora.getHours() + agora.getMinutes() / 60) / 24);
    $('.hor-trilho', linhaHoje).append(marca);
  }

  // ---------- revelar ao rolar (uma vez) ----------
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rev]').forEach((el) => (parado ? el.classList.add('visto') : io.observe(el)));

  // ---------- números que contam ----------
  const conta = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    conta.unobserve(en.target);
    if (parado) return;
    const el = en.target, fimN = Number(el.dataset.conta), t0 = performance.now();
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / 1300);
      el.textContent = Math.round(fimN * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }), { threshold: 0.6 });
  $$('[data-conta]').forEach((el) => conta.observe(el));

  // ---------- carrossel: setas, barras, arrastar, pausa com o mouse ----------
  $$('[data-carrossel]').forEach((car) => {
    const trilho = $('[data-trilho]', car);
    const slides = [...trilho.children];
    const barras = $$('[data-ir]', car);
    const DUR = 5000;
    let atual = 0, timer, inicioX = null, delta = 0;
    car.style.setProperty('--dur', `${DUR}ms`);
    const agenda = () => { clearTimeout(timer); if (!parado && !car.classList.contains('pausado')) timer = setTimeout(() => vai(atual + 1), DUR); };
    const vai = (i) => {
      atual = (i + slides.length) % slides.length;
      trilho.style.translate = `${-atual * 100}% 0`;
      slides.forEach((s, j) => { s.classList.toggle('atual', j === atual); s.setAttribute('aria-hidden', String(j !== atual)); });
      barras.forEach((b, j) => {
        b.classList.toggle('feito', j < atual);
        b.classList.remove('atual'); void b.offsetWidth;
        b.classList.toggle('atual', j === atual);
        b.setAttribute('aria-current', String(j === atual));
      });
      agenda();
    };
    $('[data-ant]', car).addEventListener('click', () => vai(atual - 1));
    $('[data-prox]', car).addEventListener('click', () => vai(atual + 1));
    barras.forEach((b) => b.addEventListener('click', () => vai(Number(b.dataset.ir))));
    car.addEventListener('mouseenter', () => { car.classList.add('pausado'); clearTimeout(timer); });
    car.addEventListener('mouseleave', () => { car.classList.remove('pausado'); vai(atual); });
    car.addEventListener('focusin', () => { car.classList.add('pausado'); clearTimeout(timer); });
    car.addEventListener('focusout', (e) => { if (!car.contains(e.relatedTarget)) { car.classList.remove('pausado'); agenda(); } });
    car.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') vai(atual - 1); if (e.key === 'ArrowRight') vai(atual + 1); });
    car.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; inicioX = e.clientX; delta = 0; car.classList.add('arrastando'); car.setPointerCapture(e.pointerId); });
    car.addEventListener('pointermove', (e) => {
      if (inicioX === null) return;
      delta = e.clientX - inicioX;
      trilho.style.translate = `calc(${-atual * 100}% + ${delta}px) 0`;
    });
    const solta = () => {
      if (inicioX === null) return;
      car.classList.remove('arrastando');
      inicioX = null;
      vai(Math.abs(delta) > 60 ? atual + (delta < 0 ? 1 : -1) : atual);
    };
    car.addEventListener('pointerup', solta);
    car.addEventListener('pointercancel', solta);
    vai(0);
  });

  // ---------- filtro genérico: botões com aria-pressed que mostram só os itens da categoria ----------
  const filtro = (grupo, chave, itens, depois) => {
    const botoes = $$('button', grupo);
    botoes.forEach((b) => b.addEventListener('click', () => {
      botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      itens().forEach((el) => {
        const mostra = b.dataset[chave] === 'todas' || el.dataset[chave] === b.dataset[chave];
        el.hidden = !mostra;
        if (mostra) reanima(el, 'entra');
      });
      if (depois) depois();
    }));
  };
  filtro($('[data-filtro-mod]'), 'seg', () => $$('.mod'));
  filtro($('[data-filtro-gal]'), 'cat', () => $$('.gal-grade li'));

  // ---------- grade de aulas: dia (hoje marcado) e unidade ----------
  const NOMES_DIA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const aulas = $$('.aula');
  const diasBtns = $$('[data-grade-dias] button');
  const unBtns = $$('[data-filtro-un] button');
  const grade = { dia: agora.getDay() || 1, un: 'todas' };
  const hojeBtn = diasBtns.find((b) => Number(b.dataset.dia) === agora.getDay());
  if (hojeBtn) $('[data-hoje-txt]', hojeBtn).textContent = 'hoje';
  const mostraGrade = () => {
    diasBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.dia) === grade.dia)));
    unBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.un === grade.un)));
    let n = 0;
    aulas.forEach((li) => {
      const mostra = li.dataset.dias.split(',').map(Number).includes(grade.dia) && (grade.un === 'todas' || li.dataset.un === grade.un);
      li.hidden = !mostra;
      if (mostra) { li.style.animationDelay = `${n * 40}ms`; reanima(li, 'entra'); n++; }
    });
    $('[data-aulas-vazio]').hidden = n > 0;
    const domingo = agora.getDay() === 0 && grade.dia === 1 ? 'Domingo não tem aula coletiva. ' : '';
    $('[data-aulas-dia]').textContent = `${domingo}${NOMES_DIA[grade.dia][0].toUpperCase()}${NOMES_DIA[grade.dia].slice(1)}: ${n} ${n === 1 ? 'aula' : 'aulas'}`;
  };
  diasBtns.forEach((b) => b.addEventListener('click', () => { grade.dia = Number(b.dataset.dia); mostraGrade(); }));
  unBtns.forEach((b) => b.addEventListener('click', () => { grade.un = b.dataset.un; mostraGrade(); }));
  mostraGrade();

  // ---------- foto ampliada ----------
  const janFoto = $('[data-jan-foto]');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ampliar]');
    if (!b) return;
    $('[data-jf-img]', janFoto).src = b.dataset.ampliar;
    $('[data-jf-img]', janFoto).alt = b.dataset.leg;
    $('[data-jf-leg]', janFoto).textContent = b.dataset.leg;
    janFoto.showModal();
  });

  // ---------- políticas em abas (setas do teclado trocam de aba) ----------
  const abas = $$('[role="tab"]');
  const ativaAba = (b, foco) => {
    abas.forEach((x) => { const sim = x === b; x.setAttribute('aria-selected', String(sim)); x.tabIndex = sim ? 0 : -1; $(`#${x.getAttribute('aria-controls')}`).hidden = !sim; });
    if (foco) b.focus();
  };
  abas.forEach((b, i) => {
    b.addEventListener('click', () => ativaAba(b));
    b.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (passo) { e.preventDefault(); ativaAba(abas[(i + passo + abas.length) % abas.length], true); }
    });
  });
  // links que abrem uma política específica (regras da campanha, cancelamento, aulas)
  $$('[data-pol]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    ativaAba($(`[data-pol-aba="${a.dataset.pol}"]`));
    rola($('#politicas'));
  }));

  // ---------- FAQ em acordeão ----------
  $$('[data-faq] .faq-item button').forEach((b) => b.addEventListener('click', () => {
    const abrir = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(abrir));
    b.closest('.faq-item').classList.toggle('aberto', abrir);
  }));

  // ---------- janelas legais ----------
  document.addEventListener('click', (e) => {
    const l = e.target.closest('[data-legal]');
    if (l) { e.preventDefault(); $$('dialog[open]').forEach((d) => d.close()); $(`[data-jan-legal="${l.dataset.legal}"]`).showModal(); return; }
    if (e.target.closest('[data-fechar]')) { e.target.closest('dialog').close(); return; }
    if (e.target.tagName === 'DIALOG') e.target.close(); // clique no fundo
  });

  // ---------- formulários ----------
  const mascara = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  $$('[data-mascara]').forEach((i) => i.addEventListener('input', () => { i.value = mascara(i.value); }));
  const valida = (form) => {
    let primeiro = null;
    $$('input:not([type="radio"]), select, textarea', form).forEach((c) => {
      let ok = c.checkValidity();
      if (ok && c.type === 'email' && c.value) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value);
      if (ok && c.hasAttribute('data-mascara')) ok = c.value.replace(/\D/g, '').length >= 10;
      if (ok && c.name === 'nome') ok = c.value.trim().length >= 2;
      if (c.type !== 'checkbox') c.setAttribute('aria-invalid', String(!ok));
      if (!ok && !primeiro) primeiro = c;
    });
    return primeiro;
  };
  const erro = (form, campo) => {
    const msg = $('[data-msg]', form);
    msg.classList.remove('ok');
    msg.textContent = campo.name === 'lgpd' ? 'Para enviar, é preciso aceitar a Política de privacidade.' : 'Confira os campos destacados antes de enviar.';
    campo.focus();
  };

  // contato: confirma na tela e oferece o WhatsApp com o resumo do pedido
  $$('[data-contato]').forEach((form) => {
    const txt = $('textarea', form), cont = $('[data-contador]', form);
    txt.addEventListener('input', () => { cont.textContent = `${txt.value.length} de ${txt.maxLength}`; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ruim = valida(form);
      if (ruim) return erro(form, ruim);
      const f = new FormData(form);
      const protocolo = `CG-${Date.now().toString(36).slice(-6).toUpperCase()}`;
      $('[data-msg]', form).textContent = '';
      $('[data-protocolo]', form).textContent = protocolo;
      $('[data-ok-wa]', form).href = wa(`Olá! Sou ${f.get('nome').trim()} e enviei pelo site um pedido sobre ${f.get('assunto').toLowerCase()}, unidade ${f.get('unidade')} (protocolo ${protocolo}).`);
      [...form.children].forEach((el) => { if (!el.matches('[data-ok]')) el.hidden = true; });
      $('[data-ok]', form).hidden = false;
      // aqui entra o envio para o e-mail ou o sistema da academia; na demonstração nada sai do navegador
    });
  });

  // ---------- aula experimental: modalidade, unidade, professor, dia e horário ----------
  const ex = $('[data-exp]');
  const profsBox = $('[data-exp-profs]', ex), diasBox = $('[data-exp-dias]', ex), horasBox = $('[data-exp-horas]', ex);
  const escolha = { mod: null, un: null, prof: null, dia: null, hora: null };
  const nomeDe = (lista, id) => lista.find((x) => x.id === id)?.nome;
  const chaveDia = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  const deChave = (k) => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d); };
  const dataLonga = (k) => deChave(k).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const LIVRE = 'musculacao'; // musculação não tem turma: qualquer hora cheia do funcionamento, com quem estiver no salão

  const profsDe = (mod, un) => (mod === LIVRE
    ? D.equipe.filter((p) => p.modalidades.includes(LIVRE)).map((p) => p.id)
    : [...new Set(D.grade.filter((a) => a.mod === mod && a.un === un).map((a) => a.prof))]);
  const horasDe = (d) => {
    const dow = d.getDay();
    if (!D.horario[dow]) return [];
    if (escolha.mod === LIVRE) {
      const [a, f] = D.horario[dow].map(hm);
      const lista = [];
      for (let m = Math.ceil(a / 60) * 60 + 60; m + 60 <= f; m += 60) lista.push(`${dois(m / 60)}:00`);
      return lista;
    }
    return D.grade.filter((a) => a.mod === escolha.mod && a.un === escolha.un && a.prof === escolha.prof && a.dias.includes(dow)).map((a) => a.hora).sort();
  };
  const diasDe = () => {
    const lista = [];
    for (let i = 1; lista.length < 8 && i <= 21; i++) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
      if (horasDe(d).length) lista.push(d);
    }
    return lista;
  };
  const resumo = (campo, texto) => {
    const dd = $(`[data-r="${campo}"]`);
    if (dd.textContent === texto) return;
    dd.textContent = texto;
    reanima(dd, 'muda');
  };
  const dica = (t) => `<p class="dica">${t}</p>`;
  const marcaRadio = (nome, valor) => $$(`input[name="${nome}"]`, ex).forEach((r) => { r.checked = r.value === valor; });

  const monta = () => {
    // unidades sem a modalidade ficam riscadas
    $$('input[name="un"]', ex).forEach((r) => { r.disabled = Boolean(escolha.mod) && !D.unidades.find((u) => u.id === r.value).tem.includes(escolha.mod); });
    if (escolha.un && $(`input[name="un"][value="${escolha.un}"]`, ex).disabled) escolha.un = null;
    marcaRadio('mod', escolha.mod);
    marcaRadio('un', escolha.un);

    // professores da modalidade naquela unidade (um só já vem marcado)
    if (!escolha.mod || !escolha.un) {
      escolha.prof = null;
      profsBox.innerHTML = dica('Escolha a modalidade e a unidade para ver quem dá a aula.');
    } else {
      const ids = profsDe(escolha.mod, escolha.un);
      if (!ids.includes(escolha.prof)) escolha.prof = ids.length === 1 ? ids[0] : null;
      profsBox.innerHTML = ids.map((id) => { const p = D.equipe.find((x) => x.id === id); return `<label><input type="radio" name="prof" value="${id}"${id === escolha.prof ? ' checked' : ''}><span><img src="${p.foto}" alt="" width="40" height="40">${p.nome}</span></label>`; }).join('');
    }

    // dias com aula daquele professor, e horários do dia
    if (!escolha.prof) {
      escolha.dia = null;
      diasBox.innerHTML = dica('Escolha o professor para ver os dias.');
    } else {
      const dias = diasDe();
      if (!dias.some((d) => chaveDia(d) === escolha.dia)) escolha.dia = null;
      diasBox.innerHTML = dias.map((d) => `<button type="button" data-dia="${chaveDia(d)}" aria-pressed="${chaveDia(d) === escolha.dia}">${SEMANA[d.getDay()]}<small>${d.getDate()}/${dois(d.getMonth() + 1)}</small></button>`).join('');
    }
    if (!escolha.dia) {
      escolha.hora = null;
      horasBox.innerHTML = dica('Escolha o dia.');
    } else {
      const horas = horasDe(deChave(escolha.dia));
      if (!horas.includes(escolha.hora)) escolha.hora = horas.length === 1 ? horas[0] : null;
      horasBox.innerHTML = horas.map((h) => `<button type="button" data-hora="${h}" aria-pressed="${h === escolha.hora}">${h}</button>`).join('');
    }

    resumo('mod', nomeDe(D.modalidades, escolha.mod) || 'Escolha a modalidade');
    resumo('un', escolha.un ? `Unidade ${nomeDe(D.unidades, escolha.un)}` : 'Escolha a unidade');
    resumo('prof', nomeDe(D.equipe, escolha.prof) || 'Escolha o professor');
    resumo('quando', escolha.dia ? `${dataLonga(escolha.dia)}${escolha.hora ? `, às ${escolha.hora}` : ''}` : 'Escolha dia e horário');
  };

  ex.addEventListener('change', (e) => {
    const c = e.target;
    if (['mod', 'un', 'prof'].includes(c.name)) { escolha[c.name] = c.value; monta(); }
  });
  diasBox.addEventListener('click', (e) => { const b = e.target.closest('[data-dia]'); if (b) { escolha.dia = b.dataset.dia; monta(); } });
  horasBox.addEventListener('click', (e) => { const b = e.target.closest('[data-hora]'); if (b) { escolha.hora = b.dataset.hora; monta(); } });

  // atalhos das outras seções: modalidade, unidade, professor ou uma aula da grade
  const leva = () => { monta(); rola($('#experimental .exp-grade')); };
  $$('[data-exp-mod]').forEach((b) => b.addEventListener('click', () => { escolha.mod = b.dataset.expMod; leva(); }));
  $$('[data-exp-un]').forEach((b) => b.addEventListener('click', () => {
    escolha.un = b.dataset.expUn;
    if (escolha.mod && !D.unidades.find((u) => u.id === escolha.un).tem.includes(escolha.mod)) escolha.mod = null;
    leva();
  }));
  $$('[data-exp-prof]').forEach((b) => b.addEventListener('click', () => {
    const p = D.equipe.find((x) => x.id === b.dataset.expProf);
    escolha.mod = p.modalidades[0];
    escolha.un = D.unidades.find((u) => u.tem.includes(escolha.mod) && profsDe(escolha.mod, u.id).includes(p.id))?.id || null;
    escolha.prof = p.id;
    leva();
  }));
  $$('[data-exp-aula]').forEach((b) => b.addEventListener('click', () => {
    Object.assign(escolha, { mod: b.dataset.mod, un: b.dataset.un, prof: b.dataset.prof, hora: b.dataset.hora });
    // o próximo dia da semana escolhido na grade, a partir de amanhã
    const d = new Date(); d.setHours(0, 0, 0, 0);
    do { d.setDate(d.getDate() + 1); } while (d.getDay() !== grade.dia);
    escolha.dia = chaveDia(d);
    leva();
  }));

  ex.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('[data-msg]', ex);
    msg.classList.remove('ok');
    if (!escolha.mod || !escolha.un || !escolha.prof) { msg.textContent = 'Escolha a modalidade, a unidade e o professor.'; return; }
    if (!escolha.dia || !escolha.hora) { msg.textContent = 'Escolha o dia e o horário da aula.'; return; }
    const ruim = valida(ex);
    if (ruim) return erro(ex, ruim);
    const f = new FormData(ex);
    const texto = [
      'Olá! Gostaria de agendar uma aula experimental.',
      `Modalidade: ${nomeDe(D.modalidades, escolha.mod)}`,
      `Unidade: ${nomeDe(D.unidades, escolha.un)}`,
      `Professor: ${nomeDe(D.equipe, escolha.prof)}`,
      `Quando: ${dataLonga(escolha.dia)}, às ${escolha.hora}`,
      `Nome: ${f.get('nome').trim()}`,
      `WhatsApp: ${f.get('fone')}`,
    ].join('\n');
    msg.classList.add('ok');
    msg.textContent = 'Pedido pronto. A conversa do WhatsApp abriu numa nova aba; é só enviar.';
    window.open(wa(texto), '_blank', 'noopener');
  });
  monta();

  // ---------- listas suspensas do celular: espelham os filtros em botões e as opções do agendamento ----------
  // a lista só aciona o botão ou a opção correspondente, então a lógica continua num lugar só
  const listas = $$('[data-espelho]');
  const fechaLista = (c, foco) => {
    const btn = $('.sel-btn', c);
    btn.setAttribute('aria-expanded', 'false');
    $('.sel-lista', c).hidden = true;
    if (foco) btn.focus();
  };
  const abreLista = (c) => {
    listas.forEach((o) => { if (o !== c) fechaLista(o); });
    $('.sel-btn', c).setAttribute('aria-expanded', 'true');
    $('.sel-lista', c).hidden = false;
    ($('[aria-selected="true"]:not([aria-disabled="true"])', c) || $('[role="option"]:not([aria-disabled="true"])', c))?.focus();
  };
  const escolheItem = (c, li) => {
    if (li.getAttribute('aria-disabled') === 'true') return;
    const alvo = $(c.dataset.espelho);
    if (c.dataset.nome) $(`input[name="${c.dataset.nome}"][value="${li.dataset.v}"]`, alvo)?.click();
    else $$('button', alvo)[Number(li.dataset.v)]?.click();
    fechaLista(c, true);
  };
  const sincListas = () => listas.forEach((c) => {
    const alvo = $(c.dataset.espelho);
    let valor;
    const itens = $$('[role="option"]', c);
    if (c.dataset.nome) {
      const radios = $$(`input[name="${c.dataset.nome}"]`, alvo);
      itens.forEach((li) => li.setAttribute('aria-disabled', String(Boolean(radios.find((r) => r.value === li.dataset.v)?.disabled))));
      valor = radios.find((r) => r.checked)?.value;
    } else {
      valor = String($$('button', alvo).findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    }
    const atual = itens.find((li) => li.dataset.v === valor);
    itens.forEach((li) => li.setAttribute('aria-selected', String(li === atual)));
    $('.sel-valor', c).textContent = atual ? atual.textContent : c.dataset.vazio;
    c.classList.toggle('sel-sem', !atual);
  });
  listas.forEach((c) => {
    const btn = $('.sel-btn', c), lista = $('.sel-lista', c);
    btn.addEventListener('click', () => (lista.hidden ? abreLista(c) : fechaLista(c)));
    btn.addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); abreLista(c); } });
    lista.addEventListener('click', (e) => { const li = e.target.closest('[role="option"]'); if (li) escolheItem(c, li); });
    lista.addEventListener('keydown', (e) => {
      const livres = $$('[role="option"]:not([aria-disabled="true"])', c);
      const i = livres.indexOf(document.activeElement);
      const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (passo) { e.preventDefault(); livres[(i + passo + livres.length) % livres.length]?.focus(); }
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); livres.at(e.key === 'Home' ? 0 : -1)?.focus(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) escolheItem(c, livres[i]); }
      if (e.key === 'Escape') { e.preventDefault(); fechaLista(c, true); }
      if (e.key === 'Tab') fechaLista(c);
    });
  });
  // clique fora fecha; depois de qualquer clique ou troca, as listas mostram o que está escolhido
  document.addEventListener('click', (e) => { listas.forEach((c) => { if (!c.contains(e.target)) fechaLista(c); }); requestAnimationFrame(sincListas); });
  document.addEventListener('change', () => requestAnimationFrame(sincListas));
  sincListas();

  // ---------- cookies ----------
  const ck = $('#cookies');
  const chaveCk = `${D.prefixo}-cookies`;
  const mostraCk = () => { ck.hidden = false; iguala(); };
  if (!guarda.ler(chaveCk, null)) mostraCk();
  $$('[data-ck]', ck).forEach((b) => b.addEventListener('click', () => {
    guarda.gravar(chaveCk, { escolha: b.dataset.ck, em: new Date().toISOString() });
    ck.hidden = true;
    // a medição de visitas, quando existir, só é ligada aqui com escolha "todos"
  }));
  $$('[data-cookies]').forEach((b) => b.addEventListener('click', mostraCk));
})();

/* ---------- tema claro ou escuro (anilha na lateral e no topo do celular) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '#FFFFFF' : '#000000';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema-ir]');
    if (!b) return;
    // clicar no lado em que a anilha já está só faz a anilha dar um tranco
    if (b.dataset.temaIr === raiz.dataset.tema) {
      const ta = b.closest('.tema-anilha');
      ta.classList.remove('ta-tranco'); void ta.offsetWidth; ta.classList.add('ta-tranco');
      return;
    }
    // tema-anim liga a passagem suave das cores só durante a troca
    raiz.classList.add('tema-anim');
    raiz.dataset.tema = b.dataset.temaIr;
    try { localStorage.setItem('carga-tema', raiz.dataset.tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 800);
  });
  marca();
})();
