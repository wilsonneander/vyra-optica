// Botão de tema claro/escuro da consultoria e do planejamento: uma bússola entre o sol e a lua.
// A agulha aponta para o tema escolhido (deitada: sol à esquerda e lua à direita; com a classe tema-lado fica em pé) e chega com mola, oscilando até firmar no rumo, como uma bússola de verdade.
// Mesmo formato das outras peças de tema (tema-prumo.js, tema-balanca.js): o script do <head>, os desenhos
// do sol e da lua vêm do tema-balanca.js e os dois botões compactos do menu vêm do tema-prumo.js.
//
// Uso no build:
//   const T = require('../../_comum/tema-bussola');
//   T.bussola('tema-lado', 'claro')          → markup da bússola (computador e telas grandes)
//   T.compacto('claro')                      → dois botões compactos (menu do celular e do tablet)
//   T.head('chave-do-localStorage')          → <script> do <head>, aplica o tema salvo antes de pintar
//   T.js('chave', '#corClaro', '#corEscuro')  → script da troca (vai no fim do app.js)
//   T.css                                     → estilos (vão no fim do style.css); cores de --tema-cor, --tema-fundo e --tema-agulha
const { head, SOL, LUA } = require('./tema-balanca');
const { compacto } = require('./tema-prumo');

const bussola = (onde, padrao) => `<div class="tema-bussola ${onde}" role="group" aria-label="Tema do site">
  <button type="button" class="tbu-lado tbu-claro" data-tema-ir="claro" aria-label="Tema claro" aria-pressed="${padrao === 'claro'}">${SOL}</button>
  <span class="tbu-mostrador" aria-hidden="true"><i class="tbu-agulha"></i></span>
  <button type="button" class="tbu-lado tbu-escuro" data-tema-ir="escuro" aria-label="Tema escuro" aria-pressed="${padrao === 'escuro'}">${LUA}</button>
</div>`;

const js = (chave, corClaro, corEscuro) => `
/* ---------- tema claro ou escuro (bússola entre o sol e a lua) ---------- */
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
    // tocar no lado que já está escolhido só faz a agulha tremer e voltar ao rumo
    if (b.dataset.temaIr === raiz.dataset.tema) {
      const bu = b.closest('.tema-bussola');
      if (bu) { bu.classList.remove('tbu-treme'); void bu.offsetWidth; bu.classList.add('tbu-treme'); }
      return;
    }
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
/* ---------- seletor de tema: bússola entre o sol e a lua ---------- */
/* --tbu-ang é o rumo da agulha: -90deg aponta para o sol (esquerda), 90deg para a lua (direita) */
.tema-bussola { --tbu-ang: -90deg; position: relative; display: grid; grid-template-columns: 30px 46px 30px; align-items: center; justify-items: center; gap: 2px; padding: 8px 6px; flex: none; border-radius: 18px; background: var(--tema-fundo); box-shadow: 0 14px 30px -16px rgba(0,0,0,.5), 0 0 0 1px rgba(0,0,0,.06); }
[data-tema="escuro"] .tema-bussola { --tbu-ang: 90deg; }
/* na lateral fica em pé: sol em cima, lua embaixo, e a agulha aponta para cima ou para baixo */
.tema-bussola.tema-lado { grid-template-columns: 46px; grid-template-rows: 30px 46px 30px; padding: 6px; --tbu-ang: 0deg; }
[data-tema="escuro"] .tema-bussola.tema-lado { --tbu-ang: 180deg; }
.tbu-mostrador { position: relative; width: 46px; height: 46px; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--tema-cor) 55%, transparent);
  background: repeating-conic-gradient(from -1deg, color-mix(in srgb, var(--tema-cor) 45%, transparent) 0 2deg, transparent 2deg 30deg); }
.tbu-mostrador::after { content: ""; position: absolute; inset: 5px; border-radius: 50%; background: var(--tema-fundo); }
.tbu-agulha { position: absolute; left: 50%; top: 50%; z-index: 1; width: 8px; height: 34px; margin: -17px 0 0 -4px; rotate: var(--tbu-ang); transition: rotate 1.1s cubic-bezier(.3, 1.9, .4, 1);
  background: linear-gradient(var(--tema-agulha, var(--tema-cor)) 50%, var(--tema-cor) 50%); clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
.tbu-lado { display: grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 8px; background: none; color: var(--tema-cor); cursor: pointer; opacity: .45; transition: opacity .4s ease, scale .5s cubic-bezier(.3, 1.6, .45, 1); }
.tbu-lado svg { width: 19px; height: 19px; }
.tbu-lado[aria-pressed="true"] { opacity: 1; scale: 1.08; }
.tbu-lado:hover { opacity: 1; }
.tbu-lado:focus-visible { outline: 2px solid var(--tema-cor); outline-offset: 1px; }
@keyframes tbuTreme { 0%, 100% { rotate: var(--tbu-ang); } 20% { rotate: calc(var(--tbu-ang) + 28deg); } 45% { rotate: calc(var(--tbu-ang) - 18deg); } 70% { rotate: calc(var(--tbu-ang) + 8deg); } }
.tbu-treme .tbu-agulha { animation: tbuTreme 1s ease; }
/* versão compacta (menu do celular): dois botões do mesmo tamanho, igual à do tema-prumo.js */
.tema-compacto { display: inline-grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 12px; border: 1px solid color-mix(in srgb, var(--tema-cor) 18%, transparent); }
.tema-compacto button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 36px; padding: 0 12px; border: 0; border-radius: 8px; background: none; color: var(--tema-cor); font-size: 13.5px; font-weight: 500; opacity: .6; transition: background-color .3s, color .3s, opacity .3s; }
.tema-compacto svg { width: 17px; height: 17px; }
.tema-compacto button[aria-pressed="true"] { background: var(--tema-cor); color: var(--tema-fundo); opacity: 1; }
.tema-compacto button:focus-visible { outline: 2px solid var(--tema-cor); outline-offset: 2px; }
/* a página inteira troca de cor junto, sem piscar */
html.tema-anim *:not(.tema-bussola, .tema-bussola *),
html.tema-anim *:not(.tema-bussola, .tema-bussola *)::before,
html.tema-anim *:not(.tema-bussola, .tema-bussola *)::after { transition: background-color .6s ease, color .6s ease, border-color .6s ease, outline-color .6s ease, box-shadow .6s ease, fill .6s ease, stroke .6s ease !important; }
html.tema-anim body { transition: background-color .6s ease, color .6s ease !important; }
@media (prefers-reduced-motion: reduce) {
  .tbu-agulha, .tbu-lado { transition: none !important; animation: none !important; }
}
`;

module.exports = { bussola, compacto, head, js, css };
