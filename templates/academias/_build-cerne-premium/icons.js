// Símbolo e ícones próprios da Cerne: traço de 1.5, pontas arredondadas, sem biblioteca de ícones.
// Símbolo: um anel aberto (o C de Cerne, como o corte de um tronco) com o cerne, uma cápsula âmbar, de pé no centro.

const svg = (d, extra = '') => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;

// cls permite variar o tamanho; a cápsula usa --acento para seguir a cor escolhida no painel
const simbolo = (cls = 'simbolo') => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><path d="M38.6 13.2A18 18 0 1 0 38.6 34.8" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><rect x="19.5" y="12" width="9" height="24" rx="4.5" fill="var(--acento, #D2833A)"/></svg>`;

const logo = (cls = '') => `<span class="logo-marca ${cls}">${simbolo()}<span class="logo-txt"><b>Cerne</b><small>clube de treino</small></span></span>`;

const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#0E0D0B"/><path d="M37 15A15 15 0 1 0 37 33" fill="none" stroke="#F2EDE4" stroke-width="4.4" stroke-linecap="round"/><rect x="20" y="14" width="8" height="20" rx="4" fill="#D2833A"/></svg>';

const I = {
  seta: svg('<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>'),
  sobe: svg('<path d="M7 17 17 7M9 7h8v8"/>'),
  esq: svg('<path d="M15 5.5 8.5 12l6.5 6.5"/>'),
  dir: svg('<path d="M9 5.5 15.5 12 9 18.5"/>'),
  cima: svg('<path d="M6 14.5 12 8.5l6 6"/>'),
  baixo: svg('<path d="M6 9.5 12 15.5l6-6"/>'),
  menu: svg('<path d="M4 8h16M8 16h12"/>'),
  fechar: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  mais: svg('<path d="M12 5v14M5 12h14"/>'),
  check: svg('<path d="M5 12.5 10 17 19 7.5"/>'),
  pino: svg('<path d="M12 21s6.5-6.2 6.5-11.2a6.5 6.5 0 0 0-13 0C5.5 14.8 12 21 12 21Z"/><rect x="10.4" y="7" width="3.2" height="6" rx="1.6"/>'),
  rota: svg('<path d="M6 19V9a4 4 0 0 1 4-4h8M14.5 1.8 18 5l-3.5 3.2"/><circle cx="6" cy="20" r="1.2"/>'),
  relogio: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>'),
  calendario: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  usuario: svg('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c1.2-4 4-5.8 7.5-5.8s6.3 1.8 7.5 5.8"/>'),
  cadeado: svg('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><rect x="11" y="14" width="2" height="3.4" rx="1"/>'),
  sair: svg('<path d="M14 4.5h4.5v15H14M10 8l-4 4 4 4M6 12h9"/>'),
  grafico: svg('<path d="M4 19.5h16M6 16l4-5 3.5 3L19 6.5"/>'),
  mensagem: svg('<path d="M4.5 5.5h15v10.5H11l-4.5 3.5V16h-2Z"/>'),
  balanca: svg('<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M8 9.5a5 5 0 0 1 8 0M12 9.5l1.5-1.8"/>'),
  regua: svg('<path d="M3.5 15.5 15.5 3.5l5 5-12 12Z"/><path d="M7.5 11.5l2 2M10.5 8.5l2 2M13.5 5.5l2 2"/>'),
  editar: svg('<path d="M4.5 19.5h4l10-10-4-4-10 10Z"/><path d="M12.5 7.5l4 4"/>'),
  lixo: svg('<path d="M5 7h14M10 4.5h4M7 7l1 12.5h8L17 7"/>'),
  olho: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>'),
  imagem: svg('<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="m3.5 16 5-4.5 4 3.5 3-2.5 5 4"/><circle cx="15.5" cy="9.5" r="1.4"/>'),
  arrasta: svg('<path d="M8 5.5 3.5 12 8 18.5M16 5.5l4.5 6.5-4.5 6.5"/>'),
  fone: svg('<path d="M7.5 3.5h-3a1 1 0 0 0-1 1.1A16.5 16.5 0 0 0 19.4 20.5a1 1 0 0 0 1.1-1v-3l-4.2-1.6-2 2a12 12 0 0 1-6.2-6.2l2-2Z"/>'),
  email: svg('<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>'),
  whats: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.8l5.1-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.2-.2-.5-.3Z"/></svg>',
  insta: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
  facebook: svg('<path d="M14 20.5v-7h2.6l.4-3H14V8.7c0-.9.3-1.5 1.6-1.5H17V4.6a20 20 0 0 0-2.3-.1c-2.3 0-3.8 1.4-3.8 3.9v2.1H8.5v3h2.4v7"/>'),
  linkedin: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8 10.5v6M8 7.6v.1M11.5 16.5v-6M11.5 13a2.5 2.5 0 0 1 5 0v3.5"/>'),
  // nota dos depoimentos: losango cheio (marca própria, não estrela)
  nota: '<svg class="ic-nota" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .8 11.2 6 6 11.2.8 6Z" fill="currentColor"/></svg>',
  aspas: '<svg class="ic-aspas" viewBox="0 0 40 32" aria-hidden="true"><path fill="currentColor" d="M0 32V19C0 8.5 5.2 2.2 15.4 0l1.8 4.2C11.4 6 8.6 9.7 8.4 15H16v17Zm22.8 0V19c0-10.5 5.2-16.8 15.4-19L40 4.2C34.2 6 31.4 9.7 31.2 15h7.6v17Z"/></svg>',
};

module.exports = { I, simbolo, logo, favicon };
