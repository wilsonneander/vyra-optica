/* Empajohn Premium: telas, cardápio, tamanhos, sacola, galeria, vídeos e a camada cinematográfica. */
(() => {
  const D = window.EMPAJOHN;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',').replace(',00', '');
  const item = (id) => D.itens.find((i) => i.id === id);
  const NOME_CAT = { mini: 'MiniJohn', empajohn: 'Empajohn', big: 'BigJohn' };
  const nomeCompleto = (it) => `${NOME_CAT[it.cat] ? NOME_CAT[it.cat] + ' ' : ''}${it.nome}`;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(pointer: fine)').matches;
  const guarda = {
    ler(k, pad) { try { return JSON.parse(localStorage.getItem(k)) ?? pad; } catch (e) { return pad; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
  };
  const abrirWhats = (txt) => window.open(`https://wa.me/${D.marca.whatsapp}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  const mascaraFone = (inp) => inp.addEventListener('input', () => {
    const d = inp.value.replace(/\D/g, '').slice(0, 11);
    inp.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });

  /* ---------- aviso ---------- */
  const aviso = $('[data-aviso]');
  let avisoT;
  const avisar = (txt) => {
    aviso.textContent = txt;
    aviso.classList.add('on');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => aviso.classList.remove('on'), 3200);
  };

  /* ---------- grupos com fundo: todos com a largura do item mais longo ---------- */
  const igualar = () => {
    $$('[data-iguais]').forEach((g) => {
      const sel = g.dataset.iguais;
      const itens = [...g.children].filter((c) => !sel || c.matches(sel));
      if (!g.offsetParent && getComputedStyle(g).position !== 'fixed') return; // escondido: mede quando aparecer
      g.classList.remove('medido');
      const maior = Math.max(...itens.map((c) => c.offsetWidth));
      if (maior > 0) { g.style.setProperty('--larg', maior + 'px'); g.classList.add('medido'); }
    });
  };
  window.addEventListener('resize', () => { clearTimeout(igualar.t); igualar.t = setTimeout(igualar, 120); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(igualar);
  window.addEventListener('load', igualar);
  igualar();

  /* ---------- carregando: o John atravessa a tela e a cortina verde sobe ---------- */
  (() => {
    const ab = $('[data-abertura]');
    if (!raiz.classList.contains('carregando')) { ab.remove(); return; }
    let fim = false;
    const termina = () => {
      if (fim) return;
      fim = true;
      try { sessionStorage.setItem('empajohn-abertura', '1'); } catch (e) { /* sem armazenamento */ }
      ab.classList.add('sai');
      setTimeout(() => { raiz.classList.remove('carregando'); ab.remove(); }, 900);
    };
    ab.addEventListener('click', termina);
    addEventListener('keydown', termina, { once: true });
    const pronto = new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok)));
    Promise.all([pronto, new Promise((ok) => setTimeout(ok, 2100))]).then(termina);
    setTimeout(termina, 4500); // nunca prende o visitante
  })();

  /* ---------- capa: carrossel de fotos com setas, pontos, arraste e pausa ---------- */
  (() => {
    const capa = $('[data-carrossel]');
    const slides = $$('.slide', capa);
    const pontos = $$('[data-pontos] button', capa);
    let atual = 0, timer = null, pausado = false;
    const ir = (n) => {
      atual = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('ativo', k === atual); s.setAttribute('aria-hidden', String(k !== atual)); });
      pontos.forEach((p, k) => (k === atual ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
    };
    const tocar = () => { clearInterval(timer); if (!calmo && !pausado) timer = setInterval(() => ir(atual + 1), 5200); };
    $$('[data-slide]', capa).forEach((b) => b.addEventListener('click', () => { ir(atual + +b.dataset.slide); tocar(); }));
    pontos.forEach((p, k) => p.addEventListener('click', () => { ir(k); tocar(); }));
    capa.addEventListener('pointerenter', () => { pausado = true; clearInterval(timer); });
    capa.addEventListener('pointerleave', () => { pausado = false; tocar(); });
    capa.addEventListener('focusin', () => { pausado = true; clearInterval(timer); });
    capa.addEventListener('focusout', () => { pausado = false; tocar(); });
    // arraste (toque ou mouse) troca a foto
    const area = $('[data-slides]', capa);
    let x0 = null;
    area.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) { ir(atual + (dx < 0 ? 1 : -1)); tocar(); }
    });
    tocar();
  })();

  /* ---------- telas: a cortina verde com o rosto do John cobre e descobre ---------- */
  const VISTAS = ['inicio', 'cardapio'];
  let vistaAtual = null;
  const luz = $('.nav-luz');
  const cortina = $('[data-troca]');
  const moverLuz = () => {
    const a = $('.painel .nav a[aria-current="page"]');
    if (!a || !luz) return;
    luz.style.width = a.offsetWidth + 'px';
    luz.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  const trocar = (v, rolar) => {
    $$('[data-vista]').forEach((s) => s.classList.toggle('ativa', s.dataset.vista === v));
    $$('.nav a, .menu-nav a[data-ir]').forEach((a) => { if (a.dataset.ir === v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.dataset.vista = v;
    vistaAtual = v;
    moverLuz();
    igualar();
    if (v === 'cardapio') requestAnimationFrame(() => { moverAba(); refazerEntrada(); });
    if (rolar) window.scrollTo({ top: 0, behavior: 'instant' });
    document.dispatchEvent(new Event('empajohn:tela'));
  };
  const mostrar = (v, rolar = true, animar = false) => {
    if (!VISTAS.includes(v)) v = 'inicio';
    if (v === vistaAtual) { if (rolar) window.scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); return; }
    if (!animar || calmo || vistaAtual === null) { trocar(v, rolar); return; }
    cortina.classList.remove('sai');
    cortina.classList.add('entra');
    setTimeout(() => {
      trocar(v, rolar);
      cortina.classList.replace('entra', 'sai');
      setTimeout(() => cortina.classList.remove('sai'), 650);
    }, 520);
  };
  document.addEventListener('click', (e) => {
    const ir = e.target.closest('[data-ir]');
    if (ir) {
      e.preventDefault();
      const v = ir.dataset.ir;
      if (location.hash !== '#' + v) history.pushState(null, '', '#' + v);
      mostrar(v, true, true);
      if (ir.hasAttribute('data-fechar-sacola')) fecharSacola();
      fecharMenu();
      return;
    }
    const ancora = e.target.closest('a[href^="#"]');
    if (ancora && ancora.getAttribute('href').length > 1) {
      const alvo = document.getElementById(ancora.getAttribute('href').slice(1));
      const tela = alvo && alvo.closest('[data-vista]');
      if (alvo && !VISTAS.includes(alvo.id)) {
        e.preventDefault();
        fecharMenu();
        if (tela) mostrar(tela.dataset.vista, false);
        requestAnimationFrame(() => alvo.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' }));
      }
    }
  });
  window.addEventListener('popstate', () => mostrar(location.hash.slice(1), true, true));
  window.addEventListener('resize', () => { moverLuz(); moverAba(); ajustarLetreiro(); });

  /* ---------- menu do celular ---------- */
  const menuBtn = $('[data-menu]');
  const menuCel = $('[data-menu-cel]');
  function fecharMenu() {
    if (menuCel.hidden) return;
    menuCel.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-aberto');
  }
  menuBtn.addEventListener('click', () => {
    const abrir = menuCel.hidden;
    if (!abrir) return fecharMenu();
    menuCel.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-aberto');
    $('a', menuCel).focus();
  });
  $$('[data-fecha-menu]').forEach((a) => a.addEventListener('click', fecharMenu));
  addEventListener('resize', () => { if (innerWidth > 1000) fecharMenu(); });

  /* ---------- forno ligado? (horário de Brasília) ---------- */
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const hFmt = (h) => `${Math.floor(h)}h${h % 1 ? String(Math.round(h % 1 * 60)).padStart(2, '0') : ''}`;
  const agoraBSB = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: +p.hour + +p.minute / 60 };
  };
  (() => {
    const { dia, h } = agoraBSB();
    const el = $('[data-forno]');
    const turno = (D.horarios[dia] || []).find(([a, b]) => h >= a && h < b);
    if (turno) {
      el.innerHTML = `Loja <b>aberta</b> até ${hFmt(turno[1])}`;
    } else {
      let txt = '';
      for (let k = 0; k < 8 && !txt; k++) {
        const d = (dia + k) % 7;
        const prox = (D.horarios[d] || []).find(([a]) => k > 0 || a > h);
        if (prox) txt = `${k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d]} às ${hFmt(prox[0])}`;
      }
      el.classList.add('apagado');
      el.innerHTML = `Loja <b>fechada</b>, abre ${txt}`;
    }
    const tr = $(`.horarios tr[data-dia="${D.linhaDoDia[dia]}"]`);
    if (tr) tr.classList.add('hoje');
  })();

  /* ---------- letreiro gigante: cada letra estica com o mouse (eixo de largura da Fredoka) ---------- */
  const letreiro = $('[data-marca]');
  const letras = letreiro ? $$('span', letreiro) : [];
  const BASE = 100;
  function ajustarLetreiro() {
    if (!letreiro) return;
    letras.forEach((l) => l.style.setProperty('--w', BASE));
    letreiro.style.setProperty('--tam', '100px');
    const larg = letreiro.parentElement.clientWidth - parseFloat(getComputedStyle(letreiro.parentElement).paddingLeft) * 2;
    const atual = letras.reduce((s, l) => s + l.offsetWidth, 0);
    if (atual) letreiro.style.setProperty('--tam', Math.min(220, (100 * larg * 1.02) / atual) + 'px');
  }
  if (letreiro) {
    document.fonts && document.fonts.ready.then(ajustarLetreiro);
    ajustarLetreiro();
    letreiro.addEventListener('pointermove', (e) => {
      if (calmo) return;
      const pesos = letras.map((l) => {
        const r = l.getBoundingClientRect();
        const d = (e.clientX - (r.left + r.width / 2)) / r.width;
        return 0.6 + 1.4 * Math.exp(-d * d / 1.6);
      });
      const soma = pesos.reduce((a, b) => a + b, 0);
      letras.forEach((l, i) => l.style.setProperty('--w', Math.max(75, Math.min(125, BASE * letras.length * pesos[i] / soma)).toFixed(1)));
    });
    letreiro.addEventListener('pointerleave', () => letras.forEach((l) => l.style.setProperty('--w', BASE)));
    letreiro.addEventListener('click', (e) => {
      const l = e.target.closest('span');
      if (!l) return;
      letras.forEach((x, i) => setTimeout(() => { x.classList.remove('pula'); void x.offsetWidth; x.classList.add('pula'); }, Math.abs(i - letras.indexOf(l)) * 60));
    });
  }

  /* ---------- cardápio: abas Salgadas, Doces, Vegetarianas e Bebidas ---------- */
  const pratos = $$('.prato');
  const abas = $$('.aba');
  const abaLuz = $('.aba-luz');
  function moverAba() {
    const a = abas.find((x) => x.getAttribute('aria-selected') === 'true');
    if (!a || !abaLuz || !a.offsetWidth) return;
    abaLuz.style.width = a.offsetWidth + 'px';
    abaLuz.style.transform = `translateX(${a.offsetLeft - 5}px)`;
    abaLuz.style.left = '5px';
  }
  function refazerEntrada() {
    let o = 0;
    pratos.forEach((p) => {
      if (p.hidden) return;
      p.style.setProperty('--o', o++);
      p.style.animation = 'none';
      void p.offsetWidth;
      p.style.animation = '';
    });
  }
  function filtrar(grupo) {
    pratos.forEach((p) => { p.hidden = !p.dataset.grupos.split(' ').includes(grupo); });
    refazerEntrada();
  }
  abas.forEach((a) => a.addEventListener('click', () => {
    abas.forEach((x) => x.setAttribute('aria-selected', x === a ? 'true' : 'false'));
    moverAba();
    a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' });
    filtrar(a.dataset.grupo);
    const topo = $('#cardapio').getBoundingClientRect().top + scrollY - 20;
    if (scrollY > topo) window.scrollTo({ top: topo, behavior: calmo ? 'auto' : 'smooth' });
  }));
  filtrar(abas[0].dataset.grupo);

  /* ---------- sacola ---------- */
  let sacola = guarda.ler('empajohn-sacola', []);
  if (!Array.isArray(sacola)) sacola = [];
  sacola = sacola.filter((l) => item(l.id)); // descarta itens que saíram do cardápio
  const sacolaBtn = $('[data-sacola]');
  const gaveta = $('[data-gaveta]');
  const form = $('[data-g-pedido]');
  const subtotal = () => sacola.reduce((s, l) => s + l.unit * l.qtd, 0);
  function salvar() { guarda.gravar('empajohn-sacola', sacola); desenharSacola(); }
  function por(linha) {
    const igual = sacola.find((l) => l.key === linha.key);
    if (igual) igual.qtd += linha.qtd; else sacola.push(linha);
    salvar();
    sacolaBtn.classList.remove('balanca'); void sacolaBtn.offsetWidth; sacolaBtn.classList.add('balanca');
  }
  const ICO_LIXO = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 7.5h13M9.5 7.5V5.5h5v2M7 7.5l.9 11.5h8.2L17 7.5"/></svg>';
  const ICO_MENOS = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5.5 12h13"/></svg>';
  const ICO_MAIS = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>';
  function desenharSacola() {
    const qtd = sacola.reduce((s, l) => s + l.qtd, 0);
    const sub = subtotal();
    $('[data-qtd]').textContent = qtd;
    $('[data-total]').textContent = qtd ? brl(sub) : 'Sacola';
    sacolaBtn.classList.toggle('cheia', qtd > 0);
    sacolaBtn.setAttribute('aria-label', qtd ? `Abrir sacola, ${qtd} itens, ${brl(sub)}` : 'Abrir sacola vazia');
    $('[data-g-vazia]').hidden = qtd > 0;
    form.hidden = qtd === 0;
    $('[data-g-lista]').innerHTML = sacola.map((l, i) => `
      <li class="g-item">
        <img src="assets/img/${l.id}.webp" alt="" width="64" height="64">
        <div><b>${l.nome}</b>${l.det ? `<small>${l.det}</small>` : ''}<span class="g-preco">${brl(l.unit * l.qtd)}</span></div>
        <div class="passo"><button type="button" data-l="${i}" data-d="-1" aria-label="Tirar um">${l.qtd === 1 ? ICO_LIXO : ICO_MENOS}</button><output>${l.qtd}</output><button type="button" data-l="${i}" data-d="1" aria-label="Pôr mais um">${ICO_MAIS}</button></div>
      </li>`).join('');
    const entrega = form.modo.value === 'entrega';
    $('[data-g-sub]').textContent = brl(sub);
    $('[data-g-taxa-l]').hidden = !entrega;
    $('[data-g-end]').hidden = !entrega;
    $('[data-g-total]').textContent = entrega ? `${brl(sub)} + entrega` : brl(sub);
    const falta = entrega ? D.marca.minimo - sub : 0;
    $('[data-g-falta]').textContent = falta > 0 ? `Faltam ${brl(falta)} pro pedido mínimo da entrega. Que tal uma MiniJohn doce?` : '';
    $('.g-enviar').disabled = falta > 0;
  }
  $('[data-g-lista]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-l]');
    if (!b) return;
    const l = sacola[+b.dataset.l];
    l.qtd += +b.dataset.d;
    if (l.qtd <= 0) sacola.splice(+b.dataset.l, 1);
    salvar();
  });
  form.addEventListener('change', desenharSacola);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const entrega = form.modo.value === 'entrega';
    if (entrega && form.end.value.trim().length < 6) { form.end.focus(); form.end.classList.add('invalido'); avisar('Falta o endereço pra gente entregar.'); return; }
    form.end.classList.remove('invalido');
    const linhas = sacola.map((l) => `${l.qtd}x ${l.nome}${l.det ? ` (${l.det})` : ''}: ${brl(l.unit * l.qtd)}`);
    abrirWhats(['Oi, Empajohn! Quero fazer um pedido:', '', ...linhas, '', `Subtotal: ${brl(subtotal())}`, entrega ? 'Entrega: me passa a taxa, por favor' : 'Retiro na loja (CLS 209 Sul)', '', entrega ? `Endereço: ${form.end.value.trim()}` : '', `Pagamento: ${form.pag.value}`].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n'));
    avisar('Pedido pronto no WhatsApp. É só enviar!');
  });

  let focoAntes;
  const travar = (on) => { raiz.style.overflow = on ? 'hidden' : ''; };
  function abrirSacola() {
    focoAntes = document.activeElement;
    gaveta.hidden = false;
    travar(true);
    $('.fechar', gaveta).focus();
  }
  function fecharSacola() {
    if (gaveta.hidden) return;
    gaveta.classList.add('fechando');
    setTimeout(() => { gaveta.hidden = true; gaveta.classList.remove('fechando'); travar(false); focoAntes && focoAntes.focus && focoAntes.focus(); }, calmo ? 0 : 280);
  }
  sacolaBtn.addEventListener('click', abrirSacola);
  $$('[data-fechar-sacola]').forEach((b) => b.addEventListener('click', fecharSacola));

  // a foto voa até a sacola
  function voar(deEl, id) {
    if (calmo || !deEl) return;
    const r = deEl.getBoundingClientRect();
    const alvo = sacolaBtn.getBoundingClientRect();
    const img = document.createElement('img');
    img.src = `assets/img/${id}.webp`;
    img.className = 'voando';
    img.alt = '';
    const t = Math.min(r.width, r.height, 140);
    Object.assign(img.style, { left: r.left + r.width / 2 - 40 + 'px', top: r.top + r.height / 2 - 40 + 'px' });
    document.body.appendChild(img);
    const dx = alvo.left + alvo.width / 2 - (r.left + r.width / 2), dy = alvo.top + alvo.height / 2 - (r.top + r.height / 2);
    img.animate([
      { transform: `scale(${t / 80}) rotate(0)`, opacity: 1 },
      { transform: `translate(${dx * .45}px, ${dy * .45 - 120}px) scale(.9) rotate(-12deg)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2) rotate(8deg)`, opacity: .6 },
    ], { duration: 820, easing: 'cubic-bezier(.5,0,.6,1)' }).onfinish = () => img.remove();
  }

  /* ---------- prato aberto: troca de tamanho do mesmo recheio ---------- */
  const modal = $('[data-modal]');
  const M = {
    foto: $('[data-m-foto]'), img: $('[data-m-img]'), nome: $('[data-m-nome]'), desc: $('[data-m-desc]'),
    tags: $('[data-m-tags]'), tamanhos: $('[data-m-tamanhos]'), tam: $('[data-m-tam]'),
    n: $('[data-m-n]'), preco: $('[data-m-preco]'), obs: $('[data-m-obs]'),
  };
  const est = { id: null, qtd: 1 };
  const ORDEM = ['mini', 'empajohn', 'big'];
  const irmaos = (it) => it.sabor ? D.itens.filter((x) => x.sabor === it.sabor).sort((a, b) => ORDEM.indexOf(a.cat) - ORDEM.indexOf(b.cat)) : [it];
  const atualizarPreco = () => { M.n.textContent = est.qtd; M.preco.textContent = brl(item(est.id).preco * est.qtd); };
  function preencher(id, trocaFoto = true) {
    const it = item(id);
    est.id = id;
    if (trocaFoto) {
      M.img.src = `assets/img/${id}.webp`;
      M.img.alt = `${it.nome} ${it.peso || ''}`.trim();
      M.img.style.animation = 'none'; void M.img.offsetWidth; M.img.style.animation = '';
    }
    M.nome.textContent = nomeCompleto(it);
    M.desc.textContent = it.desc;
    const tg = $(`.prato[data-id="${id}"] .tags`);
    M.tags.innerHTML = tg ? tg.outerHTML : '';
    const opcoes = irmaos(it);
    M.tamanhos.hidden = opcoes.length < 2;
    M.tam.innerHTML = opcoes.map((o) => `<label><input type="radio" name="tam" value="${o.id}"${o.id === id ? ' checked' : ''}><span>${NOME_CAT[o.cat]}<small>${o.peso}, ${brl(o.preco)}</small></span></label>`).join('');
    atualizarPreco();
  }
  M.tam.addEventListener('change', (e) => { if (e.target.name === 'tam') preencher(e.target.value); });
  $$('[data-m-qtd]').forEach((b) => b.addEventListener('click', () => {
    est.qtd = Math.max(1, Math.min(20, est.qtd + +b.dataset.mQtd));
    M.n.classList.remove('pula'); void M.n.offsetWidth; M.n.classList.add('pula');
    atualizarPreco();
  }));
  function abrir(id) {
    if (!item(id)) return;
    est.qtd = 1;
    M.obs.value = '';
    preencher(id);
    focoAntes = document.activeElement;
    modal.hidden = false;
    travar(true);
    $('.fechar', modal).focus();
  }
  function fechar() {
    if (modal.hidden) return;
    modal.classList.add('fechando');
    setTimeout(() => { modal.hidden = true; modal.classList.remove('fechando'); travar(false); focoAntes && focoAntes.focus && focoAntes.focus(); }, calmo ? 0 : 230);
  }
  $$('[data-fechar]').forEach((b) => b.addEventListener('click', fechar));
  $('[data-m-add]').addEventListener('click', () => {
    const it = item(est.id);
    const obs = M.obs.value.trim();
    voar(M.foto, est.id);
    por({ key: [est.id, obs].join('|'), id: est.id, nome: nomeCompleto(it), det: [it.peso, obs].filter(Boolean).join(', '), unit: it.preco, qtd: est.qtd });
    fechar();
    avisar(`${nomeCompleto(it)} foi pra sacola.`);
  });

  // cliques nos pratos, nos favoritos e no + rápido
  document.addEventListener('click', (e) => {
    const ab = e.target.closest('[data-abrir]');
    if (ab) { abrir(ab.dataset.abrir); return; }
    const rp = e.target.closest('[data-rapido]');
    if (rp) {
      const it = item(rp.dataset.rapido);
      voar(rp.closest('.prato').querySelector('img'), it.id);
      por({ key: [it.id, ''].join('|'), id: it.id, nome: nomeCompleto(it), det: it.peso || '', unit: it.preco, qtd: 1 });
      avisar(irmaos(it).length > 1 ? `${nomeCompleto(it)} na sacola. Toque na foto pra trocar o tamanho.` : `${nomeCompleto(it)} foi pra sacola.`);
    }
  });

  /* ---------- galeria: faixa que anda de lado com a rolagem (computador) ou com o dedo (celular) ---------- */
  const galItens = $$('.gal-item');
  const galPista = $('[data-gal-pista]');
  const galJanela = $('[data-gal-janela]');
  const galTrilho = $('[data-gal-trilho]');
  const galProg = $('[data-gal-prog]');
  const galLargo = matchMedia('(min-width: 1001px)');
  let galDist = 0;
  function medirGaleria() {
    if (calmo || !galLargo.matches || vistaAtual !== 'inicio') { galPista.style.height = ''; galTrilho.style.translate = ''; galDist = 0; return; }
    galDist = Math.max(0, galTrilho.scrollWidth - galJanela.clientWidth);
    galPista.style.height = `calc(100vh + ${galDist}px)`;
    andarGaleria();
  }
  function andarGaleria() {
    let p;
    if (galDist) {
      const r = galPista.getBoundingClientRect();
      p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
      galTrilho.style.translate = `${(-p * galDist).toFixed(1)}px 0`;
    } else {
      const resto = galJanela.scrollWidth - galJanela.clientWidth;
      p = resto > 0 ? galJanela.scrollLeft / resto : 0;
    }
    galProg.style.transform = `scaleX(${Math.max(0.04, p).toFixed(3)})`;
  }
  addEventListener('scroll', () => { if (galDist) requestAnimationFrame(andarGaleria); }, { passive: true });
  galJanela.addEventListener('scroll', () => requestAnimationFrame(andarGaleria), { passive: true });
  addEventListener('resize', () => { clearTimeout(medirGaleria.t); medirGaleria.t = setTimeout(medirGaleria, 150); });
  galLargo.addEventListener('change', medirGaleria);
  addEventListener('load', medirGaleria);
  document.addEventListener('empajohn:tela', () => requestAnimationFrame(medirGaleria));

  // foto ampliada no centro da tela, com setas para as vizinhas
  const luzEl = $('[data-luz]');
  const luzImg = $('[data-luz-img]');
  let luzI = 0;
  const mostrarFoto = (g) => {
    const im = $('img', g);
    luzImg.src = im.src;
    luzImg.alt = im.alt;
    $('[data-luz-leg]').textContent = im.alt;
    luzImg.style.animation = 'none'; void luzImg.offsetWidth; luzImg.style.animation = '';
  };
  galItens.forEach((g, k) => g.addEventListener('click', () => {
    focoAntes = document.activeElement;
    luzI = k;
    mostrarFoto(g);
    luzEl.hidden = false;
    travar(true);
    $('.fechar', luzEl).focus();
  }));
  const fecharLuz = () => { if (luzEl.hidden) return; luzEl.hidden = true; travar(false); focoAntes && focoAntes.focus && focoAntes.focus(); };
  $$('[data-luz-fechar]').forEach((b) => b.addEventListener('click', fecharLuz));
  $$('[data-luz-ir]').forEach((b) => b.addEventListener('click', () => {
    luzI = (luzI + +b.dataset.luzIr + galItens.length) % galItens.length;
    mostrarFoto(galItens[luzI]);
  }));

  /* ---------- avaliações: uma por vez; o anel da pessoa enche e passa para a próxima (pausa com o mouse em cima) ---------- */
  (() => {
    const itens = $$('[data-aval-item]');
    const botoes = $$('[data-aval-ir]');
    const ir = (n) => {
      const k = (n + itens.length) % itens.length;
      itens.forEach((x, i) => { x.hidden = i !== k; x.classList.toggle('ativa', i === k); });
      botoes.forEach((b, i) => b.setAttribute('aria-selected', String(i === k)));
    };
    botoes.forEach((b, i) => {
      b.addEventListener('click', () => ir(i));
      $('.aval-tempo', b).addEventListener('animationend', () => { if (b.getAttribute('aria-selected') === 'true') ir(i + 1); });
    });
  })();

  /* ---------- vídeos: o do painel toca só no Cardápio; o da história toca quando aparece na tela ---------- */
  (() => {
    const economia = navigator.connection && navigator.connection.saveData;
    const tocar = (v) => { if (calmo || economia) return; if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    const painel = $('[data-video-painel]');
    const sincronizar = () => { if (vistaAtual === 'cardapio') tocar(painel); else painel.pause(); };
    document.addEventListener('empajohn:tela', sincronizar);
    sincronizar();

    const historia = $('[data-video-historia]');
    const som = $('[data-som]');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { if (e.isIntersecting) tocar(historia); else historia.pause(); }, { threshold: 0.4 }).observe(historia);
    }
    som.addEventListener('click', () => {
      historia.muted = !historia.muted;
      if (!historia.muted) { historia.currentTime = 0; historia.preload = 'auto'; historia.play().catch(() => {}); }
      som.setAttribute('aria-pressed', String(!historia.muted));
      som.textContent = historia.muted ? 'Ouvir o John' : 'Tirar o som';
    });
  })();

  /* ---------- contato com consentimento ---------- */
  const fc = $('[data-contato]');
  mascaraFone(fc.fone);
  fc.addEventListener('submit', (e) => {
    e.preventDefault();
    const erro = $('[data-erro-contato]');
    $$('.invalido', fc).forEach((x) => x.classList.remove('invalido'));
    let msg = '';
    if (fc.nome.value.trim().length < 2) { msg = 'Conta seu nome pra gente.'; fc.nome.classList.add('invalido'); fc.nome.focus(); }
    else if (fc.fone.value.replace(/\D/g, '').length < 10) { msg = 'Confere o WhatsApp com DDD.'; fc.fone.classList.add('invalido'); fc.fone.focus(); }
    else if (fc.msg.value.trim().length < 4) { msg = 'Escreve a sua mensagem.'; fc.msg.classList.add('invalido'); fc.msg.focus(); }
    else if (!fc.lgpd.checked) msg = 'Para enviar, aceite a Política de privacidade.';
    erro.textContent = msg;
    if (msg) return;
    abrirWhats([`Oi, Empajohn! Vim pelo site. Assunto: ${fc.assunto.value}`, '', fc.msg.value.trim(), '', `Nome: ${fc.nome.value.trim()}`, `WhatsApp: ${fc.fone.value}`].join('\n'));
    fc.reset();
    avisar('Mensagem pronta no WhatsApp. É só enviar!');
  });

  /* ---------- janelas legais e cookies ---------- */
  const legal = $('[data-legal-janela]');
  const TITULOS = { termos: 'Termos de uso', privacidade: 'Política de privacidade', politicas: 'Encomendas, atraso e cancelamento' };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-legal]');
    if (!b) return;
    e.preventDefault();
    $('[data-legal-titulo]').textContent = TITULOS[b.dataset.legal];
    const tpl = $(`#legal-${b.dataset.legal}`);
    $('[data-legal-texto]').replaceChildren(tpl.content.cloneNode(true));
    focoAntes = document.activeElement;
    legal.hidden = false;
    travar(true);
    $('.fechar', legal).focus();
  });
  const fecharLegal = () => { if (legal.hidden) return; legal.hidden = true; travar(!modal.hidden || !gaveta.hidden); focoAntes && focoAntes.focus && focoAntes.focus(); };
  $$('[data-legal-fechar]').forEach((b) => b.addEventListener('click', fecharLegal));

  const cookies = $('[data-cookies-aviso]');
  const escolha = guarda.ler('empajohn-cookies', null);
  const abrirCookies = () => { cookies.hidden = false; requestAnimationFrame(igualar); };
  if (!escolha) setTimeout(abrirCookies, raiz.classList.contains('carregando') ? 2600 : 600);
  $$('[data-cookies-escolha]').forEach((b) => b.addEventListener('click', () => {
    guarda.gravar('empajohn-cookies', { escolha: b.dataset.cookiesEscolha, data: new Date().toISOString() });
    cookies.hidden = true;
    // medição de visitas só depois de "Aceitar todos" (nenhuma ferramenta ligada nesta prévia)
  }));
  $$('[data-cookies]').forEach((b) => b.addEventListener('click', abrirCookies));

  /* ---------- teclado: Esc fecha e o foco fica preso nas janelas ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!legal.hidden) fecharLegal();
      else if (!luzEl.hidden) fecharLuz();
      else if (!modal.hidden) fechar();
      else if (!gaveta.hidden) fecharSacola();
      else fecharMenu();
      return;
    }
    if (!luzEl.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { $(`[data-luz-ir="${e.key === 'ArrowRight' ? 1 : -1}"]`).click(); return; }
    if (e.key !== 'Tab') return;
    const caixa = !legal.hidden ? $('.legal-caixa') : !luzEl.hidden ? $('.luz-caixa') : !modal.hidden ? $('.modal-caixa') : !gaveta.hidden ? $('.gaveta-caixa') : null;
    if (!caixa) return;
    const f = $$('button:not([disabled]), input:not([type="radio"]), input[type="radio"]:checked, select, textarea, a[href]', caixa).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- camada premium: cursor, magnetismo e a história na rolagem ---------- */
  // cursor: anel em forma de empada que cresce e mostra uma palavra sobre o que dá para fazer
  const cursor = $('[data-cursor-el]');
  if (fino && !calmo) {
    raiz.classList.add('com-cursor');
    const txt = $('.cursor-txt', cursor);
    let cx = innerWidth / 2, cy = innerHeight / 2, ax = cx, ay = cy;
    addEventListener('pointermove', (e) => {
      cx = e.clientX; cy = e.clientY;
      const alvo = e.target.closest('[data-cursor], a, button, label, input, select, textarea, summary');
      const palavra = alvo && alvo.closest('[data-cursor]') ? alvo.closest('[data-cursor]').dataset.cursor : '';
      cursor.classList.toggle('sobre', !!alvo);
      cursor.classList.toggle('palavra', !!palavra);
      if (txt.textContent !== palavra) txt.textContent = palavra;
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.add('fora'));
    document.addEventListener('pointerenter', () => cursor.classList.remove('fora'));
    addEventListener('pointerdown', () => cursor.classList.add('aperta'));
    addEventListener('pointerup', () => cursor.classList.remove('aperta'));
    const anda = () => {
      ax += (cx - ax) * 0.2; ay += (cy - ay) * 0.2;
      cursor.style.transform = `translate(${ax}px, ${ay}px)`;
      requestAnimationFrame(anda);
    };
    anda();
  } else cursor.remove();

  // botões magnéticos: puxam na direção do mouse quando ele chega perto e voltam com mola
  if (fino && !calmo) {
    $$('[data-magnetic]').forEach((el) => {
      const forca = el.classList.contains('whats-flut') ? 0.25 : 0.35;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${((e.clientX - r.left - r.width / 2) * forca).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * forca).toFixed(1)}px`;
        el.classList.add('puxado');
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; el.classList.remove('puxado'); });
    });
  }

  // a história na rolagem: cada bloco segue a posição da página, nos dois sentidos
  const CENAS = [
    ['.sec-cab > *, .quem-txt > *, .hora > div > *, .entrega > *, .regras-grade > *, .faq details, .contato-txt > *, .contato-form > *, .onde > *, .rodape-cols > div, .insta > .link-seta', 'cena'],
    ['.insta-post, .aval-txt > *', 'cena'],
    ['.quem-video, .map-box, .aval-foto', 'cena-zoom'],
  ];
  const cenas = [];
  const titulosGrandes = calmo ? [] : $$('.sec-cab h2, .quem h2, .hora h2, .onde h2, .contato h2');
  titulosGrandes.forEach((el, k) => { el.dataset.lado = k % 2 ? '-1' : '1'; });
  const montarCenas = () => {
    cenas.length = 0;
    if (calmo) return;
    CENAS.forEach(([sel, cls]) => $$(sel).forEach((el) => {
      if (el.closest('.capa')) return;
      el.classList.add(cls);
      const irmaos = [...el.parentElement.children].filter((x) => x.classList.contains(cls));
      cenas.push({ el, atraso: Math.min(irmaos.indexOf(el), 6) * 0.045 });
    }));
  };
  montarCenas();
  const limita = (v) => Math.max(0, Math.min(1, v));
  let pedido = false, ultimoY = scrollY;
  raiz.dataset.rolagem = 'desce';
  const capaTxt = $('.capa-txt');
  const rola = () => {
    pedido = false;
    const vh = innerHeight;
    // primeiro lê tudo, depois escreve, para não forçar o layout a cada elemento
    const leituras = cenas.map(({ el, atraso }) => { const r = el.getBoundingClientRect(); return [el, r.top, r.bottom, atraso, r.width === 0 && r.height === 0]; });
    const tit = titulosGrandes.map((el) => [el, el.getBoundingClientRect()]);
    // --p: entrada pela borda de baixo; --q: saída pela borda de cima. Descendo, o bloco sobe e some no topo;
    // subindo, ele volta descendo pelo topo e se desfaz quando passa da borda de baixo.
    for (const [el, top, bottom, atraso, oculto] of leituras) {
      if (oculto) { el.style.setProperty('--p', 1); el.style.setProperty('--q', 1); continue; }
      const p = limita((vh * (1.01 - atraso) - top) / (vh * 0.3));
      const q = limita((bottom - vh * 0.02) / (vh * 0.3));
      el.style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(3));
      el.style.setProperty('--q', (1 - Math.pow(1 - q, 3)).toFixed(3));
    }
    for (const [el, r] of tit) {
      if (r.bottom < -100 || r.top > vh + 100) continue;
      el.style.setProperty('--dx', `${(((r.top + r.height / 2 - vh / 2) / vh) * 70 * +el.dataset.lado).toFixed(1)}px`);
    }
    // capa: o texto sobe mais rápido e some; o John sai correndo para a direita
    const h = capaTxt ? limita(-capaTxt.closest('.capa').getBoundingClientRect().top / (vh * 0.9)) : 0;
    if (capaTxt && !calmo) capaTxt.style.setProperty('--h', h.toFixed(3));
    if (Math.abs(scrollY - ultimoY) > 2) { raiz.dataset.rolagem = scrollY > ultimoY ? 'desce' : 'sobe'; ultimoY = scrollY; }
  };
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(rola); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  document.addEventListener('empajohn:tela', () => requestAnimationFrame(rola));
  $$('details').forEach((d) => d.addEventListener('toggle', pedir));

  /* ---------- começo ---------- */
  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  desenharSacola();
  mostrar(location.hash.slice(1) || 'inicio', false);
  if (VISTAS.includes(location.hash.slice(1))) requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  if (location.hash && !VISTAS.includes(location.hash.slice(1))) {
    const alvo = document.getElementById(location.hash.slice(1));
    const tela = alvo && alvo.closest('[data-vista]');
    if (tela) { mostrar(tela.dataset.vista, false); requestAnimationFrame(() => alvo.scrollIntoView({ block: 'start' })); }
  }
  rola();
})();

/* ---------- tema claro/escuro: controle da lateral (computador) e botão do topo (celular) ----------
   Abre sempre no claro; a escolha fica salva em localStorage 'empajohn-tema'. ?tema=escuro no link também vale. */
(function () {
  var root = document.documentElement, meta = document.querySelector('meta[name="theme-color"]');
  var corClaro = meta && meta.content, corEscuro = meta && meta.getAttribute('data-escuro');
  var escuro = function () { return root.getAttribute('data-theme') === 'dark'; };
  function sync() {
    var d = escuro();
    document.querySelectorAll('[data-tema]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-tema') === 'escuro') === d)); });
    document.querySelectorAll('[data-tema-troca]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(d));
      b.setAttribute('aria-label', d ? 'Ativar tema claro' : 'Ativar tema escuro');
      b.title = d ? 'Tema claro' : 'Tema escuro';
    });
    if (meta && corEscuro) meta.content = d ? corEscuro : corClaro;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tema], [data-tema-troca]');
    if (!b) return;
    var d = b.hasAttribute('data-tema-troca') ? !escuro() : b.getAttribute('data-tema') === 'escuro';
    if (d === escuro()) return;
    root.classList.add('tema-anim');
    if (d) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    try { localStorage.setItem('empajohn-tema', d ? 'dark' : 'light'); } catch (err) {}
    sync();
    document.dispatchEvent(new CustomEvent('tema', { detail: { escuro: d } }));
    setTimeout(function () { root.classList.remove('tema-anim'); }, 750);
  });
  sync();
})();
