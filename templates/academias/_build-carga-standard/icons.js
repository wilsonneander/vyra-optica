// Ícones próprios da Carga Academia: traço 2, pontas retas e cantos vivos, como a anilha do símbolo.
// Nada de biblioteca de ícones. Todos usam currentColor.
const svg = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${d}</svg>`;

// símbolo: a anilha aberta forma o C de Carga, e a barra sai pela abertura
// (cor do aro em --simbolo-aro; a barra e o furo seguem a cor do texto)
const simbolo = (cls = '') => `<svg class="simbolo ${cls}" viewBox="0 0 48 48" aria-hidden="true">
  <path class="sb-aro" d="M37.8 12.4A18 18 0 1 0 37.8 35.6" fill="none" stroke="var(--simbolo-aro, #A0E74B)" stroke-width="9"/>
  <rect class="sb-barra" x="22" y="21.5" width="26" height="5" fill="currentColor"/>
  <rect class="sb-trava" x="38" y="17" width="4" height="14" fill="currentColor"/>
  <circle cx="24" cy="24" r="5.5" fill="currentColor"/>
</svg>`;

// favicon e imagem de perfil: o símbolo sobre quadrado preto
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#000"/><g transform="translate(4 4) scale(.84)"><path d="M37.8 12.4A18 18 0 1 0 37.8 35.6" fill="none" stroke="#A0E74B" stroke-width="9"/><rect x="22" y="21.5" width="26" height="5" fill="#fff"/><rect x="38" y="17" width="4" height="14" fill="#fff"/><circle cx="24" cy="24" r="5.5" fill="#fff"/></g></svg>`;

// anilha pequena, usada como separador na faixa corrida (no lugar de bolinha ou estrela)
const anilha = '<svg class="ic anilha" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="12" cy="12" r="2.4" fill="currentColor"/></svg>';

const I = {
  dir: svg('<path d="M4 12h15M13 6l6 6-6 6"/>'),
  esq: svg('<path d="M20 12H5M11 6l-6 6 6 6"/>'),
  baixo: svg('<path d="M6 9l6 6 6-6"/>'),
  mais: svg('<path d="M12 5v14M5 12h14"/>'),
  fechar: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  pino: svg('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><path d="M12 8v4"/>'),
  rota: svg('<path d="M5 20v-6h9V6"/><path d="M10 10l4-4 4 4"/>'),
  fone: svg('<path d="M7.6 3.5 5 4.3a1.8 1.8 0 0 0-1.2 2c1.1 7 6.9 12.8 13.9 13.9a1.8 1.8 0 0 0 2-1.2l.8-2.6-4-2.2-2 2a11 11 0 0 1-5.6-5.6l2-2Z"/>'),
  email: svg('<path d="M3.5 5.5h17v13h-17z"/><path d="M4 6.5l8 6 8-6"/>'),
  relogio: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5h4"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  insta: svg('<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="12" cy="12" r="3.6"/><path d="M17 7h.01"/>'),
  facebook: svg('<path d="M14 21v-8h3l.5-3.5H14V7.8c0-1 .4-1.8 1.9-1.8h1.7V3a20 20 0 0 0-2.6-.2c-2.6 0-4.3 1.6-4.3 4.5v2.2H8V13h2.7v8"/>'),
  linkedin: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 10.5v5M8.5 8h.01M12 15.5v-5M12 13c0-1.7 1-2.6 2.2-2.6s1.8.8 1.8 2.3v2.8"/>'),
  aspas: '<svg class="ic" viewBox="0 0 32 24" fill="currentColor" aria-hidden="true"><path d="M0 24V13L7 0h6L8 11h5v13Zm18 0V13l7-13h6l-5 11h5v13Z"/></svg>',
  // WhatsApp desenhado para o build: balão com o fone dentro
  whats: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 19.8l1.1-4A8.3 8.3 0 1 1 8.6 19Z"/><path d="M9.3 8.2c.3-.4.9-.5 1.2-.1l.8 1.4c.2.3.1.7-.1 1l-.5.5a5.6 5.6 0 0 0 2.4 2.4l.5-.5c.3-.2.7-.3 1-.1l1.4.8c.4.3.3.9-.1 1.2-.7.6-1.6.8-2.5.4a8.3 8.3 0 0 1-4.5-4.5c-.4-.9-.2-1.8.4-2.5Z"/></svg>',
};

module.exports = { I, simbolo, favicon, anilha };
