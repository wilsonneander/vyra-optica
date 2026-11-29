// Vilela Standard Atendimento: interações da página única. Sem biblioteca.
// Topo e menu, seção atual no menu, "Aberto agora", revelar ao rolar, mosaico das áreas com os serviços,
// atalhos para o agendamento, números, carrossel, galeria, políticas em abas, FAQ, formulários, janelas e cookies.
// O script do tema é acrescentado pelo build.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const D = JSON.parse($('#va-dados').textContent);
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rola = (el) => el.scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'start' });
  const guarda = {
    ler(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch (e) { return padrao; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento, vale só nesta visita */ } },
  };
  const wa = (msg) => `https://wa.me/${D.wa}?text=${encodeURIComponent(msg)}`;
  const RELOGIO = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

  // a capa anima depois que as fontes chegam, para o título não pular de fonte no meio
  Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, 1500))]).then(() => raiz.classList.add('pronto'));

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

  // ---------- aberto agora ----------
  const hm = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const fala = (t) => t.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
  const status = () => {
    const agora = new Date();
    const hoje = D.horario[agora.getDay()];
    const min = agora.getHours() * 60 + agora.getMinutes();
    if (hoje && min >= hm(hoje[0]) && min < hm(hoje[1])) return `${RELOGIO}<span><b>Aberto agora</b>, até ${fala(hoje[1])}</span>`;
    for (let i = 0; i < 7; i++) {
      const d = new Date(agora); d.setDate(d.getDate() + i);
      const h = D.horario[d.getDay()];
      if (!h || (i === 0 && min >= hm(h[0]))) continue;
      const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : d.toLocaleDateString('pt-BR', { weekday: 'long' });
      return `${RELOGIO}<span>Fechado agora. Abre ${quando} às ${fala(h[0])}</span>`;
    }
    return '';
  };
  $$('[data-aberto]').forEach((el) => { el.innerHTML = status(); el.classList.toggle('sim', el.innerHTML.includes('Aberto')); });
  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  // ---------- revelar ao rolar (uma vez) ----------
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rev]').forEach((el) => (parado ? el.classList.add('visto') : io.observe(el)));

  // ---------- mosaico das áreas: o quadro escolhido mostra os serviços da área ----------
  const quadros = $$('[data-quadro]');
  const servTit = $('[data-serv-tit]');
  const escolheArea = (id) => {
    const area = D.areas.find((a) => a.id === id);
    if (!area) return false;
    quadros.forEach((q) => q.setAttribute('aria-pressed', String(q.dataset.quadro === id)));
    servTit.textContent = area.nome;
    $$('.serv').forEach((s) => {
      const mostra = s.dataset.area === id;
      s.hidden = !mostra;
      s.classList.remove('entra');
      if (mostra && !parado) { void s.offsetWidth; s.classList.add('entra'); }
    });
    return true;
  };
  quadros.forEach((q) => q.addEventListener('click', () => {
    escolheArea(q.dataset.quadro);
    // no celular os serviços ficam abaixo do mosaico inteiro: leva até eles
    if (matchMedia('(max-width: 900px)').matches) rola($('#servicos'));
  }));
  $$('[data-ir-area]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); escolheArea(a.dataset.irArea); rola($('#servicos')); }));
  escolheArea(quadros[0].dataset.quadro);

  // ---------- números que contam ----------
  const conta = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    conta.unobserve(en.target);
    const el = en.target, fim = Number(el.dataset.conta), ano = el.hasAttribute('data-ano-conta');
    const ini = ano ? fim - 15 : 0;
    if (parado) return;
    const t0 = performance.now();
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(ini + (fim - ini) * (1 - (1 - k) ** 3));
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

  // ---------- galeria por categoria e foto ampliada ----------
  const fGal = $('[data-filtro-gal]');
  if (fGal) {
    const botoes = $$('button', fGal);
    botoes.forEach((b) => b.addEventListener('click', () => {
      botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('.gal-grade li').forEach((li) => {
        const mostra = b.dataset.cat === 'todas' || li.dataset.cat === b.dataset.cat;
        li.hidden = !mostra;
        li.classList.remove('entra');
        if (mostra && !parado) { void li.offsetWidth; li.classList.add('entra'); }
      });
    }));
  }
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
  // links que abrem uma política específica (ex.: a de agendamento, no aceite do formulário)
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
    $$('input, select, textarea', form).forEach((c) => {
      let ok = c.checkValidity();
      if (ok && c.type === 'email' && c.value) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value);
      if (ok && c.hasAttribute('data-mascara')) ok = c.value.replace(/\D/g, '').length >= 10;
      if (c.type !== 'radio' && c.type !== 'hidden') c.setAttribute('aria-invalid', String(!ok));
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

  // contato: confirma na tela e oferece o WhatsApp só com nome e assunto, para nada sigiloso sair pelo site
  $$('[data-contato]').forEach((form) => {
    const txt = $('textarea', form), cont = $('[data-contador]', form);
    txt.addEventListener('input', () => { cont.textContent = `${txt.value.length} de ${txt.maxLength}`; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ruim = valida(form);
      if (ruim) return erro(form, ruim);
      const f = new FormData(form);
      const protocolo = `VR-${Date.now().toString(36).slice(-6).toUpperCase()}`;
      $('[data-msg]', form).textContent = '';
      $('[data-protocolo]', form).textContent = protocolo;
      $('[data-ok-wa]', form).href = wa(`Olá! Sou ${f.get('nome')} e enviei pelo site um pedido de contato sobre ${f.get('assunto')} (protocolo ${protocolo}).`);
      $$('.form-grade, .opcoes, .campo, .sigilo, .aceite, button[type="submit"]', form).forEach((el) => { el.hidden = true; });
      $('[data-ok]', form).hidden = false;
      // aqui entra o envio para o e-mail ou o sistema do escritório; na demonstração nada sai do navegador
    });
  });

  // ---------- agendamento: área, advogado, formato, dia e horário ----------
  const ag = $('[data-agenda]');
  const advsBox = $('[data-ag-advs]', ag), diasBox = $('[data-ag-dias]', ag), horasBox = $('[data-ag-horas]', ag);
  const resumo = (campo, texto) => { const dd = $(`[data-r="${campo}"]`); if (dd.textContent === texto) return; dd.textContent = texto; dd.classList.remove('muda'); void dd.offsetWidth; dd.classList.add('muda'); };
  const escolha = { area: null, adv: null, dia: null, hora: null };
  let advPedido = null; // vindo do "Agendar com" de um advogado
  const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const dataLonga = (d) => new Date(d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  // ocupação fixa da demonstração por advogado, dia e hora; na versão do cliente, consultar a agenda real
  const ocupado = (adv, d, h) => ((adv.length * 7 + d.getDate() * 3 + h * 5) % 9) < 3;

  const montaDias = () => {
    escolha.dia = null; escolha.hora = null;
    resumo('quando', 'Escolha dia e horário');
    horasBox.innerHTML = '<p class="ag-dica">Escolha o dia.</p>';
    if (!escolha.adv) { diasBox.innerHTML = '<p class="ag-dica">Escolha o advogado para ver os dias livres.</p>'; return; }
    const p = D.equipe.find((x) => x.id === escolha.adv);
    const dias = [];
    for (let i = 1; dias.length < 10 && i < 40; i++) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
      if (p.agenda.includes(d.getDay()) && D.horario[d.getDay()]) dias.push(d);
    }
    diasBox.innerHTML = dias.map((d) => `<button type="button" aria-pressed="false" data-dia="${d.toISOString()}">${SEMANA[d.getDay()]}<small>${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}</small></button>`).join('');
  };
  const escolheAdv = (id) => { escolha.adv = id; resumo('adv', D.equipe.find((p) => p.id === id).nome); montaDias(); };
  const montaAdvs = () => {
    const lista = D.equipe.filter((p) => p.areas.includes(escolha.area));
    advsBox.innerHTML = lista.map((p) => `<label><input type="radio" name="adv" value="${p.id}" required><span><img src="${p.foto}" alt="" width="40" height="40"><span>${p.nome}<small>${p.oab}</small></span></span></label>`).join('');
    escolha.adv = null;
    const auto = lista.length === 1 ? lista[0].id : lista.find((p) => p.id === advPedido)?.id;
    if (auto) { $(`input[value="${auto}"]`, advsBox).checked = true; escolheAdv(auto); } else { resumo('adv', 'Escolha o advogado'); montaDias(); }
  };
  const montaHoras = () => {
    const d = new Date(escolha.dia);
    const [ini, fim] = D.horario[d.getDay()].map(hm);
    const horas = [];
    for (let m = Math.ceil(ini / 60) * 60; m + 50 <= fim; m += 60) if (m !== 12 * 60) horas.push(m);
    horasBox.innerHTML = horas.map((m) => `<button type="button" aria-pressed="false" data-hora="${m}"${ocupado(escolha.adv, d, m / 60) ? ' disabled aria-label="Ocupado"' : ''}>${String(m / 60).padStart(2, '0')}:00</button>`).join('');
  };
  const marcaArea = (id) => {
    const r = $(`input[name="area"][value="${id}"]`, ag);
    r.checked = true;
    r.dispatchEvent(new Event('change', { bubbles: true }));
  };

  ag.addEventListener('change', (e) => {
    const c = e.target;
    if (c.name === 'area') {
      escolha.area = c.value;
      resumo('area', D.areas.find((a) => a.id === c.value).nome);
      $('[data-ag-serv]', ag).hidden = true;
      ag.servico.value = '';
      montaAdvs();
    }
    if (c.name === 'adv') escolheAdv(c.value);
    if (c.name === 'formato') resumo('formato', c.value);
  });
  diasBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dia]');
    if (!b) return;
    $$('[data-dia]', diasBox).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    escolha.dia = b.dataset.dia; escolha.hora = null;
    resumo('quando', dataLonga(escolha.dia));
    montaHoras();
  });
  horasBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hora]');
    if (!b || b.disabled) return;
    $$('[data-hora]', horasBox).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    escolha.hora = Number(b.dataset.hora);
    resumo('quando', `${dataLonga(escolha.dia)}, às ${escolha.hora / 60}h`);
  });

  // atalhos de outras seções: serviço, advogado e videochamada
  $$('[data-agendar-area]').forEach((b) => b.addEventListener('click', () => {
    advPedido = null;
    marcaArea(b.dataset.agendarArea);
    ag.servico.value = b.dataset.agendarServ;
    const aviso = $('[data-ag-serv]', ag);
    aviso.textContent = `Serviço: ${b.dataset.agendarServ}`;
    aviso.hidden = false;
    rola($('#agendar'));
  }));
  $$('[data-agendar-adv]').forEach((b) => b.addEventListener('click', () => {
    const p = D.equipe.find((x) => x.id === b.dataset.agendarAdv);
    advPedido = p.id;
    marcaArea(p.areas[0]);
    rola($('#agendar'));
  }));
  $$('[data-formato-video]').forEach((a) => a.addEventListener('click', () => {
    const r = $('input[name="formato"][value="Videochamada"]', ag);
    r.checked = true;
    r.dispatchEvent(new Event('change', { bubbles: true }));
  }));

  ag.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('[data-msg]', ag);
    msg.classList.remove('ok');
    if (!escolha.area || !escolha.adv) { msg.textContent = 'Escolha a área e o advogado.'; return; }
    if (!escolha.dia || escolha.hora === null) { msg.textContent = 'Escolha o dia e o horário da reunião.'; return; }
    const ruim = valida(ag);
    if (ruim) return erro(ag, ruim);
    const f = new FormData(ag);
    const p = D.equipe.find((x) => x.id === escolha.adv);
    const texto = [
      `Olá! Gostaria de marcar o primeiro atendimento pelo site da ${D.marca}.`,
      `Área: ${D.areas.find((a) => a.id === escolha.area).nome}${f.get('servico') ? ` (${f.get('servico')})` : ''}`,
      `Advogado: ${p.nome}, ${p.oab}`,
      `Formato: ${f.get('formato')}`,
      `Quando: ${dataLonga(escolha.dia)}, às ${escolha.hora / 60}h`,
      `Nome: ${f.get('nome')}`,
      `WhatsApp: ${f.get('fone')}`,
    ].join('\n');
    msg.classList.add('ok');
    msg.textContent = 'Pedido pronto. A conversa do WhatsApp abriu numa nova aba; é só enviar.';
    window.open(wa(texto), '_blank', 'noopener');
  });

  // ---------- cookies ----------
  const ck = $('#cookies');
  const chaveCk = `${D.prefixo}-cookies`;
  const mostraCk = () => { ck.hidden = false; };
  if (!guarda.ler(chaveCk, null)) mostraCk();
  $$('[data-ck]', ck).forEach((b) => b.addEventListener('click', () => {
    guarda.gravar(chaveCk, { escolha: b.dataset.ck, em: new Date().toISOString() });
    ck.hidden = true;
    // a medição de visitas, quando existir, só é ligada aqui com escolha "todos"
  }));
  $$('[data-cookies]').forEach((b) => b.addEventListener('click', mostraCk));
})();

/* ---------- tema claro ou escuro (balança na lateral e no topo do celular) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '#F5F0E6' : '#0C1A15';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema-ir]');
    if (!b) return;
    // clicar no prato que já está embaixo só faz a balança oscilar
    if (b.dataset.temaIr === raiz.dataset.tema) {
      const bal = b.closest('.tema-balanca');
      bal.classList.remove('tb-oscila'); void bal.offsetWidth; bal.classList.add('tb-oscila');
      return;
    }
    // tema-anim liga a passagem suave das cores só durante a troca
    raiz.classList.add('tema-anim');
    raiz.dataset.tema = b.dataset.temaIr;
    try { localStorage.setItem('vilela-at-tema', raiz.dataset.tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 800);
  });
  marca();
})();
