// Ícones próprios do Cotavia Premium: traço de 1,7 com pontas redondas e curvas soltas, como as linhas de um mapa topográfico.
// Nada de biblioteca de ícones. Todos usam currentColor.
const svg = (d, extra = '') => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;

// emblema: três curvas de nível que se fecham para o alto e o marco do cume (o triângulo) no topo.
// No carregando as curvas se desenham de fora para dentro; na cortina e na 404 o marco pisca.
const emblema = (cls = '') => `<svg class="emblema ${cls}" viewBox="0 0 48 40" fill="none" aria-hidden="true">
  <path class="em-c1" d="M3 36.5C6 25 12.5 17.5 21 15.5c8.5-2 17 2.5 21.5 9.5 1.8 2.8 2.8 6.2 3 11.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
  <path class="em-c2" d="M11 36.5c2-7.5 6.5-12.5 12.5-13.3 6.2-.8 11.5 3.5 13 13.3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
  <path class="em-c3" d="M19.5 36.5c.9-4 2.8-6.2 5-6.4 2.4-.2 4.2 2.2 5 6.4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
  <path class="em-marco" d="M24 2.5l5.2 8.6H18.8Z" fill="var(--em-marco, currentColor)"/>
</svg>`;

// separador da faixa corrida: um marco pequeno (no lugar de bolinha ou ponto médio)
const marco = '<svg class="marco-sep" viewBox="0 0 14 12" aria-hidden="true"><path d="M7 0l7 12H0Z" fill="currentColor"/></svg>';

const I = {
  dir: svg('<path d="M4 12h15M13.5 6.5L19 12l-5.5 5.5"/>'),
  esq: svg('<path d="M20 12H5M10.5 6.5L5 12l5.5 5.5"/>'),
  diag: svg('<path d="M7 17L17 7M9.5 7H17v7.5"/>'),
  baixo: svg('<path d="M6 9.5l6 6 6-6"/>'),
  mais: svg('<path d="M12 5v14M5 12h14"/>'),
  fechar: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  pino: svg('<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z"/><path d="M9.5 10.5c.6-1.6 1.5-2.4 2.5-2.4s1.9.8 2.5 2.4"/>'),
  rota: svg('<path d="M5 20c0-4 3-5 6-6s5-2.5 5-6"/><path d="M13.5 6.5L16 4l2.5 2.5"/><circle cx="5" cy="20" r=".6"/>'),
  fone: svg('<path d="M8 3.5H5.8A1.8 1.8 0 0 0 4 5.4C4.6 13.3 10.7 19.4 18.6 20a1.8 1.8 0 0 0 1.9-1.8V16l-4-1.6-2 2a11 11 0 0 1-5.1-5.1l2-2Z"/>'),
  email: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/>'),
  relogio: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  video: svg('<rect x="3.5" y="6.5" width="12" height="11" rx="2.5"/><path d="M15.5 10.5l5-3v9l-5-3"/>'),
  predio: svg('<path d="M4 20.5h16M6.5 20.5V5.5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15M15.5 10H18a1.5 1.5 0 0 1 1.5 1.5v9M10 8h1M10 11.5h1M10 15h1"/>'),
  doc: svg('<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8Z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h4"/>'),
  cadeado: svg('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2.5"/>'),
  calendario: svg('<rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3.5V7M16 3.5V7"/>'),
  carteira: svg('<path d="M4 7.5a2 2 0 0 1 2-2h11.5v3"/><rect x="4" y="8.5" width="16.5" height="11" rx="2.5"/><path d="M16 14h.01"/>'),
  escudo: svg('<path d="M4.5 12c0-4 3.3-7.5 7.5-7.5s7.5 3.5 7.5 7.5-3.3 7.5-7.5 7.5"/><path d="M12 19.5c-2.5 0-4-1.6-4-3.8S9.5 12 12 12s4-1.5 4-3.7"/>'),
  curvas: svg('<path d="M3 18c2.5-6 6-9 9-9s6.5 3 9 9"/><path d="M7 18c1.5-3.5 3.2-5 5-5s3.5 1.5 5 5"/><path d="M12 3.5l2 3h-4Z"/>'),
  insta: svg('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2h.01"/>'),
  linkedin: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 10.5v5M8.5 8h.01M12 15.5v-5M12 13c0-1.7 1-2.6 2.2-2.6s1.8.8 1.8 2.3v2.8"/>'),
  aspas: '<svg class="ic" viewBox="0 0 32 24" fill="currentColor" aria-hidden="true"><path d="M0 24V14C0 6 4 1.5 11 0l1.5 3.5C8.5 5 7 7.5 7 11h5.5v13Zm18 0V14c0-8 4-12.5 11-14l1.5 3.5C26.5 5 25 7.5 25 11h5.5v13Z"/></svg>',
  // WhatsApp desenhado para o build: balão com o fone dentro
  whats: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 19.8l1.1-4A8.3 8.3 0 1 1 8.6 19Z"/><path d="M9.3 8.2c.3-.4.9-.5 1.2-.1l.8 1.4c.2.3.1.7-.1 1l-.5.5a5.6 5.6 0 0 0 2.4 2.4l.5-.5c.3-.2.7-.3 1-.1l1.4.8c.4.3.3.9-.1 1.2-.7.6-1.6.8-2.5.4a8.3 8.3 0 0 1-4.5-4.5c-.4-.9-.2-1.8.4-2.5Z"/></svg>',
};

module.exports = { I, emblema, marco };
