/* Cerne Premium: peças comuns às três páginas (site, Portal do Aluno e painel). Sem bibliotecas.
   Expõe window.Cerne com os dados, a configuração do painel e os efeitos (cursor, magnetismo, rolagem com direção).
   Armazenamento: nesta demonstração tudo fica no localStorage. Banco.le/Banco.grava é o único ponto a trocar por uma
   API real (autenticação no servidor, dados físicos criptografados e permissões por papel).
   O script do tema (templates/_comum/tema-cerne.js) é acrescentado no fim deste arquivo pelo build. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const raiz = document.documentElement;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(pointer: fine)').matches;
  const D = JSON.parse($('#dados')?.textContent || '{}');
  const P = D.prefixo || 'cerne';
  const R = window.CerneRender;
  const limita = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const copia = (o) => JSON.parse(JSON.stringify(o));

  // ---------- armazenamento (trocar por chamadas à API no site real) ----------
  const Banco = {
    le(k, padrao, t = localStorage) { try { const v = t.getItem(`${P}-${k}`); return v === null ? padrao : JSON.parse(v); } catch { return padrao; } },
    grava(k, v, t = localStorage) { try { t.setItem(`${P}-${k}`, JSON.stringify(v)); return true; } catch { return false; } },
    apaga(k, t = localStorage) { try { t.removeItem(`${P}-${k}`); } catch { /* sem armazenamento */ } },
  };

  // ---------- configuração do painel por cima dos dados padrão ----------
  const COLECOES = ['planos', 'modalidades', 'grade', 'equipe', 'unidades', 'evolucao', 'depoimentos', 'galeria', 'conteudos'];
  const configPadrao = () => ({ secoes: D.secoes.map(({ id, nome, titulo, texto, img }) => ({ id, ativo: true, nome, titulo, texto, img })), acento: D.acentos?.[0]?.cor, conteudo: {}, area: {} });
  const config = () => {
    const salvo = Banco.le('config', null);
    if (!salvo) return configPadrao();
    // seções novas do modelo entram ligadas no fim, sem perder a ordem que o painel salvou
    const base = configPadrao();
    const ids = new Set((salvo.secoes || []).map((s) => s.id));
    salvo.secoes = [...(salvo.secoes || []).filter((s) => base.secoes.some((b) => b.id === s.id)), ...base.secoes.filter((s) => !ids.has(s.id))];
    return { ...base, ...salvo, conteudo: salvo.conteudo || {}, area: salvo.area || {} };
  };
  const temConfig = () => Banco.le('config', null) !== null;
  const salvaConfig = (c) => Banco.grava('config', c);
  const dados = () => {
    const c = config();
    const d = copia(D);
    COLECOES.forEach((k) => { if (Array.isArray(c.conteudo[k])) d[k] = c.conteudo[k]; });
    if (Array.isArray(c.area.avisos)) d.area.avisos = c.area.avisos;
    if (Array.isArray(c.area.metricas)) d.area.metricas = c.area.metricas;
    return d;
  };
  const ativas = () => new Set(config().secoes.filter((s) => s.ativo !== false).map((s) => s.id));
  const foto = (n) => (/^data:|\//.test(n || '') ? n : `assets/img/fotos/${n}.webp`);
  const wa = (msg) => `https://wa.me/${D.marca.whatsapp}?text=${encodeURIComponent(msg)}`;
  const ctx = () => ({ I: D.I, foto, wa, ativas: ativas(), d: dados(), hoje: new Date().getDay() });
  const esc = R ? R.esc : (s) => String(s);

  // ---------- aviso rápido ----------
  const toastEl = $('[data-toast]');
  let toastT;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('mostra');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('mostra'), 4200);
  };

  // ---------- grupos de botões com fundo: mesma largura (a do mais longo) ----------
  const iguala = () => $$('[data-iguais]').forEach((g) => {
    const filhos = [...g.children];
    g.style.removeProperty('--larg-g');
    filhos.forEach((f) => { f.style.width = 'auto'; });
    const maior = Math.max(...filhos.map((f) => f.getBoundingClientRect().width));
    filhos.forEach((f) => { f.style.width = ''; });
    if (maior > 0) g.style.setProperty('--larg-g', `${Math.ceil(maior)}px`);
  });
  document.fonts?.ready.then(iguala);
  addEventListener('resize', iguala);

  // ===================== ABERTURA E CORTINA ENTRE PÁGINAS =====================
  const pronto = () => { raiz.classList.add('pos-intro'); dispatchEvent(new Event('cerne:pronto')); };
  const abertura = $('#abertura');
  if (raiz.classList.contains('intro') && abertura) {
    const conta = $('[data-ab-conta]', abertura), nivel = $('[data-ab-nivel]', abertura);
    const inicio = performance.now();
    const imgs = $$('img[fetchpriority="high"]');
    let carregadas = 0, fim = false, mostrado = 0;
    imgs.forEach((im) => { if (im.complete) carregadas++; else im.addEventListener('load', () => carregadas++, { once: true }); });
    // o cerne enche como um tronco que cresce: 70% pelas fotos da capa, 30% pelo tempo
    const alvo = () => (imgs.length ? carregadas / imgs.length : 1) * 0.7 + Math.min((performance.now() - inicio) / 2000, 1) * 0.3;
    const termina = () => {
      if (fim) return;
      fim = true;
      Banco.grava('intro', 1, sessionStorage);
      abertura.classList.add('abre');
      pronto();
      setTimeout(() => { raiz.classList.remove('intro'); abertura.remove(); }, 1300);
    };
    const passo = () => {
      if (fim) return;
      mostrado += (alvo() - mostrado) * 0.08;
      conta.textContent = Math.round(mostrado * 100);
      nivel.style.setProperty('--n', mostrado.toFixed(3));
      const t = performance.now() - inicio;
      if ((mostrado > 0.985 && t > 2100) || t > 6000) { conta.textContent = '100'; nivel.style.setProperty('--n', 1); setTimeout(termina, 220); return; }
      requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    abertura.addEventListener('click', termina);
    addEventListener('keydown', termina, { once: true });
  } else {
    abertura?.remove();
    raiz.classList.remove('intro');
    requestAnimationFrame(pronto);
  }

  // cortina: a cápsula cresce a partir do clique, cobre a tela e a próxima página nasce dela
  const cortina = $('.cortina');
  if (raiz.classList.contains('chegando') && cortina) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      cortina.classList.add('abre');
      setTimeout(() => { raiz.classList.remove('chegando'); cortina.classList.remove('abre'); }, 1000);
    }));
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || !cortina || reduz || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol !== location.protocol) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    cortina.style.setProperty('--cx', `${e.clientX}px`);
    cortina.style.setProperty('--cy', `${e.clientY}px`);
    cortina.classList.add('fecha');
    Banco.grava('nav', 1, sessionStorage);
    setTimeout(() => { location.href = a.href; }, 700);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) cortina?.classList.remove('fecha'); });

  // ===================== TOPO E MENU DO CELULAR =====================
  const topo = $('[data-topo]');
  const menuBtn = $('[data-menu]'), menu = $('#menu-cel');
  let ultimoTopo = scrollY;
  const atualizaTopo = () => {
    const y = scrollY;
    topo?.classList.toggle('rolou', y > 30);
    const aberto = menuBtn?.getAttribute('aria-expanded') === 'true';
    topo?.classList.toggle('some', !aberto && y > 600 && y > ultimoTopo + 4);
    if (y < ultimoTopo - 4 || y < 600) topo?.classList.remove('some');
    ultimoTopo = y;
  };
  addEventListener('scroll', atualizaTopo, { passive: true });
  atualizaTopo();
  const fechaMenu = () => {
    if (!menu || menu.hidden) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir o menu');
    menu.classList.remove('aberto');
    document.body.style.overflow = '';
    setTimeout(() => { if (!menu.classList.contains('aberto')) menu.hidden = true; }, reduz ? 0 : 600);
  };
  menuBtn?.addEventListener('click', () => {
    if (menuBtn.getAttribute('aria-expanded') === 'true') return fechaMenu();
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('aberto'));
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Fechar o menu');
    document.body.style.overflow = 'hidden';
  });
  menu?.addEventListener('click', (e) => { if (e.target.closest('a')) fechaMenu(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechaMenu(); });

  // ===================== CURSOR, MAGNETISMO E INCLINAÇÃO =====================
  const ligaMagneticos = (onde = document) => {
    if (!fino || reduz) return;
    $$('[data-magnetic]', onde).forEach((el) => {
      if (el.dataset.magLigado) return;
      el.dataset.magLigado = '1';
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${(((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(1)}px ${(((e.clientY - r.top) / r.height - 0.5) * 10).toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  };
  if (fino && !reduz) {
    const cur = $('.cursor'), anel = $('.cur-anel'), ponto = $('.cur-ponto'), txt = $('.cur-txt');
    if (cur) {
      raiz.classList.add('cursor-ligado');
      cur.classList.add('fora');
      let mx = innerWidth / 2, my = innerHeight / 2, ax = mx, ay = my;
      addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        mx = e.clientX; my = e.clientY;
        cur.classList.remove('fora');
        ponto.style.translate = `${mx}px ${my}px`;
        const alvo = e.target.closest('[data-cursor], a, button, label, summary, select, input, textarea');
        const palavra = alvo?.closest('[data-cursor]')?.dataset.cursor;
        const campo = alvo?.matches('input:not([type=range]):not([type=checkbox]):not([type=radio]), textarea, select');
        cur.dataset.estado = campo ? 'campo' : palavra ? 'texto' : alvo ? 'link' : '';
        if (palavra) txt.textContent = palavra;
      }, { passive: true });
      document.addEventListener('pointerleave', () => cur.classList.add('fora'));
      addEventListener('pointerdown', () => cur.classList.add('aperta'));
      addEventListener('pointerup', () => cur.classList.remove('aperta'));
      const segue = () => {
        ax += (mx - ax) * 0.17; ay += (my - ay) * 0.17;
        anel.style.translate = `${ax.toFixed(1)}px ${ay.toFixed(1)}px`;
        requestAnimationFrame(segue);
      };
      segue();
    }
    document.addEventListener('pointermove', (e) => {
      const el = e.target.closest?.('.inclina');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(((e.clientY - r.top) / r.height - 0.5) * -6).toFixed(2)}deg`);
    }, { passive: true });
    document.addEventListener('pointerout', (e) => { const el = e.target.closest?.('.inclina'); if (el && !el.contains(e.relatedTarget)) { el.style.removeProperty('--ry'); el.style.removeProperty('--rx'); } });
  }
  ligaMagneticos();

  // ===================== A HISTÓRIA NA ROLAGEM (monta descendo, desfaz e refaz subindo) =====================
  // cada bloco recebe --p (entrada pela borda de baixo) e --q (saída pela borda de cima), de 0 a 1, pela posição
  const CENAS = [
    ['.sec-cab > *', 'cena'], ['.sobre-txt > *, .numeros li, .metodo-cab > *, .metodo-passos li, .cta-txt > *', 'cena'], ['.metodo-foto, .cta-foto', 'cena-zoom'],
    ['.mi-grupo', 'cena'], ['.plano', 'cena-var'], ['.pl-condicoes > div, .pl-mais', 'cena'],
    ['.gr-filtros, .gr-aula, .funcionamento > *', 'cena'], ['.eq-item', 'cena-lado'], ['.eq-resp', 'cena'],
    ['.gal-cats, .gal-item', 'cena'], ['.evo-nomes', 'cena'], ['.comp', 'cena-zoom'], ['.evo-txt > *, .evo-aviso', 'cena'],
    ['.imc-form, .imc-aviso', 'cena'], ['.imc-res', 'cena-zoom'], ['.un-nomes button', 'cena-lado'], ['.un-palco', 'cena-zoom'],
    ['.post', 'cena'], ['.exp-form', 'cena-lado'], ['.area-tela', 'cena-zoom'], ['.area-lista li, .area-btns', 'cena'],
    ['.insta-grade li', 'cena-var'], ['.faq-item', 'cena'], ['.pol-lista, .pol-painel', 'cena'], ['.contato-canais li, .form', 'cena'],
    ['.rod-topo > *, .mapa-linha > *, .rod-legal', 'cena'],
    ['.app-corpo .cena-app', 'cena'],
  ];
  let cenas = [];
  const coletaCenas = () => {
    if (reduz) { raiz.classList.add('sem-anim'); return; }
    cenas = [];
    CENAS.forEach(([sel, cls]) => $$(sel).forEach((el) => {
      if (el.closest('.capa, [hidden]')) return;
      el.classList.add(cls);
      const irmaos = [...el.parentElement.children].filter((x) => x.classList.contains(cls));
      cenas.push({ el, atraso: Math.min(irmaos.indexOf(el), 6) * 0.045 });
    }));
  };
  const posRolagem = [];
  let pedido = false, ultimoY = scrollY;
  raiz.dataset.rolagem = 'desce';
  const rola = () => {
    pedido = false;
    const vh = innerHeight, y = scrollY;
    if (Math.abs(y - ultimoY) > 2) { raiz.dataset.rolagem = y > ultimoY ? 'desce' : 'sobe'; ultimoY = y; }
    // lê tudo primeiro, escreve depois, para não forçar o layout a cada bloco
    const leituras = cenas.map(({ el, atraso }) => { const r = el.getBoundingClientRect(); return [el, r.top, r.bottom, atraso, r.width === 0 && r.height === 0]; });
    for (const [el, top, bottom, atraso, oculto] of leituras) {
      if (oculto) { el.style.setProperty('--p', 1); el.style.setProperty('--q', 1); continue; }
      const p = limita((vh * (1.02 - atraso) - top) / (vh * 0.3));
      const q = limita((bottom - vh * 0.02) / (vh * 0.28));
      el.style.setProperty('--p', (1 - (1 - p) ** 3).toFixed(3));
      el.style.setProperty('--q', (1 - (1 - q) ** 3).toFixed(3));
    }
    posRolagem.forEach((f) => f(y, vh));
  };
  const agenda = () => { if (!pedido) { pedido = true; requestAnimationFrame(rola); } };
  addEventListener('scroll', agenda, { passive: true });
  addEventListener('resize', agenda);
  addEventListener('toggle', agenda, true);
  if ('ResizeObserver' in window) new ResizeObserver(agenda).observe(document.body);

  // títulos, fotos em máscara e contadores ligam ao entrar e desligam ao sair por qualquer borda
  const contaAte = (el) => {
    const fim = +el.dataset.contaAte, ini = performance.now(), dur = 1500, mil = fim > 1900 && fim < 2100;
    const vai = (t) => {
      const k = limita((t - ini) / dur);
      const v = mil ? Math.round(fim - 40 * (1 - k) ** 3) : Math.round(fim * (1 - (1 - k) ** 3));
      el.textContent = mil ? String(v) : v.toLocaleString('pt-BR');
      if (k < 1 && el.isConnected) requestAnimationFrame(vai);
    };
    requestAnimationFrame(vai);
  };
  let io;
  const observaVisiveis = (onde = document) => {
    const alvos = $$('.tit, .mascara, [data-conta-ate], .capa-janela', onde);
    if (reduz || !('IntersectionObserver' in window)) { alvos.forEach((el) => el.classList.add('vis')); return; }
    io ||= new IntersectionObserver((ents) => ents.forEach((en) => {
      const el = en.target;
      if (en.isIntersecting) { el.classList.add('vis'); if (el.dataset.contaAte) contaAte(el); } else el.classList.remove('vis');
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    alvos.forEach((el) => io.observe(el));
  };
  addEventListener('cerne:pronto', () => setTimeout(() => { coletaCenas(); rola(); observaVisiveis(); }, raiz.classList.contains('chegando') ? 320 : 80), { once: true });

  // ===================== JANELAS: LEGAIS, FOTO AMPLIADA E TEXTOS =====================
  const abreJanela = (j) => { if (!j) return; if (typeof j.showModal === 'function') j.showModal(); else j.setAttribute('open', ''); };
  document.addEventListener('click', (e) => {
    const leg = e.target.closest('[data-legal]');
    if (leg) { e.preventDefault(); abreJanela($(`[data-jan-legal="${leg.dataset.legal}"]`)); return; }
    const amp = e.target.closest('[data-ampliar]');
    if (amp) {
      const j = $('[data-jan-foto]');
      $('[data-jf-img]', j).src = amp.dataset.ampliar;
      $('[data-jf-img]', j).alt = amp.dataset.leg || '';
      $('[data-jf-leg]', j).textContent = amp.dataset.leg || '';
      abreJanela(j);
      return;
    }
    if (e.target.closest('[data-fechar]')) { e.target.closest('dialog')?.close(); return; }
    // clique no fundo escuro fecha a janela
    if (e.target.matches('dialog.janela')) e.target.close();
  });

  // ===================== COOKIES =====================
  const cookies = $('#cookies');
  const mostraCookies = () => { if (!cookies) return; cookies.hidden = false; requestAnimationFrame(() => cookies.classList.add('mostra')); iguala(); };
  if (cookies && !Banco.le('cookies', null)) setTimeout(mostraCookies, raiz.classList.contains('intro') ? 2600 : 700);
  cookies?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ck]');
    if (!b) return;
    Banco.grava('cookies', { escolha: b.dataset.ck, data: new Date().toISOString() });
    cookies.classList.remove('mostra');
    setTimeout(() => { cookies.hidden = true; }, 400);
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-cookies]')) mostraCookies(); });

  // ===================== FORMULÁRIOS: máscara do telefone e contador =====================
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-mascara]')) {
      const d = t.value.replace(/\D/g, '').slice(0, 11);
      t.value = d.length > 10 ? d.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3') : d.replace(/^(\d{2})(\d{0,4})(\d{0,4}).*/, (m, a, b, c) => (b ? `(${a}) ${b}${c ? `-${c}` : ''}` : a));
    }
    if (t.matches('textarea[maxlength]')) { const c = t.closest('label')?.querySelector('[data-contador]'); if (c) c.textContent = `${t.value.length} de ${t.maxLength}`; }
  });
  // valida os campos obrigatórios e diz o que falta, sem depender do balão do navegador
  const valida = (form) => {
    const msg = $('[data-msg]', form);
    for (const c of $$('[required]', form)) {
      if (c.disabled) continue;
      const ok = c.type === 'checkbox' ? c.checked : c.type === 'radio' ? !!form.querySelector(`[name="${c.name}"]:checked`) : c.checkValidity() && c.value.trim() !== '';
      c.toggleAttribute('aria-invalid', !ok);
      if (!ok) {
        const rotulo = c.type === 'checkbox' ? 'aceite da Política de privacidade' : (c.closest('label, fieldset')?.querySelector('span, legend')?.textContent || 'campo').toLowerCase();
        if (msg) msg.textContent = `Confira o ${rotulo}.`;
        c.focus();
        return false;
      }
    }
    if (msg) msg.textContent = '';
    return true;
  };

  // ===================== UTILITÁRIOS DE DATA E SENHA =====================
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const dataBr = (iso) => { const [a, m, d] = String(iso).split('-'); return `${+d}/${+m}/${a}`; };
  const dataLonga = (iso) => { const [a, m, d] = String(iso).split('-'); return `${+d} de ${MESES[m - 1]} de ${a}`; };
  const chave = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  // senha nunca é guardada em texto: só o resumo SHA-256 com o e-mail como sal
  const resumo = async (email, senha) => {
    const bytes = new TextEncoder().encode(`${email.trim().toLowerCase()}|${senha}`);
    if (!crypto?.subtle) return btoa(unescape(encodeURIComponent(bytes.join(','))));
    const h = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
  };
  // IMC para adultos (OMS): faixa, posição na escala e texto explicativo
  const FAIXAS_IMC = [
    [18.5, 'Abaixo do peso', 'Pode indicar pouca reserva de energia. Converse com um médico ou nutricionista; o treino de força ajuda a ganhar massa com saúde.'],
    [25, 'Peso adequado', 'Dentro da faixa de referência para adultos. Força, fôlego e mobilidade continuam fazendo diferença para a saúde.'],
    [30, 'Sobrepeso', 'Um pouco acima da faixa de referência. O IMC não separa músculo de gordura: a avaliação física mostra o quadro completo.'],
    [35, 'Obesidade grau I', 'Acima da faixa de referência. Vale uma avaliação médica e um treino acompanhado, que começa no seu ritmo.'],
    [40, 'Obesidade grau II', 'Bem acima da faixa de referência. Procure orientação médica antes de começar e treine com acompanhamento.'],
    [Infinity, 'Obesidade grau III', 'Muito acima da faixa de referência. Comece com liberação médica e acompanhamento próximo do professor.'],
  ];
  const imc = (peso, alturaCm) => {
    const v = peso / ((alturaCm / 100) ** 2);
    const f = FAIXAS_IMC.find(([lim]) => v < lim);
    return { valor: v, texto: v.toFixed(1).replace('.', ','), classe: f[1], explica: f[2], pos: limita((v - 15) / 30) };
  };

  window.Cerne = {
    $, $$, D, P, R, Banco, config, temConfig, salvaConfig, configPadrao, dados, ativas, foto, wa, ctx, esc, copia, toast, iguala,
    reduz, fino, valida, abreJanela, ligaMagneticos, coletaCenas, observaVisiveis, rola: agenda, posRolagem, COLECOES,
    dataBr, dataLonga, chave, resumo, imc, limita,
  };
})();

/* ---------- tema claro ou escuro (cápsula na lateral e deitada no menu do celular) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '#F2EDE4' : '#0E0D0B';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema-ir]');
    if (!b || b.dataset.temaIr === raiz.dataset.tema) return;
    // o anel nasce quando o cerne chega ao outro lado
    document.querySelectorAll('.tema-capsula').forEach((c) => { c.classList.remove('tc-anel'); void c.offsetWidth; c.classList.add('tc-anel'); });
    raiz.classList.add('tema-anim');
    raiz.dataset.tema = b.dataset.temaIr;
    try { localStorage.setItem('cerne-tema', raiz.dataset.tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 900);
  });
  marca();
})();
