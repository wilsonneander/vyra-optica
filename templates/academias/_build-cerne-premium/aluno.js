/* Cerne Premium: Portal do Aluno (aluno.html). Login, ativação de conta, recuperação de senha e o painel do aluno
   (início, evolução física, histórico de IMC, plano, agenda e comunicação).
   Demonstração: contas e registros ficam no localStorage deste aparelho (Banco, em base.js). No site real, o login é
   feito no servidor, por HTTPS, e os dados físicos só são vistos pelo aluno e pelos professores autorizados. */
(() => {
  'use strict';
  const K = window.Cerne;
  if (!K) return;
  const { $, $$, R, Banco, esc } = K;
  const d = K.dados();
  const ativas = K.ativas();
  const por = (lista, id) => (lista || []).find((x) => x.id === id);
  const A = d.area;
  const metricas = () => (K.config().area.metricas || A.metricas).filter((m) => m.ativo);

  // ---------- contas: a aluna de demonstração e as contas ativadas neste aparelho ----------
  const contas = () => Banco.le('contas', []);
  const demo = A.aluno;
  const perfil = (id) => (id === demo.id ? demo : contas().find((c) => c.id === id));
  const registro = (id) => {
    const r = Banco.le(`aluno-${id}`, null);
    if (r) return r;
    return { avaliacoes: id === demo.id ? K.copia(demo.avaliacoes) : [], imc: [], consenteImc: false, reservas: [], lidos: [] };
  };
  const salva = (id, r) => Banco.grava(`aluno-${id}`, r);

  // ===================== ENTRAR, ATIVAR E RECUPERAR =====================
  const telaEntrar = $('[data-entrar]'), app = $('[data-app]'), corpo = $('[data-app-corpo]'), sair = $('[data-sair]');
  const forms = { login: $('[data-login]'), ativar: $('[data-ativar]'), recuperar: $('[data-recuperar]') };
  $$('[data-ac]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-ac]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    Object.entries(forms).forEach(([k, f]) => { f.hidden = k !== b.dataset.ac; });
    $('input', forms[b.dataset.ac])?.focus();
  }));
  $('[data-preenche]')?.addEventListener('click', () => { forms.login.email.value = demo.email; forms.login.senha.value = demo.senha; forms.login.requestSubmit(); });

  forms.login.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!K.valida(forms.login)) return;
    const email = forms.login.email.value.trim().toLowerCase(), senha = forms.login.senha.value;
    let id = null;
    if (email === demo.email && senha === demo.senha) id = demo.id;
    else {
      const c = contas().find((x) => x.email === email);
      if (c && c.hash === await K.resumo(email, senha)) id = c.id;
    }
    // a mesma mensagem para e-mail ou senha errados, para não revelar quem tem conta
    if (!id) { $('[data-msg]', forms.login).textContent = 'E-mail ou senha não conferem.'; forms.login.senha.value = ''; forms.login.senha.focus(); return; }
    Banco.grava('sessao-aluno', { id, desde: Date.now() }, sessionStorage);
    entra(id);
  });

  forms.ativar.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = forms.ativar, msg = $('[data-msg]', f);
    if (!K.valida(f)) return;
    const email = f.email.value.trim().toLowerCase(), senha = f.senha.value, codigo = f.codigo.value.trim().toUpperCase();
    if (!/^CRN-\d{6}$/.test(codigo)) { msg.textContent = 'O código de matrícula tem o formato CRN-000000.'; f.codigo.focus(); return; }
    if (senha.length < 8 || !/[a-z]/i.test(senha) || !/\d/.test(senha)) { msg.textContent = 'A senha precisa de 8 caracteres ou mais, com letras e números.'; f.senha.focus(); return; }
    if (email === demo.email || contas().some((c) => c.email === email)) { msg.textContent = 'Este e-mail já tem acesso. Use "Entrar" ou "Esqueci a senha".'; return; }
    const nova = { id: `a${Date.now().toString(36)}`, nome: f.nome.value.trim().replace(/\s+/g, ' '), email, hash: await K.resumo(email, senha), matricula: codigo, plano: '', unidade: '', desde: K.chave(new Date()), status: 'Em validação pela recepção' };
    Banco.grava('contas', [...contas(), nova]);
    Banco.grava('sessao-aluno', { id: nova.id, desde: Date.now() }, sessionStorage);
    K.toast('Conta ativada. Bem-vindo ao Portal do Aluno.');
    entra(nova.id);
  });

  forms.recuperar.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!K.valida(forms.recuperar)) return;
    // resposta igual exista ou não a conta
    $('[data-msg]', forms.recuperar).textContent = 'Se este e-mail estiver cadastrado, você recebe o link em alguns minutos. Confira também a caixa de spam. Nesta demonstração, nenhum e-mail é enviado.';
  });

  sair.addEventListener('click', () => {
    Banco.apaga('sessao-aluno', sessionStorage);
    app.hidden = true; telaEntrar.hidden = false; sair.hidden = true;
    forms.login.reset();
    K.toast('Você saiu do portal.');
  });

  // ===================== PAINEL DO ALUNO =====================
  let atual = null, aba = 'inicio';
  const entra = (id) => {
    atual = perfil(id);
    if (!atual) { Banco.apaga('sessao-aluno', sessionStorage); return; }
    telaEntrar.hidden = true; app.hidden = false; sair.hidden = false;
    abre(location.hash.slice(1) && ABAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio');
  };
  const abre = (qual) => {
    aba = qual;
    $$('[data-aba]').forEach((b) => b.setAttribute('aria-current', b.dataset.aba === qual ? 'page' : 'false'));
    corpo.innerHTML = ABAS[qual]();
    corpo.classList.remove('entra'); void corpo.offsetWidth; corpo.classList.add('entra');
    ligaAba[qual]?.();
    K.ligaMagneticos(corpo); K.iguala();
    K.coletaCenas(); K.rola();
  };
  $$('[data-aba]').forEach((b) => b.addEventListener('click', () => { abre(b.dataset.aba); corpo.focus({ preventScroll: true }); if (innerWidth < 900) corpo.scrollIntoView({ behavior: K.reduz ? 'auto' : 'smooth' }); }));
  corpo.addEventListener('click', (e) => { const b = e.target.closest('[data-ir]'); if (b) abre(b.dataset.ir); });

  // ---------- peças ----------
  const num = (v, casas = 1) => Number(v).toFixed(casas).replace('.', ',').replace(/,0$/, '');
  const cabeca = (ap, tit, txt = '') => `<header class="app-cab cena-app"><p class="apoio">${ap}</p><h1 class="app-tit">${tit}</h1>${txt ? `<p>${txt}</p>` : ''}</header>`;
  const plano = () => por(d.planos, atual.plano);
  const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
  // gráfico de linha em SVG, sem biblioteca; os pontos ficam acessíveis no aria-label
  const grafico = (pontos, rotulo, un) => {
    if (pontos.length < 2) return `<p class="vazio">Registre pelo menos duas medidas de ${rotulo === rotulo.toUpperCase() ? rotulo : rotulo.toLowerCase()} para ver o gráfico.</p>`;
    const vals = pontos.map((p) => p.v), mn = Math.min(...vals), mx = Math.max(...vals), folga = (mx - mn || 1) * 0.3;
    const X = (i) => 40 + (i * 520) / (pontos.length - 1), Y = (v) => 190 - ((v - (mn - folga)) / (mx - mn + 2 * folga)) * 160;
    const linha = pontos.map((p, i) => `${X(i).toFixed(1)},${Y(p.v).toFixed(1)}`).join(' ');
    const desc = `${rotulo}: ${pontos.map((p) => `${K.dataBr(p.data)} ${num(p.v)} ${un}`).join('; ')}.`;
    return `<svg class="graf" viewBox="0 0 600 240" role="img" aria-label="${esc(desc)}">
      ${[0, 0.5, 1].map((f) => `<line class="g-eixo" x1="30" x2="580" y1="${30 + f * 160}" y2="${30 + f * 160}"/>`).join('')}
      <polygon class="g-area" points="${X(0)},200 ${linha} ${X(pontos.length - 1)},200"/>
      <polyline class="g-linha" pathLength="1" points="${linha}"/>
      ${pontos.map((p, i) => `<circle class="g-ponto" cx="${X(i)}" cy="${Y(p.v)}" r="6"/><text class="g-valor" x="${X(i)}" y="${Y(p.v) - 14}">${num(p.v)}</text><text class="g-rot" x="${X(i)}" y="228">${K.dataBr(p.data).slice(0, -5)}</text>`).join('')}
    </svg>`;
  };
  const DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  // próximas aulas de turma em 7 dias, das modalidades ligadas e incluídas no plano
  const proximasAulas = () => {
    const modsPlano = plano()?.mods || d.modalidades.map((m) => m.id);
    const lista = [];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(); dt.setDate(dt.getDate() + i);
      d.grade.filter((g) => g.dias.includes(dt.getDay()) && ativas.has(g.mod) && modsPlano.includes(g.mod)).forEach((g) => {
        const [h, m] = g.hora.split(':').map(Number);
        const quando = new Date(dt); quando.setHours(h, m, 0, 0);
        if (quando > new Date()) lista.push({ g, quando, data: K.chave(dt) });
      });
    }
    return lista.sort((a, b) => a.quando - b.quando);
  };
  // ocupação fictícia e estável por aula e dia (no site real vem do sistema de agendamento)
  const ocupadas = (g, data) => { let s = 0; for (const c of `${g.id}${data}`) s = (s * 31 + c.charCodeAt(0)) % 997; return Math.min(g.vagas - 1, s % (g.vagas + 1)); };
  const minhasReservas = (r) => r.reservas.map((x) => ({ ...x, g: por(d.grade, x.gid) })).filter((x) => x.g && new Date(`${x.data}T${x.g.hora}`) > new Date()).sort((a, b) => `${a.data}${a.g.hora}`.localeCompare(`${b.data}${b.g.hora}`));
  const descAula = (g, data) => { const [a, m, dd] = data.split('-'); const dt = new Date(+a, m - 1, +dd); return `${DIA[dt.getDay()]}, ${+dd}/${+m}, ${R.fala(g.hora)}`; };

  const ABAS = {
    // ---------- início ----------
    inicio() {
      const r = registro(atual.id), p = plano(), ms = minhasReservas(r), avs = r.avaliacoes;
      const prim = avs[0], ult = avs[avs.length - 1];
      const aviso = A.avisos[0];
      return `${cabeca('Portal do Aluno', `${saudacao()}, ${esc(atual.nome.split(' ')[0])}.`, p ? `Plano ${esc(p.nome)}, unidade ${esc(por(d.unidades, atual.unidade)?.nome || '')}.` : 'Sua matrícula está em validação. A recepção confirma em até 1 dia útil.')}
      <div class="dash">
        <section class="dash-bloco dash-plano cena-app"><p class="apoio">Matrícula</p><h2>${p ? esc(p.nome) : 'Em validação'}</h2><p class="status ${atual.status === 'Ativa' ? 'ok' : 'espera'}">${esc(atual.status)}</p><p>Desde ${K.dataLonga(atual.desde)}${atual.renovacao ? `. Renova em ${K.dataLonga(atual.renovacao)}` : ''}.</p><button type="button" class="link-seta" data-ir="plano">Ver o plano${d.I.seta}</button></section>
        <section class="dash-bloco dash-aulas cena-app"><p class="apoio">Próximas aulas</p>${ms.length ? `<ul>${ms.slice(0, 3).map((x) => `<li><b>${esc(por(d.modalidades, x.g.mod)?.nome)}</b><span>${descAula(x.g, x.data)}, ${esc(por(d.unidades, x.g.un)?.nome)}</span></li>`).join('')}</ul>` : '<p>Nenhuma aula reservada. Reserve pela agenda.</p>'}<button type="button" class="link-seta" data-ir="agenda">Abrir a agenda${d.I.seta}</button></section>
        <section class="dash-bloco dash-evo cena-app"><p class="apoio">Resumo da evolução</p>${avs.length > 1 ? `<dl>${metricas().slice(0, 3).map((m) => `<div><dt>${m.nome}</dt><dd><b>${num(ult[m.id])} ${m.un}</b><small>${num(ult[m.id] - prim[m.id]) > 0 ? '+' : ''}${num(ult[m.id] - prim[m.id])} desde ${K.dataBr(prim.data)}</small></dd></div>`).join('')}</dl>` : '<p>A primeira avaliação física aparece aqui depois da consulta com o professor.</p>'}<button type="button" class="link-seta" data-ir="evolucao">Ver a evolução${d.I.seta}</button></section>
        <section class="dash-bloco dash-aviso cena-app"><p class="apoio">Aviso do clube</p>${aviso ? `<h2>${esc(aviso.titulo)}</h2><p>${esc(aviso.texto)}</p>` : '<p>Nenhum aviso.</p>'}<button type="button" class="link-seta" data-ir="contato">Todos os avisos${d.I.seta}</button></section>
      </div>
      <nav class="atalhos cena-app" aria-label="Atalhos"><button type="button" data-ir="evolucao">${d.I.regua}Registrar medidas</button><button type="button" data-ir="imc">${d.I.balanca}Calcular IMC</button><button type="button" data-ir="agenda">${d.I.calendario}Reservar aula</button><a href="${K.wa(`Olá! Sou ${atual.nome} (${atual.matricula}) e preciso de ajuda.`)}" target="_blank" rel="noopener">${d.I.whats}Falar com a recepção</a></nav>`;
    },

    // ---------- evolução física ----------
    evolucao() {
      const r = registro(atual.id), avs = r.avaliacoes, ms = metricas();
      const ultimo = avs[avs.length - 1];
      return `${cabeca('Evolução física', 'Suas medidas ao longo do tempo.', 'Privado: só você e os professores autorizados veem estes dados. Registre sempre no mesmo horário do dia, de preferência pela manhã.')}
      <div class="evo-app">
        <section class="evo-graf cena-app"><div class="evo-graf-cab"><h2>Gráfico</h2><div class="sel-texto" role="group" aria-label="Medida do gráfico">${ms.map((m, i) => `<button type="button" data-metrica="${m.id}" aria-pressed="${i === 0}">${m.nome}</button>`).join('')}</div></div><div data-graf></div></section>
        <form class="form evo-reg cena-app" data-registro novalidate>
          <h2>Registrar medidas</h2>
          <div class="form-grade">
            <label class="campo"><span>Data</span><input type="date" name="data" required value="${K.chave(new Date())}" max="${K.chave(new Date())}"></label>
            <label class="campo"><span>Altura (cm)</span><input type="number" name="altura" min="120" max="230" step="1" required value="${ultimo?.altura || ''}"></label>
            ${ms.map((m) => `<label class="campo"><span>${m.nome} (${m.un})</span><input type="number" name="${m.id}" step="0.1" min="1" max="400" ${m.id === 'peso' ? 'required' : ''} inputmode="decimal"></label>`).join('')}
          </div>
          ${R.btn({ I: d.I }, '', 'Salvar medidas', { tag: 'button', ic: 'check' }).replace('type="button"', 'type="submit"')}
          <p class="form-msg" data-msg role="status"></p>
        </form>
        <section class="evo-comp cena-app"><h2>Comparar duas datas</h2>${avs.length > 1 ? `<div class="form-grade"><label class="campo"><span>De</span><select data-comp-a>${avs.map((a, i) => `<option value="${i}"${i === 0 ? ' selected' : ''}>${K.dataBr(a.data)}</option>`).join('')}</select></label><label class="campo"><span>Para</span><select data-comp-b>${avs.map((a, i) => `<option value="${i}"${i === avs.length - 1 ? ' selected' : ''}>${K.dataBr(a.data)}</option>`).join('')}</select></label></div><div data-comp-res></div>` : '<p class="vazio">Com duas avaliações ou mais, a comparação aparece aqui.</p>'}</section>
        <section class="evo-hist cena-app"><h2>Histórico de avaliações</h2>${avs.length ? `<div class="tabela-rola"><table><thead><tr><th scope="col">Data</th>${ms.map((m) => `<th scope="col">${m.nome}</th>`).join('')}<th scope="col">IMC</th><th scope="col">Registrado por</th><th scope="col"><span class="sr">Ações</span></th></tr></thead><tbody>${avs.map((a, i) => `<tr><th scope="row">${K.dataBr(a.data)}</th>${ms.map((m) => `<td>${a[m.id] != null && a[m.id] !== '' ? `${num(a[m.id])} ${m.un}` : '-'}</td>`).join('')}<td>${a.peso && a.altura ? K.imc(a.peso, a.altura).texto : '-'}</td><td>${a.prof ? esc(por(d.equipe, a.prof)?.nome || 'Professor') : 'Você'}</td><td>${a.prof ? '' : `<button type="button" class="link" data-apaga-av="${i}">Apagar</button>`}</td></tr>`).join('')}</tbody></table></div>` : '<p class="vazio">Nenhuma medida ainda.</p>'}</section>
      </div>`;
    },

    // ---------- histórico de IMC ----------
    imc() {
      const r = registro(atual.id);
      return `${cabeca('Histórico de IMC', 'Calcule e, se quiser, guarde.', 'O cálculo é informativo e não é diagnóstico. Faixas da OMS para adultos de 20 a 59 anos. O IMC não mostra sozinho a composição corporal: a avaliação física com o professor completa o quadro.')}
      <div class="imc-app">
        <form class="form imc-form cena-app" data-imc-app novalidate>
          <div class="form-grade">
            <label class="campo"><span>Peso (kg)</span><input type="number" name="peso" min="30" max="300" step="0.1" required inputmode="decimal"></label>
            <label class="campo"><span>Altura (cm)</span><input type="number" name="altura" min="120" max="230" step="1" required value="${r.avaliacoes.at(-1)?.altura || ''}"></label>
          </div>
          ${R.btn({ I: d.I }, '', 'Calcular', { tag: 'button', ic: 'balanca' }).replace('type="button"', 'type="submit"')}
          <p class="form-msg" data-msg role="status"></p>
          <div class="imc-app-res" data-res hidden></div>
        </form>
        <section class="imc-consente cena-app">
          <h2>Guardar o histórico</h2>
          <label class="aceite"><input type="checkbox" data-consente${r.consenteImc ? ' checked' : ''}><span>Quero guardar meus cálculos de IMC no portal. Entendo que são dados de saúde, que só eu e os professores autorizados vemos, e que posso apagar tudo quando quiser.</span></label>
          ${r.imc.length ? `<button type="button" class="link" data-apaga-imc>Apagar todo o histórico de IMC</button>` : ''}
        </section>
        <section class="imc-hist cena-app"><h2>Seus cálculos</h2>${r.imc.length ? `${grafico(r.imc.map((x) => ({ data: x.data, v: x.valor })), 'IMC', 'kg/m²')}<ul class="imc-lista">${r.imc.slice().reverse().map((x) => `<li><time>${K.dataBr(x.data)}</time><b>${num(x.valor)}</b><span>${esc(K.imc(x.peso, x.altura).classe)}, ${num(x.peso)} kg e ${x.altura} cm</span></li>`).join('')}</ul>` : `<p class="vazio">${r.consenteImc ? 'Nenhum cálculo guardado ainda.' : 'Os cálculos não estão sendo guardados. Marque a opção acima se quiser acompanhar o histórico.'}</p>`}</section>
      </div>`;
    },

    // ---------- plano e matrícula ----------
    plano() {
      const p = plano(), un = por(d.unidades, atual.unidade);
      return `${cabeca('Plano e matrícula', p ? `Plano ${esc(p.nome)}` : 'Matrícula em validação', `Matrícula ${esc(atual.matricula)}.`)}
      <div class="plano-app">
        <dl class="plano-dados cena-app">
          <div><dt>Status</dt><dd><span class="status ${atual.status === 'Ativa' ? 'ok' : 'espera'}">${esc(atual.status)}</span></dd></div>
          <div><dt>Início</dt><dd>${K.dataLonga(atual.desde)}</dd></div>
          <div><dt>Renovação</dt><dd>${atual.renovacao ? K.dataLonga(atual.renovacao) : 'Definida na confirmação da matrícula'}</dd></div>
          <div><dt>Unidade</dt><dd>${un ? esc(un.nome) : 'A definir'}${p?.mods.length > 3 ? ', com acesso às três unidades' : ''}</dd></div>
          <div><dt>Fidelidade</dt><dd>${p ? esc(p.fidelidade) : '-'}</dd></div>
        </dl>
        ${p ? `<section class="plano-ben cena-app"><h2>Benefícios contratados</h2><ul class="lista-check">${p.beneficios.map((b) => `<li>${d.I.check}<span>${esc(b)}</span></li>`).join('')}</ul><p><b>Modalidades:</b> ${esc(R.listaE(p.mods.filter((m) => ativas.has(m)).map((m) => por(d.modalidades, m)?.nome)))}.</p><p class="pl-cond">${esc(p.condicoes)}</p></section>` : ''}
        <section class="plano-fin cena-app"><h2>Pagamentos e faturas</h2><p>Quando o portal estiver ligado ao sistema de gestão e de pagamentos da academia, as faturas, a forma de pagamento e os recibos reais aparecem aqui.</p><p class="nota-demo">Demonstração: nenhum valor, fatura ou dado financeiro é exibido, para não parecer cobrança real.</p></section>
        <section class="plano-acoes cena-app"><h2>Pedidos</h2><p>${esc(d.condicoes.congelamento)}</p><div class="btns-linha" data-iguais>${R.btn({ I: d.I }, K.wa(`Olá! Sou ${atual.nome} (${atual.matricula}) e quero congelar meu plano.`), 'Pedir congelamento', { cls: 'btn-linha', ic: 'whats', attrs: ' target="_blank" rel="noopener"' })}${R.btn({ I: d.I }, K.wa(`Olá! Sou ${atual.nome} (${atual.matricula}) e quero falar sobre o cancelamento do meu plano.`), 'Falar sobre cancelamento', { cls: 'btn-linha', ic: 'whats', attrs: ' target="_blank" rel="noopener"' })}</div><p class="pl-cond">${esc(d.condicoes.cancelamento)}</p></section>
      </div>`;
    },

    // ---------- agenda ----------
    agenda() {
      const r = registro(atual.id), ms = minhasReservas(r), lista = proximasAulas();
      const reservada = (g, data) => r.reservas.some((x) => x.gid === g.id && x.data === data);
      return `${cabeca('Agenda e aulas', 'Reserve com até 7 dias.', 'Cancele até 2 horas antes. Três faltas sem cancelar no mês suspendem as reservas por 7 dias.')}
      <div class="agenda-app">
        <section class="ag-minhas cena-app"><h2>Minhas reservas</h2>${ms.length ? `<ul>${ms.map((x) => { const pode = new Date(`${x.data}T${x.g.hora}`) - new Date() > 2 * 3600e3; return `<li><div><b>${esc(por(d.modalidades, x.g.mod)?.nome)}</b><span>${descAula(x.g, x.data)}, ${esc(por(d.unidades, x.g.un)?.nome)}, com ${esc(por(d.equipe, x.g.prof)?.nome)}</span></div>${pode ? `<button type="button" class="link" data-cancela="${x.g.id}|${x.data}">Cancelar</button>` : '<small>Menos de 2 horas: fale com a recepção</small>'}</li>`; }).join('')}</ul>` : '<p class="vazio">Nenhuma reserva. Escolha uma aula abaixo.</p>'}</section>
        <section class="ag-grade cena-app"><h2>Próximos 7 dias</h2>${lista.length ? `<ol class="ag-lista">${lista.map(({ g, data }) => { const livres = g.vagas - ocupadas(g, data) - (reservada(g, data) ? 1 : 0); return `<li class="${reservada(g, data) ? 'reservada' : ''}"><time>${descAula(g, data)}</time><div><b>${esc(g.nome || por(d.modalidades, g.mod)?.nome)}</b><span>${esc(por(d.equipe, g.prof)?.nome)}, ${esc(por(d.unidades, g.un)?.nome)}</span></div><span class="ag-vagas">${livres} de ${g.vagas} vagas</span>${reservada(g, data) ? `<button type="button" class="link" data-cancela="${g.id}|${data}">Cancelar reserva</button>` : livres > 0 ? `<button type="button" class="btn btn-linha btn-p" data-reserva="${g.id}|${data}"><span class="btn-fundo" aria-hidden="true"></span><span class="btn-txt" data-txt="Reservar"><span>Reservar</span></span></button>` : '<small>Turma cheia</small>'}</li>`; }).join('')}</ol>` : '<p class="vazio">Sem aulas de turma no seu plano nos próximos dias.</p>'}</section>
      </div>`;
    },

    // ---------- comunicação ----------
    contato() {
      const r = registro(atual.id);
      return `${cabeca('Comunicação', 'Avisos e atendimento.', esc(A.atendimento))}
      <div class="contato-app">
        <section class="avisos cena-app"><h2>Avisos do clube</h2>${A.avisos.length ? `<ul>${A.avisos.map((a) => `<li class="${r.lidos.includes(a.id) ? 'lido' : ''}"><time>${K.dataBr(a.data)}</time><h3>${esc(a.titulo)}</h3><p>${esc(a.texto)}</p><small>${a.unidade === 'todas' ? 'Todas as unidades' : `Unidade ${esc(por(d.unidades, a.unidade)?.nome || '')}`}</small>${r.lidos.includes(a.id) ? '' : `<button type="button" class="link" data-lido="${a.id}">Marcar como lido</button>`}</li>`).join('')}</ul>` : '<p class="vazio">Nenhum aviso.</p>'}</section>
        <section class="atendimento cena-app"><h2>Fale com a equipe</h2><p>${esc(A.atendimento)}</p>
          <div class="btns-col">${R.btn({ I: d.I }, K.wa(`Olá! Sou ${atual.nome} (${atual.matricula}), aluno da Cerne.`), 'WhatsApp da recepção', { ic: 'whats', attrs: ' target="_blank" rel="noopener"' })}</div>
          <ul class="contato-canais"><li>${d.I.fone}<a href="tel:${d.marca.telefone.replace(/\D/g, '')}">${esc(d.marca.telefone)}</a></li><li>${d.I.email}<a href="mailto:${esc(d.marca.email)}">${esc(d.marca.email)}</a></li></ul>
          <p>Seu professor de referência: <b>${esc(por(d.equipe, atual.professor)?.nome || 'definido na primeira avaliação')}</b>.</p>
        </section>
      </div>`;
    },
  };

  // ---------- comportamento de cada aba ----------
  const ligaAba = {
    evolucao() {
      const r = registro(atual.id), ms = metricas(), graf = $('[data-graf]', corpo);
      const pinta = (id) => { const m = ms.find((x) => x.id === id); graf.innerHTML = grafico(r.avaliacoes.filter((a) => a[id] != null && a[id] !== '').map((a) => ({ data: a.data, v: +a[id] })), m.nome, m.un); };
      if (ms.length) pinta(ms[0].id);
      corpo.addEventListener('click', (e) => {
        const b = e.target.closest('[data-metrica]');
        if (b) { $$('[data-metrica]', corpo).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); pinta(b.dataset.metrica); }
        const ap = e.target.closest('[data-apaga-av]');
        if (ap && confirm('Apagar este registro de medidas?')) { r.avaliacoes.splice(+ap.dataset.apagaAv, 1); salva(atual.id, r); abre('evolucao'); K.toast('Registro apagado.'); }
      }, { signal: sinal() });
      const comp = () => {
        const a = r.avaliacoes[+$('[data-comp-a]', corpo).value], b = r.avaliacoes[+$('[data-comp-b]', corpo).value];
        $('[data-comp-res]', corpo).innerHTML = `<dl class="comp-res">${ms.map((m) => { const dif = (b[m.id] ?? 0) - (a[m.id] ?? 0); return `<div><dt>${m.nome}</dt><dd><span>${a[m.id] != null ? num(a[m.id]) : '-'} para ${b[m.id] != null ? num(b[m.id]) : '-'} ${m.un}</span><b>${dif > 0 ? '+' : ''}${num(dif)}</b></dd></div>`; }).join('')}</dl>`;
      };
      if ($('[data-comp-a]', corpo)) { comp(); $('[data-comp-a]', corpo).addEventListener('change', comp); $('[data-comp-b]', corpo).addEventListener('change', comp); }
      const f = $('[data-registro]', corpo);
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!K.valida(f)) return;
        const fd = new FormData(f), novo = { data: fd.get('data'), altura: +fd.get('altura') };
        for (const m of ms) { const v = parseFloat(String(fd.get(m.id)).replace(',', '.')); if (!Number.isNaN(v)) novo[m.id] = v; }
        if (!(novo.peso >= 30 && novo.peso <= 300)) { $('[data-msg]', f).textContent = 'Confira o peso: entre 30 e 300 kg.'; f.peso.focus(); return; }
        r.avaliacoes.push(novo);
        r.avaliacoes.sort((a, b) => a.data.localeCompare(b.data));
        salva(atual.id, r);
        abre('evolucao');
        K.toast('Medidas salvas no seu histórico.');
      });
    },
    imc() {
      const r = registro(atual.id), f = $('[data-imc-app]', corpo);
      $('[data-consente]', corpo).addEventListener('change', (e) => {
        r.consenteImc = e.target.checked;
        r.consenteEm = e.target.checked ? new Date().toISOString() : null;
        salva(atual.id, r);
        K.toast(r.consenteImc ? 'Histórico ligado. Os próximos cálculos serão guardados.' : 'Histórico desligado. Novos cálculos não serão guardados.');
        abre('imc');
      });
      $('[data-apaga-imc]', corpo)?.addEventListener('click', () => {
        if (!confirm('Apagar todo o histórico de IMC e retirar o consentimento?')) return;
        r.imc = []; r.consenteImc = false; r.consenteEm = null; salva(atual.id, r); abre('imc'); K.toast('Histórico de IMC apagado.');
      });
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const peso = parseFloat(String(f.peso.value).replace(',', '.')), alt = parseFloat(String(f.altura.value).replace(',', '.'));
        if (!(peso >= 30 && peso <= 300) || !(alt >= 120 && alt <= 230)) { $('[data-msg]', f).textContent = 'Digite o peso entre 30 e 300 kg e a altura entre 120 e 230 cm.'; return; }
        $('[data-msg]', f).textContent = '';
        const x = K.imc(peso, alt), res = $('[data-res]', f);
        res.hidden = false;
        res.innerHTML = `<p class="imc-num"><span>${x.texto}</span><small>kg/m²</small></p><p class="imc-classe">${x.classe}</p><p>${x.explica}</p>`;
        if (r.consenteImc) {
          r.imc.push({ data: K.chave(new Date()), peso, altura: alt, valor: +x.valor.toFixed(2) });
          salva(atual.id, r);
          K.toast('Cálculo guardado no seu histórico.');
          setTimeout(() => abre('imc'), 1800);
        }
      });
    },
    agenda() {
      const r = registro(atual.id);
      corpo.addEventListener('click', (e) => {
        const res = e.target.closest('[data-reserva]'), can = e.target.closest('[data-cancela]');
        if (res) {
          const [gid, data] = res.dataset.reserva.split('|');
          if (r.reservas.filter((x) => new Date(`${x.data}T23:59`) > new Date()).length >= 8) { K.toast('Limite de 8 reservas abertas. Cancele uma para reservar outra.'); return; }
          r.reservas.push({ gid, data }); salva(atual.id, r); abre('agenda'); K.toast('Aula reservada. Até lá!');
        }
        if (can) { const [gid, data] = can.dataset.cancela.split('|'); r.reservas = r.reservas.filter((x) => !(x.gid === gid && x.data === data)); salva(atual.id, r); abre('agenda'); K.toast('Reserva cancelada. A vaga voltou para a turma.'); }
      }, { signal: sinal() });
    },
    contato() {
      const r = registro(atual.id);
      corpo.addEventListener('click', (e) => { const b = e.target.closest('[data-lido]'); if (b) { r.lidos.push(b.dataset.lido); salva(atual.id, r); abre('contato'); } }, { signal: sinal() });
    },
  };
  // cada aba registra os próprios cliques e solta os da aba anterior
  let ctrl;
  const sinal = () => { ctrl?.abort(); ctrl = new AbortController(); return ctrl.signal; };
  // ao trocar de aba sem ouvintes próprios, solta os anteriores
  Object.keys(ABAS).forEach((k) => { if (!ligaAba[k]) ligaAba[k] = () => sinal(); });

  // volta direto ao painel se já entrou nesta visita
  const sessao = Banco.le('sessao-aluno', null, sessionStorage);
  if (sessao?.id) entra(sessao.id);
})();
