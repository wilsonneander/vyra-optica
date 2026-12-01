// Tema claro/escuro, comum aos três modelos da THD (Blocos, Órbita e Fibra).
// Mesma pílula de sol e lua dos provedores Vyra (templates/_comum/tema-pilula.js): o marcador
// laranja desliza entre os dois e amassa como gota, e as cores da página passam de um tema para o outro.
// O site abre sempre no tema original da marca. A escolha fica salva em localStorage 'thd-tema',
// e ?tema=escuro ou ?tema=claro no link também vale. O script vai no <head> (sem piscar).
//
// Onde fica: no computador, a pílula fica fixa na lateral direita (lado, logo depois do <body>, fora
// dos cabeçalhos, que têm backdrop-filter e prenderiam o position: fixed). No celular ela sai da
// lateral e aparece deitada no rodapé do menu (themeMenu). themeCss recebe a media query em que o
// botão de menu aparece.
const T = require('../../_comum/tema-pilula');
const CHAVE = 'thd-tema';

const head = T.head(CHAVE);
const lado = T.pilula('tema-lado', 'claro');
const themeMenu = () => `<div class="tema-menu">${T.pilula('deitada', 'claro')}</div>`;

// mq: a media query em que a nav some e o botão de menu aparece.
function themeCss(mq) {
  return `
/* ---------- tema claro/escuro (gerado por _build/theme.js) ---------- */
html{--tema-cor:#FE5710;--tema-halo:rgba(254,87,16,.22)}
html[data-tema="escuro"]{color-scheme:dark}
${T.css}
.tema-lado{position:fixed;right:16px;top:50%;z-index:70;transform:translateY(-50%)}
.tema-menu{display:flex;margin-top:6px}
@media ${mq}{.tema-pilula.tema-lado{display:none}}
/* mapa do rodapé (mapa-css.js, comum aos três): ruas em tom escuro e cartão escuro */
html[data-tema="escuro"] .mapc{background:#0B1A36}
html[data-tema="escuro"] .mapc .map-img{filter:invert(.9) hue-rotate(180deg) saturate(.55) brightness(.92) contrast(.95)}
html[data-tema="escuro"] .mapc .map-info{background:var(--surface);color:var(--text)}
html[data-tema="escuro"] .mapc .map-info b{color:var(--ink)}
html[data-tema="escuro"] .mapc .map-info span{color:var(--muted)}
html[data-tema="escuro"] .mapc .map-pin b{color:var(--orange);text-shadow:0 0 4px #07152F,0 0 4px #07152F,0 0 2px #07152F}
html[data-tema="escuro"] .mapc .mbtns a.sq{background:rgba(254,87,16,.16);color:var(--orange)}
html[data-tema="escuro"] .mapc .map-attr{background:rgba(7,21,47,.75);color:var(--muted)}
`;
}

// Liga a pílula e avisa os scripts pelo evento 'thd:tema' (para quem desenha em canvas trocar a paleta).
const themeJs = `// THD · tema claro/escuro
${T.js(CHAVE, '#021430', '#021430')}
(function () {
  var root = document.documentElement;
  new MutationObserver(function () {
    document.dispatchEvent(new CustomEvent('thd:tema', { detail: { dark: root.dataset.tema === 'escuro' } }));
  }).observe(root, { attributes: true, attributeFilter: ['data-tema'] });
})();
`;

module.exports = { head, lado, themeMenu, themeCss, themeJs };
