/* Empajohn Premium Toldo: capa que recua, pratos em telas, trilha do John, porta de enrolar, empada 3D, leque e pêndulos. */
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

  /* ---------- carregando: o John pisca e o toldo sobe ---------- */
  const ANIMACAO_MS = 2600;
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
    const placa = $('[data-placa]');
    const turno = (D.horarios[dia] || []).find(([a, b]) => h >= a && h < b);
    if (turno) {
      forno.innerHTML = `Loja <b>aberta</b> até ${hFmt(turno[1])}`;
      status.textContent = `Hoje até ${hFmt(turno[1])}`;
    } else {
      let txt = '';
      for (let k = 0; k < 8 && !txt; k++) {
        const d = (dia + k) % 7;
        const prox = (D.horarios[d] || []).find(([a]) => k > 0 || a > h);
        if (prox) txt = `${k === 0 ? 'hoje' : k === 1 ? 'amanhã' : DIAS[d]} às ${hFmt(prox[0])}`;
      }
      forno.classList.add('apagado');
      forno.innerHTML = `Loja <b>fechada</b>, abre ${txt}`;
      placa.textContent = 'Fechado';
      placa.parentElement.classList.add('fechado');
      status.textContent = `O forno liga ${txt}`;
    }
    const hoje = D.horarios[dia] || [];
    $$('[data-hoje]').forEach((el) => { el.textContent = hoje.length ? `Hoje ${hoje.map(([a, b]) => `${hFmt(a)} às ${hFmt(b)}`).join(', ')}` : 'Hoje fechado'; });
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
    const origem = rp.closest('.carta');
    voar((origem && $('img', origem)) || rp, it.id);
    porItem(it);
    avisar(`${nomeCompleto(it)} foi pra sacola.`);
  });

  /* ---------- arraste: um jeito só de arrastar (mouse e dedo) para adesivos, recados, leque e empada ----------
     Devolve o movimento desde o toque; `fim` recebe também a velocidade. Um arraste de verdade cancela o clique. */
  function arrastar(el, { ini, move, fim, limiar = 6 }) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const x0 = e.clientX, y0 = e.clientY;
      let andou = false, ult = [x0, e.timeStamp], vel = 0;
      const mover = (ev) => {
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!andou) {
          if (Math.hypot(dx, dy) < limiar) return;
          if (ev.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) { soltar(); return; } // rolagem da página
          andou = true;
          if (ini) ini();
        }
        const dt = ev.timeStamp - ult[1];
        if (dt > 0) { vel = vel * 0.6 + ((ev.clientX - ult[0]) / dt) * 0.4; ult = [ev.clientX, ev.timeStamp]; }
        move(dx, dy);
      };
      const soltar = (ev) => {
        removeEventListener('pointermove', mover);
        removeEventListener('pointerup', soltar);
        removeEventListener('pointercancel', soltar);
        if (!andou) return;
        addEventListener('click', (c) => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true });
        setTimeout(() => dispatchEvent(new Event('fim-arraste')), 0);
        if (fim) fim(ev ? ev.clientX - x0 : 0, ev ? ev.clientY - y0 : 0, vel);
      };
      addEventListener('pointermove', mover);
      addEventListener('pointerup', soltar);
      addEventListener('pointercancel', soltar);
    });
  }
  const naTela = (el, fn) => new IntersectionObserver(([e]) => fn(e.isIntersecting)).observe(el);

  /* ---------- capa: abas do toldo, mouse nas bordas e adesivos que se arrastam ---------- */
  const cena = $('[data-cena]');
  const mouseCapa = { x: 0, y: 0, borda: 0 };
  (() => {
    const abas = $$('[data-aba]').map((el) => ({ el, a: 0, v: 0, y: 0, vy: 0 }));
    let visivel = true, andando = false, ultimo = null, t0 = 0;
    const passo = (t) => {
      if (!visivel) { andando = false; return; }
      t0 = t;
      abas.forEach((b, k) => {
        const brisa = Math.sin(t / 900 + k * 0.55) * 1.6;
        b.v += (brisa - b.a) * 0.06; b.v *= 0.91; b.a += b.v;
        b.vy += -b.y * 0.1; b.vy *= 0.87; b.y += b.vy;
        b.el.style.setProperty('--s', `${b.a.toFixed(2)}deg`);
        b.el.style.setProperty('--y', (1 + b.y).toFixed(3));
      });
      requestAnimationFrame(passo);
    };
    const ligar = () => { if (!andando && !calmo) { andando = true; requestAnimationFrame(passo); } };
    naTela(cena, (v) => { visivel = v; if (v) ligar(); });
    ligar();
    cena.addEventListener('pointermove', (e) => {
      const r = cena.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      mouseCapa.x = nx * 2 - 1;
      mouseCapa.y = ny * 2 - 1;
      // perto das bordas da tela a câmera recua um pouco e mostra que há uma loja em volta do vídeo
      mouseCapa.borda = fino ? Math.max(0, (Math.max(Math.abs(mouseCapa.x), Math.abs(mouseCapa.y)) - 0.72) / 0.28) : 0;
      if (ultimo && !calmo) {
        const vx = e.clientX - ultimo[0];
        abas.forEach((b) => {
          const q = b.el.getBoundingClientRect();
          const dx = Math.abs(e.clientX - (q.left + q.width / 2)) / q.width;
          const perto = e.clientY > q.top - 90 && e.clientY < q.bottom + 90;
          if (dx < 1.8 && perto) { const f = 1 - dx / 1.8; b.v += Math.max(-6, Math.min(6, -vx * 0.16)) * f; b.vy -= 0.02 * f; }
        });
      }
      ultimo = [e.clientX, e.clientY];
      pedir();
    });
    cena.addEventListener('pointerleave', () => { mouseCapa.x = mouseCapa.y = mouseCapa.borda = 0; ultimo = null; pedir(); });

    $$('[data-adesivo]').forEach((el) => {
      let x = 0, y = 0;
      arrastar(el, {
        move: (dx, dy) => { el.style.setProperty('--dx', `${x + dx}px`); el.style.setProperty('--dy', `${y + dy}px`); },
        fim: (dx, dy) => { x += dx; y += dy; },
      });
    });
  })();

  /* ---------- tamanhos: o grupo de botões de um recheio (queridinhas e assinatura) ---------- */
  const ESCALA = { mini: 0.74, empajohn: 0.92, big: 1.12 };
  function grupoTamanhos(caixa, attr, aoTrocar) {
    const botoes = $$(`[${attr}]`, caixa);
    const atual = () => botoes.find((b) => b.getAttribute('aria-checked') === 'true').getAttribute(attr);
    const escolher = (b) => { botoes.forEach((x) => { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; }); aoTrocar(item(b.getAttribute(attr))); };
    botoes.forEach((b, k) => {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', () => escolher(b));
      b.addEventListener('keydown', (e) => {
        if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
        e.preventDefault();
        const prox = botoes[(k + (e.key === 'ArrowRight' ? 1 : -1) + botoes.length) % botoes.length];
        escolher(prox);
        prox.focus();
      });
    });
    return atual;
  }
  const pratos = $$('[data-prato]');
  pratos.forEach((p) => {
    const solo = $('[data-solo]', p);
    const preco = $('[data-prato-preco]', p);
    const atual = grupoTamanhos(p, 'data-prato-tam', (it) => {
      solo.style.setProperty('--tam', ESCALA[it.cat]);
      preco.textContent = brl(it.preco);
    });
    $('[data-prato-add]', p).addEventListener('click', () => {
      const it = item(atual());
      voar($('img', solo), it.id);
      porItem(it);
      avisar(`${nomeCompleto(it)} foi pra sacola.`);
    });
    if (fino && !calmo) {
      p.addEventListener('pointermove', (e) => {
        p.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        p.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
      });
    }
  });

  /* ---------- a loja: um toque na porta de enrolar abre direto ---------- */
  const loja = $('[data-loja]');
  (() => {
    const porta = $('[data-enrolar]');
    porta.addEventListener('click', () => {
      const r = loja.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * 0.85, behavior: calmo ? 'auto' : 'smooth' });
    });
    if (fino && !calmo) {
      const tela = $('.loja-tela');
      let alvo = 0, e = 0, andando = false;
      const passo = () => {
        e += (alvo - e) * 0.12;
        tela.style.setProperty('--e', e.toFixed(3));
        if (Math.abs(alvo - e) > 0.003) requestAnimationFrame(passo); else andando = false;
      };
      const ir = (v) => { alvo = v; if (!andando) { andando = true; requestAnimationFrame(passo); } };
      porta.addEventListener('pointerenter', () => ir(1));
      porta.addEventListener('pointerleave', () => ir(0));
    }
  })();

  /* ---------- assinatura: a empada em camadas gira com o arraste e cresce com o tamanho ---------- */
  (() => {
    const emp = $('[data-empada3d]');
    const palco = $('[data-gira]');
    const atual = grupoTamanhos($('[data-ass]'), 'data-ass-tam', (it) => {
      emp.style.setProperty('--tam', { mini: 0.72, empajohn: 0.9, big: 1.06 }[it.cat]);
      $('[data-ass-preco]').textContent = brl(it.preco);
    });
    emp.style.transition = calmo ? '' : 'transform .25s linear';
    $('[data-ass-add]').addEventListener('click', () => {
      const it = item(atual());
      voar(palco, it.id);
      porItem(it);
      avisar(`${nomeCompleto(it)} foi pra sacola.`);
    });
    let rz = 0, rx = 0;
    const limRx = (v) => Math.max(-30, Math.min(22, v));
    arrastar(palco, {
      limiar: 3,
      move: (dx, dy) => { emp.style.setProperty('--rz', `${rz - dx * 0.35}deg`); emp.style.setProperty('--rx', `${limRx(rx - dy * 0.15)}deg`); },
      fim: (dx, dy) => { rz -= dx * 0.35; rx = limRx(rx - dy * 0.15); },
    });
    if (fino && !calmo) palco.addEventListener('pointermove', (e) => {
      if (e.buttons) return;
      const r = palco.getBoundingClientRect();
      emp.style.setProperty('--rz', `${rz - ((e.clientX - r.left) / r.width - 0.5) * 22}deg`);
    });
  })();

  /* ---------- galeria em persianas e foto ampliada ---------- */
  const persianas = $$('.persiana');
  const abrirPersiana = (p) => persianas.forEach((x) => x.classList.toggle('aberta', x === p));
  $$('[data-gal-cat]').forEach((b, _, todos) => b.addEventListener('click', () => {
    todos.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    persianas.forEach((p) => { p.hidden = b.dataset.galCat !== 'tudo' && !p.dataset.cats.split(' ').includes(b.dataset.galCat); });
    abrirPersiana(persianas.find((p) => !p.hidden));
  }));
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
  persianas.forEach((p) => {
    if (fino) p.addEventListener('pointerenter', () => abrirPersiana(p));
    p.addEventListener('focus', () => { if (fino) abrirPersiana(p); });
    p.addEventListener('click', () => {
      if (!p.classList.contains('aberta')) { abrirPersiana(p); return; } // no toque: o primeiro abre, o segundo amplia
      focoAntes = document.activeElement;
      luzLista = persianas.filter((x) => !x.hidden);
      luzI = luzLista.indexOf(p);
      mostrarFoto();
      luzEl.hidden = false;
      travar(true);
      $('.fechar', luzEl).focus();
    });
  });
  const fecharLuz = () => { if (luzEl.hidden) return; luzEl.hidden = true; travar(false); focoAntes && focoAntes.focus && focoAntes.focus(); };
  $$('[data-luz-fechar]').forEach((b) => b.addEventListener('click', fecharLuz));
  $$('[data-luz-ir]').forEach((b) => b.addEventListener('click', () => {
    luzI = (luzI + +b.dataset.luzIr + luzLista.length) % luzLista.length;
    mostrarFoto();
  }));

  /* ---------- avaliações: o recado de cima vai para o fim do monte ---------- */
  (() => {
    let pilha = $$('[data-bilhete]');
    const arrumar = () => pilha.forEach((b, k) => { b.style.setProperty('--k', k); b.setAttribute('aria-hidden', String(k > 0)); });
    const jogar = (dir) => {
      const b = pilha.shift();
      pilha.push(b);
      b.classList.remove('solto');
      b.style.setProperty('--dx', `${dir * Math.max(innerWidth * 0.6, 420)}px`);
      setTimeout(() => {
        arrumar();
        b.style.setProperty('--dx', '0px');
        b.style.setProperty('--dy', '0px');
      }, calmo ? 0 : 320);
    };
    pilha.forEach((b) => arrastar(b, {
      ini: () => b.classList.add('solto'),
      move: (dx, dy) => { if (b === pilha[0]) { b.style.setProperty('--dx', `${dx}px`); b.style.setProperty('--dy', `${dy * 0.5}px`); } },
      fim: (dx, dy, vel) => {
        b.classList.remove('solto');
        if (b === pilha[0] && (Math.abs(dx) > 110 || Math.abs(vel) > 0.6)) jogar(Math.sign(dx) || 1);
        else { b.style.setProperty('--dx', '0px'); b.style.setProperty('--dy', '0px'); }
      },
    }));
    $('[data-monte-prox]').addEventListener('click', () => jogar(1));
    arrumar();
  })();

  /* ---------- instagram: facho de luz sobre o perfil e folhas que seguem o mouse ---------- */
  const perfil = $('[data-perfil]');
  if (fino && !calmo) {
    const alvo = { x: 0.3, y: 0.4 }, at = { x: 0.3, y: 0.4 };
    let andando = false;
    const passo = () => {
      at.x += (alvo.x - at.x) * 0.1; at.y += (alvo.y - at.y) * 0.1;
      perfil.style.setProperty('--lx', `${(at.x * 100).toFixed(2)}%`);
      perfil.style.setProperty('--ly', `${(at.y * 100).toFixed(2)}%`);
      perfil.style.setProperty('--mx', (at.x * 2 - 1).toFixed(3));
      perfil.style.setProperty('--my', (at.y * 2 - 1).toFixed(3));
      if (Math.abs(alvo.x - at.x) + Math.abs(alvo.y - at.y) > 0.002) requestAnimationFrame(passo); else andando = false;
    };
    perfil.addEventListener('pointermove', (e) => {
      const r = perfil.getBoundingClientRect();
      alvo.x = (e.clientX - r.left) / r.width; alvo.y = (e.clientY - r.top) / r.height;
      perfil.style.setProperty('--acende', 1);
      if (!andando) { andando = true; requestAnimationFrame(passo); }
    });
    perfil.addEventListener('pointerleave', () => perfil.style.setProperty('--acende', 0));
  }

  /* ---------- cardápio em leque ---------- */
  (() => {
    const leque = $('[data-leque]');
    const todas = $$('[data-carta]');
    let lista = [], pos = 0, alvo = 0, andando = false, passoPx = 1;
    const desvirar = (c) => { c.classList.remove('virada'); $('.carta-verso', c).inert = true; $('.carta-frente', c).inert = false; };
    const pintar = () => {
      const largura = innerWidth < 761 ? 15 : 11.5;
      lista.forEach((c, k) => {
        const d = k - pos, ad = Math.abs(d);
        c.style.transform = `rotate(${(d * largura).toFixed(2)}deg) scale(${(1.04 - Math.min(ad, 1) * 0.1).toFixed(3)})`;
        c.style.zIndex = 100 - Math.round(ad * 10);
        c.style.visibility = ad > 3.6 ? 'hidden' : 'visible';
        c.style.opacity = limita((3.6 - ad) / 0.5).toFixed(2);
        c.style.filter = `brightness(${(1 - Math.min(ad, 1) * 0.14).toFixed(3)})`;
      });
    };
    const passo = () => {
      pos += (alvo - pos) * 0.14;
      if (Math.abs(alvo - pos) < 0.001) { pos = alvo; andando = false; } else requestAnimationFrame(passo);
      pintar();
    };
    const limite = (v) => Math.max(0, Math.min(lista.length - 1, v));
    const irPara = (k) => {
      alvo = limite(k);
      lista.forEach((c, i) => { if (i !== alvo && c.classList.contains('virada')) desvirar(c); });
      if (calmo) { pos = alvo; pintar(); return; }
      if (!andando) { andando = true; requestAnimationFrame(passo); }
    };
    const filtrar = (grupo) => {
      lista = todas.filter((c) => { c.hidden = !c.dataset.grupos.split(' ').includes(grupo); desvirar(c); return !c.hidden; });
      const meio = Math.min(2, lista.length - 1);
      pos = calmo ? meio : meio + 3;
      irPara(meio);
    };
    let posIni = 0;
    const medir = () => { passoPx = todas[0].offsetWidth * 0.8 || 260; };
    addEventListener('resize', () => { medir(); pintar(); });
    arrastar(leque, {
      ini: () => { medir(); posIni = pos; alvo = pos; leque.classList.add('arrastando'); },
      move: (dx) => { pos = alvo = Math.max(-0.4, Math.min(lista.length - 0.6, posIni - dx / passoPx)); pintar(); },
      fim: (dx, dy, vel) => { leque.classList.remove('arrastando'); irPara(Math.round(pos - vel * 0.9)); },
    });
    leque.addEventListener('click', (e) => {
      const c = e.target.closest('[data-carta]');
      if (!c) return;
      const k = lista.indexOf(c);
      if (k !== alvo) { irPara(k); return; }
      if (!e.target.closest('[data-vira]')) return;
      const v = c.classList.toggle('virada');
      $('.carta-verso', c).inert = !v;
      $('.carta-frente', c).inert = v;
    });
    todas.forEach((c) => $('.carta-frente', c).addEventListener('focus', () => { if (c.matches(':focus-within') && $('.carta-frente', c).matches(':focus-visible')) irPara(lista.indexOf(c)); }));
    $$('[data-leque-ir]').forEach((b) => b.addEventListener('click', () => irPara(alvo + +b.dataset.lequeIr)));
    $$('[data-grupo]').forEach((b, _, abas) => b.addEventListener('click', () => {
      abas.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      filtrar(b.dataset.grupo);
    }));
    medir();
    filtrar($('[data-grupo]').dataset.grupo);
  })();

  /* ---------- visite: o dia de hoje e a hora de agora na régua ---------- */
  (() => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const li = $(`.regua [data-dia="${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday)}"]`);
    if (!li) return;
    li.classList.add('hoje');
    const h = +p.hour + +p.minute / 60, [a, b] = D.regua;
    if (h < a || h > b) return;
    const agora = document.createElement('span');
    agora.className = 'regua-agora';
    agora.style.left = `${((h - a) / (b - a)) * 100}%`;
    agora.title = 'Agora';
    $('.regua-trilho', li).append(agora);
  })();

  /* ---------- comandas: vira e mostra a resposta ---------- */
  $$('[data-comanda]').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'))));

  /* ---------- pêndulos: a plaquinha e as comandas balançam com o mouse e com a rolagem ---------- */
  const pendulos = $$('[data-pendulo]').map((el) => ({ el, a: 0, v: 0, on: false }));
  let pendAnda = false;
  const passoPend = () => {
    let vivo = false;
    pendulos.forEach((p) => {
      if (!p.on && Math.abs(p.a) < 0.02) return;
      p.v += -p.a * 0.018; p.v *= 0.975; p.a += p.v;
      if (Math.abs(p.a) + Math.abs(p.v) > 0.02) vivo = true;
      p.el.style.setProperty('--ang', `${p.a.toFixed(2)}deg`);
    });
    if (vivo) requestAnimationFrame(passoPend); else pendAnda = false;
  };
  const empurrar = (p, f) => {
    if (calmo) return;
    p.v = Math.max(-1.6, Math.min(1.6, p.v + f));
    if (!pendAnda) { pendAnda = true; requestAnimationFrame(passoPend); }
  };
  pendulos.forEach((p) => {
    naTela(p.el, (v) => { if (v && !p.on) empurrar(p, 0.7); p.on = v; });
    if (fino) p.el.addEventListener('pointermove', (e) => empurrar(p, e.movementX * -0.025));
  });

  /* ---------- vídeo da capa: só toca com a capa na tela ---------- */
  (() => {
    const v = $('[data-video-capa]');
    if (calmo || (navigator.connection && navigator.connection.saveData) || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { v.pause(); return; }
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    }).observe(v);
  })();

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

  /* ---------- camada premium: botões magnéticos (o cursor é o padrão do sistema) ---------- */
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

  /* ---------- títulos: cada palavra num trilho, sobe quando o título entra na tela ---------- */
  const titulos = $$('.tit');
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

  /* ---------- a história na rolagem: os blocos montam descendo e desfazem subindo ---------- */
  const CENAS = [
    ['.cab-frase, .filtro, .hist-txt p, .aval-nota, .aval-lado .btn, .leque-pe, .regua li, .vis-lista > div, .vis-links, .combinados > div, .bairros li, .perfil-txt > :not(.tit)', 'cena'],
    ['.hist-video, .persianas, .monte, .ifood, .map-box', 'cena-zoom'],
    ['.pausa', 'cena-lado'],
  ];
  const cenas = [];
  if (!calmo) {
    CENAS.forEach(([sel, cls]) => $$(sel).forEach((el) => {
      el.classList.add(cls);
      const irmaosC = [...el.parentElement.children].filter((x) => x.classList.contains(cls));
      cenas.push({ el, atraso: cls === 'cena' ? Math.min(irmaosC.indexOf(el), 6) * 0.035 : 0 });
    }));
    $$('.pausa-3').forEach((el) => el.style.setProperty('--de', '-120px'));
  }
  const capa = $('[data-capa]');
  const fitas = $('[data-fitas]');
  const hist = $('[data-hist]');
  const corredor = $('[data-corredor]');
  const ass = $('[data-ass]');
  const empada3d = $('[data-empada3d]');
  const lojaTela = $('.loja-tela');
  const topo = $('[data-topo]');
  const links = $$('.nav a');
  const secoes = links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const progresso = (el) => { const r = el.getBoundingClientRect(); return limita(-r.top / Math.max(1, r.height - innerHeight)); };
  const visivel = (el) => { const r = el.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; };

  /* capa: o zoom cai de 1/k (o vídeo enche a tela) até 1 (a fachada inteira); o mouse na borda adianta o recuo */
  let bordaAtual = 0, mxAtual = 0;
  const camera = () => {
    const k = parseFloat(getComputedStyle(cena).getPropertyValue('--k')) || 0.46;
    const t = calmo ? 0 : progresso(capa);
    const a = suave(limita((t - 0.03) / 0.72));
    bordaAtual += (mouseCapa.borda - bordaAtual) * 0.1;
    mxAtual += (mouseCapa.x - mxAtual) * 0.1;
    const recuo = Math.min(1, a + bordaAtual * 0.1 * (1 - a));
    const z = Math.pow(1 / k, 1 - recuo);
    const c = limita((t - 0.66) / 0.2);
    cena.style.setProperty('--z', z.toFixed(4));
    cena.style.setProperty('--f', ((z - 1) / (1 / k - 1)).toFixed(4));
    cena.style.setProperty('--a', a.toFixed(4));
    cena.style.setProperty('--c', (1 - Math.pow(1 - c, 3)).toFixed(3));
    cena.style.setProperty('--vis', c > 0.02 ? 'visible' : 'hidden');
    cena.style.setProperty('--mx', mxAtual.toFixed(3));
    topo.classList.toggle('sobre', t < 0.34);
    if (Math.abs(mouseCapa.borda - bordaAtual) > 0.004 || Math.abs(mouseCapa.x - mxAtual) > 0.004) pedir();
  };

  /* trilha: o John corre até o ponto que está na altura de 62% da tela; a linha laranja vem atrás dele */
  let trilhaAtual = null;
  const prepararTrilha = () => {
    const svg = $$('.trilha').find((s) => getComputedStyle(s).display !== 'none');
    const linha = $('[data-trilha]', svg);
    const total = linha.getTotalLength();
    const [, , vw, vh] = svg.getAttribute('viewBox').split(' ').map(Number);
    const pts = Array.from({ length: 401 }, (_, k) => { const p = linha.getPointAtLength((total * k) / 400); return [p.x, p.y]; });
    linha.style.strokeDasharray = total;
    trilhaAtual = { linha, total, vw, vh, pts, svg };
  };
  let ladoJohn = 1, quadroJohn = 0;
  const correr = () => {
    if (!trilhaAtual || !visivel(hist)) return;
    const T = trilhaAtual;
    const r = hist.getBoundingClientRect();
    // a linha fina do celular mantém a proporção pela largura; a larga ocupa o quadro todo
    const esc = Math.min(r.width / T.vw, r.height / T.vh);
    const ox = (r.width - T.vw * esc) / 2, oy = (r.height - T.vh * esc) / 2;
    const ini = r.top + oy + T.pts[0][1] * esc, fim = r.top + oy + T.pts[400][1] * esc;
    const t = calmo ? 1 : limita((innerHeight * 0.62 - ini) / Math.max(1, fim - ini));
    const k = Math.round(t * 400);
    const p = T.pts[k], q = T.pts[Math.min(400, k + 3)], o = T.pts[Math.max(0, k - 3)];
    const dx = q[0] - o[0], dy = q[1] - o[1];
    if (Math.abs(dx) > 1.5) ladoJohn = Math.sign(dx) * (raiz.dataset.rolagem === 'sobe' ? -1 : 1);
    quadroJohn = Math.sin(k * 0.9) * 4;
    corredor.style.setProperty('--jx', `${(ox + p[0] * esc).toFixed(1)}px`);
    corredor.style.setProperty('--jy', `${(oy + p[1] * esc).toFixed(1)}px`);
    corredor.style.setProperty('--jr', `${(quadroJohn + Math.max(-10, Math.min(10, dy * 0.3)) * ladoJohn).toFixed(1)}deg`);
    corredor.style.setProperty('--js', ladoJohn);
    T.linha.style.strokeDashoffset = (T.total * (1 - t)).toFixed(1);
  };

  let pedido = false, ultimoY = scrollY;
  raiz.dataset.rolagem = 'desce';
  const rola = () => {
    pedido = false;
    const vh = innerHeight;
    if (visivel(capa) || scrollY < 10) camera(); else topo.classList.remove('sobre');
    if (!calmo) {
      if (visivel(fitas)) fitas.style.setProperty('--fx', `${((fitas.getBoundingClientRect().top - vh) * 0.45).toFixed(1)}px`);
      // queridinhas: --v = a tela entrando; --w = a próxima cobrindo
      pratos.forEach((p) => {
        const r = p.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        p.style.setProperty('--v', (1 - Math.pow(1 - limita((vh - r.top) / vh), 2)).toFixed(3));
        p.style.setProperty('--w', limita((-r.top - (r.height - vh * 2)) / vh).toFixed(3));
      });
      if (visivel(loja)) {
        const t = progresso(loja);
        const o = suave(limita((t - 0.06) / 0.62));
        const lo = limita((t - 0.56) / 0.2);
        lojaTela.style.setProperty('--o', o.toFixed(4));
        lojaTela.style.setProperty('--lo', lo.toFixed(3));
        lojaTela.style.setProperty('--lv', lo > 0.02 ? 'visible' : 'hidden');
      }
      if (visivel(ass)) {
        const t = progresso(ass);
        const x = suave(limita((t - 0.05) / 0.5)) * (1 - suave(limita((t - 0.86) / 0.14)) * 0.75);
        empada3d.style.setProperty('--x', x.toFixed(3));
        $$('.ass-camadas li').forEach((li, k) => li.style.setProperty('--la', limita((t - 0.1 - k * 0.1) / 0.12).toFixed(3)));
      }
      if (visivel(perfil)) perfil.style.setProperty('--pi', limita((vh - perfil.getBoundingClientRect().top) / vh).toFixed(3));
    }
    correr();
    // --p: entrada pela borda de baixo; --q: saída pela borda de cima (nos dois sentidos)
    const leituras = cenas.map(({ el, atraso }) => { const r = el.getBoundingClientRect(); return [el, r.top, r.bottom, atraso, r.width === 0 && r.height === 0]; });
    for (const [el, top, bottom, atraso, oculto] of leituras) {
      if (oculto) { el.style.setProperty('--p', 1); el.style.setProperty('--q', 1); continue; }
      const p = limita((vh * (1.01 - atraso) - top) / (vh * 0.26));
      const q = limita((bottom - vh * 0.02) / (vh * 0.2));
      el.style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(3));
      el.style.setProperty('--q', (1 - Math.pow(1 - q, 3)).toFixed(3));
    }
    // topo some descendo depois da capa e volta subindo; a rolagem balança os pêndulos
    const dif = scrollY - ultimoY;
    if (Math.abs(dif) > 4) {
      raiz.dataset.rolagem = dif > 0 ? 'desce' : 'sobe';
      topo.classList.toggle('some', dif > 0 && scrollY > capa.offsetHeight - vh && menuCel.hidden);
      pendulos.forEach((p) => { if (p.on) empurrar(p, Math.max(-0.3, Math.min(0.3, dif * 0.004))); });
      ultimoY = scrollY;
    }
    let ativa = -1, maior = -Infinity;
    secoes.forEach((s, k) => { const y = s.getBoundingClientRect().top; if (y < vh * 0.4 && y > maior) { maior = y; ativa = k; } });
    links.forEach((a, k) => a.classList.toggle('ativo', k === ativa));
  };
  function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(rola); } }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { prepararTrilha(); pedir(); });

  /* ---------- começo ---------- */
  if (calmo) { cena.style.setProperty('--vis', 'hidden'); }
  $$('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  desenharSacola();
  prepararTrilha();
  rola();
  addEventListener('load', pedir);
})();

/* ---------- tema claro/escuro: controle da lateral (computador) e botão do topo (celular) ----------
   Abre sempre no claro; a escolha fica salva em localStorage 'empajohn-toldo-tema'. ?tema=escuro no link também vale. */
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
    try { localStorage.setItem('empajohn-toldo-tema', d ? 'dark' : 'light'); } catch (err) {}
    sync();
    document.dispatchEvent(new CustomEvent('tema', { detail: { escuro: d } }));
    setTimeout(function () { root.classList.remove('tema-anim'); }, 750);
  });
  sync();
})();
