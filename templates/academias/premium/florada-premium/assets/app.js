/* Florada Premium: comportamento da página única. Sem biblioteca.
   Os dados (modalidades, equipe, grade, roteiros e galeria) vêm do <script id="dados"> gerado pelo build. */
'use strict';
(() => {
  const raiz = document.documentElement;
  raiz.classList.add('js');
  const D = JSON.parse(document.getElementById('dados').textContent);
  const P = D.prefixo;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(pointer: fine)').matches;
  const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sem armazenamento, vale só nesta visita */ } };
  const le = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const MOD = Object.fromEntries(D.modalidades.map((m) => [m.id, m]));
  // 06:40 vira 6h40 e 18:00 vira 18h
  const hora = (h) => { const [a, b] = h.split(':'); return `${+a}h${b === '00' ? '' : b}`; };

  /* ---------- aviso rápido ---------- */
  const toastEl = $('[data-toast]');
  let toastFim;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('vis'); clearTimeout(toastFim); toastFim = setTimeout(() => toastEl.classList.remove('vis'), 4200); };

  /* ---------- abertura: a flor se abre, o contador chega a 100 e a tela se fecha num círculo ---------- */
  const abertura = $('#abertura');
  const pulaAbertura = quieto || raiz.classList.contains('sem-abertura');
  if (abertura && !pulaAbertura) {
    const conta = $('[data-ab-conta]', abertura);
    const t0 = performance.now(), dur = 1700;
    document.body.style.overflow = 'hidden';
    const passo = (t) => {
      const k = limita((t - t0) / dur);
      conta.textContent = Math.round((1 - (1 - k) ** 3) * 100);
      if (k < 1) return requestAnimationFrame(passo);
      setTimeout(() => {
        abertura.classList.add('sai');
        document.body.style.overflow = '';
        try { sessionStorage.setItem(`${P}-abertura`, '1'); } catch (e) { /* segue sem lembrar */ }
        setTimeout(() => abertura.remove(), 1200);
      }, 250);
    };
    requestAnimationFrame(passo);
  } else if (abertura) abertura.remove();

  /* ---------- cursor: anel que segue com atraso e mostra uma palavra ---------- */
  if (mouse && !quieto) {
    const cur = $('.cursor'), txt = $('.cur-txt', cur);
    let x = -100, y = -100, ax = -100, ay = -100;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; cur.style.setProperty('--px', `${x}px`); cur.style.setProperty('--py', `${y}px`); cur.classList.remove('fora'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.add('fora'));
    const segue = () => { ax += (x - ax) * .18; ay += (y - ay) * .18; cur.style.setProperty('--x', `${ax}px`); cur.style.setProperty('--y', `${ay}px`); requestAnimationFrame(segue); };
    segue();
    document.addEventListener('pointerover', (e) => {
      const alvo = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, summary, select, input, label');
      if (alvo) { txt.textContent = alvo.dataset.cursor; cur.classList.add('com-txt'); cur.classList.remove('sobre-link'); }
      else { cur.classList.remove('com-txt'); cur.classList.toggle('sobre-link', !!link); }
    });
  }

  /* ---------- botões magnéticos: chegam perto do mouse e voltam com mola ---------- */
  if (mouse && !quieto) {
    $$('[data-magnetic]').forEach((el) => {
      el.style.transition = 'translate .5s cubic-bezier(.34,1.56,.64,1), color .5s, box-shadow .45s, background-color .3s, scale .4s cubic-bezier(.34,1.56,.64,1)';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - r.left - r.width / 2) * .28}px ${(e.clientY - r.top - r.height / 2) * .34}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------- botões: o preenchimento nasce onde o mouse entra e encolhe para onde ele sai ---------- */
  const pontoDoMouse = (e) => {
    const b = e.target.closest('.btn');
    if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', `${e.clientX - r.left}px`);
    b.style.setProperty('--my', `${e.clientY - r.top}px`);
    b.style.setProperty('--bw', `${Math.max(r.width, r.height)}px`);
  };
  document.addEventListener('pointerover', pontoDoMouse);
  document.addEventListener('pointerout', pontoDoMouse);
  // pelo teclado, o preenchimento nasce do centro
  document.addEventListener('focusin', (e) => { const b = e.target.closest('.btn'); if (b && !b.matches(':hover')) { b.style.removeProperty('--mx'); b.style.removeProperty('--my'); b.style.setProperty('--bw', `${b.offsetWidth}px`); } });

  /* ---------- abrir e fechar com a altura animada (dúvidas e modalidades no celular) ---------- */
  const DUR_ALTURA = quieto ? 0 : 520;
  const anima = (el, de, para, fim) => {
    if (!DUR_ALTURA) return fim && fim();
    const a = el.animate([{ height: `${de}px` }, { height: `${para}px` }], { duration: DUR_ALTURA, easing: 'cubic-bezier(.22,.8,.24,1)' });
    a.onfinish = () => fim && fim();
  };
  $$('.faq details').forEach((d) => {
    const sum = $('summary', d);
    sum.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.classList.contains('abrindo') || d.classList.contains('fechando')) return;
      const fechada = sum.offsetHeight;
      if (d.open) {
        const aberta = d.offsetHeight;
        d.classList.add('fechando');
        anima(d, aberta, fechada, () => { d.open = false; d.classList.remove('fechando'); });
      } else {
        d.open = true; d.classList.add('abrindo');
        const aberta = d.offsetHeight;
        requestAnimationFrame(() => d.classList.remove('abrindo'));
        anima(d, fechada, aberta);
      }
    });
  });

  /* ---------- componentes iguais: mede o maior e aplica a todos ---------- */
  const iguala = () => $$('[data-iguais]').forEach((g) => {
    g.style.removeProperty('--larg');
    const maior = Math.max(0, ...[...g.children].map((c) => c.getBoundingClientRect().width));
    if (maior) g.style.setProperty('--larg', `${Math.ceil(maior)}px`);
  });
  document.fonts.ready.then(iguala);
  addEventListener('resize', iguala);

  /* ---------- topo e menu do celular ---------- */
  const topo = $('[data-topo]');
  const menuBtn = $('[data-menu]'), menu = $('#menu-cel');
  const fechaMenu = () => {
    if (!menu.classList.contains('aberto')) return;
    menu.classList.remove('aberto'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Abrir o menu'); menuBtn.innerHTML = D.icones.menu;
    document.body.style.overflow = ''; setTimeout(() => { if (!menu.classList.contains('aberto')) menu.hidden = true; }, 700);
  };
  menuBtn.addEventListener('click', () => {
    if (menu.classList.contains('aberto')) return fechaMenu();
    menu.hidden = false; requestAnimationFrame(() => menu.classList.add('aberto'));
    menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Fechar o menu'); menuBtn.innerHTML = D.icones.fechar;
    document.body.style.overflow = 'hidden';
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) fechaMenu(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); });

  /* ---------- capa: o dia no clube guiado pela rolagem ---------- */
  const capa = $('[data-capa]');
  const momentos = $$('.capa-dia li');
  const sol = $('.capa-sol circle');
  let naCapa = true;
  const pintaCapa = () => {
    const r = capa.getBoundingClientRect();
    const total = r.height - innerHeight;
    // a foto já abre cheia; rolando, passam a tarde e o fim de tarde. Com movimento reduzido, fica no primeiro quadro
    const p = quieto ? 0 : limita(-r.top / total);
    capa.style.setProperty('--p', p.toFixed(4));
    capa.style.setProperty('--f2', limita((p - .28) / .1).toFixed(3));
    capa.style.setProperty('--f3', limita((p - .58) / .1).toFixed(3));
    capa.style.setProperty('--s', limita((p - .86) / .12).toFixed(3));
    const k = p < .33 ? 0 : p < .63 ? 1 : 2;
    momentos.forEach((li, i) => li.classList.toggle('agora', i === k));
    const ang = Math.PI * (1 - p);
    sol.setAttribute('cx', (100 + 92 * Math.cos(ang)).toFixed(1));
    sol.setAttribute('cy', (56 - 92 * Math.sin(ang)).toFixed(1));
    naCapa = r.bottom > 0;
    topo.classList.toggle('sobre-foto', naCapa && r.bottom > 84);
  };

  /* pétalas de ipê caindo sobre a capa (rosa e amarelo), só enquanto ela aparece */
  const tela = $('[data-petalas]');
  if (tela && !quieto) {
    const ctx = tela.getContext('2d');
    const cores = ['#F07AA5', '#D94F82', '#F7C9D8', '#F2C230', '#FBE7A6'];
    let w, h, dpr;
    const ajusta = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = tela.clientWidth; h = tela.clientHeight; tela.width = w * dpr; tela.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    ajusta(); addEventListener('resize', ajusta);
    const nova = (topoTela) => ({ x: Math.random() * w, y: topoTela ? -20 : Math.random() * h, r: 5 + Math.random() * 7, vy: .35 + Math.random() * .7, vx: -.2 + Math.random() * .5, a: Math.random() * 6.3, va: -.02 + Math.random() * .04, osc: Math.random() * 6.3, cor: cores[Math.floor(Math.random() * cores.length)] });
    const lista = Array.from({ length: innerWidth < 700 ? 16 : 30 }, () => nova(false));
    const petala = (p) => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.cor; ctx.globalAlpha = .85;
      ctx.beginPath(); ctx.moveTo(0, p.r); ctx.bezierCurveTo(-p.r, p.r * .2, -p.r * .7, -p.r, 0, -p.r * .7); ctx.bezierCurveTo(p.r * .7, -p.r, p.r, p.r * .2, 0, p.r); ctx.fill(); ctx.restore();
    };
    const anima = () => {
      if (naCapa) {
        ctx.clearRect(0, 0, w, h);
        lista.forEach((p, i) => {
          p.osc += .02; p.y += p.vy; p.x += p.vx + Math.sin(p.osc) * .4; p.a += p.va;
          if (p.y > h + 20 || p.x < -30 || p.x > w + 30) lista[i] = nova(true);
          petala(p);
        });
      }
      requestAnimationFrame(anima);
    };
    anima();
  }

  /* ---------- a história na rolagem: --p (entra por baixo) e --q (sai por cima) em cada bloco ---------- */
  const blocos = $$('[data-r]');
  const manifesto = $('[data-manifesto]');
  const palavrasManif = manifesto ? $$('.mw', manifesto) : [];
  const leque = $('[data-leque]');
  const agFundo = $('[data-ag-fundo]');
  const rod = $('[data-rod]');
  const parallax = $$('[data-parallax]');
  let ultimoY = scrollY, pedido = false;
  const pinta = () => {
    pedido = false;
    const y = scrollY;
    if (y !== ultimoY) raiz.dataset.rolagem = y > ultimoY ? 'desce' : 'sobe';
    if (!naCapa) topo.classList.toggle('escondido', y > ultimoY && y > innerHeight && !menu.classList.contains('aberto'));
    else topo.classList.remove('escondido');
    pintaCapa();
    topo.classList.toggle('solido', !naCapa);
    ultimoY = y;
    if (quieto) return;
    const vh = innerHeight;
    blocos.forEach((b) => {
      const r = b.getBoundingClientRect();
      const d = (parseFloat(b.style.getPropertyValue('--d')) || 0) * 40;
      b.style.setProperty('--p', limita((vh - r.top - d) / (vh * .28)).toFixed(3));
      b.style.setProperty('--q', limita((r.bottom - 40) / (vh * .24)).toFixed(3));
    });
    if (manifesto) {
      const r = manifesto.getBoundingClientRect();
      const k = limita((vh * .82 - r.top) / (r.height + vh * .32));
      const n = Math.round(k * palavrasManif.length);
      palavrasManif.forEach((w, i) => w.classList.toggle('cor', i < n));
    }
    if (leque && innerWidth > 960) {
      const r = leque.getBoundingClientRect();
      leque.style.setProperty('--abre', limita((vh * .95 - r.top) / (vh * .55)).toFixed(3));
    }
    if (agFundo) { const r = agFundo.getBoundingClientRect(); agFundo.style.setProperty('--v', limita((vh - r.top) / (vh * .6)).toFixed(3)); }
    if (rod) { const r = rod.getBoundingClientRect(); rod.style.setProperty('--v', limita((vh - r.top) / (vh + r.height)).toFixed(3)); }
    // fotos de fundo e do manifesto andam em velocidade diferente da página, conforme a distância do centro da tela
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      el.style.translate = `0 ${((r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.parallax)).toFixed(1)}px`;
    });
  };
  const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(pinta); } };
  addEventListener('scroll', pede, { passive: true });
  addEventListener('resize', pede);
  pinta();

  /* títulos, fotos com máscara e contadores ligam ao entrar e desligam ao sair por qualquer borda */
  const conta = (el, liga) => {
    const fim = +el.dataset.contaAte;
    if (!liga || quieto) { el.textContent = (liga ? fim : 0).toLocaleString('pt-BR'); return; }
    const t0 = performance.now();
    const passo = (t) => { const k = limita((t - t0) / 1600); el.textContent = Math.round(fim * (1 - (1 - k) ** 3)).toLocaleString('pt-BR'); if (k < 1 && el.isConnected) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  };
  // a foto com máscara fica toda recortada antes de entrar, e um elemento recortado por inteiro não é visto pelo
  // observador nem pelo carregamento preguiçoso: por isso se observa o elemento pai, que nunca é recortado
  const alvoDe = new Map();
  const obs = new IntersectionObserver((itens) => itens.forEach((it) => {
    const el = alvoDe.get(it.target) || it.target;
    if (el.dataset.contaAte) { if (it.isIntersecting !== el._dentro) { el._dentro = it.isIntersecting; conta(el, it.isIntersecting); } return; }
    el.classList.toggle('vis', it.isIntersecting);
  }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  $$('[data-tit], [data-mascara], [data-conta-ate]').forEach((el) => {
    if (quieto) return el.classList.add('vis');
    const vigiado = el.hasAttribute('data-mascara') ? el.parentElement : el;
    alvoDe.set(vigiado, el);
    obs.observe(vigiado);
  });

  /* ---------- rolar até uma seção (os links de âncora já usam scroll-behavior) ---------- */
  const vaiPara = (id) => { const alvo = document.getElementById(id); if (alvo) alvo.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' }); };

  /* ---------- Monte o seu dia ---------- */
  const ceu = $('[data-ceu]');
  if (ceu) {
    const fotoCeu = $('[data-ceu-foto]'), solCeu = $('[data-ceu-sol]'), horaCeu = $('[data-ceu-hora]');
    const lista = $('[data-passos]'), frase = $('[data-dia-frase]');
    // cores do céu por hora: madrugada, manhã, meio-dia, fim de tarde e noite
    const CEUS = [[6, '#FBE7A6', '#F7C9D8'], [9, '#FFF4D6', '#FCEEF2'], [13, '#FFF8E8', '#F7DCE5'], [17.5, '#F7B6CB', '#F2C230'], [19.5, '#B8336A', '#4A0F2C'], [24, '#4A0F2C', '#1A0912']];
    const horas = (h) => { const [a, b] = h.split(':').map(Number); return a + b / 60; };
    let escolhido = D.dias[0];
    const mostra = (passo) => {
      const h = horas(passo.dataset.hora);
      const [, a, b] = CEUS.find(([lim]) => h < lim) || CEUS.at(-1);
      ceu.style.setProperty('--ceu-a', a); ceu.style.setProperty('--ceu-b', b);
      const ang = Math.PI * (1 - limita((h - 6) / 14));
      solCeu.setAttribute('cx', (200 + 180 * Math.cos(ang)).toFixed(1));
      solCeu.setAttribute('cy', (190 - 180 * Math.sin(ang)).toFixed(1));
      horaCeu.textContent = hora(passo.dataset.hora);
      if (!fotoCeu.src.endsWith(passo.dataset.foto)) {
        fotoCeu.classList.add('troca');
        setTimeout(() => { fotoCeu.src = passo.dataset.foto; fotoCeu.onload = () => fotoCeu.classList.remove('troca'); }, quieto ? 0 : 280);
      }
      $$('[data-passo]', lista).forEach((p) => p.classList.toggle('agora', p === passo));
    };
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const desenha = (dia) => {
      escolhido = dia;
      frase.textContent = dia.frase;
      lista.innerHTML = dia.passos.map((p) => { const m = MOD[p.mod]; return `<li class="passo" data-passo data-mod="${m.id}" data-hora="${p.hora}" data-foto="${m.foto}" tabindex="0"><time>${hora(p.hora)}</time><div><h4>${esc(p.titulo)}</h4><p>${esc(p.texto)}</p><span class="passo-lugar">${esc(m.nome)}</span></div></li>`; }).join('');
      mostra($('[data-passo]', lista));
    };
    $$('[data-dia]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-dia]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      desenha(D.dias.find((d) => d.id === b.dataset.dia));
    }));
    // setas do teclado no grupo de escolha
    $('.dia-escolha').addEventListener('keydown', (e) => {
      if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) return;
      const ops = $$('[data-dia]'); const i = ops.indexOf(document.activeElement); if (i < 0) return;
      e.preventDefault(); const n = ops[(i + (['ArrowDown', 'ArrowRight'].includes(e.key) ? 1 : ops.length - 1)) % ops.length]; n.focus(); n.click();
    });
    lista.addEventListener('pointerover', (e) => { const p = e.target.closest('[data-passo]'); if (p) mostra(p); });
    lista.addEventListener('focusin', (e) => { const p = e.target.closest('[data-passo]'); if (p) mostra(p); });
    mostra($('[data-passo]', lista));
    $('[data-dia-agendar]').addEventListener('click', (e) => {
      e.preventDefault();
      const p = escolhido.passos[0];
      agenda.escolhe(p.mod, null, p.hora);
      vaiPara('agendar');
    });
  }

  /* ---------- modalidades: acordeão de fotos e filtro por segmento ---------- */
  const cards = $$('[data-mod-card]');
  // no computador a faixa se abre pelo CSS; no celular, a ficha que fecha encolhe e a que abre cresce
  const abreMod = (card) => cards.forEach((c) => {
    const sim = c === card;
    if (sim === c.classList.contains('aberta')) return;
    $('.mod-cab', c).setAttribute('aria-expanded', String(sim));
    const info = $('.mod-info', c);
    if (innerWidth > 960) return c.classList.toggle('aberta', sim);
    if (sim) { c.classList.add('aberta'); anima(info, 0, info.offsetHeight); }
    else anima(info, info.offsetHeight, 0, () => c.classList.remove('aberta'));
  });
  cards.forEach((c) => {
    $('.mod-cab', c).addEventListener('click', () => abreMod(c));
    if (mouse) c.addEventListener('pointerenter', () => { if (innerWidth > 960) abreMod(c); });
  });
  $$('[data-seg-ir]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-seg-ir]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const seg = b.dataset.segIr;
    cards.forEach((c) => c.classList.toggle('some', seg !== 'todos' && c.dataset.seg !== seg));
    const primeiro = cards.find((c) => !c.classList.contains('some'));
    if (primeiro) abreMod(primeiro);
  }));
  $$('[data-abre-mod]').forEach((a) => a.addEventListener('click', () => {
    $('[data-seg-ir="todos"]').click();
    abreMod(cards.find((c) => c.dataset.modCard === a.dataset.abreMod));
  }));

  /* ---------- carrossel dos espaços: setas, barras, arraste e troca sozinha ---------- */
  const car = $('[data-carrossel]');
  if (car) {
    const trilho = $('[data-car-trilho]', car), slides = $$('.car-slide', car), barras = $$('[data-car-ir]', car);
    const DUR = 6000;
    let atual = 0, timer, pausado = false, visivel = false;
    car.style.setProperty('--dur', `${DUR}ms`);
    const desloc = (i) => slides[i].offsetLeft - slides[0].offsetLeft;
    const vai = (i, auto = false) => {
      atual = (i + slides.length) % slides.length;
      trilho.style.translate = `${-desloc(atual)}px 0`;
      slides.forEach((s, k) => { s.classList.toggle('atual', k === atual); s.setAttribute('aria-hidden', String(k !== atual)); });
      barras.forEach((b, k) => { b.removeAttribute('aria-current'); if (k === atual) { void b.offsetWidth; b.setAttribute('aria-current', 'true'); } });
      if (!auto) agenda_();
    };
    const agenda_ = () => { clearTimeout(timer); if (!quieto && !pausado && visivel) timer = setTimeout(() => vai(atual + 1, true) || agenda_(), DUR); };
    $('[data-car-ant]', car).addEventListener('click', () => vai(atual - 1));
    $('[data-car-prox]', car).addEventListener('click', () => vai(atual + 1));
    barras.forEach((b, k) => b.addEventListener('click', () => vai(k)));
    const pausa = (sim) => { pausado = sim; car.classList.toggle('pausado', sim); if (sim) clearTimeout(timer); else agenda_(); };
    car.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pausa(true); });
    car.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') pausa(false); });
    car.addEventListener('focusin', () => pausa(true));
    car.addEventListener('focusout', () => pausa(false));
    new IntersectionObserver(([it]) => { visivel = it.isIntersecting; agenda_(); }).observe(car);
    // arraste com o dedo ou o mouse
    let x0 = null, dx = 0;
    trilho.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; trilho.classList.add('arrastando'); trilho.setPointerCapture(e.pointerId); });
    trilho.addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; trilho.style.translate = `${-desloc(atual) + dx}px 0`; });
    const solta = () => { if (x0 === null) return; trilho.classList.remove('arrastando'); x0 = null; vai(Math.abs(dx) > 60 ? atual + (dx < 0 ? 1 : -1) : atual); };
    trilho.addEventListener('pointerup', solta); trilho.addEventListener('pointercancel', solta);
    car.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') vai(atual + 1); if (e.key === 'ArrowLeft') vai(atual - 1); });
    addEventListener('resize', () => vai(atual, true));
    vai(0, true);
  }

  /* ---------- pausa de um minuto: inspira 4 s, segura 4 s, solta 6 s, quatro vezes ---------- */
  const pBtn = $('[data-pausa-btn]');
  if (pBtn) {
    const flor = $('[data-pausa-flor]'), fase = $('[data-pausa-fase]'), estado = $('[data-pausa-estado]'), tempo = $('[data-pausa-tempo]');
    const FASES = [['Inspire', 4000, true], ['Segure', 4000, true], ['Solte o ar', 6000, false]];
    const CICLOS = 4, TOTAL = CICLOS * 14000, PERIM = 704;
    let rodando = false, timers = [], t0 = 0, raf;
    const rotulo = (t) => {
      $('.sr', pBtn).textContent = t;
      const html = [...t].map((l, i) => `<span class="lt" style="--i:${i}">${l}</span>`).join('');
      $$('.btn-txt > span', pBtn).forEach((s) => { s.innerHTML = html; });
    };
    const para = (fim) => {
      rodando = false; timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
      flor.classList.remove('rodando', 'abre'); fase.textContent = ''; tempo.style.strokeDashoffset = PERIM;
      rotulo('Começar a pausa'); pBtn.querySelector('.ic').outerHTML = D.icones.play;
      estado.textContent = fim ? 'Pronto. Um minuto só seu. Volte quando quiser.' : 'Pausa interrompida. Pronta quando você quiser.';
    };
    const anel = () => { tempo.style.strokeDashoffset = PERIM * (1 - limita((performance.now() - t0) / TOTAL)); if (rodando) raf = requestAnimationFrame(anel); };
    pBtn.addEventListener('click', () => {
      if (rodando) return para(false);
      rodando = true; t0 = performance.now(); flor.classList.add('rodando'); rotulo('Parar a pausa'); pBtn.querySelector('.ic').outerHTML = D.icones.pausa;
      let t = 0;
      for (let c = 0; c < CICLOS; c++) FASES.forEach(([nome, dur, abre]) => {
        timers.push(setTimeout(() => {
          flor.style.setProperty('--fase', `${dur}ms`);
          flor.classList.toggle('abre', abre);
          fase.textContent = nome;
          estado.textContent = `${nome}. Ciclo ${c + 1} de ${CICLOS}.`;
        }, t));
        t += dur;
      });
      timers.push(setTimeout(() => para(true), t));
      anel();
    });
  }

  /* ---------- planos: anual ou mensal ---------- */
  $$('[data-periodo]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-periodo]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    const per = b.dataset.periodo;
    $$('[data-preco]').forEach((el) => { el.classList.add('troca'); setTimeout(() => { el.textContent = el.dataset[per]; el.classList.remove('troca'); }, quieto ? 0 : 220); });
    $$('[data-preco-obs]').forEach((el) => { el.textContent = per === 'anual' ? 'no plano anual' : 'no plano mensal, sem fidelidade'; });
  }));

  /* ---------- equipe: a carta escolhida sobe no leque ---------- */
  // no computador, a ficha da professora ativa aparece num painel parado embaixo do leque (a carta gira, o texto não)
  const cartas = $$('[data-carta]');
  const painel = $('[data-leque-painel]');
  const ativa = (c) => {
    if (c.classList.contains('ativa') && painel.firstChild) return;
    cartas.forEach((x) => { const sim = x === c; x.classList.toggle('ativa', sim); $('button', x).setAttribute('aria-pressed', String(sim)); });
    painel.replaceChildren($('.carta-info', c).cloneNode(true));
  };
  if (cartas[0]) ativa(cartas[0]);
  cartas.forEach((c) => {
    const b = $('button', c);
    b.addEventListener('click', () => ativa(c));
    b.addEventListener('focus', () => ativa(c));
    if (mouse) c.addEventListener('pointerenter', () => ativa(c));
  });

  /* ---------- galeria: filtro e foto ampliada no centro da tela ---------- */
  const galItens = $$('[data-gal] li');
  $$('[data-cat-ir]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-cat-ir]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    // as fotos da categoria entram uma depois da outra
    const grade = $('[data-gal]');
    grade.classList.remove('filtrando'); void grade.offsetWidth;
    let n = 0;
    galItens.forEach((li) => {
      const some = b.dataset.catIr !== 'todas' && li.dataset.cat !== b.dataset.catIr;
      li.classList.toggle('some', some);
      if (!some) li.style.setProperty('--n', n++);
    });
    grade.classList.add('filtrando');
  }));
  const janFoto = $('[data-jan-foto]'), jfImg = $('[data-jf-img]'), jfLeg = $('[data-jf-leg]');
  let fotoAtual = 0;
  const visiveis = () => galItens.filter((li) => !li.classList.contains('some')).map((li) => +$('button', li).dataset.galAbre);
  const mostraFoto = (i) => { fotoAtual = i; const g = D.galeria[i]; jfImg.src = g.src; jfImg.alt = g.alt; jfLeg.textContent = g.alt; };
  const andaFoto = (passo) => { const v = visiveis(); mostraFoto(v[(v.indexOf(fotoAtual) + passo + v.length) % v.length]); };
  $$('[data-gal-abre]').forEach((b) => b.addEventListener('click', () => { mostraFoto(+b.dataset.galAbre); janFoto.showModal(); }));
  $('[data-jf-ant]').addEventListener('click', () => andaFoto(-1));
  $('[data-jf-prox]').addEventListener('click', () => andaFoto(1));
  janFoto.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') andaFoto(1); if (e.key === 'ArrowLeft') andaFoto(-1); });

  /* ---------- janelas: fechar no botão e clicando fora ---------- */
  // ao fechar, a janela desce e o fundo clareia antes de sumir (também pelo Esc)
  const fechaJanela = (d) => {
    if (!d.open || d.classList.contains('saindo')) return;
    if (quieto) return d.close();
    d.classList.add('saindo');
    setTimeout(() => { d.close(); d.classList.remove('saindo'); }, 380);
  };
  $$('dialog').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fechar]')) fechaJanela(d); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); fechaJanela(d); });
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-legal]');
    if (!b) return;
    e.preventDefault();
    $$('dialog[open]').forEach((d) => d.close());
    $(`[data-jan-legal="${b.dataset.legal}"]`).showModal();
  });

  /* ---------- políticas em abas (setas do teclado trocam) ---------- */
  const abas = $$('.pol-abas [role="tab"]');
  const abreAba = (a) => abas.forEach((x) => { const sim = x === a; x.setAttribute('aria-selected', String(sim)); x.tabIndex = sim ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !sim; });
  abas.forEach((a, i) => {
    a.addEventListener('click', () => abreAba(a));
    a.addEventListener('keydown', (e) => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const n = abas[(i + (e.key === 'ArrowRight' ? 1 : abas.length - 1)) % abas.length]; n.focus(); abreAba(n); });
  });
  abreAba(abas[0]);
  // o link "Ler as políticas" abre a aba de cancelamento
  $$('a[href="#politicas"]').forEach((a) => a.addEventListener('click', () => abreAba(abas.find((x) => /Cancelamento/.test(x.textContent)) || abas[0])));

  /* ---------- agendamento: modalidade, professora, dia e horário; fecha no WhatsApp ---------- */
  const formAg = $('[data-agenda]');
  const selMod = $('[data-ag-mod]'), selProf = $('[data-ag-prof]'), boxDias = $('[data-ag-dias]'), boxHoras = $('[data-ag-horas]');
  const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  let diaEsc = null, horaEsc = null;
  const proxDias = (mod) => {
    const g = D.grade[mod] || {}, hoje = new Date(), lista = [];
    for (let k = 1; k <= 21 && lista.length < 8; k++) { const d = new Date(hoje); d.setDate(hoje.getDate() + k); if (g[d.getDay()]) lista.push(d); }
    return lista;
  };
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const pintaHoras = (pref) => {
    horaEsc = null;
    if (!diaEsc) { boxHoras.innerHTML = '<p class="ag-vazio">Escolha um dia.</p>'; return; }
    const hs = D.grade[selMod.value][diaEsc.getDay()];
    boxHoras.innerHTML = hs.map((h) => `<button type="button" aria-pressed="false" data-hora="${h}"><b>${hora(h)}</b></button>`).join('');
    const alvo = $(`[data-hora="${pref}"]`, boxHoras);
    if (alvo) alvo.click();
    iguala();
  };
  const pintaDias = (prefHora) => {
    const dias = proxDias(selMod.value);
    let escolha = dias[0];
    if (prefHora) escolha = dias.find((d) => D.grade[selMod.value][d.getDay()].includes(prefHora)) || dias[0];
    boxDias.innerHTML = dias.map((d) => `<button type="button" aria-pressed="false" data-dia-ag="${iso(d)}"><small>${SEMANA[d.getDay()]}</small><b>${d.getDate()}/${d.getMonth() + 1}</b></button>`).join('');
    diaEsc = null;
    if (escolha) $(`[data-dia-ag="${iso(escolha)}"]`, boxDias).click();
    if (prefHora) pintaHoras(prefHora);
  };
  const pintaProfs = (pref) => {
    const profs = D.equipe.filter((p) => p.mods.includes(selMod.value));
    selProf.innerHTML = `<option value="">Sem preferência</option>${profs.map((p) => `<option value="${p.id}">${p.nome}</option>`).join('')}`;
    selProf.value = pref && profs.some((p) => p.id === pref) ? pref : (profs[0] ? profs[0].id : '');
  };
  boxDias.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dia-ag]'); if (!b) return;
    $$('[data-dia-ag]', boxDias).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const [a, m, d] = b.dataset.diaAg.split('-').map(Number); diaEsc = new Date(a, m - 1, d);
    pintaHoras();
  });
  boxHoras.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hora]'); if (!b) return;
    $$('[data-hora]', boxHoras).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    horaEsc = b.dataset.hora;
  });
  selMod.addEventListener('change', () => { pintaProfs(); pintaDias(); });
  const agenda = { escolhe: (mod, prof, hora) => { selMod.value = mod; pintaProfs(prof); pintaDias(hora); } };
  agenda.escolhe(selMod.value);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-agendar]'); if (!b) return;
    agenda.escolhe(b.dataset.agendar, b.dataset.prof || null);
  });

  const valida = (form) => {
    let ok = true;
    $$('[required]', form).forEach((c) => {
      const bom = c.type === 'checkbox' ? c.checked : c.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value.trim()) : c.type === 'tel' ? c.value.replace(/\D/g, '').length >= 10 : c.value.trim().length > 1;
      if (c.type !== 'checkbox') c.setAttribute('aria-invalid', String(!bom));
      if (!bom) ok = false;
    });
    return ok;
  };
  formAg.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('[data-msg]', formAg); msg.classList.remove('ok');
    if (!valida(formAg)) { msg.textContent = 'Preencha o nome, um WhatsApp com DDD e aceite a política de privacidade.'; return; }
    if (!diaEsc || !horaEsc) { msg.textContent = 'Escolha o dia e o horário da aula.'; return; }
    const f = new FormData(formAg);
    const prof = D.equipe.find((p) => p.id === f.get('prof'));
    const data = `${SEMANA[diaEsc.getDay()]}, ${diaEsc.toLocaleDateString('pt-BR')}`;
    const texto = `Olá! Vim pelo site e quero agendar uma aula experimental.\nModalidade: ${MOD[f.get('mod')].nome}\nProfessora: ${prof ? prof.nome : 'sem preferência'}\nDia: ${data}, às ${hora(horaEsc)}\nNome: ${String(f.get('nome')).trim()}\nWhatsApp: ${String(f.get('tel')).trim()}`;
    open(`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
    msg.classList.add('ok');
    msg.textContent = `Pedido pronto: ${MOD[f.get('mod')].nome}, ${data}, às ${hora(horaEsc)}. Envie a mensagem no WhatsApp e a recepção confirma.`;
  });

  /* ---------- contato ---------- */
  const formCt = $('[data-contato]');
  formCt.addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('[data-msg]', formCt); msg.classList.remove('ok');
    if (!valida(formCt)) { msg.textContent = 'Confira o nome, o e-mail, a mensagem e o aceite da política de privacidade.'; return; }
    msg.classList.add('ok');
    msg.textContent = 'Mensagem recebida. A recepção responde no mesmo dia, de segunda a sábado.';
    toast('Obrigada! Sua mensagem foi enviada.');
    formCt.reset();
  });
  $$('input, textarea, select').forEach((c) => c.addEventListener('input', () => c.removeAttribute('aria-invalid')));

  /* ---------- aberto agora (rodapé) ---------- */
  const aberto = $('[data-aberto]');
  if (aberto) {
    const d = new Date(), h = d.getHours() + d.getMinutes() / 60, dia = d.getDay();
    const [ab, fe] = dia === 0 ? [8, 13] : dia === 6 ? [7, 18] : [6, 22];
    aberto.textContent = h >= ab && h < fe ? `Aberto agora, até as ${fe}h` : 'Fechado agora. Deixe sua mensagem no WhatsApp';
  }

  /* ---------- aviso de cookies ---------- */
  const ck = $('#cookies');
  const CK = `${P}-cookies`;
  if (!le(CK)) setTimeout(() => { ck.hidden = false; iguala(); }, pulaAbertura ? 600 : 2600);
  $$('[data-ck]', ck).forEach((b) => b.addEventListener('click', () => {
    guarda(CK, JSON.stringify({ escolha: b.dataset.ck, data: new Date().toISOString() }));
    ck.classList.add('saindo');
    setTimeout(() => { ck.hidden = true; ck.classList.remove('saindo'); }, quieto ? 0 : 450);
    toast(b.dataset.ck === 'todos' ? 'Obrigada! Cookies de medição ligados.' : 'Combinado: só os essenciais.');
  }));
  $$('[data-cookies]').forEach((b) => b.addEventListener('click', () => { ck.hidden = false; iguala(); }));
})();

/* ---------- tema claro ou escuro (haste com a flor na lateral e deitada no menu do celular) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '#FFFFFF' : '#1A0912';
  };
  const troca = (tema) => {
    raiz.dataset.tema = tema;
    try { localStorage.setItem('florada-tema', tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema-ir]');
    if (!b || b.dataset.temaIr === raiz.dataset.tema) return;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // onde há View Transitions, o tema novo se espalha num círculo a partir do botão clicado
    if (document.startViewTransition && !quieto) {
      const r = b.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => troca(b.dataset.temaIr));
      vt.ready.then(() => raiz.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
        { duration: 900, easing: 'cubic-bezier(.7, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
      ));
      return;
    }
    // sem View Transitions, as cores passam de um tema para o outro
    raiz.classList.add('tema-anim');
    troca(b.dataset.temaIr);
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 900);
  });
  marca();
})();
