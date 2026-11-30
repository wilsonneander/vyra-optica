// Ícones próprios da Arranque Academia: traço 2.2, pontas arredondadas e diagonais no ângulo das pernas do A do símbolo.
// Nada de biblioteca de ícones. Todos usam currentColor.
const svg = (d) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// símbolo: o A de Arranque segura uma barra acima da cabeça, como no levantamento que dá nome à marca.
// As anilhas e a trave do A usam --simbolo-cor (azul elétrico); pernas e barra seguem a cor do texto.
const simbolo = (cls = '') => `<svg class="simbolo ${cls}" viewBox="0 0 48 48" aria-hidden="true">
  <rect x="1" y="8" width="46" height="3.6" fill="currentColor"/>
  <rect x="4" y="2.5" width="5.5" height="14.6" fill="var(--simbolo-cor, #1749FF)"/>
  <rect x="38.5" y="2.5" width="5.5" height="14.6" fill="var(--simbolo-cor, #1749FF)"/>
  <path d="M8.5 46.5 24 17.5l15.5 29" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="miter"/>
  <rect x="15.5" y="33" width="17" height="5" fill="var(--simbolo-cor, #1749FF)"/>
</svg>`;

// favicon e imagem de perfil: o símbolo branco sobre o quadrado azul
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="9" fill="#1749FF"/><g transform="translate(6 6) scale(.75)"><rect x="1" y="8" width="46" height="3.6" fill="#fff"/><rect x="4" y="2.5" width="5.5" height="14.6" fill="#0B0B0B"/><rect x="38.5" y="2.5" width="5.5" height="14.6" fill="#0B0B0B"/><path d="M8.5 46.5 24 17.5l15.5 29" fill="none" stroke="#fff" stroke-width="7"/><rect x="15.5" y="33" width="17" height="5" fill="#0B0B0B"/></g></svg>`;

const I = {
  // seta da marca: sobe na diagonal, no ângulo do A
  sobe: svg('<path d="M7 17 17 7M9 7h8v8"/>'),
  dir: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  esq: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  baixo: svg('<path d="m6 9 6 6 6-6"/>'),
  check: svg('<path d="m4.5 12.5 5 5L19.5 7"/>'),
  mais: svg('<path d="M12 5v14M5 12h14"/>'),
  fechar: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  pausa: svg('<path d="M9 6v12M15 6v12"/>'),
  play: svg('<path d="M8 5.5v13l10-6.5z"/>'),
  pino: svg('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>'),
  rota: svg('<path d="M5 19 19 5M19 5h-6.5M19 5v6.5"/><circle cx="5" cy="19" r="1.6"/>'),
  relogio: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  fone: svg('<path d="M6.2 3.8h3l1.5 4-2 1.3a10.5 10.5 0 0 0 6.2 6.2l1.3-2 4 1.5v3a1.8 1.8 0 0 1-1.9 1.8A16.5 16.5 0 0 1 4.4 5.7a1.8 1.8 0 0 1 1.8-1.9Z"/>'),
  email: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 7 8 6 8-6"/>'),
  aspas: '<svg class="ic aspas" viewBox="0 0 48 32" aria-hidden="true"><path d="M2 32 12 2h9L15 32zM25 32 35 2h9L38 32z" fill="currentColor"/></svg>',
  whats: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1l-.7.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z"/></svg>',
  insta: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>'),
  facebook: svg('<path d="M14 21v-7.5h2.6l.4-3H14V8.7c0-.9.3-1.5 1.5-1.5H17V4.6a20 20 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.1H8.4v3H11V21"/>'),
  linkedin: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M8 10.5V16M8 7.8v.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/>'),
};

module.exports = { I, simbolo, favicon };
