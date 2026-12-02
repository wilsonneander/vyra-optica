/* Empajohn Premium Letreiro: a porta que abre, cardápio em quadro, sacola, galeria, vídeo e a camada cinematográfica. */
(() => {
  const D = window.EMPAJOHN;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',').replace(',00', '');
  const item = (id) => D.itens.find((i) => i.id === id);
  const NOME_CAT = { mini: 'MiniJohn', empajohn: 'Empajohn', big: 'BigJohn' };
  const ORDEM = ['mini', 'empajohn', 'big'];
  const nomeCompleto = (it) => `${NOME_CAT[it.cat] ? NOME_CAT[it.cat] + ' ' : ''}${it.nome}`;
  const irmaos = (it) => (it.sabor ? D.itens.filter((x) => x.sabor === it.sabor).sort((a, b) => ORDEM.indexOf(a.cat) - ORDEM.indexOf(b.cat)) : [it]);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(pointer: fine)').matches;
  const limita = (v) => Math.max(0, Math.min(1, v));
  const guarda = {
    ler(k, pad) { try { return JSON.parse(localStorage.getItem(k)) ?? pad; } catch (e) { return pad; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } },
  };
  const abrirWhats = (txt) => window.open(`https://wa.me/${D.marca.whatsapp}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');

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
      if (!g.offsetParent && getComputedStyle(g).position !== 'fixed') return;
      g.classList.remove('medido');
      const maior = Math.max(...[...g.children].map((c) => c.offsetWidth));
      if (maior > 0) { g.style.setProperty('--larg', maior + 'px'); g.classList.add('medido'); }
    });
  };
  addEventListener('resize', () => { clearTimeout(igualar.t); igualar.t = setTimeout(igualar, 120); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(igualar);

  /* ---------- carregando: o John pisca e a cortina verde abre a porta ---------- */
  const ANIMACAO_MS = 2900;
  (() => {
    const ab = $('[data-abertura]');
    if (!raiz.classList.contains('carregando')) { ab.remove(); return; }
    let fim = false;
    const termina = () => {
      if (fim) return;
      fim = true;
      ab.classList.add('sai');
      setTimeout(() => { raiz.classList.remove('carregando'); ab.remove(); }, 900);
    };
    const pronto = new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok)));
    Promise.all([pronto, new Promise((ok) => setTimeout(ok, ANIMACAO_MS))]).then(termina);
    setTimeout(termina, 8000); // rede muito lenta: não prende o visitante
  })();

  /* ---------- loja aberta ou fechada (horário de Brasília) ---------- */
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const hFmt = (h) => `${Math.floor(h)}h${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : ''}`;
  (() => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    const h = +p.hour + +p.minute / 60;
    const forno = $('[data-forno]');
    const status = $('[data-status]');
    const carimbo = $('[data-carimbo]');
    const turno = (D.horarios[dia] || []).find(([a, b]) => h >= a && h < b);
    if (turno) {
      forno.innerHTML = `Loja <b>aberta</b> até ${hFmt(turno[1])}`;
      status.textContent = 'Aberto agora';
      carimbo.textContent = `Aberto até ${hFmt(turno[1])}`;
    } else {
      let txt = '';
      for (let k = 0; k < 8 && !txt; k++) {
        const d = (dia + k) % 7;
        const prox = (D.horarios[d] || []).find(([a]) => k > 0 || a > h);
        if (prox) txt = `${k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d]} às ${hFmt(prox[0])}`;
      }
      forno.classList.add('apagado');
      forno.innerHTML = `Loja <b>fechada</b>, abre ${txt}`;
      status.textContent = `Fechado agora, abre ${txt}`;
      carimbo.textContent = 'Forno descansando';
      carimbo.classList.add('fechado');
    }
    const hoje = D.horarios[dia] || [];
    $$('[data-hoje]').forEach((el) => { el.textContent = hoje.length ? `Hoje ${hoje.map(([a, b]) => `${hFmt(a)} às ${hFmt(b)}`).join(', ')}` : 'Hoje fechado'; });
    const tr = $(`.horarios tr[data-dia="${D.linhaDoDia[dia]}"]`);
    if (tr) tr.classList.add('hoje');
  })();

  /* ---------- menu do celular ---------- */
  const menuBtn = $('[data-menu]');
  const menuCel = $('[data-menu-cel]');
  function fecharMenu() {
    if (menuCel.hidden) return;
    menuCel.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  menuBtn.addEventListener('click', () => {
    if (!menuCel.hidden) return fecharMenu();
    menuCel.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    $('a', menuCel).focus();
  });
  $$('[data-fecha-menu]').forEach((a) => a.addEventListener('click', fecharMenu));
  addEventListener('resize', () => { if (innerWidth > 1100) fecharMenu(); });

  /* ---------- sacola ---------- */
  let sacola = guarda.ler('empajohn-sacola', []);
  if (!Array.isArray(sacola)) sacola = [];
  sacola = sacola.filter((l) => item(l.id));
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
  const porItem = (it, qtd = 1, obs = '') => por({ key: [it.id, obs].join('|'), id: it.id, nome: nomeCompleto(it), det: [it.peso, obs].filter(Boolean).join(', '), unit: it.preco, qtd });
  const ICO = (d) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICO_LIXO = ICO('<path d="M5.5 7.5h13M9.5 7.5V5.5h5v2M7 7.5l.9 11.5h8.2L17 7.5"/>');
  const ICO_MENOS = ICO('<path d="M5.5 12h13"/>');
  const ICO_MAIS = ICO('<path d="M12 5.5v13M5.5 12h13"/>');
  function desenharSacola() {
    const qtd = sacola.reduce((s, l) => s + l.qtd, 0);
    const sub = subtotal();
    $('[data-qtd]').textContent = qtd;
    $('[data-total]').textContent = qtd ? brl(sub) : 'Sacola';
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
    fecharMenu();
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
    const im = document.createElement('img');
    im.src = `assets/img/${id}.webp`;
    im.className = 'voando';
    im.alt = '';
    Object.assign(im.style, { left: r.left + r.width / 2 - 40 + 'px', top: r.top + r.height / 2 - 40 + 'px' });
    document.body.appendChild(im);
    const dx = alvo.left + alvo.width / 2 - (r.left + r.width / 2), dy = alvo.top + alvo.height / 2 - (r.top + r.height / 2);
    im.animate([
      { transform: 'scale(1) rotate(0)', opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 120}px) scale(.9) rotate(-12deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2) rotate(8deg)`, opacity: 0.6 },
    ], { duration: 820, easing: 'cubic-bezier(.5,0,.6,1)' }).onfinish = () => im.remove();
  }

  /* ---------- produto aberto: troca o tamanho do mesmo recheio ---------- */
  const modal = $('[data-modal]');
  const M = {
    img: $('[data-m-img]'), nome: $('[data-m-nome]'), desc: $('[data-m-desc]'), tags: $('[data-m-tags]'),
    tamanhos: $('[data-m-tamanhos]'), tam: $('[data-m-tam]'), n: $('[data-m-n]'), preco: $('[data-m-preco]'), obs: $('[data-m-obs]'),
  };
  const TAGS = { veg: 'vegetariana', semporco: 'sem carne suína' };
  const est = { id: null, qtd: 1 };
  const atualizarPreco = () => { M.n.textContent = est.qtd; M.preco.textContent = brl(item(est.id).preco * est.qtd); };
  function preencher(id) {
    const it = item(id);
    est.id = id;
    M.img.src = `assets/img/${id}.webp`;
    M.img.alt = `${it.nome} ${it.peso || ''}`.trim();
    M.img.style.animation = 'none'; void M.img.offsetWidth; M.img.style.animation = '';
    M.nome.textContent = nomeCompleto(it);
    M.desc.textContent = it.desc;
    M.tags.textContent = it.tags.filter((t) => TAGS[t]).map((t) => TAGS[t]).join(', ');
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
    voar($('[data-m-foto]'), est.id);
    porItem(it, est.qtd, M.obs.value.trim());
    fechar();
    avisar(`${nomeCompleto(it)} foi pra sacola.`);
  });

  // abrir produto e o + rápido (mais pedidos e quadro do cardápio)
  document.addEventListener('click', (e) => {
    const ab = e.target.closest('[data-abrir]');
    if (ab) { abrir(ab.dataset.abrir); return; }
    const rp = e.target.closest('[data-rapido]');
    if (!rp) return;
    const it = item(rp.dataset.rapido);
    const origem = rp.closest('.fav, .linha');
    voar((origem && $('img', origem)) || rp, it.id);
    porItem(it);
    avisar(`${nomeCompleto(it)} foi pra sacola.`);
  });

  /* ---------- assinatura: troca o tamanho e a foto ---------- */
  (() => {
    const botoes = $$('[data-ass-tam]');
    const luz = $('.ass-luz');
    const imgT = $('[data-ass-img]');
    let atual = botoes.find((b) => b.getAttribute('aria-checked') === 'true').dataset.assTam;
    const moverLuz = () => {
      const b = botoes.find((x) => x.dataset.assTam === atual);
      luz.style.width = b.offsetWidth + 'px';
      luz.style.translate = `${b.offsetLeft}px 0`;
    };
    const escolher = (id) => {
      const it = item(id);
      atual = id;
      botoes.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.assTam === id)));
      $('[data-ass-nome]').textContent = nomeCompleto(it);
      $('[data-ass-preco]').textContent = brl(it.preco);
      $('[data-ass-leg]').textContent = `${NOME_CAT[it.cat]} ${it.peso}`;
      imgT.src = `assets/img/${id}.webp`;
      imgT.alt = `${it.nome} ${NOME_CAT[it.cat]} ${it.peso}`;
      imgT.classList.remove('troca'); void imgT.offsetWidth; imgT.classList.add('troca');
      moverLuz();
    };
    botoes.forEach((b) => b.addEventListener('click', () => escolher(b.dataset.assTam)));
    $('.ass-tams').addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      const k = botoes.findIndex((b) => b.dataset.assTam === atual);
      const prox = botoes[(k + (e.key === 'ArrowRight' ? 1 : -1) + botoes.length) % botoes.length];
      escolher(prox.dataset.assTam);
      prox.focus();
    });
    $('[data-ass-add]').addEventListener('click', (e) => {
      const it = item(atual);
      voar(imgT, it.id);
      porItem(it);
      avisar(`${nomeCompleto(it)} foi pra sacola.`);
    });
    addEventListener('resize', moverLuz);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(moverLuz);
    moverLuz();
  })();

  /* ---------- cardápio: abas, linhas e a foto que segue o mouse ---------- */
  const linhasCard = $$('.linha');
  const abas = $$('.aba');
  const abaLuz = $('.aba-luz');
  const quadro = $('[data-quadro]');
  function moverAba() {
    const a = abas.find((x) => x.getAttribute('aria-selected') === 'true');
    if (!a || !a.offsetWidth) return;
    abaLuz.style.width = a.offsetWidth + 'px';
    abaLuz.style.translate = `${a.offsetLeft}px 0`;
  }
  function filtrar(grupo) {
    let o = 0;
    linhasCard.forEach((l) => {
      l.hidden = !l.dataset.grupos.split(' ').includes(grupo);
      l.classList.remove('entra');
      if (!l.hidden && !calmo) { l.style.setProperty('--o', o++); void l.offsetWidth; l.classList.add('entra'); }
    });
  }
  abas.forEach((a) => a.addEventListener('click', () => {
    abas.forEach((x) => x.setAttribute('aria-selected', String(x === a)));
    moverAba();
    a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calmo ? 'auto' : 'smooth' });
    filtrar(a.dataset.grupo);
    destacar(linhasCard.find((l) => !l.hidden));
    const topo = quadro.getBoundingClientRect().top + scrollY - 160;
    if (scrollY > topo) scrollTo({ top: topo, behavior: calmo ? 'auto' : 'smooth' });
  }));
  addEventListener('resize', moverAba);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(moverAba);
  filtrar(abas[0].dataset.grupo);
  moverAba();

  /* palco: mostra o recheio sob o mouse ou, rolando, o que está mais perto do meio da tela */
  const palcoFigura = $('.palco-foto');
  const palcoFotos = $$('[data-palco]');
  let palcoAtual = null, palcoZ = 1, mouseNaLista = false;
  function destacar(l) {
    if (!l || l === palcoAtual) return;
    palcoAtual = l;
    linhasCard.forEach((x) => x.classList.toggle('ativa', x === l));
    const nova = palcoFotos.find((x) => x.dataset.palco === l.dataset.chave);
    nova.loading = 'eager';
    nova.style.zIndex = ++palcoZ;
    nova.classList.add('on');
    clearTimeout(destacar.t);
    destacar.t = setTimeout(() => palcoFotos.forEach((x) => { if (x !== nova) x.classList.remove('on'); }), calmo ? 0 : 800);
    $('[data-palco-nome]').textContent = l.dataset.nome;
    $('[data-palco-det]').textContent = l.dataset.det;
    palcoFigura.classList.remove('troca'); void palcoFigura.offsetWidth; palcoFigura.classList.add('troca');
  }
  function destacarPelaRolagem() {
    if (mouseNaLista) return;
    const q = quadro.getBoundingClientRect();
    if (q.bottom < 0 || q.top > innerHeight) return;
    let melhor = null, menor = Infinity;
    linhasCard.forEach((l) => {
      if (l.hidden) return;
      const r = l.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * 0.45);
      if (d < menor) { menor = d; melhor = l; }
    });
    destacar(melhor);
  }
  linhasCard.forEach((l) => {
    if (fino) l.addEventListener('pointerenter', () => { mouseNaLista = true; destacar(l); });
    l.addEventListener('focusin', () => destacar(l));
  });
  $('.vit-lista').addEventListener('pointerleave', () => { mouseNaLista = false; });
  destacar(linhasCard.find((l) => !l.hidden));

  /* ---------- galeria por categoria e foto ampliada ---------- */
  const galItens = $$('.dia-item');
  const galBotoes = $$('[data-gal-cat]');
  function arrumarDegraus() {
    const colunas = getComputedStyle($('[data-gal]')).gridTemplateColumns.split(' ').length;
    galItens.filter((g) => !g.hidden).forEach((g, k) => g.classList.toggle('desce', k % colunas % 2 === 1));
  }
  galBotoes.forEach((b) => b.addEventListener('click', () => {
    galBotoes.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    let o = 0;
    galItens.forEach((g) => {
      g.hidden = b.dataset.galCat !== 'tudo' && !g.dataset.cats.split(' ').includes(b.dataset.galCat);
      g.classList.remove('entra');
      if (!g.hidden && !calmo) { g.style.setProperty('--o', o++); void g.offsetWidth; g.classList.add('entra'); }
    });
    arrumarDegraus();
  }));
  addEventListener('resize', arrumarDegraus);
  arrumarDegraus();

  const luzEl = $('[data-luz]');
  const luzImg = $('[data-luz-img]');
  let luzLista = [], luzI = 0;
  const mostrarFoto = () => {
    const im = $('img', luzLista[luzI]);
    luzImg.src = im.src;
    luzImg.alt = im.alt;
    $('[data-luz-leg]').textContent = im.alt;
    luzImg.style.animation = 'none'; void luzImg.offsetWidth; luzImg.style.animation = '';
  };
  galItens.forEach((g) => $('button', g).addEventListener('click', () => {
    focoAntes = document.activeElement;
    luzLista = galItens.filter((x) => !x.hidden);
    luzI = luzLista.indexOf(g);
    mostrarFoto();
    luzEl.hidden = false;
    travar(true);
    $('.fechar', luzEl).focus();
  }));
  const fecharLuz = () => { if (luzEl.hidden) return; luzEl.hidden = true; travar(false); focoAntes && focoAntes.focus && focoAntes.focus(); };
  $$('[data-luz-fechar]').forEach((b) => b.addEventListener('click', fecharLuz));
  $$('[data-luz-ir]').forEach((b) => b.addEventListener('click', () => {
    luzI = (luzI + +b.dataset.luzIr + luzLista.length) % luzLista.length;
    mostrarFoto();
  }));

  /* ---------- vídeo do John: toca quando aparece na tela ---------- */
  (() => {
    const economia = navigator.connection && navigator.connection.saveData;
    const v = $('[data-video-historia]');
    const som = $('[data-som]');
    const tocar = () => { if (calmo || economia) return; if (v.preload === 'none') v.preload = 'auto'; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) tocar(); else v.pause(); }, { threshold: 0.4 }).observe(v);
    som.addEventListener('click', () => {
      v.muted = !v.muted;
      if (!v.muted) { v.currentTime = 0; v.preload = 'auto'; v.play().catch(() => {}); }
      som.setAttribute('aria-pressed', String(!v.muted));
      som.textContent = v.muted ? 'Ouvir o John' : 'Tirar o som';
    });
  })();

  /* ---------- janelas legais e cookies ---------- */
  const legal = $('[data-legal-janela]');
  const TITULOS = { termos: 'Termos de uso', privacidade: 'Política de privacidade', politicas: 'Encomendas, atraso e cancelamento' };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-legal]');
    if (!b) return;
    e.preventDefault();
    $('[data-legal-titulo]').textContent = TITULOS[b.dataset.legal];
    $('[data-legal-texto]').replaceChildren($(`#legal-${b.dataset.legal}`).content.cloneNode(true));
    focoAntes = document.activeElement;
    legal.hidden = false;
    travar(true);
    $('.fechar', legal).focus();
  });
  const fecharLegal = () => { if (legal.hidden) return; legal.hidden = true; travar(!modal.hidden || !gaveta.hidden); focoAntes && focoAntes.focus && focoAntes.focus(); };
  $$('[data-legal-fechar]').forEach((b) => b.addEventListener('click', fecharLegal));

  const cookies = $('[data-cookies-aviso]');
  const abrirCookies = () => { cookies.hidden = false; requestAnimationFrame(igualar); };
  if (!guarda.ler('empajohn-cookies', null)) setTimeout(abrirCookies, raiz.classList.contains('carregando') ? ANIMACAO_MS + 1200 : 600);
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

  /* ---------- camada premium: cursor e botões magnéticos ---------- */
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
    $$('[data-magnetic]').forEach((el) => {
      const forca = el.classList.contains('whats-flut') ? 0.25 : 0.35;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${((e.clientX - r.left - r.width / 2) * forca).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * forca).toFixed(1)}px`;
        el.classList.add('puxado');
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; el.classList.remove('puxado'); });
    });
  } else cursor.remove();

  /* ---------- títulos: cada palavra num trilho, sobe quando o título entra na tela ---------- */
  const titulos = $$('.tit, .tit-m');
  if (!calmo) {
    titulos.forEach((t) => {
      let w = 0;
      const partir = (no) => [...no.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.append(p); return; }
            const s = document.createElement('span');
            s.className = 'palavra';
            s.innerHTML = `<span style="--w:${w++}"></span>`;
            s.firstChild.textContent = p;
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') partir(n);
      });
      t.setAttribute('aria-label', t.textContent.replace(/\s+/g, ' ').trim());
      partir(t);
      $$('.palavra', t).forEach((p) => p.setAttribute('aria-hidden', 'true'));
    });
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('visto', e.isIntersecting)), { rootMargin: '-6% 0px -6% 0px' });
      titulos.forEach((t) => obs.observe(t));
    } else titulos.forEach((t) => t.classList.add('visto'));
  }

  /* ---------- a história na rolagem: a porta abre, os blocos montam descendo e desfazem subindo ---------- */
  const CENAS = [
    ['.cab-apoio > *, .cab-frase, .fav, .ass-txt > :not(.tit), .loja-cartao, .loja-leg, .hist-p, .hist-fatos > div, .dia-filtro, .aval-nota, .insta-cab, .quadro-cab, .com-dados, .combinados > div, .faq details, .parada-p, .onde, .rodape-cols > *', 'cena'],
    ['.hist-video, .comanda, .ifood, .map-box', 'cena-zoom'],
    ['.ass-grande, .dia-item button, .insta-post, .vis-foto', 'cena-mascara'],
  ];
  const cenas = [];
  if (!calmo) {
    CENAS.forEach(([sel, cls]) => $$(sel).forEach((el) => {
      el.classList.add(cls);
      const irmaosC = [...el.parentElement.children].filter((x) => x.classList.contains(cls));
      cenas.push({ el, atraso: Math.min(irmaosC.indexOf(el), 6) * 0.045 });
    }));
  }
  const porta = $('[data-porta]');
  const cena = $('[data-porta-cena]');
  const lojaFoto = $('.loja-foto');
  const hist = $('.hist');
  const histFaixa = $('[data-hist-faixa]');
  const topo = $('[data-topo]');
  const links = $$('.nav a');
  const secoes = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  let pedido = false, ultimoY = scrollY;
  raiz.dataset.rolagem = 'desce';
  const rola = () => {
    pedido = false;
    const vh = innerHeight;
    // capa: a = quanto a porta abriu; b = o letreiro claro aparece; c = textos e botões da foto
    if (!calmo) {
      const r = porta.getBoundingClientRect();
      const t = limita(-r.top / Math.max(1, r.height - vh));
      const a = limita((t - 0.04) / 0.62);
      const aS = a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
      const b = limita((t - 0.4) / 0.35);
      const c = limita((t - 0.6) / 0.3);
      cena.style.setProperty('--a', aS.toFixed(4));
      cena.style.setProperty('--b', b.toFixed(3));
      cena.style.setProperty('--c', c.toFixed(3));
      cena.style.setProperty('--clique', c > 0.5 ? 'auto' : 'none');
      // a fachada da loja corre um pouco mais devagar que a página
      const rl = lojaFoto.parentElement.getBoundingClientRect();
      if (rl.bottom > 0 && rl.top < vh) lojaFoto.style.setProperty('--par', `${((rl.top + rl.height / 2 - vh / 2) * -0.12).toFixed(1)}px`);
    }
    // história: a faixa corre de lado e as fotos soltas sobem em ritmos diferentes
    if (!calmo) {
      const rh = hist.getBoundingClientRect();
      if (rh.bottom > 0 && rh.top < vh) {
        const d = rh.top + rh.height / 2 - vh / 2;
        histFaixa.style.setProperty('--hx', `${(-420 + (rh.top - vh) * 0.35).toFixed(1)}px`);
        hist.style.setProperty('--sa', `${(d * 0.14).toFixed(1)}px`);
        hist.style.setProperty('--sb', `${(d * -0.1).toFixed(1)}px`);
      }
    }
    destacarPelaRolagem();
    // --p: entrada pela borda de baixo; --q: saída pela borda de cima (nos dois sentidos)
    const leituras = cenas.map(({ el, atraso }) => { const r = el.getBoundingClientRect(); return [el, r.top, r.bottom, atraso, r.width === 0 && r.height === 0]; });
    for (const [el, top, bottom, atraso, oculto] of leituras) {
      if (oculto) { el.style.setProperty('--p', 1); el.style.setProperty('--q', 1); continue; }
      const p = limita((vh * (1.01 - atraso) - top) / (vh * 0.3));
      const q = limita((bottom - vh * 0.02) / (vh * 0.3));
      el.style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(3));
      el.style.setProperty('--q', (1 - Math.pow(1 - q, 3)).toFixed(3));
    }
    // topo some descendo depois da capa e volta subindo
    const desce = scrollY > ultimoY;
    if (Math.abs(scrollY - ultimoY) > 4) {
      raiz.dataset.rolagem = desce ? 'desce' : 'sobe';
      topo.classList.toggle('some', desce && scrollY > porta.offsetHeight && menuCel.hidden);
      ultimoY = scrollY;
    }
    // link da seção visível marcado no menu
    let ativa = -1;
    secoes.forEach((s, k) => { if (s && s.getBoundingClientRect().top < vh * 0.4) ativa = k; });
    links.forEach((a, k) => a.classList.toggle('ativo', k === ativa));
  };
  /* capa com o mouse: as peças seguem o mouse de leve e, com o mouse no centro, a porta se entreabre */
  if (fino && !calmo) {
    const alvoM = { x: 0, y: 0, e: 0 }, atualM = { x: 0, y: 0, e: 0 };
    let andandoM = false;
    const passoM = () => {
      let parado = true;
      for (const k of ['x', 'y', 'e']) {
        atualM[k] += (alvoM[k] - atualM[k]) * (k === 'e' ? 0.09 : 0.12);
        if (Math.abs(alvoM[k] - atualM[k]) > 0.002) parado = false;
      }
      cena.style.setProperty('--mx', atualM.x.toFixed(3));
      cena.style.setProperty('--my', atualM.y.toFixed(3));
      cena.style.setProperty('--e', atualM.e.toFixed(3));
      cena.classList.toggle('espia', atualM.e > 0.4);
      if (parado) andandoM = false; else requestAnimationFrame(passoM);
    };
    const mexer = () => { if (!andandoM) { andandoM = true; requestAnimationFrame(passoM); } };
    cena.addEventListener('pointermove', (e) => {
      const r = cena.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      alvoM.x = nx * 2 - 1;
      alvoM.y = ny * 2 - 1;
      // perto da fresta do meio (e longe do topo e do pé) a porta abre um pouco; quanto mais perto, mais abre
      const perto = Math.max(0, 1 - Math.abs(nx - 0.5) / 0.16) * (ny > 0.08 && ny < 0.92 ? 1 : 0);
      const fechada = 1 - (parseFloat(cena.style.getPropertyValue('--a')) || 0);
      alvoM.e = perto * fechada;
      mexer();
    });
    cena.addEventListener('pointerleave', () => { alvoM.x = alvoM.y = alvoM.e = 0; mexer(); });
  }
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(rola); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  $$('details').forEach((d) => d.addEventListener('toggle', pedir));
  if (calmo) cena.style.setProperty('--clique', 'auto');

  /* ---------- começo ---------- */
  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  desenharSacola();
  rola();
})();

/* ---------- tema claro/escuro: controle da lateral (computador) e botão do topo (celular) ----------
   Abre sempre no claro; a escolha fica salva em localStorage 'empajohn-letreiro-tema'. ?tema=escuro no link também vale. */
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
    try { localStorage.setItem('empajohn-letreiro-tema', d ? 'dark' : 'light'); } catch (err) {}
    sync();
    document.dispatchEvent(new CustomEvent('tema', { detail: { escuro: d } }));
    setTimeout(function () { root.classList.remove('tema-anim'); }, 750);
  });
  sync();
})();
