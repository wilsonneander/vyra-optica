// Botão de tema claro/escuro do Florada (academias, Florada Premium).
// Uma haste com uma flor de ipê: no claro, a flor fica aberta junto do sol; no escuro, desce pela haste até a lua e se
// fecha em botão. As pétalas giram enquanto a flor viaja. No menu do celular, a haste fica deitada.
//
// Uso no build:
//   const T = require('../../_comum/tema-florada');
//   T.capsula('tema-lado', 'claro')            → markup (classe extra de posição e tema padrão do modelo)
//   T.capsula('tema-menu', 'claro', true)      → versão deitada, para o menu do celular
//   T.head('chave-do-localStorage')            → <script> do <head>, aplica o tema salvo antes de pintar
//   T.js('chave', '#corClaro', '#corEscuro')    → script da troca (vai no fim do JavaScript da página)
//   T.css                                      → estilos; cores em --tema-fundo, --tema-borda, --tema-icone, --tema-petala e --tema-miolo
// No HTML, <html data-tema="claro|escuro"> diz o tema padrão do modelo.

const SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.6"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M5.8 18.2l1.5-1.5M16.7 7.3l1.5-1.5"/></svg>';
const LUA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M15.4 4a8 8 0 1 0 4.6 11.6A6.6 6.6 0 0 1 15.4 4Z"/></svg>';
// cinco pétalas em volta do miolo; cada pétala gira a partir do centro
const FLOR = `<svg class="tf-flor" viewBox="0 0 40 40" aria-hidden="true">${[0, 72, 144, 216, 288].map((g) => `<path class="tf-petala" style="--g:${g}deg" d="M20 20C15.6 15.4 15.8 7.6 20 4.4C24.2 7.6 24.4 15.4 20 20Z"/>`).join('')}<circle class="tf-miolo" cx="20" cy="20" r="3.6"/></svg>`;

const capsula = (onde, padrao, deitada = false) => `<div class="tema-florada ${onde}${deitada ? ' tf-deitada' : ''}" role="group" aria-label="Tema do site">
  <span class="tf-haste" aria-hidden="true">${FLOR}</span>
  <button type="button" class="tf-lado" data-tema-ir="claro" aria-label="Tema claro" aria-pressed="${padrao === 'claro'}">${SOL}</button>
  <button type="button" class="tf-lado" data-tema-ir="escuro" aria-label="Tema escuro" aria-pressed="${padrao === 'escuro'}">${LUA}</button>
</div>`;

const head = (chave) => `<script>try{var t=new URLSearchParams(location.search).get("tema")||localStorage.getItem("${chave}");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t;}catch(e){}</script>`;

const js = (chave, corClaro, corEscuro) => `
/* ---------- tema claro ou escuro (haste com a flor na lateral e deitada no menu do celular) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '${corClaro}' : '${corEscuro}';
  };
  const troca = (tema) => {
    raiz.dataset.tema = tema;
    try { localStorage.setItem('${chave}', tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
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
        { clipPath: [\`circle(0px at \${x}px \${y}px)\`, \`circle(\${raio}px at \${x}px \${y}px)\`] },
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
`;

const css = `
/* ---------- seletor de tema: uma haste com a flor de ipê que abre no sol e fecha na lua ---------- */
.tema-florada { --tf-l: 44px; --tf-a: 112px; --tf-c: 36px; --tf-p: 4px; position: relative; flex: none; width: var(--tf-l); height: var(--tf-a); border-radius: 22px; background: var(--tema-fundo); box-shadow: inset 0 0 0 1px var(--tema-borda), 0 14px 30px -20px rgba(74, 18, 46, .6); backdrop-filter: blur(12px); }
/* a haste: uma linha fina com uma folha no meio */
.tf-haste { position: absolute; inset: 0; pointer-events: none; }
.tf-haste::before { content: ""; position: absolute; left: 50%; top: 14px; bottom: 14px; width: 1.5px; margin-left: -.75px; background: var(--tema-icone); opacity: .35; }
.tf-haste::after { content: ""; position: absolute; left: 50%; top: 50%; width: 9px; height: 5px; margin: -6px 0 0 1px; border-radius: 0 9px 0 9px; background: var(--tema-icone); opacity: .35; }
.tf-lado { position: absolute; z-index: 1; left: var(--tf-p); width: var(--tf-c); height: var(--tf-c); display: grid; place-items: center; border: 0; padding: 0; border-radius: 50%; background: none; color: var(--tema-icone); cursor: pointer; transition: color .45s, scale .35s cubic-bezier(.34, 1.56, .64, 1); }
.tf-lado[data-tema-ir="claro"] { top: var(--tf-p); }
.tf-lado[data-tema-ir="escuro"] { bottom: var(--tf-p); }
.tf-lado svg { width: 15px; height: 15px; }
.tf-lado[aria-pressed="true"] { opacity: 0; cursor: default; }
.tf-lado[aria-pressed="false"]:hover { scale: 1.18; }
.tf-lado:focus-visible { outline: 2px solid var(--tema-petala); outline-offset: 2px; }
/* a flor: aberta e rosa no claro; no escuro, desce e fecha em botão */
.tf-flor { position: absolute; left: var(--tf-p); top: var(--tf-p); width: var(--tf-c); height: var(--tf-c); overflow: visible; transition: top .8s cubic-bezier(.5, 1.5, .4, 1), left .8s cubic-bezier(.5, 1.5, .4, 1), rotate .9s cubic-bezier(.6, 0, .25, 1), scale .5s cubic-bezier(.34, 1.56, .64, 1); }
.tema-florada:hover .tf-flor { scale: 1.14; }
/* a troca de tema por View Transitions: só o círculo do tema novo se move, sem o esmaecer padrão */
::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
::view-transition-old(root) { z-index: 1; }
::view-transition-new(root) { z-index: 2; }
.tf-petala { fill: var(--tema-petala); transform-origin: 20px 20px; rotate: var(--g); scale: 1; transition: scale .5s .15s cubic-bezier(.34, 1.4, .64, 1), rotate .7s cubic-bezier(.6, 0, .25, 1), fill .5s; }
.tf-miolo { fill: var(--tema-miolo); transition: r .5s .15s; }
[data-tema="escuro"] .tf-flor { top: calc(var(--tf-a) - var(--tf-c) - var(--tf-p)); rotate: 144deg; }
[data-tema="escuro"] .tf-petala { scale: .52 .78; rotate: calc(var(--g) * .25); }
[data-tema="escuro"] .tf-miolo { r: 2.4px; }
/* deitada, para o menu do celular */
.tf-deitada { --tf-l: 112px; --tf-a: 44px; width: var(--tf-l); height: var(--tf-a); }
.tf-deitada .tf-haste::before { left: 14px; right: 14px; top: 50%; bottom: auto; width: auto; height: 1.5px; margin: -.75px 0 0; }
.tf-deitada .tf-haste::after { margin: 1px 0 0 -4px; }
.tf-deitada .tf-lado { top: var(--tf-p); bottom: auto; }
.tf-deitada .tf-lado[data-tema-ir="claro"] { left: var(--tf-p); }
.tf-deitada .tf-lado[data-tema-ir="escuro"] { left: auto; right: var(--tf-p); }

[data-tema="escuro"] .tf-deitada .tf-flor { top: var(--tf-p); left: calc(var(--tf-l) - var(--tf-c) - var(--tf-p)); }
@media (prefers-reduced-motion: reduce) { .tf-flor, .tf-petala, .tf-miolo, .tf-lado { transition: none; } }
`;

module.exports = { capsula, head, js, css };
