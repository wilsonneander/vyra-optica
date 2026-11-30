// Botão de tema claro/escuro das academias (Arranque).
// Um rack de pé com uma barra: o sol em cima, a lua embaixo. A barra é levantada até o sol (subida rápida e trava
// no alto, como no arranque) ou descida até a lua (descida pesada, com um quique no fim). As cores da página
// passam de um tema para o outro.
//
// Uso no build:
//   const T = require('../../_comum/tema-arranque');
//   T.rack('tema-lado', 'claro')            → markup (classe extra de posição e tema padrão do modelo)
//   T.rack('tema-menu', 'claro', true)      → versão deitada e baixa, para o menu do celular (o quadrado corre de lado)
//   T.head('chave-do-localStorage')         → <script> do <head>, aplica o tema salvo antes de pintar
//   T.js('chave', '#corClaro', '#corEscuro') → script da troca (vai no fim do app.js)
//   T.css                                   → estilos (vão no fim do style.css); cores de --tema-cor, --tema-fundo e --tema-barra
// No HTML, <html data-tema="claro|escuro"> diz o tema padrão do modelo.

const SOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.8"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/></svg>';
const LUA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M15.4 4a8 8 0 1 0 4.8 11.4A6.6 6.6 0 0 1 15.4 4Z"/></svg>';

const rack = (onde, padrao, deitado = false) => `<div class="tema-rack ${onde}${deitado ? ' tr-deitado' : ''}" role="group" aria-label="Tema do site">
  <span class="tr-montante" aria-hidden="true"></span>
  <span class="tr-barra" aria-hidden="true"><i></i></span>
  <button type="button" class="tr-lado tr-claro" data-tema-ir="claro" aria-label="Tema claro" aria-pressed="${padrao === 'claro'}">${SOL}</button>
  <button type="button" class="tr-lado tr-escuro" data-tema-ir="escuro" aria-label="Tema escuro" aria-pressed="${padrao === 'escuro'}">${LUA}</button>
</div>`;

const head = (chave) => `<script>try{var t=new URLSearchParams(location.search).get("tema")||localStorage.getItem("${chave}");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t;}catch(e){}</script>`;

const js = (chave, corClaro, corEscuro) => `
/* ---------- tema claro ou escuro (rack com a barra na lateral e no menu do celular) ---------- */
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
    // clicar no lado em que a barra já está só faz a barra tremer, como peso no limite
    if (b.dataset.temaIr === raiz.dataset.tema) {
      const tr = b.closest('.tema-rack');
      tr.classList.remove('tr-treme'); void tr.offsetWidth; tr.classList.add('tr-treme');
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
/* ---------- seletor de tema: rack de pé, a barra sobe até o sol ou desce até a lua ---------- */
.tema-rack { --tr-l: 50px; --tr-a: 104px; position: relative; flex: none; width: var(--tr-l); height: var(--tr-a); border-radius: 6px; background: var(--tema-fundo); box-shadow: 0 14px 30px -16px rgba(0,0,0,.55), 0 0 0 1px rgba(127,127,127,.2); }
/* montante: o trilho do meio por onde a barra corre */
.tr-montante { position: absolute; left: 50%; top: 10px; bottom: 10px; width: 2px; margin-left: -1px; background: var(--tema-cor); opacity: .22; }
/* a barra: um quadrado no tema da vez e a barra atravessando, com as anilhas passando das bordas */
.tr-barra { position: absolute; left: 5px; top: 5px; width: calc(var(--tr-l) - 10px); height: calc(var(--tr-l) - 10px); border-radius: 4px; background: var(--tema-barra);
  transition: translate .55s cubic-bezier(.2, 1.5, .45, 1); }
.tr-barra::before { content: ""; position: absolute; left: -9px; right: -9px; top: 50%; height: 3px; margin-top: -1.5px; background: var(--tema-barra); }
.tr-barra i, .tr-barra i::after { position: absolute; top: 50%; width: 4px; height: 16px; margin-top: -8px; border-radius: 1px; background: var(--tema-barra); }
.tr-barra i { left: -12px; } .tr-barra i::after { content: ""; left: calc(var(--tr-l) + 10px); }
/* descer é mais pesado: a barra cai devagar e quica embaixo */
[data-tema="escuro"] .tr-barra { translate: 0 calc(var(--tr-a) - var(--tr-l)); transition-timing-function: cubic-bezier(.55, 0, .3, 1.35); transition-duration: .65s; }
.tr-lado { position: absolute; left: 0; z-index: 1; display: grid; place-items: center; width: var(--tr-l); height: var(--tr-l); padding: 0; border: 0; background: none; color: var(--tema-cor); cursor: pointer; opacity: .6; transition: color .35s ease, opacity .3s ease; }
.tr-claro { top: 0; } .tr-escuro { bottom: 0; }
.tr-lado svg { width: 19px; height: 19px; transition: rotate .6s cubic-bezier(.34, 1.45, .5, 1), scale .3s ease; }
.tr-lado[aria-pressed="true"] { color: #fff; opacity: 1; }
.tr-claro[aria-pressed="true"] svg { rotate: 90deg; }
.tr-escuro[aria-pressed="true"] svg { rotate: -18deg; }
.tr-lado:hover { opacity: 1; }
.tr-lado:hover svg { scale: 1.12; }
.tr-lado:focus-visible { outline: 2px solid var(--tema-cor); outline-offset: -4px; border-radius: 6px; }
/* deitado (menu do celular): sol à esquerda, lua à direita, o quadrado azul corre de lado, sem barra nem anilhas */
.tema-rack.tr-deitado { --tr-l: 84px; --tr-a: 42px; width: var(--tr-l); height: var(--tr-a); }
.tr-deitado .tr-montante, .tr-deitado .tr-barra::before, .tr-deitado .tr-barra i { display: none; }
.tr-deitado .tr-barra { left: 4px; top: 4px; width: calc(var(--tr-a) - 8px); height: calc(var(--tr-a) - 8px); }
[data-tema="escuro"] .tr-deitado .tr-barra { translate: calc(var(--tr-l) - var(--tr-a)) 0; }
.tr-deitado .tr-lado { top: 0; bottom: auto; width: var(--tr-a); height: var(--tr-a); }
.tr-deitado .tr-claro { left: 0; } .tr-deitado .tr-escuro { left: auto; right: 0; }
.tr-deitado .tr-lado svg { width: 17px; height: 17px; }
/* toque no lado em que a barra já está: a barra treme, como peso segurado no limite */
@keyframes trTreme { 0%, 100% { rotate: 0deg; } 25% { rotate: -4deg; } 50% { rotate: 3deg; } 75% { rotate: -2deg; } }
.tr-treme .tr-barra { animation: trTreme .45s ease; }
/* a página inteira troca de cor junto, sem piscar */
html.tema-anim *:not(.tema-rack, .tema-rack *),
html.tema-anim *:not(.tema-rack, .tema-rack *)::before,
html.tema-anim *:not(.tema-rack, .tema-rack *)::after { transition: background-color .6s ease, color .6s ease, border-color .6s ease, outline-color .6s ease, box-shadow .6s ease, fill .6s ease, stroke .6s ease !important; }
html.tema-anim body { transition: background-color .6s ease, color .6s ease !important; }
@media (prefers-reduced-motion: reduce) {
  .tr-barra, .tr-lado, .tr-lado svg { transition: none !important; animation: none !important; }
}
`;

module.exports = { rack, head, js, css, SOL, LUA };
