// Símbolo e ícones próprios do Florada: traço de 1.5, pontas arredondadas, sem biblioteca de ícones.
// Símbolo: a flor do ipê vista de frente, cinco pétalas em rosa com o miolo amarelo, levemente girada como se caísse.
// O WhatsApp e as redes são os mesmos desenhos próprios do Cerne Premium.

const svg = (d, extra = '') => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;

// pétala com a ponta levemente franzida, como a do ipê; gira em volta do centro (24, 24)
const PETALA = 'M24 24C18.6 19.6 17.2 10.8 21.2 6.4C22.4 7.6 23.2 7.8 24 6.8C24.8 7.8 25.6 7.6 26.8 6.4C30.8 10.8 29.4 19.6 24 24Z';
const flor = (cls = 'simbolo') => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><g transform="rotate(-14 24 24)">${[0, 72, 144, 216, 288].map((g) => `<path class="sb-petala" d="${PETALA}" transform="rotate(${g} 24 24)"/>`).join('')}<circle class="sb-miolo" cx="24" cy="24" r="4.6"/></g></svg>`;

const logo = (cls = '') => `<span class="logo-marca ${cls}">${flor()}<span class="logo-txt"><b>Florada</b><small>clube feminino</small></span></span>`;

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#FCEEF2"/><g transform="rotate(-14 24 24)">${[0, 72, 144, 216, 288].map((g) => `<path d="${PETALA}" fill="#D94F82" transform="rotate(${g} 24 24)"/>`).join('')}<circle cx="24" cy="24" r="4.6" fill="#F2C230"/></g></svg>`;

const I = {
  seta: svg('<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>'),
  sobe: svg('<path d="M7 17 17 7M9 7h8v8"/>'),
  esq: svg('<path d="M15 5.5 8.5 12l6.5 6.5"/>'),
  dir: svg('<path d="M9 5.5 15.5 12 9 18.5"/>'),
  baixo: svg('<path d="M6 9.5 12 15.5l6-6"/>'),
  menu: svg('<path d="M4 9h16M9 15h11"/>'),
  fechar: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  mais: svg('<path d="M12 5v14M5 12h14"/>'),
  check: svg('<path d="M5 12.5 10 17 19 7.5"/>'),
  pino: svg('<path d="M12 21s6.5-6.2 6.5-11.2a6.5 6.5 0 0 0-13 0C5.5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.4"/>'),
  rota: svg('<path d="M6 19V9a4 4 0 0 1 4-4h8M14.5 1.8 18 5l-3.5 3.2"/><circle cx="6" cy="20" r="1.2"/>'),
  relogio: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>'),
  folha: svg('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14Z"/><path d="M5 19 13 11"/>'),
  play: svg('<path d="M8 5.5v13l10-6.5Z"/>'),
  pausa: svg('<path d="M8.5 5.5v13M15.5 5.5v13"/>'),
  fone: svg('<path d="M7.5 3.5h-3a1 1 0 0 0-1 1.1A16.5 16.5 0 0 0 19.4 20.5a1 1 0 0 0 1.1-1v-3l-4.2-1.6-2 2a12 12 0 0 1-6.2-6.2l2-2Z"/>'),
  email: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'),
  whats: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.5-.3Z"/></svg>',
  insta: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
  facebook: svg('<path d="M14 20.5v-7h2.6l.4-3H14V8.7c0-.9.3-1.5 1.6-1.5H17V4.6a20 20 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.1H8.5v3h2.4v7"/>'),
};

module.exports = { I, flor, logo, favicon, PETALA };
