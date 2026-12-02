/* Empajohn Premium: telas, cardápio, tamanhos, sacola, roleta, encomenda, galeria e a camada cinematográfica. */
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
  const VISTAS = ['inicio', 'cardapio', 'encomenda'];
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
      if (ir.dataset.catIr) setTimeout(() => abas.find((a) => a.dataset.cat === ir.dataset.catIr)?.click(), calmo ? 0 : 600);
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
      el.innerHTML = `Loja <b>aberta</b> agora, até as ${hFmt(turno[1])}.`;
    } else {
      let txt = '';
      for (let k = 0; k < 8 && !txt; k++) {
        const d = (dia + k) % 7;
        const prox = (D.horarios[d] || []).find(([a]) => k > 0 || a > h);
        if (prox) txt = `${k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d]} às ${hFmt(prox[0])}`;
      }
      el.classList.add('apagado');
      el.innerHTML = `Loja <b>fechada</b> agora. Abre ${txt}.`;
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

  /* ---------- cardápio ---------- */
  const pratos = $$('.prato');
  const abas = $$('.aba');
  const abaLuz = $('.aba-luz');
  const titulo = $('[data-menu-titulo]');
  const busca = $('[data-busca]');
  const vazio = $('[data-vazio]');
  const filtro = { cat: 'todos', q: '', tags: new Set() };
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
  const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function filtrar() {
    const q = semAcento(filtro.q.trim());
    let n = 0;
    abas.forEach((x) => x.classList.toggle('apagada', !!q && x.dataset.cat !== 'todos'));
    pratos.forEach((p) => {
      // a busca procura no cardápio inteiro, sem olhar a aba
      const ok = (q || filtro.cat === 'todos' || p.dataset.cat === filtro.cat)
        && (!q || semAcento(p.dataset.busca).includes(q))
        && [...filtro.tags].every((t) => p.dataset.tags.split(' ').includes(t));
      p.hidden = !ok;
      if (ok) n++;
    });
    vazio.hidden = n > 0;
    const novo = q ? `Achamos ${n} pra "${filtro.q.trim()}"` : D.titulos[filtro.cat];
    if (titulo.textContent !== novo) {
      titulo.textContent = novo;
      titulo.classList.remove('troca'); void titulo.offsetWidth; titulo.classList.add('troca');
    }
    refazerEntrada();
  }
  abas.forEach((a) => a.addEventListener('click', () => {
    abas.forEach((x) => x.setAttribute('aria-selected', x === a ? 'true' : 'false'));
    filtro.cat = a.dataset.cat;
    moverAba();
    a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' });
    filtrar();
    const topo = $('#cardapio').getBoundingClientRect().top + scrollY - 20;
    if (scrollY > topo) window.scrollTo({ top: topo, behavior: calmo ? 'auto' : 'smooth' });
  }));
  let buscaT;
  busca.addEventListener('input', () => { clearTimeout(buscaT); buscaT = setTimeout(() => { filtro.q = busca.value; filtrar(); }, 160); });
  $$('[data-filtro]').forEach((b) => b.addEventListener('click', () => {
    const t = b.dataset.filtro;
    const on = !filtro.tags.has(t);
    if (on) filtro.tags.add(t); else filtro.tags.delete(t);
    b.setAttribute('aria-pressed', on);
    filtrar();
  }));
  $('[data-limpar]').addEventListener('click', () => {
    filtro.q = ''; busca.value = ''; filtro.tags.clear();
    $$('[data-filtro]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    abas[0].click();
  });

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

  /* ---------- roleta: a espátula aponta o recheio sorteado ---------- */
  const roda = $('[data-roda]');
  const roletaBox = $('.roleta-roda');
  const res = $('[data-resultado]');
  const botaoGirar = $('[data-girar]');
  let giro = 0, girando = false;
  function confete(x, y) {
    if (calmo) return;
    const cores = ['#055434', '#E9A94B', '#2A5237', '#FFFDF7', '#D98B3A'];
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('span');
      p.className = 'miolo' + (i % 3 === 0 ? ' lasca' : '');
      p.style.background = cores[i % cores.length];
      p.style.left = x + 'px'; p.style.top = y + 'px';
      document.body.appendChild(p);
      const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 170;
      p.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v + 140}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
    }
  }
  function girar() {
    if (girando) return;
    girando = true;
    botaoGirar.disabled = true;
    roletaBox.classList.add('girando');
    res.innerHTML = '';
    const k = Math.floor(Math.random() * D.roleta.length);
    const resto = ((360 - k * 45) % 360 + 360) % 360;
    const atual = ((giro % 360) + 360) % 360;
    giro += (calmo ? 0 : 360 * (5 + Math.floor(Math.random() * 3))) + ((resto - atual + 360) % 360) + (Math.random() * 24 - 12);
    roda.style.transform = `rotate(${giro}deg)`;
    const fim = () => {
      girando = false;
      botaoGirar.disabled = false;
      $('span', botaoGirar).textContent = 'Girar de novo';
      roletaBox.classList.remove('girando');
      const it = item(D.roleta[k]);
      res.innerHTML = `<div class="saiu"><img src="assets/img/${it.id}.webp" alt="" width="86" height="86"><div><small>O John escolheu</small><b>${it.nome}</b><button type="button" data-abrir="${it.id}">Quero essa</button></div></div>`;
      const r = roda.getBoundingClientRect();
      confete(r.left + r.width / 2, r.top + r.height * .3);
    };
    if (calmo) fim(); else setTimeout(fim, 4650);
  }
  botaoGirar.addEventListener('click', girar);
  roda.addEventListener('click', girar);

  /* ---------- galeria por categoria e foto ampliada no centro da tela ---------- */
  const galItens = $$('.gal-item');
  $$('[data-gal]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-gal]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    galItens.forEach((g) => { g.hidden = b.dataset.gal !== 'todas' && g.dataset.cat !== b.dataset.gal; });
  }));
  const luzEl = $('[data-luz]');
  const luzImg = $('[data-luz-img]');
  let luzI = 0;
  const visiveis = () => galItens.filter((g) => !g.hidden);
  const mostrarFoto = (g) => {
    const im = $('img', g);
    luzImg.src = im.src;
    luzImg.alt = im.alt;
    $('[data-luz-leg]').textContent = im.alt;
    luzImg.style.animation = 'none'; void luzImg.offsetWidth; luzImg.style.animation = '';
  };
  galItens.forEach((g) => g.addEventListener('click', () => {
    focoAntes = document.activeElement;
    luzI = visiveis().indexOf(g);
    mostrarFoto(g);
    luzEl.hidden = false;
    travar(true);
    $('.fechar', luzEl).focus();
  }));
  const fecharLuz = () => { if (luzEl.hidden) return; luzEl.hidden = true; travar(false); focoAntes && focoAntes.focus && focoAntes.focus(); };
  $$('[data-luz-fechar]').forEach((b) => b.addEventListener('click', fecharLuz));
  $$('[data-luz-ir]').forEach((b) => b.addEventListener('click', () => {
    const v = visiveis();
    luzI = (luzI + +b.dataset.luzIr + v.length) % v.length;
    mostrarFoto(v[luzI]);
  }));

  /* ---------- depoimentos: bilhetes empilhados, o de cima vai para o fundo ---------- */
  (() => {
    const pilha = $('[data-pilha]');
    const prox = () => {
      const cartas = $$('.bilhete', pilha);
      const topo = cartas.at(-1);
      topo.classList.add('voa');
      setTimeout(() => { topo.classList.remove('voa'); pilha.prepend(topo); $$('.bilhete', pilha).forEach((c, k) => c.style.setProperty('--k', k)); }, calmo ? 0 : 420);
    };
    $('[data-pilha-prox]').addEventListener('click', prox);
    let x0 = null;
    pilha.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    pilha.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) prox(); x0 = null; });
  })();

  /* ---------- encomenda ---------- */
  const R = { dia: null, hora: null, pessoas: 6, qtd: 1 };
  const fr = $('[data-reserva]');
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const JANELA = 45; // dias à frente que aceitam encomenda
  const diaK = (k) => { const d = new Date(hoje); d.setDate(hoje.getDate() + k); return d; };
  const kDe = (d) => Math.round((d - hoje) / 864e5);
  const fechadoEm = (d) => !(D.horarios[d.getDay()] || []).length;
  const marcar = (campo, txt) => {
    const dd = $(`[data-c="${campo}"]`);
    if (dd.textContent === txt) return;
    dd.textContent = txt;
    dd.classList.remove('muda'); void dd.offsetWidth; dd.classList.add('muda');
  };

  // calendário: mês inteiro, só a janela de encomenda liberada; amanhã em diante (24 horas de antecedência)
  const calGrade = $('[data-cal-grade]');
  const MESES_LONGOS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const mesDe = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
  let calMes = mesDe(hoje);
  const ultimoDia = diaK(JANELA - 1);
  function desenharCal() {
    $('[data-cal-titulo]').textContent = `${MESES_LONGOS[calMes.getMonth()]} ${calMes.getFullYear()}`;
    const total = new Date(calMes.getFullYear(), calMes.getMonth() + 1, 0).getDate();
    let s = '<span></span>'.repeat(calMes.getDay());
    for (let n = 1; n <= total; n++) {
      const d = new Date(calMes.getFullYear(), calMes.getMonth(), n);
      const k = kDe(d);
      const fora = k < 1 || k >= JANELA;
      const fechado = !fora && fechadoEm(d);
      const sel = !!R.dia && kDe(R.dia) === k;
      s += `<button type="button" class="cal-dia${k === 0 ? ' hoje' : ''}${fechado ? ' fechado' : ''}" data-k="${k}" aria-pressed="${sel}"${fora || fechado ? ' disabled' : ''} aria-label="${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}${fechado ? ', fechado' : ''}">${n}</button>`;
    }
    calGrade.innerHTML = s;
    $('[data-cal-mes="-1"]').disabled = calMes <= mesDe(hoje);
    $('[data-cal-mes="1"]').disabled = new Date(calMes.getFullYear(), calMes.getMonth() + 1, 1) > ultimoDia;
  }
  $$('[data-cal-mes]').forEach((b) => b.addEventListener('click', () => {
    calMes = new Date(calMes.getFullYear(), calMes.getMonth() + +b.dataset.calMes, 1);
    desenharCal();
  }));
  desenharCal();

  // folhinha ao lado do calendário
  const SEM_LONGA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const folha = $('[data-folha]');
  function atualizarFolha(d, k) {
    const escolhido = d !== null;
    if (!escolhido) { d = hoje; k = 0; }
    $('[data-folha-mes]').textContent = MESES[d.getMonth()];
    $('[data-folha-dia]').textContent = d.getDate();
    $('[data-folha-sem]').textContent = SEM_LONGA[d.getDay()];
    folha.classList.toggle('apagada', !escolhido);
    folha.classList.remove('vira'); void folha.offsetWidth; folha.classList.add('vira');
    const faixas = D.horarios[d.getDay()] || [];
    $('[data-folha-conta]').textContent = !escolhido ? 'Toque num dia do calendário' : k === 1 ? 'É amanhã!' : `Faltam ${k} dias pra empada`;
    $('[data-folha-forno]').textContent = !escolhido ? 'Encomendas com pelo menos um dia de antecedência.' : `Retirada ${faixas.map(([a, z]) => `das ${hFmt(a)} às ${hFmt(z)}`).join(' e ')}`;
  }
  atualizarFolha(null);

  function escolherDia(k) {
    const d = diaK(k);
    R.dia = d; R.hora = null;
    $$('.cal-dia', calGrade).forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.k === k)));
    marcar('dia', d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''));
    marcar('hora', 'a escolher');
    atualizarFolha(d, k);
    const slots = [];
    (D.horarios[d.getDay()] || []).forEach(([a, z]) => { for (let h = a; h <= z - 1; h += 1) slots.push(h); });
    $('[data-horas]').innerHTML = slots.map((h, i) => `<button type="button" class="hora-btn" style="--o:${i}" data-h="${h}" aria-pressed="false">${Math.floor(h)}:00</button>`).join('');
  }
  calGrade.addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b || b.disabled) return;
    escolherDia(+b.dataset.k);
  });
  $('[data-horas]').addEventListener('click', (e) => {
    const b = e.target.closest('.hora-btn');
    if (!b) return;
    $$('.hora-btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    R.hora = b.textContent;
    marcar('hora', R.hora);
  });
  const produtoSel = $('[data-enc-produto]');
  const atualizarEncomenda = () => {
    const it = item(produtoSel.value);
    marcar('produto', nomeCompleto(it));
    marcar('qtd', String(R.qtd));
    marcar('total', brl(it.preco * R.qtd));
    $('[data-enc-n]').textContent = R.qtd;
  };
  produtoSel.addEventListener('change', atualizarEncomenda);
  $$('[data-enc-qtd]').forEach((b) => b.addEventListener('click', () => {
    R.qtd = Math.max(1, Math.min(30, R.qtd + +b.dataset.encQtd));
    atualizarEncomenda();
  }));
  // mesa redonda que ganha cadeiras conforme o número de pessoas
  const mesa = $('[data-mesa]');
  function desenharMesa() {
    const n = R.pessoas;
    const tampo = n > 10 ? 60 : 50;
    const raio = tampo + 30;
    const [cw, ch] = n > 10 ? [20, 14] : [26, 19];
    let s = `<circle class="mesa-tampo" r="${tampo}"/><g transform="scale(${tampo / 70})">${'<circle class="emp-massa" r="40"/>'}</g>`;
    for (let i = 0; i < n; i++) {
      const a = i / n * 360 - 90, rad = a * Math.PI / 180;
      s += `<rect class="mesa-cadeira" x="${(-cw / 2).toFixed(1)}" y="${(-ch / 2).toFixed(1)}" width="${cw}" height="${ch}" rx="7" transform="translate(${(Math.cos(rad) * raio).toFixed(1)} ${(Math.sin(rad) * raio).toFixed(1)}) rotate(${a + 90})" style="animation-delay:${i === n - 1 ? 0 : -1}s"/>`;
    }
    mesa.innerHTML = s;
    const out = $('[data-pessoas-n]');
    out.textContent = n;
    out.classList.remove('pula'); void out.offsetWidth; out.classList.add('pula');
    marcar('pessoas', n === 1 ? '1 pessoa' : `${n} pessoas`);
  }
  $$('[data-pessoas]').forEach((b) => b.addEventListener('click', () => {
    const n = Math.max(1, Math.min(20, R.pessoas + +b.dataset.pessoas));
    if (n === R.pessoas) { avisar(n === 20 ? 'Mais de 20 pessoas? Chama no WhatsApp que a gente monta a festa.' : 'Pelo menos uma pessoa vai comer, né?'); return; }
    R.pessoas = n;
    desenharMesa();
    // dica de tamanho conforme a turma
    const sugere = n >= 7 ? 'bj-frango-requeijao' : n >= 3 ? 'ej-frango-requeijao' : 'mj-frango-requeijao';
    if (item(produtoSel.value).sabor === 'frango-requeijao' && produtoSel.value !== sugere) { produtoSel.value = sugere; atualizarEncomenda(); }
  }));
  desenharMesa();
  fr.addEventListener('change', (e) => { if (e.target.name === 'ocasiao') marcar('ocasiao', e.target.value); });
  fr.nome.addEventListener('input', () => marcar('nome', fr.nome.value.trim() || '...'));
  mascaraFone(fr.fone);
  fr.addEventListener('submit', (e) => {
    e.preventDefault();
    const erro = $('[data-erro]');
    $$('.invalido', fr).forEach((x) => x.classList.remove('invalido'));
    let msg = '';
    if (!R.dia) msg = 'Escolha o dia da encomenda.';
    else if (!R.hora) msg = 'Escolha o horário de retirada.';
    else if (fr.nome.value.trim().length < 2) { msg = 'Diz seu nome pra gente separar a encomenda.'; fr.nome.classList.add('invalido'); fr.nome.focus(); }
    else if (fr.fone.value.replace(/\D/g, '').length < 10) { msg = 'Confere o WhatsApp com DDD.'; fr.fone.classList.add('invalido'); fr.fone.focus(); }
    else if (!fr.lgpd.checked) msg = 'Para enviar, aceite a Política de privacidade.';
    erro.textContent = msg;
    if (msg) return;
    const it = item(produtoSel.value);
    const dia = R.dia.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    abrirWhats([
      'Oi, Empajohn! Quero fazer uma encomenda:', '',
      `${R.qtd}x ${nomeCompleto(it)} (${it.peso}): ${brl(it.preco * R.qtd)}`,
      `Dia: ${dia}`, `Retirada: ${R.hora}`, `Pessoas: ${R.pessoas}`, `Ocasião: ${fr.ocasiao.value}`,
      `Nome: ${fr.nome.value.trim()}`, `WhatsApp: ${fr.fone.value}`,
      ...(fr.obs.value.trim() ? [`Observação: ${fr.obs.value.trim()}`] : []),
    ].join('\n'));
    avisar('Encomenda pronta no WhatsApp. É só enviar!');
  });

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
    ['.fita, .sec-cab > *, .roleta-txt > *, .casa-txt > *, .hora > div > *, .entrega > *, .regras-grade > *, .faq details, .contato-txt > *, .contato-form > *, .onde > *, .rodape-cols > div, .insta > .link-seta', 'cena'],
    ['.degrau, .carta, .gal-item, .insta-post', 'cena'],
    ['.roleta-roda, .casa-a, .map-box, .pilha', 'cena-zoom'],
    ['.casa-b', 'cena-lado'],
    ['.res-campos > *, .comanda', 'cena'],
  ];
  const cenas = [];
  const titulosGrandes = calmo ? [] : $$('.sec-cab h2, .roleta h2, .casa h2, .hora h2, .onde h2, .contato h2');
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
  const capaTxt = $('.capa-txt'), capaJohn = $('.capa-john');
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
    if (capaTxt && !calmo) { capaTxt.style.setProperty('--h', h.toFixed(3)); capaJohn.style.setProperty('--h', h.toFixed(3)); }
    if (Math.abs(scrollY - ultimoY) > 2) { raiz.dataset.rolagem = scrollY > ultimoY ? 'desce' : 'sobe'; ultimoY = scrollY; }
  };
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(rola); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  document.addEventListener('empajohn:tela', () => requestAnimationFrame(rola));
  $$('details').forEach((d) => d.addEventListener('toggle', pedir));
  $$('[data-gal]').forEach((b) => b.addEventListener('click', () => requestAnimationFrame(rola)));

  /* ---------- começo ---------- */
  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  desenharSacola();
  atualizarEncomenda();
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
