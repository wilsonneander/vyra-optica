// Botão de tema claro/escuro das academias.
// Uma barra de supino com uma anilha: o sol numa ponta, a lua na outra. A anilha rola pela barra até o tema
// escolhido (gira uma volta inteira no caminho) e assenta com uma mola. As cores da página passam de um tema para o outro.
//
// Uso no build:
//   const T = require('../../_comum/tema-anilha');
//   T.anilha('tema-lado', 'escuro')        → markup (classe extra de posição e tema padrão do modelo)
//   T.head('chave-do-localStorage')        → <script> do <head>, aplica o tema salvo antes de pintar
//   T.js('chave', '#corClaro', '#corEscuro') → script da troca (vai no fim do app.js)
//   T.css                                   → estilos (vão no fim do style.css); cores de --tema-cor, --tema-fundo e --tema-anilha
// No HTML, <html data-tema="claro|escuro"> diz o tema padrão do modelo.

const SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true"><circle cx="12" cy="12" r="3.8"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/></svg>';
const LUA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="miter" aria-hidden="true"><path d="M15.4 4a8 8 0 1 0 4.8 11.4A6.6 6.6 0 0 1 15.4 4Z"/></svg>';

const anilha = (onde, padrao) => `<div class="tema-anilha ${onde}" role="group" aria-label="Tema do site">
  <span class="ta-barra" aria-hidden="true"></span>
  <span class="ta-disco" aria-hidden="true"><i></i></span>
  <button type="button" class="ta-lado ta-claro" data-tema-ir="claro" aria-label="Tema claro" aria-pressed="${padrao === 'claro'}">${SOL}</button>
  <button type="button" class="ta-lado ta-escuro" data-tema-ir="escuro" aria-label="Tema escuro" aria-pressed="${padrao === 'escuro'}">${LUA}</button>
</div>`;

const head = (chave) => `<script>try{var t=new URLSearchParams(location.search).get("tema")||localStorage.getItem("${chave}");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t;}catch(e){}</script>`;

const js = (chave, corClaro, corEscuro) => `
/* ---------- tema claro ou escuro (anilha na lateral e no topo do celular) ---------- */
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
    if (!b) return;
    // clicar no lado em que a anilha já está só faz a anilha dar um tranco
    if (b.dataset.temaIr === raiz.dataset.tema) {
      const ta = b.closest('.tema-anilha');
      ta.classList.remove('ta-tranco'); void ta.offsetWidth; ta.classList.add('ta-tranco');
      return;
    }
    // tema-anim liga a passagem suave das cores só durante a troca
    raiz.classList.add('tema-anim');
    raiz.dataset.tema = b.dataset.temaIr;
    try { localStorage.setItem('${chave}', raiz.dataset.tema); } catch (err) { /* sem armazenamento, vale só nesta visita */ }
    marca();
    clearTimeout(fim);
    fim = setTimeout(() => raiz.classList.remove('tema-anim'), 800);
  });
  marca();
})();
`;

const css = `
/* ---------- seletor de tema: anilha que rola pela barra até o sol ou a lua ---------- */
.tema-anilha { --ta-l: 100px; --ta-a: 46px; --ta-d: 36px; position: relative; flex: none; width: var(--ta-l); height: var(--ta-a); border-radius: 12px; background: var(--tema-fundo); box-shadow: 0 14px 30px -16px rgba(0,0,0,.6), 0 0 0 1px rgba(127,127,127,.18); }
.ta-barra { position: absolute; left: 8px; right: 8px; top: 50%; height: 4px; margin-top: -2px; border-radius: 2px; background: var(--tema-cor); opacity: .35; }
.ta-barra::before, .ta-barra::after { content: ""; position: absolute; top: -5px; width: 4px; height: 14px; border-radius: 1px; background: var(--tema-cor); }
.ta-barra::before { left: 0; } .ta-barra::after { right: 0; }
/* a anilha: disco com o furo do meio e o aro, rola uma volta ao trocar de lado */
.ta-disco { position: absolute; top: calc((var(--ta-a) - var(--ta-d)) / 2); left: calc((var(--ta-a) - var(--ta-d)) / 2); width: var(--ta-d); height: var(--ta-d); border-radius: 50%; background: var(--tema-anilha);
  box-shadow: inset 0 0 0 3px rgba(0,0,0,.18), 0 6px 14px -6px rgba(0,0,0,.6); transition: translate .85s cubic-bezier(.34, 1.45, .5, 1), rotate .85s cubic-bezier(.34, 1.3, .5, 1); }
.ta-disco i { position: absolute; inset: 9px; border-radius: 50%; border: 2px solid rgba(0,0,0,.28); }
.ta-disco::after { content: ""; position: absolute; left: 50%; top: 3px; width: 2px; height: 6px; margin-left: -1px; background: rgba(0,0,0,.32); }
[data-tema="escuro"] .ta-disco { translate: calc(var(--ta-l) - var(--ta-a)) 0; rotate: 1turn; }
.ta-lado { position: absolute; top: 0; z-index: 1; display: grid; place-items: center; width: var(--ta-a); height: var(--ta-a); padding: 0; border: 0; background: none; color: var(--tema-cor); cursor: pointer; opacity: .6; transition: color .4s ease, opacity .3s ease; }
.ta-claro { left: 0; } .ta-escuro { right: 0; }
.ta-lado svg { width: 18px; height: 18px; transition: rotate .85s cubic-bezier(.34, 1.45, .5, 1); }
.ta-lado[aria-pressed="true"] { color: #000; opacity: 1; }
.ta-claro[aria-pressed="true"] svg { rotate: 90deg; }
.ta-escuro[aria-pressed="true"] svg { rotate: -18deg; }
.ta-lado:hover { opacity: 1; }
.ta-lado:focus-visible { outline: 2px solid var(--tema-cor); outline-offset: -3px; border-radius: 10px; }
/* toque no lado em que a anilha já está: um tranco curto, como anilha batendo na trava */
@keyframes taTranco { 0%, 100% { scale: 1; } 30% { scale: 1.12 .9; } 60% { scale: .96 1.04; } }
.ta-tranco .ta-disco { animation: taTranco .5s ease; }
/* a página inteira troca de cor junto, sem piscar */
html.tema-anim *:not(.tema-anilha, .tema-anilha *),
html.tema-anim *:not(.tema-anilha, .tema-anilha *)::before,
html.tema-anim *:not(.tema-anilha, .tema-anilha *)::after { transition: background-color .6s ease, color .6s ease, border-color .6s ease, outline-color .6s ease, box-shadow .6s ease, fill .6s ease, stroke .6s ease !important; }
html.tema-anim body { transition: background-color .6s ease, color .6s ease !important; }
@media (prefers-reduced-motion: reduce) {
  .ta-disco, .ta-lado, .ta-lado svg { transition: none !important; animation: none !important; }
}
`;

module.exports = { anilha, head, js, css, SOL, LUA };
