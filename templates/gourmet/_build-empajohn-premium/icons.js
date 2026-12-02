// Ícones próprios do Empajohn: traço grosso e arredondado, como o desenho do mascote.
const ico = (d) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

// empada vista de cima: massa dourada com a borda beliscada e o fecho em treliça
const empada = (r = 46) => {
  const dentes = Array.from({ length: 22 }, (_, k) => {
    const a = (k / 22) * Math.PI * 2;
    return `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${(r * 0.13).toFixed(1)}"/>`;
  }).join('');
  return `<g class="emp-borda">${dentes}</g><circle class="emp-massa" r="${r}"/><g class="emp-trelica"><path d="M${-r * .6} ${-r * .3}L${r * .3} ${r * .6}M${-r * .3} ${-r * .6}L${r * .6} ${r * .3}M${-r * .6} ${r * .3}L${r * .3} ${-r * .6}M${-r * .3} ${r * .6}L${r * .6} ${-r * .3}"/></g>`;
};

module.exports = {
  empada,
  // empada pequena usada como separador da fita e no cursor
  empadaMini: `<svg class="empada-mini" viewBox="-60 -60 120 120" aria-hidden="true">${empada(46)}</svg>`,

  mais: ico('<path d="M12 5.5v13M5.5 12h13"/>'),
  menos: ico('<path d="M5.5 12h13"/>'),
  x: ico('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  seta: ico('<path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5"/>'),
  pino: ico('<path d="M12 21.5c-3.8-4.3-6.6-7.9-6.6-11.4a6.6 6.6 0 0 1 13.2 0c0 3.5-2.8 7.1-6.6 11.4z"/><path d="M9.6 10.2a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0"/>'),
  lupa: ico('<path d="M4 10.5a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0M15.4 15.4l4.8 4.8"/>'),
  sacola: ico('<path d="M5 8.5h14l-1.2 11.2a1.6 1.6 0 0 1-1.6 1.4H7.8a1.6 1.6 0 0 1-1.6-1.4z"/><path d="M8.8 10.8V7.2a3.2 3.2 0 0 1 6.4 0v3.6"/>'),
  folha: ico('<path d="M5 19c0-8 4.5-13.5 14-14 .4 9.2-5 14-12.4 14z"/><path d="M5 19c2.6-3.6 5.4-6.1 9-8"/>'),
  // fatia de brownie com a calda escorrendo
  doce: ico('<path d="M4 9.5l8-4 8 4v8.5l-8 3-8-3z"/><path d="M4 9.5l8 3 8-3M12 12.5v8.5"/><path d="M7 11v2.4M16.5 11.2v3"/>'),
  menu: ico('<path d="M4 7h16M4 12h11M4 17h16"/>'),
  whats: ico('<path d="M4.2 20l1.2-3.8A8.4 8.4 0 1 1 8.6 19z"/><path d="M9.2 8.6c-.4 2.4 2 5.8 5.6 6.4l1.2-1.6-2-1.2-.9.9c-1-.4-1.9-1.3-2.4-2.4l.9-.9-1.2-2z"/>'),
  facebook: ico('<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M13.4 20v-7.2h2.3M13.4 20v-8.6c0-1.8.9-2.8 2.7-2.8h.9M10.8 12.8h2.6"/>'),
  insta: ico('<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8.6 12a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 1 0-6.8 0"/><path d="M16.6 7.4h.01"/>'),
  aspas: '<svg class="aspas" viewBox="0 0 48 36" aria-hidden="true"><path d="M2 34V20C2 9 8 3 19 1l2 5c-6 2-9 6-9 12h8v16zm26 0V20c0-11 6-17 17-19l2 5c-6 2-9 6-9 12h8v16z"/></svg>',

  // caixa de empada aberta e vazia (sacola vazia e busca sem resultado)
  caixa: `<svg class="caixa" viewBox="0 0 160 120" aria-hidden="true"><path d="M22 58l18-30h80l18 30z" fill="#E6DBC3" stroke="#0E1F16" stroke-width="3" stroke-linejoin="round"/><path d="M22 58h116v32a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6z" fill="#F5EEDF" stroke="#0E1F16" stroke-width="3" stroke-linejoin="round"/><path d="M62 76c4 4 12 4 16 0M90 76c4 4 12 4 16 0" stroke="#0E1F16" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M80 30c-3 5 3 8 0 14" stroke="#055434" stroke-width="3" stroke-linecap="round" fill="none" class="caixa-fumaca"/></svg>`,
};
