// Arranque Standard: interações da página única. Sem biblioteca.
// Topo e menu, seção atual no menu, carrossel da capa, campanha (contagem e troca do slide), "Aberto agora",
// revelar ao rolar, índice de modalidades, faixa da galeria, foto ampliada, políticas em abas, FAQ, aula experimental,
// formulários e cookies. O script do tema é acrescentado pelo build.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const D = JSON.parse($('#arranque-dados').textContent);
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rola = (el) => el.scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'start' });
  const guarda = {
    ler(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch (e) { return padrao; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento, vale só nesta visita */ } },
  };
  const wa = (msg) => `https://wa.me/${D.wa}?text=${encodeURIComponent(msg)}`;
  const RELOGIO = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const reanima = (el, cls) => { el.classList.remove(cls); if (!parado) { void el.offsetWidth; el.classList.add(cls); } };
  const dois = (n) => String(n).padStart(2, '0');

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

  // ---------- capa: carrossel de 3 slides ----------
  // troca sozinho a cada DUR, com abas (barra de progresso), setas, teclado, arraste e botão de pausa.
  // Passar o mouse ou focar dentro pausa; com movimento reduzido, nada troca sozinho.
  const capa = $('[data-capa]');
  const slides = $$('.slide', capa);
  const abas = $$('[data-ir]', capa);
  const pausaBtn = $('[data-pausa]', capa);
  const DUR = 6500;
  let atual = 0, timer, pausadoPeloUsuario = parado, segurando = false;
  capa.style.setProperty('--dur', `${DUR}ms`);
  const rodando = () => !pausadoPeloUsuario && !segurando;
  const agenda = () => {
    clearTimeout(timer);
    capa.classList.toggle('parado', !rodando());
    if (rodando()) timer = setTimeout(() => vai(atual + 1, 1), DUR);
  };
  const vai = (i, sentido) => {
    const novo = (i + slides.length) % slides.length;
    if (novo !== atual) {
      const dir = sentido || (novo > atual ? 1 : -1);
      capa.dataset.sentido = dir > 0 ? 'frente' : 'tras';
      slides[atual].classList.remove('atual');
      slides[atual].classList.add('saindo');
      const saiu = slides[atual];
      setTimeout(() => saiu.classList.remove('saindo'), 900);
      reanima(capa, 'risca');
    }
    atual = novo;
    slides.forEach((s, j) => {
      const sim = j === atual;
      s.classList.toggle('atual', sim);
      s.setAttribute('aria-hidden', String(!sim));
      s.inert = !sim;
    });
    abas.forEach((b, j) => {
      b.classList.toggle('feito', j < atual);
      b.classList.remove('corre'); void b.offsetWidth;
      if (j === atual) b.classList.add('corre');
      b.setAttribute('aria-current', String(j === atual));
    });
    agenda();
  };
  $('[data-ant]', capa).addEventListener('click', () => vai(atual - 1, -1));
  $('[data-prox]', capa).addEventListener('click', () => vai(atual + 1, 1));
  abas.forEach((b) => b.addEventListener('click', () => vai(Number(b.dataset.ir))));
  pausaBtn.addEventListener('click', () => {
    pausadoPeloUsuario = !pausadoPeloUsuario;
    pausaBtn.setAttribute('aria-label', pausadoPeloUsuario ? 'Retomar a troca automática' : 'Pausar a troca automática');
    agenda();
  });
  const segura = (sim) => { segurando = sim; agenda(); };
  capa.addEventListener('mouseenter', () => segura(true));
  capa.addEventListener('mouseleave', () => segura(false));
  capa.addEventListener('focusin', () => segura(true));
  capa.addEventListener('focusout', (e) => { if (!capa.contains(e.relatedTarget)) segura(false); });
  capa.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowLeft') vai(atual - 1, -1);
    if (e.key === 'ArrowRight') vai(atual + 1, 1);
  });
  // arraste no toque: só decide no fim do gesto, para não brigar com a rolagem da página
  let toqueX = null, toqueY = 0;
  capa.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; toqueY = e.touches[0].clientY; }, { passive: true });
  capa.addEventListener('touchend', (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX, dy = e.changedTouches[0].clientY - toqueY;
    toqueX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) vai(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  // a capa só troca sozinha enquanto aparece na tela
  new IntersectionObserver(([en]) => { if (en.isIntersecting) agenda(); else clearTimeout(timer); }).observe(capa);
  if (parado) pausaBtn.setAttribute('aria-label', 'Retomar a troca automática');
  vai(0);

  // ---------- campanha: contagem até o fim; fora das datas, o slide mostra o texto de matrícula ----------
  const inicio = new Date(capa.dataset.inicio), fim = new Date(capa.dataset.fim);
  const contagens = [$('[data-contagem]'), $('[data-contagem-capa]')].filter(Boolean);
  const emCampanha = (agora) => agora >= inicio && agora <= fim;
  const liga = (sim) => {
    $$('[data-so-campanha]').forEach((el) => { el.hidden = !sim; });
    $$('[data-camp-on]').forEach((el) => { el.hidden = !sim; });
    $$('[data-camp-off]').forEach((el) => { el.hidden = sim; });
  };
  const tique = () => {
    const agora = new Date();
    const sim = emCampanha(agora);
    liga(sim);
    if (!sim) { contagens.forEach((c) => { c.hidden = true; }); return agora < inicio; }
    const s = Math.floor((fim - agora) / 1000);
    const partes = { d: Math.floor(s / 86400), h: dois(Math.floor(s / 3600) % 24), m: dois(Math.floor(s / 60) % 60), s: dois(s % 60) };
    contagens.forEach((c) => {
      $$('[data-c], [data-cc]', c).forEach((b) => { b.textContent = partes[b.dataset.c || b.dataset.cc]; });
      c.hidden = false;
    });
    return true;
  };
  if (tique()) { const relogio = setInterval(() => { if (!tique()) clearInterval(relogio); }, 1000); }

  // ---------- aberto agora e o dia de hoje no horário ----------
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
  const colHoje = $(`[data-hor-dia="${agora.getDay()}"]`);
  if (colHoje) {
    colHoje.classList.add('hoje');
    const marca = document.createElement('span');
    marca.className = 'hor-agora';
    marca.style.setProperty('--agora', (agora.getHours() + agora.getMinutes() / 60) / 24);
    $('.hor-col', colHoje).append(marca);
  }

  // ---------- revelar ao rolar (uma vez) ----------
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rev]').forEach((el) => (parado ? el.classList.add('visto') : io.observe(el)));

  // ---------- modalidades: índice por segmento; no computador sempre uma aberta ao lado, no celular vira acordeão ----------
  const palco = $('[data-mods]');
  const nomesMod = $$('.mod-nome', palco);
  const largo = matchMedia('(min-width: 961px)');
  // no computador o painel aberto fica ao lado da lista, fora do fluxo: o palco ganha a altura dele
  const ajustaPalco = () => {
    const aberto = $('.mod-painel:not([hidden])', palco);
    palco.style.minHeight = largo.matches && aberto ? `${aberto.offsetHeight}px` : '';
  };
  const abreMod = (b) => {
    const abrir = b.getAttribute('aria-expanded') !== 'true';
    if (!abrir && largo.matches) return; // no computador sempre fica uma aberta
    nomesMod.forEach((x) => {
      const sim = x === b && abrir;
      x.setAttribute('aria-expanded', String(sim));
      const painel = $(`#${x.getAttribute('aria-controls')}`);
      painel.hidden = !sim;
      if (sim) reanima(painel, 'abre');
    });
    ajustaPalco();
    if (abrir && !largo.matches) b.scrollIntoView({ behavior: parado ? 'auto' : 'smooth', block: 'start' });
  };
  nomesMod.forEach((b) => b.addEventListener('click', () => abreMod(b)));
  // ao voltar para o computador sem nenhuma aberta, abre a primeira
  largo.addEventListener('change', () => { if (largo.matches && !$('.mod-nome[aria-expanded="true"]', palco)) abreMod(nomesMod[0]); else ajustaPalco(); });
  addEventListener('resize', ajustaPalco);
  $$('img', palco).forEach((img) => img.addEventListener('load', ajustaPalco));
  document.fonts.ready.then(ajustaPalco);
  ajustaPalco();

  // ---------- galeria: faixa que corre para o lado, com categorias, setas, arraste e barra de progresso ----------
  const faixa = $('[data-faixa]');
  const itensGal = $$('.gal-item', faixa);
  const prog = $('[data-gal-prog]');
  const marcaProg = () => {
    const max = faixa.scrollWidth - faixa.clientWidth;
    const vis = faixa.clientWidth / faixa.scrollWidth;
    prog.style.setProperty('--tam', Math.min(1, vis));
    prog.style.setProperty('--pos', max > 0 ? faixa.scrollLeft / max : 0);
  };
  faixa.addEventListener('scroll', () => requestAnimationFrame(marcaProg), { passive: true });
  addEventListener('resize', marcaProg);
  const passo = () => Math.max(300, faixa.clientWidth * 0.7);
  $('[data-gal-ant]').addEventListener('click', () => faixa.scrollBy({ left: -passo(), behavior: parado ? 'auto' : 'smooth' }));
  $('[data-gal-prox]').addEventListener('click', () => faixa.scrollBy({ left: passo(), behavior: parado ? 'auto' : 'smooth' }));
  // arrastar com o mouse (no toque a rolagem já é nativa); um arraste não abre a foto
  let arrasto = null;
  faixa.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') arrasto = { x: e.clientX, ini: faixa.scrollLeft, moveu: false }; });
  addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const dx = e.clientX - arrasto.x;
    if (Math.abs(dx) > 5) { arrasto.moveu = true; faixa.classList.add('arrastando'); }
    faixa.scrollLeft = arrasto.ini - dx;
  });
  addEventListener('pointerup', () => { if (arrasto) setTimeout(() => { arrasto = null; faixa.classList.remove('arrastando'); }, 0); });
  faixa.addEventListener('click', (e) => { if (arrasto?.moveu) { e.stopPropagation(); e.preventDefault(); } }, true);
  const catsBtn = $$('[data-gal-cats] button');
  catsBtn.forEach((b) => b.addEventListener('click', () => {
    catsBtn.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    itensGal.forEach((li) => {
      const mostra = b.dataset.cat === 'todas' || li.dataset.cat === b.dataset.cat;
      li.hidden = !mostra;
      if (mostra) reanima(li, 'entra');
    });
    faixa.scrollLeft = 0;
    marcaProg();
  }));
  marcaProg();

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
  const abasPol = $$('[role="tab"]');
  const ativaAba = (b, foco) => {
    abasPol.forEach((x) => { const sim = x === b; x.setAttribute('aria-selected', String(sim)); x.tabIndex = sim ? 0 : -1; $(`#${x.getAttribute('aria-controls')}`).hidden = !sim; });
    if (foco) b.focus();
  };
  abasPol.forEach((b, i) => {
    b.addEventListener('click', () => ativaAba(b));
    b.addEventListener('keydown', (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (passo) { e.preventDefault(); ativaAba(abasPol[(i + passo + abasPol.length) % abasPol.length], true); }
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
    let primeiroRuim = null;
    $$('input:not([type="radio"]), select, textarea', form).forEach((c) => {
      let ok = c.checkValidity();
      if (ok && c.type === 'email' && c.value) ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value);
      if (ok && c.hasAttribute('data-mascara')) ok = c.value.replace(/\D/g, '').length >= 10;
      if (ok && c.name === 'nome') ok = c.value.trim().length >= 2;
      if (c.type !== 'checkbox') c.setAttribute('aria-invalid', String(!ok));
      if (!ok && !primeiroRuim) primeiroRuim = c;
    });
    return primeiroRuim;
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
      const protocolo = `AR-${Date.now().toString(36).slice(-6).toUpperCase()}`;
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

  const profsDe = (m, u) => (m === LIVRE
    ? D.equipe.filter((p) => p.modalidades.includes(LIVRE)).map((p) => p.id)
    : [...new Set(D.grade.filter((a) => a.mod === m && a.un === u).map((a) => a.prof))]);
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
      profsBox.innerHTML = ids.map((id) => { const p = D.equipe.find((x) => x.id === id); return `<label><input type="radio" name="prof" value="${id}"${id === escolha.prof ? ' checked' : ''}><span><img src="${p.foto}" alt="" width="36" height="36">${p.nome}</span></label>`; }).join('');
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

  // atalhos das outras seções: modalidade, unidade ou professor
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

/* ---------- tema claro ou escuro (rack com a barra na lateral e no menu do celular) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '#FFFFFF' : '#0B0B0B';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema-ir]');
    if (!b) return;
    // clicar no lado em que a barra já está só faz a barra tremer, como peso no limite
    if (b.dataset.temaIr === raiz.dataset.tema) {
      const tr = b.closest('.tema-rack');
      tr.classList.remove('tr-treme'); void tr.offsetWidth; tr.classList.add('tr-treme');
      return;
    }
    // tema-anim liga a passagem suave das cores só durante a troca
    raiz.classList.add('tema-anim');
    raiz.dataset.tema = b.dataset.temaIr;
    try { localStorage.setItem('arranque-tema', raiz.dataset.tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 800);
  });
  marca();
})();
