/* Cerne Premium: painel administrativo (painel.html).
   Papéis: administrador (tudo), equipe (horários, avisos e avaliações dos alunos) e aluno (só o Portal do Aluno).
   O que o painel salva vai para cerne-config (Banco, em base.js) e o site aplica antes de pintar.
   As listas (planos, modalidades, horários...) usam um editor único montado a partir dos esquemas abaixo. */
(() => {
  'use strict';
  const K = window.Cerne;
  if (!K) return;
  const { $, $$, R, Banco, esc, D } = K;
  const por = (lista, id) => (lista || []).find((x) => x.id === id);
  const I = D.I;

  // ===================== ENTRAR =====================
  const telaEntrar = $('[data-entrar]'), app = $('[data-app]'), corpo = $('[data-app-corpo]'), sair = $('[data-sair]');
  const fLogin = $('[data-login]');
  let quem = null;
  $$('[data-preenche]').forEach((b) => b.addEventListener('click', () => {
    const l = D.area.logins.find((x) => x.papel === b.dataset.preenche);
    fLogin.email.value = l.email; fLogin.senha.value = l.senha; fLogin.requestSubmit();
  }));
  fLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!K.valida(fLogin)) return;
    const l = D.area.logins.find((x) => x.email === fLogin.email.value.trim().toLowerCase() && x.senha === fLogin.senha.value);
    if (!l) { $('[data-msg]', fLogin).textContent = 'E-mail ou senha não conferem. Alunos entram pelo Portal do Aluno.'; return; }
    Banco.grava('sessao-painel', { email: l.email }, sessionStorage);
    entra(l);
  });
  sair.addEventListener('click', () => { Banco.apaga('sessao-painel', sessionStorage); quem = null; app.hidden = true; telaEntrar.hidden = false; sair.hidden = true; fLogin.reset(); $('[data-papel-nome]').textContent = ''; });

  const PAPEL = { admin: 'do administrador', equipe: 'da equipe' };
  const entra = (l) => {
    quem = l;
    telaEntrar.hidden = true; app.hidden = false; sair.hidden = false;
    $('[data-papel-nome]').textContent = PAPEL[l.papel];
    $$('[data-papeis]').forEach((li) => { li.hidden = !li.dataset.papeis.split(' ').includes(l.papel); });
    abre(l.papel === 'admin' ? 'secoes' : 'grade');
  };

  // ===================== NAVEGAÇÃO DO PAINEL =====================
  let ctrl;
  const sinal = () => { ctrl?.abort(); ctrl = new AbortController(); return ctrl.signal; };
  const abre = (aba) => {
    const li = $(`[data-aba="${aba}"]`)?.closest('li');
    if (!li || li.hidden) return;
    $$('[data-aba]').forEach((b) => b.setAttribute('aria-current', b.dataset.aba === aba ? 'page' : 'false'));
    const s = sinal();
    if (ESQ[aba]) editorLista(aba, s);
    else ABAS[aba](s);
    corpo.classList.remove('entra'); void corpo.offsetWidth; corpo.classList.add('entra');
    K.ligaMagneticos(corpo); K.iguala(); K.coletaCenas(); K.rola();
  };
  $$('[data-aba]').forEach((b) => b.addEventListener('click', () => { abre(b.dataset.aba); corpo.focus({ preventScroll: true }); if (innerWidth < 900) corpo.scrollIntoView({ behavior: K.reduz ? 'auto' : 'smooth' }); }));

  const cabeca = (ap, tit, txt = '') => `<header class="app-cab cena-app"><p class="apoio">${ap}</p><h1 class="app-tit">${tit}</h1>${txt ? `<p>${txt}</p>` : ''}</header>`;
  const botao = (txt, attrs = '', cls = 'btn-cheio', ic = '') => R.btn({ I }, '', txt, { tag: 'button', cls, ic, attrs });
  const salvaCfg = (mutar, aviso = 'Salvo. O site já mostra a alteração.') => {
    const c = K.config();
    mutar(c);
    if (!K.salvaConfig(c)) { K.toast('Não coube no armazenamento do navegador. Use fotos menores ou remova algumas enviadas.'); return false; }
    K.toast(aviso);
    return true;
  };

  // ===================== SEÇÕES DO SITE =====================
  const ABAS = {};
  const pgNome = (id) => (D.paginas || []).find((x) => x.id === id)?.nome || 'Início';
  ABAS.secoes = (s) => {
    const c = K.config();
    const base = Object.fromEntries(D.secoes.map((x) => [x.id, x]));
    corpo.innerHTML = `${cabeca('Seções do site', 'Ligue, desligue, renomeie e reordene.', 'Seção desligada some do site e do menu sem deixar espaço vazio; desligar a seção principal de uma página tira a página do menu. Nada é apagado. A ordem vale dentro de cada página. Cada modalidade também liga e desliga.')}
    <section class="perfis cena-app"><h2>Perfis prontos de negócio</h2><p>Um clique liga só as seções que fazem sentido para cada tipo de negócio. Você ajusta depois.</p>
      <ul>${D.perfis.map((p) => `<li><button type="button" data-perfil="${p.id}"><b>${esc(p.nome)}</b><span>${esc(p.texto)}</span></button></li>`).join('')}</ul></section>
    <section class="secoes-lista cena-app"><div class="sl-cab"><h2>Ordem e conteúdo</h2><button type="button" class="link" data-restaura>Restaurar o padrão do modelo</button></div>
      <ol>${c.secoes.map((x, i) => {
        const b = base[x.id] || {};
        return `<li class="sl-item${x.ativo === false ? ' desligada' : ''}" data-sid="${x.id}">
          <div class="sl-linha">
            <label class="chave"><input type="checkbox" role="switch" data-liga ${x.ativo === false ? '' : 'checked'} aria-label="Mostrar ${esc(x.nome || b.nome)} no site"><span aria-hidden="true"></span></label>
            <div class="sl-nome"><b>${esc(x.nome || b.nome)}</b><small>Página ${esc(pgNome(b.pagina))}, ${b.tipo === 'modalidade' ? 'capítulo de Modalidades' : x.ativo === false ? 'desligada' : 'ligada'}</small></div>
            <div class="sl-ordem"><button type="button" data-move="-1" aria-label="Subir ${esc(x.nome || b.nome)}"${i === 0 ? ' disabled' : ''}>${I.cima}</button><button type="button" data-move="1" aria-label="Descer ${esc(x.nome || b.nome)}"${i === c.secoes.length - 1 ? ' disabled' : ''}>${I.baixo}</button></div>
            ${b.tipo === 'modalidade' ? '' : `<button type="button" class="link sl-editar" aria-expanded="false" data-edita>Editar</button>`}
          </div>
          ${b.tipo === 'modalidade' ? '' : `<form class="sl-form form" hidden novalidate>
            <label class="campo"><span>Nome no menu e acima do título</span><input name="nome" value="${esc(x.nome ?? b.nome)}" maxlength="40" required></label>
            ${b.titulo !== undefined ? `<label class="campo"><span>Título (a parte depois de | fica em cinza)</span><input name="titulo" value="${esc(x.titulo ?? b.titulo)}" maxlength="90"></label>` : ''}
            ${b.texto !== undefined ? `<label class="campo"><span>Texto de apresentação</span><textarea name="texto" rows="2" maxlength="280">${esc(x.texto ?? b.texto)}</textarea></label>` : ''}
            ${b.img ? campoImg('img', x.img || b.img, 'Foto da seção') : ''}
            <div class="sl-form-pe">${botao('Salvar seção', '', 'btn-cheio', 'check').replace('type="button"', 'type="submit"')}</div>
          </form>`}
        </li>`;
      }).join('')}</ol></section>`;
    corpo.addEventListener('click', (e) => {
      const pf = e.target.closest('[data-perfil]');
      if (pf) {
        const p = por(D.perfis, pf.dataset.perfil);
        if (salvaCfg((cf) => { cf.secoes.forEach((x) => { x.ativo = p.ativas.includes(x.id); }); }, `Perfil "${p.nome}" aplicado.`)) abre('secoes');
        return;
      }
      if (e.target.closest('[data-restaura]')) { if (confirm('Voltar todas as seções, textos e listas ao padrão do modelo?')) { Banco.apaga('config'); K.toast('Padrão do modelo restaurado.'); abre('secoes'); } return; }
      const li = e.target.closest('[data-sid]');
      if (!li) return;
      const mv = e.target.closest('[data-move]');
      if (mv) {
        salvaCfg((cf) => { const i = cf.secoes.findIndex((x) => x.id === li.dataset.sid), j = i + +mv.dataset.move; [cf.secoes[i], cf.secoes[j]] = [cf.secoes[j], cf.secoes[i]]; }, 'Ordem salva.');
        abre('secoes');
        $(`[data-sid="${li.dataset.sid}"] [data-move="${mv.dataset.move}"]`)?.focus();
        return;
      }
      const ed = e.target.closest('[data-edita]');
      if (ed) { const f = $('.sl-form', li); f.hidden = !f.hidden; ed.setAttribute('aria-expanded', String(!f.hidden)); ed.textContent = f.hidden ? 'Editar' : 'Fechar'; }
    }, { signal: s });
    corpo.addEventListener('change', (e) => {
      const t = e.target.closest('[data-liga]');
      if (!t) return;
      const li = t.closest('[data-sid]');
      salvaCfg((cf) => { por(cf.secoes, li.dataset.sid).ativo = t.checked; }, t.checked ? 'Seção ligada.' : 'Seção desligada. Ela some do site e do menu.');
      li.classList.toggle('desligada', !t.checked);
      $('.sl-nome small', li).textContent = `Página ${pgNome(base[li.dataset.sid].pagina)}, ${base[li.dataset.sid].tipo === 'modalidade' ? 'capítulo de Modalidades' : t.checked ? 'ligada' : 'desligada'}`;
    }, { signal: s });
    corpo.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target, li = f.closest('[data-sid]');
      if (!K.valida(f)) return;
      const img = await leImg(f, 'img');
      salvaCfg((cf) => { const x = por(cf.secoes, li.dataset.sid); x.nome = f.nome.value.trim(); if (f.titulo) x.titulo = f.titulo.value.trim(); if (f.texto) x.texto = f.texto.value.trim(); if (img) x.img = img; }, 'Seção salva.');
      abre('secoes');
    }, { signal: s });
    ligaImgs(s);
  };

  // ===================== CORES E IDENTIDADE =====================
  ABAS.identidade = (s) => {
    const c = K.config();
    corpo.innerHTML = `${cabeca('Cores e identidade', 'A cor de acento da marca.', 'Botões, destaques, o cerne do símbolo e os gráficos usam esta cor nos dois temas. Prefira tons médios: claros demais somem no tema claro.')}
    <section class="cores cena-app"><h2>Paleta</h2>
      <div class="cores-lista" role="radiogroup" aria-label="Cor de acento">${D.acentos.map((a) => `<label class="cor"><input type="radio" name="acento" value="${a.cor}"${(c.acento || D.acentos[0].cor).toLowerCase() === a.cor.toLowerCase() ? ' checked' : ''}><span style="--c:${a.cor}"></span><b>${esc(a.nome)}</b><small>${a.cor}</small></label>`).join('')}</div>
      <label class="campo cor-livre"><span>Ou escolha qualquer cor</span><input type="color" value="${c.acento || D.acentos[0].cor}" data-cor-livre></label>
      <div class="cor-previa" aria-hidden="true">${K.R.btn({ I }, '#', 'Botão principal', {})}<span class="cp-simbolo">${$('.logo-marca')?.innerHTML || ''}</span></div>
    </section>
    <section class="cena-app"><h2>Textos e fotos</h2><p>Os textos e fotos de cada seção ficam em <button type="button" class="link" data-vai="secoes">Seções do site</button>. Planos, modalidades, professores e galeria têm abas próprias.</p></section>`;
    const aplica = (cor) => { document.documentElement.style.setProperty('--acento', cor); salvaCfg((cf) => { cf.acento = cor; }, 'Cor salva.'); };
    corpo.addEventListener('change', (e) => { if (e.target.name === 'acento') { aplica(e.target.value); $('[data-cor-livre]').value = e.target.value; } }, { signal: s });
    corpo.addEventListener('input', (e) => { if (e.target.matches('[data-cor-livre]')) document.documentElement.style.setProperty('--acento', e.target.value); }, { signal: s });
    corpo.addEventListener('change', (e) => { if (e.target.matches('[data-cor-livre]')) { $$('[name="acento"]').forEach((r) => { r.checked = false; }); aplica(e.target.value); } }, { signal: s });
    corpo.addEventListener('click', (e) => { const b = e.target.closest('[data-vai]'); if (b) abre(b.dataset.vai); }, { signal: s });
  };

  // ===================== ESQUEMAS DAS LISTAS =====================
  const dd = () => K.dados();
  const opMods = () => dd().modalidades.map((m) => [m.id, m.nome]);
  const opProfs = () => dd().equipe.map((p) => [p.id, p.nome]);
  const opUns = () => dd().unidades.map((u) => [u.id, u.nome]);
  const ESQ = {
    planos: { tit: 'Planos', txt: 'Preço, periodicidade, benefícios, modalidades e condições. O plano com selo aparece em destaque. Plano sem nenhuma modalidade ligada some do site.', nomeItem: (x) => x.nome, campos: [
      ['nome', 'Nome', 'texto', { req: true }], ['preco', 'Preço (ex.: 459,00)', 'texto', { req: true, padrao: '^\\d{1,3}(\\.\\d{3})*,\\d{2}$' }], ['periodo', 'Periodicidade (ex.: por mês)', 'texto', { req: true }],
      ['fidelidade', 'Fidelidade', 'texto'], ['destaque', 'Selo de destaque (vazio = sem destaque)', 'texto'], ['resumo', 'Resumo', 'area'],
      ['mods', 'Modalidades incluídas', 'multi', { op: opMods }], ['beneficios', 'Benefícios (um por linha)', 'lista'], ['condicoes', 'Condições de contratação', 'area'],
    ] },
    modalidades: { tit: 'Modalidades', txt: 'Texto, foto, professor e o que está incluído. Para tirar uma modalidade do site, desligue-a em Seções do site.', fixo: true, nomeItem: (x) => x.nome, campos: [
      ['nome', 'Nome', 'texto', { req: true }], ['frase', 'Frase curta', 'texto'], ['descricao', 'Descrição', 'area', { req: true }], ['foto', 'Foto', 'img'],
      ['prof', 'Professor responsável', 'sel', { op: opProfs }], ['seg', 'Grupo', 'sel', { op: () => D.segmentos.map((x) => [x.id, x.nome]) }], ['inclui', 'O que inclui (um por linha)', 'lista'],
      ['duracao', 'Duração', 'texto'], ['nivel', 'Nível', 'texto'], ['valor', 'Valor ou "a partir de"', 'texto'], ['horario', 'Horário (só para modalidade sem turma)', 'area'],
    ] },
    grade: { tit: 'Horários das aulas', txt: 'Cada linha é uma turma. Alimenta a grade do site, a agenda do Portal do Aluno e a aula experimental.', nomeItem: (x) => `${R.fala(x.hora || '')} ${por(dd().modalidades, x.mod)?.nome || ''}, ${(x.dias || []).map((d) => R.CURTO[d]).join(' ')}`, campos: [
      ['mod', 'Modalidade', 'sel', { op: opMods, req: true }], ['nome', 'Nome da turma (opcional)', 'texto'], ['prof', 'Professor', 'sel', { op: opProfs, req: true }], ['un', 'Unidade', 'sel', { op: opUns, req: true }],
      ['dias', 'Dias', 'dias', { req: true }], ['hora', 'Horário', 'hora', { req: true }], ['vagas', 'Vagas', 'numero', { min: 1, max: 60, req: true }],
    ] },
    equipe: { tit: 'Professores', txt: 'Foto, especialidade, formação, apresentação e modalidades. Professor sem modalidade ligada some do site.', nomeItem: (x) => x.nome, campos: [
      ['nome', 'Nome', 'texto', { req: true }], ['cargo', 'Especialidade', 'texto', { req: true }], ['foto', 'Foto', 'img'], ['cref', 'Registro (CREF)', 'texto'],
      ['formacao', 'Formação e qualificações', 'texto'], ['texto', 'Apresentação', 'area'], ['mods', 'Modalidades atendidas', 'multi', { op: opMods }],
    ] },
    unidades: { tit: 'Unidades', txt: 'Endereço, foto, coordenadas do mapa e modalidades oferecidas em cada unidade.', nomeItem: (x) => x.nome, campos: [
      ['nome', 'Nome', 'texto', { req: true }], ['rua', 'Endereço', 'texto', { req: true }], ['bairro', 'Bairro', 'texto'], ['cep', 'CEP', 'texto'],
      ['lat', 'Latitude', 'numero', { step: 'any' }], ['lon', 'Longitude', 'numero', { step: 'any' }], ['foto', 'Foto', 'img'], ['nota', 'Destaque da unidade', 'area'], ['tem', 'Modalidades oferecidas', 'multi', { op: opMods }],
    ] },
    evolucao: { tit: 'Histórias de evolução', txt: 'Antes e depois, com a jornada do aluno. Só aparece no site a história com o termo de autorização marcado. Evite promessas de resultado e números de emagrecimento.', nomeItem: (x) => `${x.nome}${x.autorizado ? '' : ' (sem autorização, não aparece)'}`, campos: [
      ['autorizado', 'Tenho o termo de autorização de imagem assinado pelo aluno', 'check'], ['nome', 'Nome ou identificação autorizada', 'texto', { req: true }], ['idade', 'Idade', 'numero', { min: 14, max: 100 }],
      ['mod', 'Modalidade', 'sel', { op: opMods, req: true }], ['prof', 'Professor', 'sel', { op: opProfs }], ['antes', 'Foto do começo', 'img', { req: true }], ['rotAntes', 'Rótulo do começo', 'texto'],
      ['depois', 'Foto de agora', 'img', { req: true }], ['rotDepois', 'Rótulo de agora', 'texto'], ['resumo', 'Resumo', 'texto'], ['jornada', 'Descrição da jornada', 'area'],
      ['marcos', 'Marcos (um por linha, no formato "Rótulo: valor")', 'pares'], ['depoimento', 'Depoimento (opcional)', 'area'],
    ] },
    depoimentos: { tit: 'Depoimentos', txt: 'Nome ou identificação autorizada, modalidade ou plano e a nota de 1 a 5.', nomeItem: (x) => x.nome, campos: [
      ['nome', 'Nome ou identificação', 'texto', { req: true }], ['sobre', 'Modalidade ou plano', 'texto'], ['nota', 'Nota (1 a 5)', 'numero', { min: 1, max: 5, req: true }], ['texto', 'Depoimento', 'area', { req: true }],
    ] },
    galeria: { tit: 'Estrutura e galeria', txt: 'Fotos por categoria, mostradas no carrossel da seção Estrutura e galeria.', nomeItem: (x) => x.legenda, campos: [
      ['foto', 'Foto', 'img', { req: true }], ['legenda', 'Legenda', 'texto', { req: true }], ['cat', 'Categoria (ex.: Studios, Vestiário, Fachada)', 'texto', { req: true }],
    ] },
    conteudos: { tit: 'Conteúdos', txt: 'Textos curtos da equipe. Cada parágrafo numa linha.', nomeItem: (x) => x.titulo, campos: [
      ['titulo', 'Título', 'texto', { req: true }], ['cat', 'Categoria', 'texto'], ['data', 'Data', 'data', { req: true }], ['autor', 'Autor', 'sel', { op: opProfs }],
      ['foto', 'Foto', 'img'], ['resumo', 'Resumo', 'area'], ['corpo', 'Texto (um parágrafo por linha)', 'lista'],
    ] },
    avisos: { tit: 'Avisos do portal', txt: 'Comunicados que os alunos veem no Portal do Aluno, do mais novo para o mais antigo.', area: true, nomeItem: (x) => x.titulo, campos: [
      ['titulo', 'Título', 'texto', { req: true }], ['data', 'Data', 'data', { req: true }], ['unidade', 'Unidade', 'sel', { op: () => [['todas', 'Todas as unidades'], ...opUns()] }], ['texto', 'Texto', 'area', { req: true }],
    ] },
  };

  // ---------- campos do formulário ----------
  const campoImg = (k, val, rot, req = false) => `<div class="campo campo-img" data-campo-img="${k}"><span>${rot}</span>
    <div class="ci-linha"><img src="${K.foto(val || 'capa-retrato')}" alt="" width="96" height="96" data-ci-previa>
    <div class="ci-op"><label class="campo"><span class="sr">Escolher entre as fotos do site</span><select data-ci-sel>${D.fotos.map((f) => `<option value="${f}"${f === val ? ' selected' : ''}>${f}</option>`).join('')}${/^data:/.test(val || '') ? '<option value="__envio" selected>Foto enviada</option>' : ''}</select></label>
    <label class="ci-envio link">Enviar foto do computador<input type="file" accept="image/jpeg,image/png,image/webp" data-ci-arq class="sr"></label></div></div>
    <input type="hidden" name="${k}" value="${esc(val || '')}"${req ? ' required' : ''}></div>`;
  const campo = ([k, rot, tipo, o = {}], v) => {
    const req = o.req ? ' required' : '';
    if (tipo === 'img') return campoImg(k, v, rot, o.req);
    if (tipo === 'area') return `<label class="campo campo-largo"><span>${rot}</span><textarea name="${k}" rows="3"${req}>${esc(v ?? '')}</textarea></label>`;
    if (tipo === 'lista') return `<label class="campo campo-largo"><span>${rot}</span><textarea name="${k}" rows="4"${req}>${esc((v || []).join('\n'))}</textarea></label>`;
    if (tipo === 'pares') return `<label class="campo campo-largo"><span>${rot}</span><textarea name="${k}" rows="3">${esc((v || []).map(([a, b]) => `${a}: ${b}`).join('\n'))}</textarea></label>`;
    if (tipo === 'numero') return `<label class="campo"><span>${rot}</span><input type="number" name="${k}" value="${esc(v ?? '')}" step="${o.step || 1}"${o.min != null ? ` min="${o.min}"` : ''}${o.max != null ? ` max="${o.max}"` : ''}${req}></label>`;
    if (tipo === 'hora') return `<label class="campo"><span>${rot}</span><input type="time" name="${k}" value="${esc(v ?? '')}"${req}></label>`;
    if (tipo === 'data') return `<label class="campo"><span>${rot}</span><input type="date" name="${k}" value="${esc(v ?? '')}"${req}></label>`;
    if (tipo === 'check') return `<label class="aceite campo-largo"><input type="checkbox" name="${k}"${v ? ' checked' : ''}><span>${rot}</span></label>`;
    if (tipo === 'sel') return `<label class="campo"><span>${rot}</span><select name="${k}"${req}><option value="">Escolha</option>${o.op().map(([id, n]) => `<option value="${id}"${id === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
    if (tipo === 'multi') return `<fieldset class="campo-largo multi"><legend>${rot}</legend><div class="opcoes">${o.op().map(([id, n]) => `<label><input type="checkbox" name="${k}" value="${id}"${(v || []).includes(id) ? ' checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></fieldset>`;
    if (tipo === 'dias') return `<fieldset class="campo-largo multi"><legend>${rot}</legend><div class="opcoes">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label><input type="checkbox" name="${k}" value="${d}"${(v || []).includes(d) ? ' checked' : ''}><span>${R.CURTO[d]}</span></label>`).join('')}</div></fieldset>`;
    return `<label class="campo"><span>${rot}</span><input name="${k}" value="${esc(v ?? '')}"${o.padrao ? ` pattern="${o.padrao}"` : ''}${req}></label>`;
  };
  // lê o formulário de volta para o objeto, campo a campo, pelo tipo
  const lerForm = (f, esq, antes) => {
    const x = { ...antes };
    for (const [k, , tipo] of esq.campos) {
      if (tipo === 'multi') x[k] = $$(`[name="${k}"]:checked`, f).map((c) => c.value);
      else if (tipo === 'dias') x[k] = $$(`[name="${k}"]:checked`, f).map((c) => +c.value);
      else if (tipo === 'check') x[k] = f[k].checked;
      else if (tipo === 'numero') x[k] = f[k].value === '' ? '' : +f[k].value;
      else if (tipo === 'lista') x[k] = f[k].value.split('\n').map((t) => t.trim()).filter(Boolean);
      else if (tipo === 'pares') x[k] = f[k].value.split('\n').map((t) => t.split(':')).filter((p) => p.length > 1).map(([a, ...b]) => [a.trim(), b.join(':').trim()]);
      else x[k] = f[k].value.trim();
    }
    return x;
  };

  // foto enviada: reduzida no navegador (até 1400 px, JPEG) para caber no armazenamento
  const reduzFoto = (arq) => new Promise((ok, erro) => {
    if (!/^image\//.test(arq.type) || arq.size > 15e6) { erro(new Error('arquivo')); return; }
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src);
      ok(cv.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => erro(new Error('imagem'));
    img.src = URL.createObjectURL(arq);
  });
  const ligaImgs = (s) => {
    corpo.addEventListener('change', async (e) => {
      const box = e.target.closest('[data-campo-img]');
      if (!box) return;
      const oculto = $('input[type="hidden"]', box), previa = $('[data-ci-previa]', box);
      if (e.target.matches('[data-ci-sel]')) { if (e.target.value !== '__envio') { oculto.value = e.target.value; previa.src = K.foto(e.target.value); } return; }
      if (e.target.matches('[data-ci-arq]') && e.target.files[0]) {
        try {
          const url = await reduzFoto(e.target.files[0]);
          oculto.value = url; previa.src = url;
          const sel = $('[data-ci-sel]', box);
          if (!$('option[value="__envio"]', sel)) sel.insertAdjacentHTML('beforeend', '<option value="__envio">Foto enviada</option>');
          sel.value = '__envio';
          K.toast('Foto pronta. Salve para publicar.');
        } catch { K.toast('Não foi possível ler esta imagem. Use JPG, PNG ou WebP de até 15 MB.'); }
      }
    }, { signal: s });
  };
  const leImg = async (f, k) => f.querySelector(`input[type="hidden"][name="${k}"]`)?.value || '';

  // ---------- editor de lista único ----------
  const editorLista = (col, s) => {
    const esq = ESQ[col];
    const lista = () => (esq.area ? (K.config().area.avisos || D.area.avisos) : dd()[col]);
    const grava = (nova, aviso) => salvaCfg((cf) => { if (esq.area) cf.area.avisos = nova; else cf.conteudo[col] = nova; }, aviso);
    let sel = lista()[0]?.id || null;
    const pinta = () => {
      const l = lista(), item = por(l, sel);
      corpo.innerHTML = `${cabeca('Conteúdo', esq.tit, esq.txt)}
      <div class="editor cena-app">
        <div class="ed-lista">
          <ol>${l.map((x, i) => `<li${x.id === sel ? ' aria-current="true"' : ''}><button type="button" class="ed-item" data-sel="${esc(x.id)}">${esc(esq.nomeItem(x) || 'Sem nome')}</button>${esq.fixo ? '' : `<span class="ed-acoes"><button type="button" data-mv="${i}|-1" aria-label="Subir"${i ? '' : ' disabled'}>${I.cima}</button><button type="button" data-mv="${i}|1" aria-label="Descer"${i < l.length - 1 ? '' : ' disabled'}>${I.baixo}</button><button type="button" data-tira="${esc(x.id)}" aria-label="Excluir ${esc(esq.nomeItem(x))}">${I.lixo}</button></span>`}</li>`).join('')}</ol>
          ${esq.fixo ? '' : `<button type="button" class="link-seta" data-novo>${I.mais}Adicionar</button>`}
        </div>
        <form class="form ed-form" novalidate>${item ? `<div class="form-grade">${esq.campos.map((c) => campo(c, item[c[0]])).join('')}</div>
          <div class="ed-pe">${botao('Salvar', '', 'btn-cheio', 'check').replace('type="button"', 'type="submit"')}<p class="form-msg" data-msg role="status"></p></div>` : '<p class="vazio">Nada aqui ainda. Use "Adicionar".</p>'}</form>
      </div>`;
      K.ligaMagneticos(corpo); K.coletaCenas(); K.rola();
    };
    pinta();
    corpo.addEventListener('click', (e) => {
      const t = e.target;
      const b = t.closest('[data-sel]');
      if (b) { sel = b.dataset.sel; pinta(); $('.ed-form input, .ed-form select, .ed-form textarea', corpo)?.focus(); return; }
      if (t.closest('[data-novo]')) {
        const novo = { id: `${col}-${Date.now().toString(36)}` };
        esq.campos.forEach(([k, , tipo]) => { novo[k] = ['multi', 'dias', 'lista', 'pares'].includes(tipo) ? [] : tipo === 'check' ? false : ''; });
        if (col === 'evolucao') { novo.rotAntes = 'Começo'; novo.rotDepois = 'Agora'; }
        grava([...lista(), novo], 'Item criado. Preencha e salve.');
        sel = novo.id; pinta(); return;
      }
      const mv = t.closest('[data-mv]');
      if (mv) { const [i, d] = mv.dataset.mv.split('|').map(Number), l = lista(); [l[i], l[i + d]] = [l[i + d], l[i]]; grava(l, 'Ordem salva.'); pinta(); return; }
      const tira = t.closest('[data-tira]');
      if (tira && confirm('Excluir este item? Ele sai do site.')) { grava(lista().filter((x) => x.id !== tira.dataset.tira), 'Item excluído.'); sel = lista()[0]?.id || null; pinta(); }
    }, { signal: s });
    corpo.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      if (!K.valida(f)) return;
      for (const [k, rot, tipo, o = {}] of esq.campos) {
        if (o.req && (tipo === 'multi' || tipo === 'dias') && !$$(`[name="${k}"]:checked`, f).length) { $('[data-msg]', f).textContent = `Marque pelo menos uma opção em "${rot}".`; return; }
        if (o.req && tipo === 'img' && !f.querySelector(`[name="${k}"]`).value) { $('[data-msg]', f).textContent = `Escolha a ${rot.toLowerCase()}.`; return; }
      }
      const l = lista(), i = l.findIndex((x) => x.id === sel);
      l[i] = lerForm(f, esq, l[i]);
      if (col === 'avisos') l.sort((a, b) => String(b.data).localeCompare(String(a.data)));
      if (grava(l, col === 'evolucao' && !l[i].autorizado ? 'Salvo, mas sem o termo de autorização a história não aparece no site.' : 'Salvo. O site já mostra a alteração.')) pinta();
    }, { signal: s });
    ligaImgs(s);
  };

  // ===================== ALUNOS E AVALIAÇÕES =====================
  ABAS.alunos = (s) => {
    const alunos = [D.area.aluno, ...Banco.le('contas', [])];
    const cfg = K.config(), metricas = cfg.area.metricas || D.area.metricas;
    let atual = alunos[0];
    const reg = (id) => Banco.le(`aluno-${id}`, null) || { avaliacoes: id === D.area.aluno.id ? K.copia(D.area.aluno.avaliacoes) : [], imc: [], consenteImc: false, reservas: [], lidos: [] };
    const pinta = () => {
      const r = reg(atual.id), ms = metricas.filter((m) => m.ativo);
      corpo.innerHTML = `${cabeca('Alunos e avaliações', 'Avaliação física dos alunos.', 'Dados de saúde: acesso só para professores autorizados. Cada registro guarda quem avaliou. O aluno vê tudo no Portal do Aluno.')}
      ${quem.papel === 'admin' ? `<section class="cena-app metricas"><h2>Medidas que a academia registra</h2><div class="opcoes">${metricas.map((m) => `<label><input type="checkbox" data-metrica="${m.id}"${m.ativo ? ' checked' : ''}><span>${m.nome} (${m.un})</span></label>`).join('')}</div></section>` : ''}
      <div class="alunos cena-app">
        <div class="ed-lista"><ol>${alunos.map((a) => `<li${a.id === atual.id ? ' aria-current="true"' : ''}><button type="button" class="ed-item" data-aluno="${a.id}"><b>${esc(a.nome)}</b><small>${esc(a.matricula)}, ${esc(a.status)}</small></button></li>`).join('')}</ol></div>
        <div class="al-ficha">
          <h2>${esc(atual.nome)}</h2><p>Plano ${esc(por(dd().planos, atual.plano)?.nome || 'em validação')}. ${r.consenteImc ? 'Guarda histórico de IMC.' : 'Não guarda histórico de IMC.'}</p>
          <div class="tabela-rola"><table><thead><tr><th scope="col">Data</th><th scope="col">Altura</th>${ms.map((m) => `<th scope="col">${m.nome}</th>`).join('')}<th scope="col">Por</th></tr></thead><tbody>${r.avaliacoes.map((a) => `<tr><th scope="row">${K.dataBr(a.data)}</th><td>${a.altura || '-'} cm</td>${ms.map((m) => `<td>${a[m.id] ?? '-'}</td>`).join('')}<td>${esc(por(dd().equipe, a.prof)?.nome || 'Aluno')}</td></tr>`).join('') || `<tr><td colspan="${ms.length + 3}">Sem avaliações.</td></tr>`}</tbody></table></div>
          <form class="form" data-avaliacao novalidate><h3>Registrar avaliação</h3><div class="form-grade">
            <label class="campo"><span>Data</span><input type="date" name="data" required value="${K.chave(new Date())}"></label>
            <label class="campo"><span>Altura (cm)</span><input type="number" name="altura" required min="120" max="230" value="${r.avaliacoes.at(-1)?.altura || ''}"></label>
            ${ms.map((m) => `<label class="campo"><span>${m.nome} (${m.un})</span><input type="number" name="${m.id}" step="0.1" min="1" max="400"${m.id === 'peso' ? ' required' : ''}></label>`).join('')}
          </div>${botao('Salvar avaliação', '', 'btn-cheio', 'check').replace('type="button"', 'type="submit"')}<p class="form-msg" data-msg role="status"></p></form>
        </div>
      </div>`;
      K.ligaMagneticos(corpo); K.coletaCenas(); K.rola();
    };
    pinta();
    corpo.addEventListener('click', (e) => { const b = e.target.closest('[data-aluno]'); if (b) { atual = alunos.find((a) => a.id === b.dataset.aluno); pinta(); } }, { signal: s });
    corpo.addEventListener('change', (e) => {
      const m = e.target.closest('[data-metrica]');
      if (!m) return;
      salvaCfg((cf) => { cf.area.metricas = (cf.area.metricas || K.copia(D.area.metricas)).map((x) => (x.id === m.dataset.metrica ? { ...x, ativo: m.checked } : x)); }, 'Medidas do portal atualizadas.');
      ABAS.alunos(sinal());
    }, { signal: s });
    corpo.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      if (!K.valida(f)) return;
      const r = reg(atual.id), fd = new FormData(f), novo = { data: fd.get('data'), altura: +fd.get('altura'), prof: quem.prof || 'helio' };
      metricas.filter((m) => m.ativo).forEach((m) => { const v = parseFloat(fd.get(m.id)); if (!Number.isNaN(v)) novo[m.id] = v; });
      r.avaliacoes.push(novo); r.avaliacoes.sort((a, b) => a.data.localeCompare(b.data));
      Banco.grava(`aluno-${atual.id}`, r);
      K.toast(`Avaliação de ${atual.nome.split(' ')[0]} salva. Já aparece no Portal do Aluno.`);
      pinta();
    }, { signal: s });
  };

  // ===================== PERMISSÕES =====================
  ABAS.permissoes = () => {
    const linhas = [
      ['Seções, cores, textos e imagens do site', 'sim', 'não', 'não'], ['Planos, modalidades, professores, unidades e galeria', 'sim', 'não', 'não'],
      ['Histórias de evolução e depoimentos', 'sim', 'não', 'não'], ['Horários das aulas', 'sim', 'sim', 'não'], ['Avisos do portal', 'sim', 'sim', 'lê'],
      ['Avaliações físicas dos alunos', 'sim', 'sim', 'só as próprias'], ['Histórico de IMC', 'não', 'só com consentimento', 'só o próprio'],
      ['Reservar e cancelar aulas', 'não', 'não', 'sim'], ['Plano e matrícula', 'sim', 'lê', 'só o próprio'],
    ];
    corpo.innerHTML = `${cabeca('Permissões', 'Quem pode o quê.', `Você entrou como <b>${quem.papel === 'admin' ? 'administrador' : 'equipe'}</b>. No site real, cada papel é conferido no servidor a cada pedido, e não só nesta tela.`)}
    <div class="tabela-rola cena-app"><table class="permissoes"><thead><tr><th scope="col">Função</th><th scope="col"${quem.papel === 'admin' ? ' class="eu"' : ''}>Administrador</th><th scope="col"${quem.papel === 'equipe' ? ' class="eu"' : ''}>Equipe</th><th scope="col">Aluno</th></tr></thead>
    <tbody>${linhas.map(([f, ...v]) => `<tr><th scope="row">${f}</th>${v.map((x) => `<td class="p-${x === 'sim' ? 'sim' : x === 'não' ? 'nao' : 'parcial'}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };

  const sessao = Banco.le('sessao-painel', null, sessionStorage);
  const l = sessao && D.area.logins.find((x) => x.email === sessao.email);
  if (l) entra(l);
})();
