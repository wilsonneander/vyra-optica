// Cotavia Premium: interações das cinco páginas. Sem biblioteca.
// Carregando e cortina entre páginas, topo e menu, curvas de nível em canvas (o mouse levanta um morro),
// altímetro, títulos palavra por palavra, máscaras de foto, rolagem com direção (--p e --q), escada das frentes,
// montanha 3D com a rota guiada pela rolagem, vídeos que tocam só na tela, teste de sinais com medidor, cordada,
// relatos, carrossel, galeria, filtros, simulador pessoa física x empresa, agendamento, formulários, cookies,
// cursor e botões magnéticos. O script do tema é acrescentado pelo build.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const D = JSON.parse($('#ct-dados').textContent);
  const TM = D.termos || { frente: "frente", pessoa: "consultor", Pessoa: "Consultor" };
  const MED = D.medidor || { rumo: "Nenhum sinal marcado.", alerta: "" };
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const comMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // cursor próprio e magnetismo só no computador: na prévia de celular com mouse ficam desligados
  const telaGrande = matchMedia('(min-width: 1025px)').matches;
  const limita = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const suave = (k) => 1 - Math.pow(1 - k, 3);
  const guarda = {
    ler(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch (e) { return padrao; } },
    gravar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento, vale só nesta visita */ } },
  };
  const sessao = {
    gravar(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* idem */ } },
  };
  const wa = (msg) => `https://wa.me/${D.wa}?text=${encodeURIComponent(msg)}`;
  const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const pct = (v) => `${(v * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
  const RELOGIO = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const segNome = (id) => D.segmentos.find((s) => s.id === id)?.nome || '';

  // ---------- carregando (uma vez por visita): o altímetro sobe até a cota da Serra do Curral ----------
  const libera = () => { raiz.classList.add('pronto'); dispatchEvent(new Event('cotavia:pronto')); };
  const cg = $('.carregando');
  if (raiz.classList.contains('sem-cg') || !cg) libera();
  else {
    sessao.gravar('cotavia-cg', '1');
    const num = $('[data-cg-num]', cg);
    const t0 = performance.now();
    const MIN = 2500;
    const conta = (t) => { const k = limita((t - t0) / MIN); num.textContent = Math.round(suave(k) * 1390).toLocaleString('pt-BR'); if (k < 1) requestAnimationFrame(conta); };
    requestAnimationFrame(conta);
    const fecha = () => setTimeout(() => {
      cg.classList.add('sai');
      setTimeout(libera, 300);
      setTimeout(() => cg.remove(), 1200);
    }, Math.max(0, MIN + 150 - (performance.now() - t0)));
    Promise.race([
      Promise.all([document.fonts.ready, new Promise((ok) => (document.readyState === 'complete' ? ok() : addEventListener('load', ok, { once: true })))]),
      new Promise((ok) => setTimeout(ok, 4200)),
    ]).then(fecha);
  }

  // ---------- cortina entre páginas: o morro cresce ao sair e se põe na página seguinte ----------
  if (raiz.classList.contains('chegando')) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      raiz.classList.add('chegou');
      raiz.classList.remove('chegando');
      setTimeout(() => raiz.classList.remove('chegou'), 1000);
    }));
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || parado || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // âncora na mesma página: rolagem normal
    e.preventDefault();
    raiz.classList.add('saindo');
    sessao.gravar('cotavia-troca', '1');
    setTimeout(() => { location.href = url.href; }, 640);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) raiz.classList.remove('saindo', 'chegando', 'chegou'); });

  // ---------- topo e menu do celular ----------
  const topo = $('[data-topo]');
  const menuBtn = $('[data-menu]');
  const menu = $('#menu-cel');
  let menuAberto = false;
  // o menu fica sempre no HTML: a classe abre a cortina e o inert tira o conteúdo do teclado e do leitor de tela quando fechado
  const abreMenu = (abrir) => {
    menuAberto = abrir;
    menuBtn.setAttribute('aria-expanded', String(abrir));
    menuBtn.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('visivel', abrir);
    menu.inert = !abrir;
    raiz.classList.toggle('menu-aberto', abrir);
    topo.classList.toggle('rolou', abrir || scrollY > 10);
    if (abrir) requestAnimationFrame(() => desenhaRelevos());
  };
  menuBtn.addEventListener('click', () => abreMenu(!menuAberto));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) abreMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuAberto) { abreMenu(false); menuBtn.focus(); } });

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

  // ---------- curvas de nível: ruído suave cortado em níveis (marching squares) ----------
  // O mouse soma um morro no campo, então as linhas se curvam em volta dele. "vivo" anda com o tempo.
  const hash = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const liso = (t) => t * t * (3 - 2 * t);
  const ruido = (x, y, z) => {
    const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
    const fx = liso(x - i), fy = liso(y - j), fz = liso(z - k);
    const l = (a, b, t) => a + (b - a) * t;
    const c = (dk) => l(l(hash(i, j, k + dk), hash(i + 1, j, k + dk), fx), l(hash(i, j + 1, k + dk), hash(i + 1, j + 1, k + dk), fx), fy);
    return l(c(0), c(1), fz);
  };
  const campo = (x, y, t) => ruido(x, y, t) * 0.65 + ruido(x * 2.1 + 5.2, y * 2.1 + 1.3, t * 1.3) * 0.35;
  // pares de arestas cortadas por caso (cantos: 8 = cima-esq, 4 = cima-dir, 2 = baixo-dir, 1 = baixo-esq)
  const CASOS = [[], [['e', 'b']], [['b', 'd']], [['e', 'd']], [['c', 'd']], [['e', 'c'], ['b', 'd']], [['c', 'b']], [['e', 'c']], [['e', 'c']], [['c', 'b']], [['e', 'b'], ['c', 'd']], [['c', 'd']], [['e', 'd']], [['b', 'd']], [['e', 'b']], []];
  const curvas = (ctx, w, h, passo, valor, niveis, cor) => {
    const cols = Math.ceil(w / passo) + 2, lins = Math.ceil(h / passo) + 2;
    const v = new Float32Array(cols * lins);
    for (let j = 0; j < lins; j++) for (let i = 0; i < cols; i++) v[j * cols + i] = valor(i * passo, j * passo);
    niveis.forEach((nv, n) => {
      ctx.beginPath();
      for (let j = 0; j < lins - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = v[j * cols + i], b = v[j * cols + i + 1], c = v[(j + 1) * cols + i + 1], d = v[(j + 1) * cols + i];
        const caso = (a > nv ? 8 : 0) | (b > nv ? 4 : 0) | (c > nv ? 2 : 0) | (d > nv ? 1 : 0);
        if (caso === 0 || caso === 15) continue;
        const x = i * passo, y = j * passo;
        const p = {
          c: [x + passo * (nv - a) / (b - a), y],
          d: [x + passo, y + passo * (nv - b) / (c - b)],
          b: [x + passo * (nv - d) / (c - d), y + passo],
          e: [x, y + passo * (nv - a) / (d - a)],
        };
        CASOS[caso].forEach(([m1, m2]) => { ctx.moveTo(p[m1][0], p[m1][1]); ctx.lineTo(p[m2][0], p[m2][1]); });
      }
      ctx.strokeStyle = cor(n, niveis.length);
      ctx.stroke();
    });
  };
  const NIVEIS = Array.from({ length: 11 }, (_, i) => 0.14 + i * 0.07);
  const relevos = $$('canvas[data-relevo]').map((cv, n) => ({ cv, vivo: cv.dataset.relevo === 'vivo' && !parado, semente: n * 3.7, mx: -9999, my: -9999, forca: 0, visivel: false }));
  const desenhaRelevo = (r, t = 0) => {
    const { cv } = r;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    const css = getComputedStyle(cv);
    const base = css.getPropertyValue('--curva').trim() || 'rgba(243,236,230,.13)';
    const aurora = css.getPropertyValue('--aurora').trim() || '#E8836A';
    const escala = w < 700 ? 190 : 280;
    const raio2 = (w < 700 ? 110 : 170) ** 2;
    const valor = (x, y) => {
      let z = campo(x / escala + r.semente, y / escala, t);
      if (r.forca > 0.01) { const dx = x - r.mx, dy = y - r.my; z += 0.32 * r.forca * Math.exp(-(dx * dx + dy * dy) / raio2); }
      return z;
    };
    // as curvas mais altas ficam na cor da aurora, como o topo iluminado de um mapa
    curvas(ctx, w, h, w < 700 ? 18 : 14, valor, NIVEIS, (n, tot) => (n >= tot - 3 && r.vivo ? `color-mix(in srgb, ${aurora} ${30 + (n - tot + 3) * 22}%, transparent)` : base));
  };
  const desenhaRelevos = () => relevos.forEach((r) => desenhaRelevo(r, r.t || 0));
  if (relevos.length) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      const r = relevos.find((x) => x.cv === en.target);
      r.visivel = en.isIntersecting;
      if (r.visivel) { desenhaRelevo(r, r.t || 0); if (r.vivo) anima(r); }
    }));
    relevos.forEach((r) => io.observe(r.cv));
    // o vivo anda a uns 24 quadros por segundo: suficiente para parecer névoa e leve para o processador
    const anima = (r) => {
      if (r.rodando) return;
      r.rodando = true;
      let ultimo = 0;
      const passo = (t) => {
        if (!r.visivel) { r.rodando = false; return; }
        if (t - ultimo > 40) { r.t = t / 9000; r.forca += ((r.alvo || 0) - r.forca) * 0.12; desenhaRelevo(r, r.t); ultimo = t; }
        requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    if (comMouse && !parado) {
      let pedidoR = false, ev = null;
      addEventListener('pointermove', (e) => {
        ev = e;
        if (pedidoR) return;
        pedidoR = true;
        requestAnimationFrame(() => {
          pedidoR = false;
          relevos.forEach((r) => {
            if (!r.visivel) return;
            const b = r.cv.getBoundingClientRect();
            const dentro = ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
            r.mx = ev.clientX - b.left; r.my = ev.clientY - b.top;
            r.alvo = dentro ? 1 : 0;
            if (!r.vivo) { r.forca = r.alvo; desenhaRelevo(r, 0); }
          });
        });
      }, { passive: true });
    }
    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(desenhaRelevos, 150); });
    new MutationObserver(() => setTimeout(desenhaRelevos, 650)).observe(raiz, { attributes: true, attributeFilter: ['data-tema'] });
  }

  // ---------- títulos: separa as palavras (mantendo o <em>) para subirem uma a uma ----------
  let k = 0;
  const divide = (el) => {
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const pal = document.createElement('span'); pal.className = 'pal';
          const dentro = document.createElement('span'); dentro.textContent = p; dentro.style.setProperty('--k', k++);
          pal.appendChild(dentro); frag.appendChild(pal);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) divide(n);
    });
  };
  $$('.palavras').forEach((el) => { k = 0; divide(el); });

  // liga ao entrar e desliga ao sair por qualquer borda: títulos, fotos e números refazem o efeito
  const contar = (el, liga) => {
    const fim = Number(el.dataset.conta);
    const ini = el.hasAttribute('data-ano-conta') ? fim - 14 : 0;
    const mostra = (v) => { el.textContent = Math.round(v); };
    cancelAnimationFrame(el._raf);
    if (!liga) { mostra(ini); return; }
    const t0 = performance.now();
    const passo = (t) => { const q = limita((t - t0) / 1400); mostra(ini + (fim - ini) * suave(q)); if (q < 1) el._raf = requestAnimationFrame(passo); };
    el._raf = requestAnimationFrame(passo);
  };
  const alvos = $$('.palavras, .revela, [data-conta]');
  if (parado) alvos.forEach((el) => el.classList.add('visto'));
  else {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      const el = en.target;
      el.classList.toggle('visto', en.isIntersecting);
      if (el.matches('[data-conta]')) contar(el, en.isIntersecting);
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    const comeca = () => alvos.forEach((el) => io.observe(el));
    if (raiz.classList.contains('pronto')) comeca(); else addEventListener('cotavia:pronto', comeca, { once: true });
  }

  // ---------- vídeos: tocam só quando aparecem na tela ----------
  $$('[data-video-tela]').forEach((v) => {
    if (parado) return;
    new IntersectionObserver(([en]) => { if (en.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.15 }).observe(v);
  });
  if (parado) $$('video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });

  // ---------- a história na rolagem: --p (entrada por baixo) e --q (saída por cima) em cada bloco ----------
  const CENAS = [
    ['.sec-cab > p, .sec-cab > div > .apoio, .sec-cab > .apoio, .sec-cab > .btn, .sec-cab .filtro, .sec-cab .pol-abas, .serv-cab .filtro, .blog .filtro', 'cena'],
    ['.sinais-txt > p, .sinais-lista li, .pico, .pac-nota, .cord-mais, .ch-mais, .re', 'cena'],
    ['.medidor, .carrossel, .sim-campos, .sim-result, .rota-palco', 'cena-zoom'],
    ['.condicoes, .ag-resumo, .compromissos li', 'cena-lado'],
    ['.relatos-ctrl, .aviso-exemplo, .art, .final .apoio, .final-btns, .simc-txt > p, .simc-txt > .btn, .simc-colunas', 'cena'],
    ['.contato-txt > p, .contato-canais li, .form:not(.ag-form):not(.news-form)', 'cena'],
    ['.sobre-txt p, .valor, .ef-txt > p, .gal-grade li, .insta-grade li, .insta-link, .pol-paineis, .bh-in > p', 'cena'],
    ['.pf-txt > :not(h2), .ficha, .ag-form > *, .faq-item, .news-in > p, .news-form', 'cena'],
    ['.mapa-linha > *, .rod-cols > div, .rod-legal > *, .rod-marca > *', 'cena'],
  ];
  const cenas = [];
  if (!parado) {
    CENAS.forEach(([sel, cls]) => $$(sel).forEach((el) => {
      if (el.closest('.capa, .cookies, dialog, .escada, .corda-lista') || el.classList.contains('cena') || el.classList.contains('cena-lado') || el.classList.contains('cena-zoom')) return;
      el.classList.add(cls);
      // irmãos lado a lado entram em sequência: o atraso vira distância de rolagem
      const irmaos = [...el.parentElement.children].filter((x) => x.classList.contains(cls));
      cenas.push({ el, atraso: Math.min(irmaos.indexOf(el), 6) * 0.035 });
    }));
  }
  const capa = $('.capa');
  const escada = $('[data-escada]');
  const corda = $('[data-corda]');
  const rotaSec = $('[data-rota]');
  const filme = $('[data-filme] .filme-quadro');
  const frase = $('[data-frase]');
  const bhFoto = $('.bh-foto');
  const alt = $('[data-altimetro]');
  const altNum = $('[data-alt-num]');
  const altTrilho = alt && $('.alt-trilho', alt);
  if (frase) {
    const destaque = ['cota,', 'via,', 'caminho.', 'rota'];
    frase.innerHTML = frase.textContent.trim().split(/\s+/).map((p) => `<span${destaque.includes(p) ? ' class="destaque"' : ''}>${p}</span>`).join(' ');
  }
  const palavrasFrase = frase ? $$('span', frase) : [];
  // entrada e saída de um bloco grande, para abrir e fechar com a rolagem
  const presenca = (r, vh) => suave(Math.min(limita((vh * 0.95 - r.top) / (vh * 0.55)), limita((r.bottom - vh * 0.05) / (vh * 0.5))));
  let progRota = 0;

  let pedido = false, ultimoY = scrollY;
  raiz.dataset.rolagem = 'desce';
  const rola = () => {
    pedido = false;
    const vh = innerHeight, y = scrollY;
    if (Math.abs(y - ultimoY) > 2) {
      const desce = y > ultimoY;
      raiz.dataset.rolagem = desce ? 'desce' : 'sobe';
      if (!menuAberto) topo.classList.toggle('some', desce && y > 300);
      ultimoY = y;
    }
    topo.classList.toggle('rolou', y > 10 || menuAberto);
    // primeiro lê tudo, depois escreve, para não forçar o layout a cada elemento
    const leituras = cenas.map(({ el, atraso }) => [el, el.getBoundingClientRect(), atraso]);
    for (const [el, r, atraso] of leituras) {
      if (r.width === 0 && r.height === 0) { el.style.setProperty('--p', 1); el.style.setProperty('--q', 1); continue; }
      const p = limita((vh * (1.01 - atraso) - r.top) / (vh * 0.3));
      const q = limita((r.bottom - vh * 0.02) / (vh * 0.3));
      el.style.setProperty('--p', suave(p).toFixed(3));
      el.style.setProperty('--q', suave(q).toFixed(3));
    }
    if (alt) {
      const k2 = limita(y / Math.max(1, document.documentElement.scrollHeight - vh));
      altNum.textContent = Math.round(820 + k2 * 570).toLocaleString('pt-BR');
      altTrilho.style.setProperty('--alt', k2.toFixed(3));
    }
    if (parado) return;
    if (capa) capa.style.setProperty('--capa-y', limita(y / vh).toFixed(3));
    if (escada && innerWidth > 900) escada.style.setProperty('--abre', presenca(escada.getBoundingClientRect(), vh).toFixed(3));
    if (corda && innerWidth > 900) corda.style.setProperty('--abre', presenca(corda.getBoundingClientRect(), vh).toFixed(3));
    if (filme && innerWidth > 760) { const r = filme.getBoundingClientRect(); filme.style.setProperty('--h', suave(limita((vh - r.top) / (vh * 0.8))).toFixed(3)); }
    if (rotaSec) {
      const r = rotaSec.getBoundingClientRect();
      const fixo = innerWidth > 1024;
      progRota = fixo ? limita(-r.top / Math.max(1, r.height - vh)) : limita((vh * 0.75 - r.top) / r.height);
      marcaRota();
    }
    if (frase) {
      const r = frase.getBoundingClientRect();
      const n = Math.round(limita((vh * 0.85 - r.top) / (r.height + vh * 0.35)) * palavrasFrase.length);
      palavrasFrase.forEach((w, i) => w.classList.toggle('aceso', i < n));
    }
    if (bhFoto) { const r = bhFoto.parentElement.getBoundingClientRect(); bhFoto.style.setProperty('--py', `${((r.top + r.height / 2 - vh / 2) * -0.12).toFixed(1)}px`); }
  };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(rola); } }, { passive: true });
  addEventListener('resize', () => rola());
  addEventListener('load', () => rola());
  if ('ResizeObserver' in window) { let ro = false; new ResizeObserver(() => { if (!ro) { ro = true; requestAnimationFrame(() => { ro = false; rola(); }); } }).observe($('main')); }
  if (parado) { frase && palavrasFrase.forEach((w) => w.classList.add('aceso')); }

  // ---------- faixa corrida: anda para a esquerda descendo e para a direita subindo ----------
  const faixa = $('.faixa-in');
  if (faixa && !parado) {
    let x = 0, ativo = false, ultimo = scrollY, impulso = 0;
    const copia = () => faixa.scrollWidth / 4;
    new IntersectionObserver(([en]) => { ativo = en.isIntersecting; if (ativo) requestAnimationFrame(anda); }).observe(faixa);
    function anda() {
      const dir = raiz.dataset.rolagem === 'sobe' ? -1 : 1;
      impulso = impulso * 0.9 + Math.abs(scrollY - ultimo) * 0.15;
      ultimo = scrollY;
      x = (x + dir * (0.6 + impulso)) % copia();
      if (x < 0) x += copia();
      faixa.style.transform = `translate3d(${-x}px, 0, 0)`;
      if (ativo) requestAnimationFrame(anda);
    }
  }

  // ---------- a rota: montanha em 3D feita de curvas de nível, com a trilha que sobe com a rolagem ----------
  const cvM = $('[data-montanha]');
  const etapas = $$('[data-rota-etapas] .re');
  const cotaTxt = $('[data-rota-cota]');
  let marcaRota = () => {};
  if (cvM) {
    const ctx = cvM.getContext && cvM.getContext('2d');
    if (!ctx) { $('.rota-reserva').hidden = false; cvM.hidden = true; }
    else {
      // relevo: um pico principal, um ombro e um pouco de ruído para parecer serra de verdade
      const altura = (x, z) => {
        const g = (cx, cz, s, a) => a * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / s);
        return limita(g(0.05, -0.05, 0.22, 1) + g(-0.45, 0.35, 0.12, 0.45) + g(0.5, 0.4, 0.09, 0.28) + (ruido(x * 3 + 9, z * 3 + 4, 0) - 0.5) * 0.12, 0, 1.2);
      };
      // curvas de nível calculadas uma vez, no plano; a cada quadro só a projeção muda
      const N = innerWidth < 760 ? 46 : 70;
      const NIV = innerWidth < 760 ? 10 : 15;
      const segs = [];
      const grade = (i) => -1 + (2 * i) / (N - 1);
      const H = new Float32Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = altura(grade(i), grade(j));
      for (let n = 1; n <= NIV; n++) {
        const nv = n / (NIV + 1);
        for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
          const a = H[j * N + i], b = H[j * N + i + 1], c = H[(j + 1) * N + i + 1], d = H[(j + 1) * N + i];
          const caso = (a > nv ? 8 : 0) | (b > nv ? 4 : 0) | (c > nv ? 2 : 0) | (d > nv ? 1 : 0);
          if (caso === 0 || caso === 15) continue;
          const x = grade(i), z = grade(j), s = 2 / (N - 1);
          const p = { c: [x + s * (nv - a) / (b - a), z], d: [x + s, z + s * (nv - b) / (c - b)], b: [x + s * (nv - d) / (c - d), z + s], e: [x, z + s * (nv - a) / (d - a)] };
          CASOS[caso].forEach(([m1, m2]) => segs.push([p[m1][0], p[m1][1], p[m2][0], p[m2][1], nv, n]));
        }
      }
      // a trilha: espiral do sopé ao cume, com os quatro acampamentos
      const trilha = Array.from({ length: 160 }, (_, i) => {
        const s = i / 159;
        const ang = 2.6 + s * Math.PI * 2.6, raio = 0.92 * (1 - s) ** 0.9;
        const x = 0.05 + Math.cos(ang) * raio, z = -0.05 + Math.sin(ang) * raio * 0.9;
        return [x, z, altura(x, z) + 0.01];
      });
      const CAMPOS = [0.12, 0.45, 0.74, 1];
      let giro = -0.6, giroAlvo = -0.6, incl = 0.5, inclAlvo = 0.5, visivel = false, rodando = false;
      const projeta = (x, y, z, w, h) => {
        const cg = Math.cos(giro), sg = Math.sin(giro);
        const x1 = x * cg - z * sg, z1 = x * sg + z * cg;
        const ci = Math.cos(incl), si = Math.sin(incl);
        const y2 = y * 0.9 * ci - z1 * si, z2 = y * 0.9 * si + z1 * ci;
        const esc = Math.min(w, h * 1.5) * 0.46, persp = 2.6 / (2.6 + z2);
        return [w / 2 + x1 * esc * persp, h * 0.62 - y2 * esc * persp];
      };
      const desenha = () => {
        const w = cvM.clientWidth, h = cvM.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(devicePixelRatio || 1, 1.75);
        if (cvM.width !== Math.round(w * dpr)) { cvM.width = Math.round(w * dpr); cvM.height = Math.round(h * dpr); }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        const css = getComputedStyle(cvM);
        const aurora = css.getPropertyValue('--aurora').trim();
        // linhas agrupadas por nível: a cor clareia com a altura, do ameixa à aurora
        for (let n = 1; n <= NIV; n++) {
          ctx.beginPath();
          for (const s of segs) {
            if (s[5] !== n) continue;
            const [ax, ay] = projeta(s[0], s[4], s[1], w, h), [bx, by] = projeta(s[2], s[4], s[3], w, h);
            ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
          }
          const k3 = n / NIV;
          ctx.strokeStyle = k3 > 0.7 ? `color-mix(in srgb, ${aurora} ${Math.round(40 + k3 * 60)}%, transparent)` : `rgba(243, 236, 230, ${(0.12 + k3 * 0.4).toFixed(2)})`;
          ctx.lineWidth = n % 5 === 0 ? 1.6 : 1;
          ctx.stroke();
        }
        // trilha percorrida (aurora) e por percorrer (tracejada)
        const ate = Math.max(1, Math.round(progRota * (trilha.length - 1)));
        const pts = trilha.map(([x, z, y]) => projeta(x, y, z, w, h));
        ctx.setLineDash([3, 6]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(243, 236, 230, .45)';
        ctx.beginPath(); pts.slice(ate - 1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        ctx.setLineDash([]); ctx.lineWidth = 3; ctx.strokeStyle = aurora;
        ctx.beginPath(); pts.slice(0, ate).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        // acampamentos e o marco de quem sobe
        const tri = (x, y, r, cor) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.95, y + r * 0.7); ctx.lineTo(x - r * 0.95, y + r * 0.7); ctx.closePath(); ctx.fillStyle = cor; ctx.fill(); };
        ctx.font = '500 11px "Spline Sans Mono", monospace';
        CAMPOS.forEach((s, i) => {
          const [x, y] = pts[Math.round(s * (trilha.length - 1))];
          const feito = progRota >= s - 0.02;
          tri(x, y, 6, feito ? aurora : 'rgba(243, 236, 230, .5)');
          ctx.fillStyle = feito ? '#F3ECE6' : 'rgba(243, 236, 230, .55)';
          ctx.fillText(D.rota[i].nome.toUpperCase(), x + 10, y - 8);
        });
        const [mx, my] = pts[ate - 1];
        ctx.beginPath(); ctx.arc(mx, my, 14, 0, Math.PI * 2); ctx.fillStyle = 'rgba(232, 131, 106, .22)'; ctx.fill();
        tri(mx, my, 8, '#F3ECE6');
      };
      const laco = () => {
        if (!visivel) { rodando = false; return; }
        if (!parado) { giroAlvo += 0.0012; giro += (giroAlvo - giro) * 0.06; incl += (inclAlvo - incl) * 0.06; }
        desenha();
        if (!parado) requestAnimationFrame(laco); else rodando = false;
      };
      new IntersectionObserver(([en]) => { visivel = en.isIntersecting; if (visivel && !rodando) { rodando = true; requestAnimationFrame(laco); } }).observe(cvM);
      const palco = $('[data-palco]');
      if (comMouse && !parado) {
        palco.addEventListener('pointermove', (e) => {
          const r = palco.getBoundingClientRect();
          giroAlvo += ((e.clientX - r.left) / r.width - 0.5) * 0.04;
          inclAlvo = 0.36 + ((e.clientY - r.top) / r.height) * 0.3;
        });
      }
      marcaRota = () => {
        // etapa atual: o último acampamento que a trilha já alcançou
        const i = Math.max(0, CAMPOS.filter((s) => progRota >= s - 0.02).length - 1);
        etapas.forEach((et, j) => et.classList.toggle('ativa', parado || j <= i));
        if (cotaTxt) cotaTxt.textContent = D.rota[i].cota;
        if (parado) desenha();
      };
      if (parado) { progRota = 1; marcaRota(); }
    }
  }

  // ---------- teste de sinais: o medidor sobe do verde ao vinho e sugere por onde começar ----------
  const lista = $('[data-sinais]');
  if (lista) {
    const med = $('[data-medidor]');
    const estado = $('[data-med-estado]'), descr = $('[data-med-desc]'), frenteTxt = $('[data-med-frente]'), link = $('[data-med-link]');
    const atualiza = () => {
      const marcados = $$('[aria-pressed="true"]', lista);
      const n = marcados.length;
      const [nome, cor, texto] = n === 0
        ? ['No rumo', 'rumo', MED.rumo]
        : n <= 2 ? ['Atenção', 'alerta', `${n === 1 ? 'Um sinal' : 'Dois sinais'} no caminho. ${MED.alerta}`]
          : ['Hora de planejar', 'risco', `${n} sinais ao mesmo tempo. Uma conversa de 30 minutos já mostra por onde começar.`];
      med.style.setProperty('--nivel', (n / D.sinais).toFixed(3));
      med.style.setProperty('--cor-med', `var(--${cor})`);
      estado.textContent = nome;
      descr.textContent = texto;
      // a frente sugerida é a que mais aparece entre os sinais marcados
      const conta = {};
      marcados.forEach((b) => { conta[b.dataset.seg] = (conta[b.dataset.seg] || 0) + 1; });
      const seg = Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0];
      frenteTxt.hidden = !seg;
      if (seg) frenteTxt.innerHTML = `Comece por <b>${segNome(seg)}</b>.`;
      link.href = seg ? `solucoes.html?seg=${seg}#agendar` : 'solucoes.html#agendar';
    };
    lista.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sinal]');
      if (!b) return;
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      atualiza();
    });
    atualiza();
  }

  // ---------- fotos dos perfis inclinam com o mouse ----------
  if (comMouse && !parado) {
    $$('[data-inclina]').forEach((f) => {
      f.addEventListener('pointermove', (e) => {
        const r = f.getBoundingClientRect();
        f.style.setProperty('--iy', `${(((e.clientX - r.left) / r.width - 0.5) * 10).toFixed(1)}deg`);
        f.style.setProperty('--ix', `${(((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(1)}deg`);
      });
      f.addEventListener('pointerleave', () => { f.style.removeProperty('--iy'); f.style.removeProperty('--ix'); });
    });
  }

  // ---------- faixas de lado no celular (frentes e equipe): setas, dedo e arraste com o mouse ----------
  $$('[data-lado]').forEach((b) => b.addEventListener('click', () => {
    const fx = $(b.dataset.alvo);
    const item = fx.querySelector('li');
    const passo = item ? item.getBoundingClientRect().width + 14 : fx.clientWidth * 0.8;
    fx.scrollBy({ left: Number(b.dataset.lado) * passo, behavior: parado ? 'auto' : 'smooth' });
  }));
  $$('.escada, .corda-lista').forEach((fx) => {
    let x0 = null, inicio = 0, moveu = false;
    fx.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || fx.scrollWidth <= fx.clientWidth) return;
      x0 = e.clientX; inicio = fx.scrollLeft; moveu = false;
    });
    addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 5 && !moveu) { moveu = true; fx.classList.add('arrastando-lado'); }
      if (moveu) fx.scrollLeft = inicio - dx;
    });
    addEventListener('pointerup', () => {
      if (x0 === null) return;
      x0 = null;
      if (moveu) fx.classList.remove('arrastando-lado');
    });
    // arrastar não pode abrir o link do card
    fx.addEventListener('click', (e) => { if (moveu) { e.preventDefault(); e.stopPropagation(); moveu = false; } }, true);
    fx.addEventListener('dragstart', (e) => e.preventDefault());
  });

  // ---------- passador com barras de tempo: usado no carrossel e nos relatos ----------
  const passador = ({ caixa, itens, barras, ant, prox, dur, mostra }) => {
    let atual = 0, timer, inicioX = null, delta = 0;
    caixa.style.setProperty('--dur', `${dur}ms`);
    const vai = (i) => {
      atual = (i + itens.length) % itens.length;
      mostra(atual, delta);
      barras.forEach((b, j) => {
        b.classList.toggle('feito', j < atual);
        b.classList.remove('atual'); void b.offsetWidth;
        b.classList.toggle('atual', j === atual);
        b.setAttribute('aria-current', String(j === atual));
      });
      agenda();
    };
    const agenda = () => { clearTimeout(timer); if (!parado && !caixa.classList.contains('pausado')) timer = setTimeout(() => vai(atual + 1), dur); };
    ant.addEventListener('click', () => vai(atual - 1));
    prox.addEventListener('click', () => vai(atual + 1));
    barras.forEach((b, j) => b.addEventListener('click', () => vai(j)));
    caixa.addEventListener('mouseenter', () => { caixa.classList.add('pausado'); clearTimeout(timer); });
    caixa.addEventListener('mouseleave', () => { caixa.classList.remove('pausado'); vai(atual); });
    caixa.addEventListener('focusin', () => { caixa.classList.add('pausado'); clearTimeout(timer); });
    caixa.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') vai(atual - 1); if (e.key === 'ArrowRight') vai(atual + 1); });
    caixa.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; inicioX = e.clientX; delta = 0; caixa.classList.add('arrastando'); caixa.setPointerCapture(e.pointerId); });
    caixa.addEventListener('pointermove', (e) => { if (inicioX === null) return; delta = e.clientX - inicioX; mostra(atual, delta, true); });
    const solta = () => { if (inicioX === null) return; caixa.classList.remove('arrastando'); inicioX = null; const d = delta; delta = 0; vai(Math.abs(d) > 60 ? atual + (d < 0 ? 1 : -1) : atual); };
    caixa.addEventListener('pointerup', solta);
    caixa.addEventListener('pointercancel', solta);
    vai(0);
  };
  $$('[data-carrossel]').forEach((car) => {
    const trilho = $('[data-trilho]', car);
    const slides = [...trilho.children];
    passador({
      caixa: car, itens: slides, barras: $$('[data-ir]', car), ant: $('[data-ant]', car), prox: $('[data-prox]', car), dur: 5000,
      mostra: (i, d = 0, arrastando) => {
        trilho.style.translate = arrastando ? `calc(${-i * 100}% + ${d}px) 0` : `${-i * 100}% 0`;
        if (!arrastando) slides.forEach((s, j) => { s.classList.toggle('atual', j === i); s.setAttribute('aria-hidden', String(j !== i)); });
      },
    });
  });
  const relatos = $('[data-relatos]');
  if (relatos) {
    const itens = $$('.relato', relatos);
    const sec = relatos.closest('section');
    passador({
      caixa: relatos, itens, barras: $$('[data-rl]', sec), ant: $('[data-rl-ant]', sec), prox: $('[data-rl-prox]', sec), dur: 7000,
      mostra: (i, d, arrastando) => {
        if (arrastando) return;
        itens.forEach((r, j) => { r.classList.toggle('atual', j === i); r.setAttribute('aria-hidden', String(j !== i)); });
      },
    });
  }

  // ---------- abas com teclado (políticas) ----------
  const gPol = $('.pol-abas');
  if (gPol) {
    const botoes = $$('[role="tab"]', gPol);
    const ativa = (b, foco) => {
      botoes.forEach((x) => { const sim = x === b; x.setAttribute('aria-selected', String(sim)); x.tabIndex = sim ? 0 : -1; $(`#${x.getAttribute('aria-controls')}`).hidden = !sim; });
      if (foco) b.focus();
    };
    botoes.forEach((b, i) => {
      b.addEventListener('click', () => ativa(b));
      b.addEventListener('keydown', (e) => {
        const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (passo) { e.preventDefault(); ativa(botoes[(i + passo + botoes.length) % botoes.length], true); }
      });
    });
  }

  // ---------- filtro genérico (botões com aria-pressed) ----------
  const filtro = (grupo, chave, itens, aoFiltrar) => {
    const botoes = $$('button', grupo);
    const aplica = (valor) => {
      botoes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[chave] === valor)));
      itens().forEach((el) => {
        const mostra = valor === 'todas' || el.dataset[chave] === valor;
        el.classList.toggle('some', !mostra);
        el.classList.remove('entra');
        if (mostra && !parado) { void el.offsetWidth; el.classList.add('entra'); }
      });
      aoFiltrar?.(valor);
      requestAnimationFrame(rola);
    };
    botoes.forEach((b) => b.addEventListener('click', () => aplica(b.dataset[chave])));
    return aplica;
  };

  // galeria por categoria e foto ampliada
  const fGal = $('[data-filtro-gal]');
  if (fGal) filtro(fGal, 'cat', () => $$('.gal-grade li'));
  const janFoto = $('[data-jan-foto]');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ampliar]');
    if (!b) return;
    $('[data-jf-img]', janFoto).src = b.dataset.ampliar;
    $('[data-jf-img]', janFoto).alt = b.dataset.leg;
    $('[data-jf-leg]', janFoto).textContent = b.dataset.leg;
    janFoto.showModal();
  });

  // serviços por frente (com âncora vinda de outra página: solucoes.html#mei)
  const fServ = $('[data-filtro-serv]');
  if (fServ) {
    const aplicaServ = filtro(fServ, 'seg', () => $$('.ficha'));
    const vaiSeg = (id) => {
      if (!D.segmentos.some((s) => s.id === id)) return false;
      aplicaServ(id);
      $('#servicos').scrollIntoView({ behavior: parado ? 'auto' : 'smooth' });
      return true;
    };
    $$('[data-ir-seg]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); vaiSeg(a.dataset.irSeg); history.replaceState(null, '', `#${a.dataset.irSeg}`); }));
    const hash = location.hash.slice(1);
    if (hash) setTimeout(() => vaiSeg(hash), 120);
  }

  // ---------- conteúdos: filtro, ver mais e janela do artigo ----------
  const fBlog = $('[data-filtro-blog]');
  if (fBlog) {
    const VISIVEIS = 4;
    const verMais = $('[data-ver-mais]');
    let tudo = false;
    const limitaBlog = (valor) => {
      const vis = $$('[data-blog] .art').filter((a) => !a.classList.contains('some'));
      vis.forEach((a, i) => { if (!tudo && valor === 'todas' && i >= VISIVEIS) a.classList.add('some'); });
      verMais.hidden = tudo || valor !== 'todas';
      $('[data-blog-vazio]').hidden = vis.length > 0;
    };
    const aplicaBlog = filtro(fBlog, 'seg', () => $$('[data-blog] .art'), limitaBlog);
    verMais.addEventListener('click', () => { tudo = true; aplicaBlog('todas'); });
    aplicaBlog('todas');
  }
  const janArt = $('[data-jan-art]');
  if (janArt) {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-art]');
      if (!b) return;
      const a = D.artigos.find((x) => x.id === b.dataset.art);
      $('[data-ja-foto]', janArt).src = a.foto;
      const seg = $('[data-ja-seg]', janArt);
      seg.textContent = a.segNome;
      seg.dataset.cor = a.cor;
      $('[data-ja-tit]', janArt).textContent = a.titulo;
      $('[data-ja-meta]', janArt).textContent = `Por ${a.autorNome}, ${a.autorReg}. ${a.dataTexto}. Leitura de ${a.leitura} minutos.`;
      $('[data-ja-corpo]', janArt).replaceChildren(...a.corpo.map((t) => Object.assign(document.createElement('p'), { textContent: t })));
      janArt.showModal();
    });
  }

  // ---------- FAQ em acordeão ----------
  $$('[data-faq] .faq-item button').forEach((b) => b.addEventListener('click', () => {
    const item = b.closest('.faq-item');
    const abrir = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(abrir));
    item.classList.toggle('aberto', abrir);
  }));

  // ---------- janelas: legais, foto, artigo ----------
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
      if (c.type === 'range') return;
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

  // contato: confirma na tela e oferece o WhatsApp só com nome e assunto; nada sigiloso sai pelo site
  $$('[data-contato]').forEach((form) => {
    const txt = $('textarea', form), cont = $('[data-contador]', form);
    txt.addEventListener('input', () => { cont.textContent = `${txt.value.length} de ${txt.maxLength}`; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const ruim = valida(form);
      if (ruim) return erro(form, ruim);
      const f = new FormData(form);
      const protocolo = `CT-${Date.now().toString(36).slice(-6).toUpperCase()}`;
      $('[data-msg]', form).textContent = '';
      $('[data-protocolo]', form).textContent = protocolo;
      $('[data-ok-wa]', form).href = wa(`Olá! Sou ${f.get('nome')} e enviei pelo site um pedido de contato sobre ${f.get('assunto')} (protocolo ${protocolo}).`);
      $$('.form-grade, .opcoes, .campo, .sigilo, .aceite, button[type="submit"]', form).forEach((el) => { el.hidden = true; });
      $('[data-ok]', form).hidden = false;
      // aqui entra o envio para o e-mail ou o sistema da consultoria; na demonstração nada sai do navegador
    });
  });

  // carta mensal por e-mail: só confirma na tela
  $$('[data-news]').forEach((form) => form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ruim = valida(form);
    if (ruim) return erro(form, ruim);
    const msg = $('[data-msg]', form);
    msg.classList.add('ok');
    msg.textContent = `Pronto, ${new FormData(form).get('nome')}. A próxima carta chega no seu e-mail.`;
    form.reset();
  }));

  // ---------- simulador: pessoa física (carnê-leão) x empresa no Simples (Anexo III com Fator R) ----------
  const sim = $('[data-sim]');
  if (sim) {
    const R = D.referencias;
    const irTabela = (base) => { const f = R.irMensal.find(([ate]) => base <= ate); return Math.max(0, base * f[1] - f[2]); };
    // redução da Lei 15.270/2025: zera o imposto até R$ 5 mil de renda e diminui até R$ 7.350
    const ir = (base, renda) => {
      const bruto = irTabela(base);
      const red = renda <= R.redutor.ate ? R.redutor.valor : renda <= R.redutor.faixaAte ? Math.max(0, R.redutor.a - R.redutor.b * renda) : 0;
      return Math.max(0, bruto - red);
    };
    const simples = (anexo, receita) => {
      const rbt = receita * 12;
      const faixa = R[anexo].find(([lim]) => rbt <= lim);
      if (!faixa) return null;
      return (rbt * faixa[1] - faixa[2]) / rbt;
    };
    const AREA = {
      saude: 'Medicina, odontologia, psicologia e fisioterapia entram no Fator R: com a folha em 28% da receita, o Simples usa o Anexo III.',
      projeto: 'Arquitetura e engenharia entram no Fator R: com a folha em 28% da receita, o Simples usa o Anexo III.',
      consultoria: 'Consultoria, TI e design entram no Fator R: com a folha em 28% da receita, o Simples usa o Anexo III.',
    };
    const atualiza = () => {
      const f = new FormData(sim);
      const receita = Number(f.get('receita')), despesas = Math.min(Number(f.get('despesas')), Number(f.get('receita')));
      $$('input[type="range"]', sim).forEach((r) => r.style.setProperty('--pct', `${((r.value - r.min) / (r.max - r.min)) * 100}%`));
      $('[data-out="receita"]', sim).textContent = reais.format(receita);
      $('[data-out="despesas"]', sim).textContent = reais.format(despesas);
      // pessoa física
      const inssPF = 0.2 * Math.min(receita, R.tetoInss);
      const rendaPF = Math.max(0, receita - despesas);
      const irPF = ir(Math.max(0, rendaPF - inssPF), rendaPF);
      const pf = inssPF + irPF + R.custoPF;
      // empresa
      const efIII = simples('anexoIII', receita), efV = simples('anexoV', receita);
      const prolabore = Math.max(0.28 * receita, R.salarioMinimo);
      const inssPJ = 0.11 * Math.min(prolabore, R.tetoInss);
      const irPJ = ir(prolabore - inssPJ, prolabore);
      const das = efIII === null ? null : receita * efIII;
      const pj = das === null ? null : das + inssPJ + irPJ + R.custoPJ;
      $('[data-sim-dica]', sim).innerHTML = `${AREA[f.get('ativ')]} Sem o Fator R, a alíquota efetiva seria de <b>${efV === null ? '-' : pct(efV)}</b> (Anexo V).`;
      const max = Math.max(pf, pj ?? 0, 1);
      const menor = pj === null || pf <= pj ? 'pf' : 'pj';
      [['pf', pf], ['pj', pj]].forEach(([id, v]) => {
        const col = $(`[data-caminho="${id}"]`, sim);
        col.classList.toggle('menor', id === menor);
        $('i', col).style.setProperty('--h', v === null ? 0 : (v / max).toFixed(3));
        $('[data-v]', col).textContent = v === null ? 'indisponível' : reais.format(v);
        $('[data-p]', col).textContent = v === null ? 'Receita acima do limite do Simples' : `${pct(v / receita)} da receita`;
      });
      $('[data-sim-detalhe]', sim).innerHTML = [
        ['INSS como autônomo', inssPF], ['IR no carnê-leão', irPF], ['Contabilidade', R.custoPF],
        [`DAS (${efIII === null ? '-' : pct(efIII)})`, das ?? 0], ['INSS do pró-labore', inssPJ], ['IR do pró-labore', irPJ],
      ].map(([t, v], i) => `<div><dt>${i < 3 ? 'PF' : 'PJ'}: ${t}</dt><dd>${reais.format(v)}</dd></div>`).join('');
      const dif = Math.abs(pf - (pj ?? pf));
      $('[data-sim-menor]', sim).innerHTML = pj === null
        ? 'Com essa receita, o Simples não está disponível. Vale conversar sobre o Lucro Presumido.'
        : dif < 50 ? 'Neste cenário, os dois caminhos ficam praticamente iguais. Outros fatores, como convênios e aposentadoria, decidem.'
          : `Neste cenário, a menor estimativa é como <b>${menor === 'pf' ? 'pessoa física' : 'empresa'}</b>: ${reais.format(dif)} a menos por mês, ${reais.format(dif * 12)} no ano. Confirme no diagnóstico.`;
    };
    sim.addEventListener('input', atualiza);
    sim.addEventListener('submit', (e) => e.preventDefault());
    atualiza();
  }

  // ---------- agendamento: frente, consultor, formato, dia e horário ----------
  const ag = $('[data-agenda]');
  if (ag) {
    const profsBox = $('[data-ag-profs]', ag), diasBox = $('[data-ag-dias]', ag), horasBox = $('[data-ag-horas]', ag);
    const resumo = (campo, texto) => { const dd = $(`[data-r="${campo}"]`); if (dd.textContent === texto) return; dd.textContent = texto; dd.classList.remove('muda'); void dd.offsetWidth; dd.classList.add('muda'); };
    const escolha = { seg: null, prof: null, dia: null, hora: null };
    const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
    const busca = new URLSearchParams(location.search);
    let pedidoProf = busca.get('prof');
    const quandoTexto = () => `${new Date(escolha.dia).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, às ${Math.floor(escolha.hora / 60)}h${escolha.hora % 60 ? '30' : ''}`;
    // ocupação fixa da demonstração por consultor, dia e hora; na versão do cliente, consultar a agenda real
    const ocupado = (prof, d, m) => ((prof.length * 7 + d.getDate() * 3 + m / 30 * 5) % 9) < 3;

    const montaProfs = () => {
      const lista2 = D.equipe.filter((p) => p.segmentos.includes(escolha.seg));
      profsBox.innerHTML = lista2.map((p) => `<label><input type="radio" name="prof" value="${p.id}" required><span><img src="${p.foto}" alt="" width="44" height="44"><span>${p.nome}<small>${p.registro}</small></span></span></label>`).join('');
      escolha.prof = null;
      const auto = lista2.length === 1 ? lista2[0].id : lista2.find((p) => p.id === pedidoProf)?.id;
      if (auto) { $(`input[value="${auto}"]`, profsBox).checked = true; escolheProf(auto); } else { resumo('prof', `Escolha o ${TM.pessoa}`); montaDias(); }
    };
    const escolheProf = (id) => { escolha.prof = id; resumo('prof', D.equipe.find((p) => p.id === id).nome); montaDias(); };
    const montaDias = () => {
      escolha.dia = null; escolha.hora = null;
      resumo('quando', 'Escolha dia e horário');
      horasBox.innerHTML = '<p class="ag-dica">Escolha o dia.</p>';
      if (!escolha.prof) { diasBox.innerHTML = `<p class="ag-dica">Escolha o ${TM.pessoa} para ver os dias livres.</p>`; return; }
      const p = D.equipe.find((x) => x.id === escolha.prof);
      const dias = [];
      for (let i = 1; dias.length < 10 && i < 40; i++) {
        const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
        if (p.agenda.includes(d.getDay()) && D.horario[d.getDay()]) dias.push(d);
      }
      diasBox.innerHTML = dias.map((d) => `<button type="button" aria-pressed="false" data-dia="${d.toISOString()}">${DIAS[d.getDay()]}<small>${d.getDate()}/${String(d.getMonth() + 1).padStart(2, '0')}</small></button>`).join('');
    };
    const montaHoras = () => {
      const d = new Date(escolha.dia);
      const [ini, fim] = D.horario[d.getDay()].map(hm);
      // conversas de 30 min, de meia em meia hora, com pausa das 12h às 13h
      const livres = [];
      for (let m = Math.ceil(ini / 60) * 60; m + 30 <= fim; m += 30) if (m < 12 * 60 || m >= 13 * 60) livres.push(m);
      horasBox.innerHTML = livres.map((m) => `<button type="button" aria-pressed="false" data-hora="${m}"${ocupado(escolha.prof, d, m) ? ' disabled aria-label="Ocupado"' : ''}>${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}</button>`).join('');
    };

    ag.addEventListener('change', (e) => {
      const c = e.target;
      if (c.name === 'seg') {
        escolha.seg = c.value;
        resumo('seg', segNome(c.value));
        $('[data-ag-serv]', ag).hidden = true;
        ag.servico.value = '';
        montaProfs();
      }
      if (c.name === 'prof') escolheProf(c.value);
      if (c.name === 'formato') resumo('formato', c.value);
    });
    diasBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dia]');
      if (!b) return;
      $$('[data-dia]', diasBox).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      escolha.dia = b.dataset.dia; escolha.hora = null;
      resumo('quando', new Date(escolha.dia).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }));
      montaHoras();
    });
    horasBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-hora]');
      if (!b || b.disabled) return;
      $$('[data-hora]', horasBox).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      escolha.hora = Number(b.dataset.hora);
      resumo('quando', quandoTexto());
    });

    const escolheSeg = (seg, servico) => {
      const r = $(`input[name="seg"][value="${seg}"]`, ag);
      if (!r) return;
      r.checked = true;
      r.dispatchEvent(new Event('change', { bubbles: true }));
      if (servico) {
        ag.servico.value = servico;
        const aviso = $('[data-ag-serv]', ag);
        aviso.textContent = `Serviço: ${servico}`;
        aviso.hidden = false;
      }
    };
    // "Agendar sobre este serviço" nas fichas e a comparação no simulador
    $$('[data-agendar-seg]').forEach((b) => b.addEventListener('click', () => {
      escolheSeg(b.dataset.agendarSeg, b.dataset.agendarServ);
      $('#agendar').scrollIntoView({ behavior: parado ? 'auto' : 'smooth' });
    }));
    $$('[data-agendar-sim]').forEach((b) => b.addEventListener('click', () => { pedidoProf = 'daniel'; escolheSeg('liberais', 'Comparação pessoa física x empresa'); }));
    // vindo de outra página: solucoes.html?prof=beatriz#agendar ou ?seg=mei&servico=...#agendar
    const prof = D.equipe.find((p) => p.id === pedidoProf);
    if (busca.get('seg')) escolheSeg(busca.get('seg'), busca.get('servico'));
    else if (prof) escolheSeg(prof.segmentos[0]);

    ag.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('[data-msg]', ag);
      msg.classList.remove('ok');
      const ruim = valida(ag);
      if (!escolha.seg || !escolha.prof) { msg.textContent = `Escolha a ${TM.frente} e o ${TM.pessoa}.`; return; }
      if (!escolha.dia || escolha.hora === null) { msg.textContent = 'Escolha o dia e o horário da conversa.'; return; }
      if (ruim) return erro(ag, ruim);
      const f = new FormData(ag);
      const p = D.equipe.find((x) => x.id === escolha.prof);
      const texto = [
        `Olá! Gostaria de marcar a primeira conversa pelo site da ${D.marca}.`,
        `Assunto: ${segNome(escolha.seg)}${f.get('servico') ? ` (${f.get('servico')})` : ''}`,
        `${TM.Pessoa}: ${p.nome}`,
        `Formato: ${f.get('formato')}`,
        `Quando: ${quandoTexto()}`,
        `Nome: ${f.get('nome')}`,
        `WhatsApp: ${f.get('fone')}`,
      ].join('\n');
      msg.classList.add('ok');
      msg.textContent = 'Pedido pronto. A conversa do WhatsApp abriu numa nova aba; é só enviar.';
      window.open(wa(texto), '_blank', 'noopener');
    });
  }

  // ---------- cookies ----------
  const ck = $('#cookies');
  if (ck) {
    const mostra = () => { ck.hidden = false; };
    if (!guarda.ler('cotavia-cookies', null)) mostra();
    $$('[data-ck]', ck).forEach((b) => b.addEventListener('click', () => {
      guarda.gravar('cotavia-cookies', { escolha: b.dataset.ck, em: new Date().toISOString() });
      ck.hidden = true;
      // a medição de visitas, quando existir, só é ligada aqui com escolha "todos"
    }));
    $$('[data-cookies]').forEach((b) => b.addEventListener('click', mostra));
  }

  // ---------- botões magnéticos: seguem o mouse quando ele chega perto e voltam com mola ----------
  if (comMouse && telaGrande && !parado) {
    $$('[data-magnetic]').forEach((el) => {
      const forca = el.matches('.whats-flutua') ? 0.35 : 0.25;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${((e.clientX - r.left - r.width / 2) * forca).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * forca * 1.2).toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  // ---------- cursor: anel duplo e o marco do cume; o anel mostra uma palavra sobre o que dá para fazer ----------
  if (comMouse && telaGrande && !parado) {
    const cx = document.createElement('div');
    cx.className = 'cursor fora';
    cx.setAttribute('aria-hidden', 'true');
    cx.innerHTML = '<span class="cur-anel"><i><b></b></i></span><span class="cur-ponto"><i></i></span>';
    document.body.appendChild(cx);
    const anel = $('.cur-anel', cx), ponto = $('.cur-ponto', cx), rot = $('b', cx);
    raiz.classList.add('cursor-on');
    let mx = -100, my = -100, ax = -100, ay = -100;
    const avalia = (alvo) => {
      if (!(alvo instanceof Element)) return;
      const campo2 = alvo.closest('input:not([type="range"]):not([type="radio"]):not([type="checkbox"]), textarea, select');
      const rotulo = alvo.closest('[data-cursor]');
      const link = alvo.closest('a, button, label, summary, [role="tab"], input[type="range"]');
      cx.classList.toggle('texto', !!campo2);
      cx.classList.toggle('rotulo', !campo2 && !!rotulo && (!link || link === rotulo || rotulo.contains(link) === false || link.contains(rotulo)));
      cx.classList.toggle('link', !campo2 && !cx.classList.contains('rotulo') && !!link);
      if (cx.classList.contains('rotulo')) rot.textContent = rotulo.dataset.cursor;
    };
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      cx.classList.remove('fora');
      ponto.style.transform = `translate(${mx}px, ${my}px)`;
    }, { passive: true });
    addEventListener('pointerover', (e) => avalia(e.target));
    document.addEventListener('pointerleave', () => cx.classList.add('fora'));
    addEventListener('pointerdown', () => cx.classList.add('aperta'));
    addEventListener('pointerup', () => cx.classList.remove('aperta'));
    const segue = () => {
      ax += (mx - ax) * 0.2; ay += (my - ay) * 0.2;
      anel.style.transform = `translate(${ax.toFixed(1)}px, ${ay.toFixed(1)}px)`;
      requestAnimationFrame(segue);
    };
    requestAnimationFrame(segue);
  }

  rola();
})();

/* ---------- tema claro ou escuro (bússola entre o sol e a lua) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '#F6F1EA' : '#120C14';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema-ir]');
    if (!b) return;
    // tocar no lado que já está escolhido só faz a agulha tremer e voltar ao rumo
    if (b.dataset.temaIr === raiz.dataset.tema) {
      const bu = b.closest('.tema-bussola');
      if (bu) { bu.classList.remove('tbu-treme'); void bu.offsetWidth; bu.classList.add('tbu-treme'); }
      return;
    }
    raiz.classList.add('tema-anim');
    raiz.dataset.tema = b.dataset.temaIr;
    try { localStorage.setItem('cotavia-tema', raiz.dataset.tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 800);
  });
  marca();
})();
