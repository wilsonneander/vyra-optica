// Botão de tema claro/escuro da Cerne (academias, Cerne Premium).
// Uma cápsula de pé, como o miolo do símbolo da marca: o cerne âmbar corre por dentro até o sol ou até a lua,
// esticando no caminho e soltando um anel (como os anéis do tronco) quando chega. As cores da página passam de um
// tema para o outro.
//
// Uso no build:
//   const T = require('../../_comum/tema-cerne');
//   T.capsula('tema-lado', 'escuro')           → markup (classe extra de posição e tema padrão do modelo)
//   T.capsula('tema-menu', 'escuro', true)     → versão deitada, para o menu do celular
//   T.head('chave-do-localStorage')            → <script> do <head>, aplica o tema salvo antes de pintar
//   T.js('chave', '#corClaro', '#corEscuro')    → script da troca (vai no fim do JavaScript da página)
//   T.css                                      → estilos; cores em --tema-fundo, --tema-borda, --tema-icone e --tema-cerne
// No HTML, <html data-tema="claro|escuro"> diz o tema padrão do modelo.

const SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/></svg>';
const LUA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M15.2 3.6a8.4 8.4 0 1 0 5.2 12A6.8 6.8 0 0 1 15.2 3.6Z"/></svg>';

const capsula = (onde, padrao, deitada = false) => `<div class="tema-capsula ${onde}${deitada ? ' tc-deitada' : ''}" role="group" aria-label="Tema do site">
  <i class="tc-cerne" aria-hidden="true"></i>
  <button type="button" class="tc-lado" data-tema-ir="claro" aria-label="Tema claro" aria-pressed="${padrao === 'claro'}">${SOL}</button>
  <button type="button" class="tc-lado" data-tema-ir="escuro" aria-label="Tema escuro" aria-pressed="${padrao === 'escuro'}">${LUA}</button>
</div>`;

const head = (chave) => `<script>try{var t=new URLSearchParams(location.search).get("tema")||localStorage.getItem("${chave}");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t;}catch(e){}</script>`;

const js = (chave, corClaro, corEscuro) => `
/* ---------- tema claro ou escuro (cápsula na lateral e deitada no menu do celular) ---------- */
(() => {
  const raiz = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  let fim;
  const marca = () => {
    document.querySelectorAll('[data-tema-ir]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.temaIr === raiz.dataset.tema)));
    if (meta) meta.content = raiz.dataset.tema === 'claro' ? '${corClaro}' : '${corEscuro}';
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema-ir]');
    if (!b || b.dataset.temaIr === raiz.dataset.tema) return;
    // o anel nasce quando o cerne chega ao outro lado
    document.querySelectorAll('.tema-capsula').forEach((c) => { c.classList.remove('tc-anel'); void c.offsetWidth; c.classList.add('tc-anel'); });
    raiz.classList.add('tema-anim');
    raiz.dataset.tema = b.dataset.temaIr;
    try { localStorage.setItem('${chave}', raiz.dataset.tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 900);
  });
  marca();
})();
`;

const css = `
/* ---------- seletor de tema: cápsula com o cerne que corre entre o sol e a lua ---------- */
.tema-capsula { --tc-l: 46px; --tc-a: 104px; --tc-c: 34px; position: relative; flex: none; display: grid; grid-template-rows: 1fr 1fr; width: var(--tc-l); height: var(--tc-a); padding: 6px; border-radius: calc(var(--tc-l) / 2); background: var(--tema-fundo); box-shadow: inset 0 0 0 1px var(--tema-borda), 0 18px 40px -22px rgba(0,0,0,.6); }
.tc-lado { position: relative; z-index: 1; display: grid; place-items: center; border: 0; padding: 0; background: none; color: var(--tema-icone); cursor: pointer; transition: color .45s; }
.tc-lado svg { width: 18px; height: 18px; }
.tc-lado[aria-pressed="true"] { color: #140C04; }
.tc-lado:focus-visible { outline: 2px solid var(--tema-cerne); outline-offset: 2px; border-radius: 50%; }
.tc-cerne { position: absolute; left: 6px; right: 6px; top: 6px; height: var(--tc-c); border-radius: calc(var(--tc-c) / 2); background: var(--tema-cerne); transition: top .55s cubic-bezier(.7,0,.25,1), height .55s cubic-bezier(.7,0,.25,1); }
[data-tema="escuro"] .tc-cerne { top: calc(var(--tc-a) - var(--tc-c) - 6px); }
.tema-anim .tc-cerne { animation: tc-estica .55s cubic-bezier(.7,0,.25,1); }
@keyframes tc-estica { 50% { height: calc(var(--tc-a) - 12px); top: 6px; } }
.tema-capsula::after { content: ""; position: absolute; left: 50%; top: 50%; width: var(--tc-l); height: var(--tc-l); margin: calc(var(--tc-l) / -2) 0 0 calc(var(--tc-l) / -2); border-radius: 50%; border: 1px solid var(--tema-cerne); opacity: 0; pointer-events: none; }
.tc-anel::after { animation: tc-anel .9s .45s ease-out; }
[data-tema="claro"] .tema-capsula::after { top: 26%; } [data-tema="escuro"] .tema-capsula::after { top: 74%; }
@keyframes tc-anel { 0% { opacity: .9; scale: .4; } 100% { opacity: 0; scale: 1.9; } }
.tc-deitada { --tc-l: 96px; --tc-a: 44px; --tc-c: 40px; grid-template-rows: none; grid-template-columns: 1fr 1fr; width: var(--tc-l); height: var(--tc-a); border-radius: 22px; }
.tc-deitada .tc-cerne { top: 6px; bottom: 6px; height: auto; left: 6px; right: auto; width: var(--tc-c); border-radius: 16px; transition: left .55s cubic-bezier(.7,0,.25,1), width .55s cubic-bezier(.7,0,.25,1); }
[data-tema="escuro"] .tc-deitada .tc-cerne { top: 6px; left: calc(var(--tc-l) - var(--tc-c) - 6px); }
.tema-anim .tc-deitada .tc-cerne { animation: tc-estica-lado .55s cubic-bezier(.7,0,.25,1); }
@keyframes tc-estica-lado { 50% { width: calc(var(--tc-l) - 12px); left: 6px; } }
.tc-deitada::after { display: none; }
html.tema-anim, html.tema-anim body, html.tema-anim body *:not(.tc-cerne) { transition: background-color .7s ease, color .7s ease, border-color .7s ease, fill .7s ease, stroke .7s ease !important; }
@media (prefers-reduced-motion: reduce) { .tc-cerne, .tc-lado { transition: none; } .tema-anim .tc-cerne, .tc-anel::after { animation: none; } html.tema-anim, html.tema-anim body, html.tema-anim body * { transition: none !important; } }
`;

module.exports = { capsula, head, js, css };
