// Gera o Cotavia Premium (consultoria, contabilidade ou advocacia) em templates/escritorios/premium/cotavia-premium/.
// Uso: node templates/escritorios/_build-cotavia-premium/build.js [--ramos=consultoria,contabilidade|advocacia] [--saida=<pasta>]
// Os ramos ligados ficam no content.js (ramos); --ramos troca a escolha só nesta execução. Textos por perfil no perfis.js.
// Páginas: index.html (início), consultoria.html (quem somos, galeria e políticas), equipe.html (os consultores),
// solucoes.html (serviços por frente, simulador pessoa física x empresa, agendamento e dúvidas), conteudos.html e 404.html.
// Textos e dados ficam no content.js; interações no app.js; o botão de tema vem de templates/_comum/tema-bussola.js.
const fs = require('fs');
const path = require('path');
const C = require('./content');
const { I, emblema, marco } = require('./icons');
const T = require('../../_comum/tema-bussola');
const PERFIS = require('./perfis');

// ---------- ramos ligados: filtra frentes, equipe, sinais e artigos e escolhe o perfil de textos ----------
const arg = (nome) => (process.argv.find((a) => a.startsWith(`--${nome}=`)) || '').split('=')[1];
if (arg('ramos')) {
  const lista = arg('ramos').split(',');
  for (const nome of lista) if (!C.ramos[nome]) { console.error(`Ramo desconhecido: ${nome}. Use: ${Object.keys(C.ramos).join(', ')}`); process.exit(1); }
  for (const nome of Object.keys(C.ramos)) C.ramos[nome].ativo = lista.includes(nome);
}
const ATIVOS = Object.keys(C.ramos).filter((nome) => C.ramos[nome].ativo);
if (!ATIVOS.length) { console.error('Ligue pelo menos um ramo em content.js (ramos).'); process.exit(1); }
const ADV = C.ramos.advocacia.ativo;
if (ADV && ATIVOS.length > 1) {
  console.error('A advocacia só pode ficar ligada sozinha: o Código de Ética da OAB (art. 40, IV) proíbe anunciar a advocacia junto com outra atividade. Desligue os outros ramos ou faça um site separado.');
  process.exit(1);
}
const FOTOS_EQUIPE = C.equipe.map((p) => p.foto);
C.segmentos = C.segmentos.filter((s) => C.ramos[s.ramo].ativo);
const LIGADAS = new Set(C.segmentos.map((s) => s.id));
C.equipe = C.equipe.filter((p) => p.segmentos.some((s) => LIGADAS.has(s))).map((p) => ({ ...p, segmentos: p.segmentos.filter((s) => LIGADAS.has(s)) }));
C.artigos = C.artigos.filter((a) => LIGADAS.has(a.segmento) && C.equipe.some((p) => p.id === a.autor));
// retratos de quem ficou de fora não vão para o site nem para os créditos
const FORA = new Set(FOTOS_EQUIPE.filter((f) => !C.equipe.some((p) => p.foto === f)));
const TEM = { consultoria: C.ramos.consultoria.ativo, contabilidade: C.ramos.contabilidade.ativo, liberais: LIGADAS.has('liberais') };
TEM.pacotes = C.segmentos.some((s) => s.servicos.some((x) => x.pacote));

const M = ADV ? { ...C.marca, ...C.marcaAdvocacia }
  : { ...C.marca, descritor: TEM.consultoria ? 'Consultoria' : 'Contabilidade', responsavelRotulo: 'Responsável técnica' };
if (!ADV) M.completo = `${M.nome} ${M.descritor}`;
const NUM_M = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
const NUM_F = ['zero', 'uma', 'duas', ...NUM_M.slice(3)];
// profissões da equipe ligada, pelo conselho de cada registro (texto da equipe)
const PROF = { CRC: ['contador', 'contadores'], CRA: ['administrador', 'administradores'], CORECON: ['economista', 'economistas'], OAB: ['advogado', 'advogados'] };
const contaProf = {};
for (const p of C.equipe) { const k = p.registro.split(/[-/ ]/)[0]; contaProf[k] = (contaProf[k] || 0) + 1; }
const listaPt = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l.at(-1)}` : l[0] || '');
const profissoes = listaPt(Object.entries(contaProf).map(([k, n]) => (n === 1 ? `um ${PROF[k][0]}` : PROF[k][1])));
const X = PERFIS[ADV ? 'advocacia' : 'consultoria']({
  M, tem: TEM, profissoes,
  n: { frentes: C.segmentos.length, pessoas: C.equipe.length },
  qt: (n, fem, um, varios) => `${(fem ? NUM_F : NUM_M)[n] || n} ${n === 1 ? um : varios}`,
  cap: (s) => s.charAt(0).toUpperCase() + s.slice(1),
});
// listas que o perfil jurídico substitui; no outro perfil os sinais seguem as frentes ligadas e os números são contados
for (const k of ['rota', 'compromissos', 'politicas', 'faq', 'depoimentos', 'carrossel', 'galeria', 'instagram']) if (X[k]) C[k] = X[k];
C.sinais = (X.sinais || C.sinais).filter(([, , seg]) => LIGADAS.has(seg));
C.numeros = X.numeros || C.numeros.map((n) => (n.conta ? { ...n, valor: { frentes: C.segmentos.length }[n.conta] } : n));
const TM = X.termos;

const SAIDA = arg('saida') ? path.resolve(arg('saida')) : path.join(__dirname, '..', 'premium', 'cotavia-premium');
const TEMA_CHAVE = 'cotavia-tema';
const COR_CLARO = '#F6F1EA';
const COR_ESCURO = '#120C14';
const creditos = JSON.parse(fs.readFileSync(path.join(__dirname, 'img', 'creditos.json'), 'utf8')).filter((c) => !FORA.has(c.arq));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wa = (msg) => `https://wa.me/${M.whatsapp}?text=${encodeURIComponent(msg)}`;
const foto = (nome) => `assets/img/fotos/${nome}.webp`;
const video = (nome) => `assets/video/${nome}`;
const eq = Object.fromEntries(C.equipe.map((p) => [p.id, p]));
const sg = Object.fromEntries(C.segmentos.map((s) => [s.id, s]));
const endereco = `${M.rua}, ${M.bairro}, ${M.cidade}, ${M.uf}`;
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const dataBR = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const primeiro = (nome) => nome.split(' ')[0];
const quem = (segId) => C.equipe.filter((p) => p.segmentos.includes(segId));
const WA_OLA = X.waOla;
const pacotes = C.segmentos.flatMap((s) => s.servicos.filter((x) => x.pacote).map((x) => ({ ...x, seg: s })));
// custo mensal dos pacotes de profissional liberal, usado no simulador (um só lugar para o preço: content.js)
const precoDe = (nome) => (TEM.liberais ? Number(sg.liberais.servicos.find((x) => x.nome === nome).valor.replace(/\D/g, '')) : 0);
// valor de cada serviço: na advocacia não aparece (honorários só em proposta por escrito)
const valorDe = (x, curto) => (x.valor ? (curto ? x.valor.replace(' por mês', '/mês') : x.valor) : (curto ? 'proposta' : 'Proposta por escrito'));

// botão da marca: uma onda da cor de fundo sobe no hover, como água enchendo um vale, e o texto rola
const corpoBtn = (txt, ic = I.dir) => `<span class="btn-onda" aria-hidden="true"></span><span class="btn-txt" data-txt="${esc(txt)}"><span>${txt}</span></span>${ic}`;
const btn = (href, txt, cls = 'btn-aurora', extra = '', ic) => `<a class="btn ${cls}" href="${href}" data-magnetic${extra}>${corpoBtn(txt, ic)}</a>`;
const botao = (txt, cls = 'btn-tinta', extra = '', ic) => `<button class="btn ${cls}" data-magnetic${extra}>${corpoBtn(txt, ic)}</button>`;
// título de seção: as palavras sobem uma a uma (o app.js separa as palavras)
const tit = (tag, id, html, cls = '') => `<${tag}${id ? ` id="${id}"` : ''} class="palavras ${cls}">${html}</${tag}>`;
// fundo de curvas de nível desenhado pelo app.js (estático; "vivo" anda com o tempo e sobe com o mouse)
const relevo = (cls, modo = 'parado') => `<canvas class="relevo ${cls}" data-relevo="${modo}" aria-hidden="true"></canvas>`;

// ---------- partes comuns ----------
const PAGINAS = [
  ['index.html', 'Início'],
  ['consultoria.html', X.paginaSobre],
  ['equipe.html', 'Equipe'],
  ['solucoes.html', 'Soluções'],
  ['conteudos.html', 'Conteúdos'],
];

const FONTES = 'https://fonts.googleapis.com/css2?family=Funnel+Display:wght@500;600;700&family=Funnel+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Spline+Sans+Mono:wght@400;500&display=swap';

const head = (pagina, titulo, desc) => `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="${COR_CLARO}">
<link rel="canonical" href="${M.dominio}/${pagina === 'index.html' ? '' : pagina}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${M.dominio}/${foto('bh-serra')}">
<link rel="icon" href="assets/img/emblema.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTES}" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
${T.head(TEMA_CHAVE)}
<script>try{var r=document.documentElement,s=sessionStorage;if(s.getItem("cotavia-cg")||matchMedia("(prefers-reduced-motion: reduce)").matches)r.classList.add("sem-cg");if(s.getItem("cotavia-troca")){r.classList.add("chegando");s.removeItem("cotavia-troca");}}catch(e){}</script>
</head>`;

// carregando: as curvas de nível se desenham de fora para dentro, o altímetro sobe até a cota da Serra do Curral
// e a tela se fecha num círculo em direção ao cume
const carregando = `<div class="carregando" aria-hidden="true">
  ${relevo('relevo-cg')}
  <div class="cg-centro">
    ${emblema('cg-emblema')}
    <p class="cg-nome">${M.nome.toLowerCase().split('').map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}</p>
  </div>
  <p class="cg-rodape"><span>Traçando a rota</span><span class="cg-alt"><b data-cg-num>0</b> m</span></p>
</div>
<div class="cortina" aria-hidden="true">${emblema('cortina-emblema')}</div>`;

const logo = (cls = '') => `<a class="logo ${cls}" href="index.html" aria-label="${M.completo}, início">${emblema()}<span class="logo-txt"><b>${M.nome.toLowerCase()}</b><small>${X.logoSub}</small></span></a>`;

// altímetro fixo na lateral (computador): a página inteira é uma subida de 820 m a 1.390 m
const altimetro = `<div class="altimetro" aria-hidden="true" data-altimetro>
  <span class="alt-num"><b data-alt-num>820</b> m</span>
  <span class="alt-trilho"><i></i></span>
  <span class="alt-rot">cota</span>
</div>`;

const topo = (pagina) => {
  const links = PAGINAS.map(([href, nome]) => `<a href="${href}"${href === pagina ? ' aria-current="page"' : ''}>${nome}</a>`).join('');
  return `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <div class="topo-in">
    ${logo()}
    <nav class="nav" aria-label="Principal">${links}</nav>
    ${btn('solucoes.html#agendar', X.cta, 'btn-aurora topo-cta')}
    <button type="button" class="menu-btn" data-menu aria-expanded="false" aria-controls="menu-cel" aria-label="Abrir menu"><span class="mb-linhas" aria-hidden="true"><i></i><i></i><i></i></span></button>
  </div>
  <div class="menu-cel" id="menu-cel" inert>
    ${relevo('relevo-menu')}
    <nav aria-label="Menu do celular">${links}</nav>
    ${btn('solucoes.html#agendar', X.cta)}
    <div class="menu-tema"><span>Tema</span>${T.compacto('claro')}</div>
  </div>
</header>
${T.bussola('tema-lado', 'claro')}
${altimetro}`;
};

const rodape = `<footer class="rodape">
  ${relevo('relevo-rodape')}
  <div class="rod-in">
    <div class="rod-topo">
      <div class="rod-marca">
        ${logo('logo-grande')}
        <p class="rod-frase">${X.rodFrase}</p>
        <div class="redes"><a href="${M.instagram}" target="_blank" rel="noopener" aria-label="Instagram ${M.instagramUser}">${I.insta}</a><a href="${M.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn">${I.linkedin}</a><a href="${wa(WA_OLA)}" target="_blank" rel="noopener" aria-label="WhatsApp">${I.whats}</a></div>
      </div>
      <div class="rod-cols">
        <div><h3>${ADV ? 'Escritório' : 'Consultoria'}</h3><ul><li><a href="consultoria.html">Quem somos</a></li><li><a href="equipe.html">Equipe</a></li><li><a href="consultoria.html#politicas">Políticas</a></li><li><a href="conteudos.html">Conteúdos</a></li><li><a href="solucoes.html#duvidas">Dúvidas</a></li></ul></div>
        <div><h3>Soluções</h3><ul>${C.segmentos.map((s) => `<li><a href="solucoes.html#${s.id}">${s.nome}</a></li>`).join('')}${TEM.liberais ? '<li><a href="solucoes.html#simulador">Pessoa física ou PJ</a></li>' : ''}</ul></div>
        <div><h3>Canais de atendimento</h3><ul class="rod-canais">
          <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
          <li>${I.whats}<a href="${wa(WA_OLA)}" target="_blank" rel="noopener">WhatsApp ${M.whatsappTexto}</a></li>
          <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
          <li>${I.predio}<span>Presencial na ${M.bairro}, com hora marcada</span></li>
          <li>${I.video}<span>Vídeo para todo o Brasil</span></li>
        </ul></div>
        <div><h3>Horário</h3><ul class="rod-horario">${C.horarioTexto.map((h) => `<li>${h}</li>`).join('')}</ul><p class="aberto" data-aberto></p></div>
      </div>
    </div>
    <div class="mapa-linha">
      <div class="map-box">
        <img src="assets/img/mapa_savassi.webp" alt="Mapa da ${M.bairro}, em ${M.cidade}, com a localização da ${M.completo}" width="1240" height="760" loading="lazy">
        <span class="pin" style="left:68%" aria-hidden="true"></span>
        <div class="map-info"><b>${M.completo}</b><span>${endereco}, CEP ${M.cep}</span><span>${C.horarioTexto.slice(0, 2).join('. ')}</span>
          <div class="mbtns"><a href="${M.mapsUrl}" target="_blank" rel="noopener">${I.pino}Abrir no Maps</a><a href="${M.rotaUrl}" target="_blank" rel="noopener">${I.rota}Como chegar</a></div>
        </div>
        <span class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></span>
      </div>
      <div class="onde">
        <h2>Onde atendemos</h2>
        <p>${X.ondeTxt}</p>
        <ul class="cidades" data-iguais>${C.cidades.map((c) => `<li>${c}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="rod-legal">
      <p><b>${M.razao}</b>, CNPJ ${M.cnpj}. ${M.registroEmpresa}. ${M.responsavelRotulo}: ${M.responsavel}.<br>${endereco}, CEP ${M.cep}. ${M.telefone}. ${M.email}.</p>
      <ul class="rod-links">
        <li><button type="button" class="link" data-legal="servico">Termos de prestação de serviço</button></li>
        <li><button type="button" class="link" data-legal="uso">Termos de uso</button></li>
        <li><button type="button" class="link" data-legal="privacidade">Política de privacidade</button></li>
        <li><a href="consultoria.html#politicas">${X.polLink}</a></li>
        <li><button type="button" class="link" data-cookies>Preferências de cookies</button></li>
      </ul>
      <p class="rod-aviso">${X.rodAviso}</p>
      <p>© <span data-ano>2026</span> ${M.completo}.</p>
      <details class="creditos"><summary>Créditos das imagens e vídeos</summary><ul>${creditos.map((c) => `<li>${c.arq}: <a href="${c.url}" target="_blank" rel="noopener">${esc(c.autor)}</a>, ${c.fonte}</li>`).join('')}<li>Vídeos: <a href="https://mixkit.co/" target="_blank" rel="noopener">Mixkit</a>, licença livre</li><li>Mapa: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores do OpenStreetMap</a></li></ul></details>
    </div>
  </div>
  <p class="rod-gigante" aria-hidden="true">${M.nome.toLowerCase()}</p>
</footer>
<a class="whats-flutua" href="${wa(X.waFlutua)}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp" data-magnetic>${I.whats}<span>WhatsApp</span></a>
<div class="cookies" id="cookies" role="region" aria-label="Aviso de cookies" hidden>
  <p>Guardamos no seu navegador o tema escolhido e esta preferência. A medição de visitas só é ligada se você aceitar. <button type="button" class="link" data-legal="privacidade">Saiba mais</button></p>
  <div class="ck-btns" data-iguais><button type="button" class="btn btn-tinta" data-ck="todos">${corpoBtn('Aceitar todos', '')}</button><button type="button" class="btn btn-linha" data-ck="essenciais">${corpoBtn('Só os essenciais', '')}</button></div>
</div>`;

// ---------- janelas legais (todas as páginas) ----------
const LEGAIS = {
  servico: ['Termos de prestação de serviço', X.legais ? X.legais.servico : `
    <p>Estes termos resumem como a ${M.razao} presta serviços de consultoria, planejamento tributário e rotina contábil. O que vale para cada cliente é o contrato assinado, que prevalece sobre este resumo.</p>
    <h3>Contratação</h3><p>Pacotes mensais começam com a adesão e o contrato assinado. Projetos começam com a proposta por escrito aceita, com escopo, prazo, entregas e valor. Cada frente tem um consultor responsável, com o registro profissional indicado no contrato.</p>
    <h3>Responsabilidade técnica</h3><p>Os serviços contábeis e o planejamento tributário seguem as Normas Brasileiras de Contabilidade e são assinados por contador com registro no CRC-MG. O valor dos tributos depende da lei e das informações do cliente: nenhum estudo ou simulação é garantia de economia.</p>
    <h3>Documentos e prazos</h3><p>O cliente envia os documentos do mês até o dia 5, pelo portal. Documentos fora do prazo podem mudar a data das entregas, e o escritório avisa por escrito. Multas causadas por atraso do cliente ficam com o cliente; por falha do escritório, com o escritório.</p>
    <h3>Pagamento e cancelamento</h3><p>Mensalidades vencem no dia 10. Pacotes não têm fidelidade e podem ser cancelados com 30 dias de aviso, sem multa. Em projetos, o cancelamento cobra apenas as etapas entregues.</p>
    <h3>Sigilo</h3><p>O escritório guarda sigilo sobre tudo o que souber em razão do trabalho, conforme o Código de Ética Profissional do Contador (NBC PG 01) e a LGPD.</p>
    <h3>Encerramento</h3><p>Ao fim do contrato, o escritório entrega a documentação e as informações necessárias ao novo responsável.</p>`],
  uso: ['Termos de uso', X.legais ? X.legais.uso : `
    <p>Ao usar este site, você concorda com estes termos. O site da ${M.completo} tem caráter informativo.</p>
    <h3>Conteúdo informativo</h3><p>Os conteúdos explicam temas tributários e de gestão de forma geral e não substituem a orientação para o seu caso. As regras mudam com frequência: confira a data de cada texto.</p>
    <h3>${TEM.liberais ? 'Simulador e sinais' : 'Teste de sinais'}</h3><p>${TEM.liberais ? 'O simulador de pessoa física ou empresa e o teste de sinais usam' : 'O teste de sinais usa'} premissas simplificadas e números que você informa. O resultado é uma estimativa para comparação, não uma recomendação nem uma promessa de economia.</p>
    <h3>Preços</h3><p>Os valores "a partir de" valem para empresas com volume padrão de notas, funcionários e atividades, e podem mudar depois do diagnóstico. O valor final fica na proposta ou no contrato.</p>
    <h3>Formulários</h3><p>Use os formulários só para dizer o assunto e combinar o contato. Não envie documentos, senhas ou dados bancários por eles.</p>
    <h3>Propriedade</h3><p>Textos, marca e imagens pertencem à consultoria ou aos autores indicados nos créditos. A reprodução dos conteúdos é permitida com citação da fonte.</p>
    <h3>Links externos</h3><p>Links para outros sites, como mapas e redes sociais, abrem em nova aba e seguem as regras desses serviços.</p>`],
  privacidade: ['Política de privacidade', `
    <p>A ${M.razao}, CNPJ ${M.cnpj}, é a controladora dos dados enviados por este site e os trata conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018) e ${X.legais ? X.legais.sigilo : 'o sigilo profissional'}.</p>
    <h3>Dados que coletamos</h3><p>Nome, e-mail, telefone ou WhatsApp, empresa, assunto e a mensagem que você escrever nos formulários de contato, de agendamento e da carta mensal. ${X.legais ? X.legais.coleta : (TEM.liberais ? 'Os números digitados no simulador e as respostas do teste de sinais ficam só no seu navegador e não são enviados.' : 'As respostas do teste de sinais ficam só no seu navegador e não são enviadas.')}</p>
    <h3>Para que usamos</h3><p>Só para responder ao seu pedido, marcar a conversa e, se você pedir, enviar a carta mensal por e-mail. Não vendemos nem compartilhamos dados para publicidade.</p>
    <h3>Confidencialidade</h3><p>Os dados enviados são tratados como confidenciais e acessados apenas pela equipe que vai atender você.</p>
    <h3>Por quanto tempo guardamos</h3><p>Pedidos que não viram contratação são apagados em até 6 meses. ${X.legais ? X.legais.guarda : 'Dados de clientes são guardados pelo tempo exigido pela lei fiscal e trabalhista.'}</p>
    <h3>Seus direitos</h3><p>Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados, e retirar o consentimento, pelo e-mail ${M.email}. Encarregada de dados: ${M.responsavel.split(',')[0]}.</p>
    <h3>Cookies e armazenamento</h3><p>O site guarda no seu navegador: a escolha de cookies (cotavia-cookies), o tema claro ou escuro (cotavia-tema) e marcações temporárias da visita (abertura e passagem entre páginas). A medição de visitas, quando existir, só é ligada depois de "Aceitar todos". Não usamos cookies de publicidade. Você pode mudar a escolha em "Preferências de cookies", no rodapé.</p>`],
};

const janelas = `${Object.entries(LEGAIS).map(([id, [titulo, corpo]]) => `<dialog class="janela jan-legal" data-jan-legal="${id}" aria-labelledby="jl-${id}">
  <div class="jan-in"><button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button>
    <h2 id="jl-${id}">${titulo}</h2><div class="jan-texto">${corpo}</div></div>
</dialog>`).join('\n')}
<dialog class="janela jan-foto" data-jan-foto aria-label="Foto ampliada">
  <button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button>
  <figure><img data-jf-img src="" alt=""><figcaption data-jf-leg></figcaption></figure>
</dialog>`;

// dados lidos pelo app.js
const dados = {
  wa: M.whatsapp,
  marca: M.completo,
  horario: C.horario,
  equipe: C.equipe.map(({ id, nome, registro, segmentos, agenda, foto: f }) => ({ id, nome, registro, segmentos, agenda, foto: foto(f) })),
  segmentos: C.segmentos.map((s) => ({ id: s.id, nome: s.nome, cor: s.cor })),
  sinais: C.sinais.length,
  termos: TM,
  medidor: X.medidor,
  rota: C.rota.map((r) => ({ nome: r.nome, cota: r.cota })),
  referencias: TEM.liberais && { ...C.referencias, irMensal: C.referencias.irMensal.map(([a, b, c]) => [a === Infinity ? 1e12 : a, b, c]), custoPF: precoDe('Pacote Carnê-Leão'), custoPJ: precoDe('Pacote Liberal PJ') },
  artigos: C.artigos.map((a) => ({ ...a, autorNome: eq[a.autor].nome, autorReg: eq[a.autor].registro, segNome: sg[a.segmento].nome, cor: sg[a.segmento].cor, dataTexto: dataBR(a.data), foto: foto(a.foto) })),
};

const pagina = (arquivo, titulo, desc, corpo) => `${head(arquivo, titulo, desc)}
<body data-pagina="${arquivo.replace('.html', '')}">
${carregando}
${topo(arquivo)}
<main id="conteudo">
${corpo}
</main>
${rodape}
${janelas}
<script type="application/json" id="ct-dados">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

// ---------- blocos reaproveitados entre páginas ----------
const contato = `<section class="contato" id="contato" aria-labelledby="contato-tit">
  <div class="sec-in contato-in">
    <div class="contato-txt">
      <p class="apoio">Contato</p>
      ${tit('h2', 'contato-tit', X.contatoTit)}
      <p>${X.contatoTxt}</p>
      <ul class="contato-canais">
        <li>${I.whats}<a href="${wa(WA_OLA)}" target="_blank" rel="noopener">WhatsApp ${M.whatsappTexto}</a></li>
        <li>${I.fone}<a href="tel:${M.telefoneLink}">${M.telefone}</a></li>
        <li>${I.email}<a href="mailto:${M.email}">${M.email}</a></li>
        <li>${I.pino}<span>${M.rua}, ${M.bairro}</span></li>
      </ul>
    </div>
    <form class="form" data-contato novalidate>
      <div class="form-grade">
        <label class="campo"><span>Nome completo</span><input name="nome" autocomplete="name" required></label>
        <label class="campo"><span>E-mail</span><input name="email" type="email" autocomplete="email" required></label>
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(31) 90000-0000" data-mascara required></label>
        <label class="campo"><span>Empresa ou profissão (opcional)</span><input name="empresa" autocomplete="organization"></label>
        <label class="campo campo-largo"><span>Assunto</span><select name="assunto" required><option value="">Escolha a ${TM.frente}</option>${C.segmentos.map((s) => `<option>${s.nome}</option>`).join('')}<option>Ainda não sei</option></select></label>
      </div>
      <fieldset class="opcoes"><legend>Prefere o retorno por</legend><div class="opcoes-in" data-iguais>
        <label><input type="radio" name="retorno" value="WhatsApp" checked><span>WhatsApp</span></label>
        <label><input type="radio" name="retorno" value="E-mail"><span>E-mail</span></label>
        <label><input type="radio" name="retorno" value="Telefone"><span>Telefone</span></label>
      </div></fieldset>
      <label class="campo"><span>Em poucas linhas, o que você precisa</span><textarea name="msg" rows="3" maxlength="400" placeholder="${X.msgExemplo}"></textarea><small class="contador" data-contador>0 de 400</small></label>
      <p class="sigilo">${I.cadeado}<span>Os dados enviados são confidenciais e usados só para responder a você. Não inclua documentos, senhas ou dados bancários.</span></p>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e autorizo o contato sobre este pedido.</span></label>
      ${botao('Enviar pedido de contato', 'btn-tinta', ' type="submit"')}
      <p class="form-msg" data-msg role="status"></p>
      <div class="form-ok" data-ok hidden>
        <h3>Pedido recebido</h3>
        <p>Protocolo <b data-protocolo></b>. A equipe responde em até 1 dia útil pelo canal escolhido.</p>
        <a class="btn btn-linha" data-ok-wa href="#" target="_blank" rel="noopener">${corpoBtn('Adiantar pelo WhatsApp', I.whats)}</a>
      </div>
    </form>
  </div>
</section>`;

const cartaoArtigo = (a, cls = '') => `<article class="art ${cls}" data-seg="${a.segmento}" data-cor="${sg[a.segmento].cor}">
  <button type="button" class="art-btn" data-art="${a.id}" data-cursor="Ler" aria-label="Ler: ${esc(a.titulo)}">
    <span class="art-foto revela"><img src="${foto(a.foto)}" alt="" width="1500" height="1000" loading="lazy"></span>
    <span class="art-txt">
      <span class="etiqueta">${sg[a.segmento].nome}</span>
      <span class="art-tit">${a.titulo}</span>
      <span class="art-res">${a.resumo}</span>
      <span class="art-meta">${eq[a.autor].nome}, ${dataBR(a.data)}, ${a.leitura} min</span>
    </span>
  </button>
</article>`;

const janelaArtigo = `<dialog class="janela jan-art" data-jan-art aria-labelledby="ja-tit">
  <div class="jan-in"><button type="button" class="jan-fechar" data-fechar aria-label="Fechar">${I.fechar}</button>
    <img data-ja-foto src="" alt="" width="1500" height="1000">
    <div class="ja-txt"><p class="etiqueta" data-ja-seg></p><h2 id="ja-tit" data-ja-tit></h2><p class="ja-meta" data-ja-meta></p><div data-ja-corpo></div>
      <p class="ja-aviso">${X.artAviso}</p>
      ${btn('solucoes.html#agendar', 'Agendar uma conversa', 'btn-tinta')}</div>
  </div>
</dialog>`;

// capa escura das páginas internas, com curvas de nível ao fundo
const capaInterna = (id, apoio, linhas, sub, extra = '', fotoNome = '') => `<section class="capa-int" aria-labelledby="${id}">
  ${relevo('relevo-ci')}
  ${fotoNome ? `<img class="ci-foto" src="${foto(fotoNome)}" alt="" width="1500" height="1000" fetchpriority="high">` : ''}
  <div class="ci-in">
    <p class="apoio">${apoio}</p>
    <h1 id="${id}" class="ci-tit">${linhas.map((l) => `<span class="ln"><span>${l}</span></span>`).join(' ')}</h1>
    ${sub ? `<p class="ci-sub">${sub}</p>` : ''}
    ${extra}
  </div>
</section>`;

// ---------- INÍCIO ----------
const inicio = `<section class="capa" aria-labelledby="capa-tit">
  <video class="capa-video" autoplay muted loop playsinline preload="metadata" poster="${video('capa.webp')}" aria-hidden="true"><source src="${video('capa.mp4')}" type="video/mp4"></video>
  ${relevo('relevo-capa', 'vivo')}
  <div class="capa-in">
    <p class="apoio capa-apoio">${X.capaApoio}</p>
    <h1 id="capa-tit" class="capa-tit"><span class="ln"><span>${X.capaTit[0]}</span></span> <span class="ln">${X.capaTit[1]}</span></h1>
    <div class="capa-baixo">
      <p class="capa-sub">${X.capaSub}</p>
      <div class="capa-btns">${btn('solucoes.html#agendar', X.cta)}${TEM.pacotes ? btn('#pacotes', 'Ver os pacotes', 'btn-vazado') : btn('#frentes', `Ver as ${TM.frentes}`, 'btn-vazado')}</div>
    </div>
    <dl class="capa-numeros">${C.numeros.map((n) => `<div><dt data-conta="${n.valor}"${n.ano ? ' data-ano-conta' : ''}>${n.valor}</dt><dd>${n.texto}</dd></div>`).join('')}</dl>
  </div>
  <p class="capa-rolar" aria-hidden="true"><span>Role para subir</span><i></i></p>
</section>
<div class="faixa" aria-hidden="true"><div class="faixa-in">${Array(4).fill(C.segmentos.map((s) => `<span>${s.nome}</span>${marco}`).join('')).join('')}</div></div>

<section class="sinais" id="sinais" aria-labelledby="sinais-tit">
  <div class="sec-in sinais-grade">
    <div class="sinais-txt">
      <p class="apoio">Teste rápido</p>
      ${tit('h2', 'sinais-tit', X.sinaisTit)}
      <p>${X.sinaisTxt}</p>
      <ul class="sinais-lista" data-sinais>
        ${C.sinais.map(([t, d, seg], i) => `<li><button type="button" aria-pressed="false" data-sinal="${i}" data-seg="${seg}"><span class="si-caixa" aria-hidden="true"></span><span><b>${t}</b><small>${d}</small></span></button></li>`).join('')}
      </ul>
    </div>
    <aside class="medidor" data-medidor aria-live="polite" aria-label="Resultado do teste">
      <div class="med-escala" aria-hidden="true"><span class="med-zona" data-z="risco">Hora de planejar</span><span class="med-zona" data-z="alerta">Atenção</span><span class="med-zona" data-z="rumo">No rumo</span><i class="med-ponteiro"></i></div>
      <div class="med-txt">
        <p class="apoio">Sua leitura</p>
        <p class="med-estado" data-med-estado>No rumo</p>
        <p class="med-desc" data-med-desc>${X.medidor.rumo}</p>
        <p class="med-frente" data-med-frente hidden></p>
        ${btn('solucoes.html#agendar', ADV ? 'Agendar a conversa' : 'Agendar o diagnóstico', 'btn-tinta', ' data-med-link')}
      </div>
    </aside>
  </div>
</section>

<section class="frentes" id="frentes" aria-labelledby="frentes-tit">
  <div class="sec-in">
    <div class="sec-cab sec-cab-lado">
      <div><p class="apoio">O que fazemos</p>${tit('h2', 'frentes-tit', X.frentesTit)}</div>
      <p>${X.frentesTxt}</p>
    </div>
    <ol class="escada" data-escada>
      ${C.segmentos.map((s, i) => `<li class="degrau" data-cor="${s.cor}" style="--i:${i}"><a href="solucoes.html#${s.id}" data-cursor="Ver">
        <span class="dg-foto"><img src="${foto(s.foto)}" alt="" width="1500" height="1000" loading="lazy"></span>
        <span class="dg-txt">
          <span class="dg-nome">${s.nome}</span>
          <span class="dg-res">${s.resumo}</span>
          <span class="dg-lista">${s.servicos.map((x) => `<span><span>${x.nome}</span><b>${valorDe(x, true)}</b></span>`).join('')}</span>
          <span class="dg-quem">${quem(s.id).map((p) => `<img src="${foto(p.foto)}" alt="${p.nome}" width="880" height="1100" loading="lazy">`).join('')}<span>com ${quem(s.id).map((p) => primeiro(p.nome)).join(' e ')}</span></span>
        </span>
        <span class="dg-seta">${I.diag}</span>
      </a></li>`).join('')}
    </ol>
    <div class="lado-ctrl" role="group" aria-label="Passar as ${TM.frentes}"><button type="button" data-lado="-1" data-alvo=".escada" aria-label="Anterior">${I.esq}</button><button type="button" data-lado="1" data-alvo=".escada" aria-label="Próxima">${I.dir}</button></div>
  </div>
</section>

<section class="rota" id="metodo" aria-labelledby="rota-tit" data-rota>
  <div class="rota-pin">
    <div class="rota-palco" data-palco data-cursor="Girar">
      <canvas class="rota-canvas" data-montanha aria-hidden="true"></canvas>
      <img class="rota-reserva" src="${foto('bh-serra')}" alt="" width="1920" height="1080" loading="lazy" hidden>
      <p class="rota-cota" aria-hidden="true"><span data-rota-cota>${C.rota[0].cota}</span></p>
    </div>
    <div class="rota-txt">
      <p class="apoio">Como trabalhamos</p>
      ${tit('h2', 'rota-tit', X.rotaTit)}
      <ol class="rota-etapas" data-rota-etapas>
        ${C.rota.map((r, i) => `<li class="re" data-etapa="${i}"><p class="re-cota">${r.cota}</p><h3>${r.nome}</h3><p>${r.texto}</p><p class="re-prazo">${I.relogio}<span>${r.prazo}</span></p></li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="filme" aria-labelledby="filme-tit" data-filme>
  <div class="filme-quadro">
    <video class="filme-video" muted loop playsinline preload="none" poster="${video('metodo.webp')}" data-video-tela aria-hidden="true"><source src="${video('metodo.mp4')}" type="video/mp4"></video>
    <div class="filme-txt">
      ${tit('h2', 'filme-tit', X.filmeTit)}
      <ul class="compromissos">${C.compromissos.map((c) => `<li><h3>${c.titulo}</h3><p>${c.texto}</p></li>`).join('')}</ul>
    </div>
  </div>
</section>

${TEM.pacotes ? `<section class="pacotes" id="pacotes" aria-labelledby="pac-tit">
  <div class="sec-in">
    <div class="sec-cab sec-cab-lado">
      <div><p class="apoio">Pacotes mensais</p>${tit('h2', 'pac-tit', 'Para quem está começando <em>ou atende por conta própria.</em>')}</div>
      <p>Preço fixo, sem fidelidade e com tudo o que o mês pede. Para empresas maiores, a proposta sai depois do diagnóstico.</p>
    </div>
    <ul class="serra" data-serra>
      ${pacotes.map((x, i) => `<li class="pico" data-cor="${x.seg.cor}" style="--i:${i}">
        <p class="etiqueta">${x.seg.nome}</p>
        <h3>${x.nome.replace('Pacote ', '')}</h3>
        <p class="pc-para">${x.para}</p>
        <p class="pc-preco">${/^A partir de /.test(x.valor) ? '<i>a partir de</i>' : ''}${x.valor.replace(/^A partir de /, '').replace(' por mês', '')}<small>por mês</small></p>
        <ul class="pc-inclui">${x.inclui.map((t) => `<li>${t}</li>`).join('')}</ul>
        ${btn(`solucoes.html?seg=${x.seg.id}&servico=${encodeURIComponent(x.nome)}#agendar`, 'Quero este pacote', 'btn-linha btn-p')}
      </li>`).join('')}
    </ul>
    <p class="pac-nota">Valores de exemplo. ${C.condicoes.cancelamento} <a href="solucoes.html#servicos">Ver todos os serviços e preços</a></p>
  </div>
</section>` : ''}

${TEM.liberais ? `<section class="sim-chamada" aria-labelledby="simc-tit">
  ${relevo('relevo-simc')}
  <div class="sec-in simc-in">
    <div class="simc-txt">
      <p class="apoio">Para profissionais liberais</p>
      ${tit('h2', 'simc-tit', 'Pessoa física ou empresa? <em>Faça a conta antes.</em>')}
      <p>Informe quanto recebe e quanto gasta no consultório ou no escritório. O simulador compara carnê-leão e Simples Nacional, lado a lado. Os números ficam só no seu navegador.</p>
      ${btn('solucoes.html#simulador', 'Abrir o simulador')}
    </div>
    <div class="simc-colunas" aria-hidden="true">
      <div style="--a:.82"><i></i><span>Pessoa física</span></div>
      <div style="--a:.56"><i></i><span>Empresa</span></div>
    </div>
  </div>
</section>` : ''}

<section class="cordada" aria-labelledby="cord-tit">
  <div class="sec-in">
    <div class="sec-cab sec-cab-lado">
      <div><p class="apoio">Equipe</p>${tit('h2', 'cord-tit', X.cordTit)}</div>
      <p>${X.cordTxt}</p>
    </div>
    <div class="corda-palco" data-corda>
      <svg class="corda-fio" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 270C120 260 150 210 230 200S360 150 430 140 560 110 640 90 800 50 860 40 960 20 1000 14"/></svg>
      <ul class="corda-lista">
        ${C.equipe.map((p, i) => `<li style="--i:${i}"><a href="equipe.html#${p.id}" data-cursor="Ver">
          <span class="cd-foto"><img src="${foto(p.foto)}" alt="${p.nome}, ${p.cargo.toLowerCase()}" width="880" height="1100" loading="lazy"></span>
          <span class="cd-txt"><b>${p.nome}</b><span>${p.cargo}</span><small>${p.registro}</small></span>
        </a></li>`).join('')}
      </ul>
    </div>
    <div class="lado-ctrl" role="group" aria-label="Passar a equipe"><button type="button" data-lado="-1" data-alvo=".corda-lista" aria-label="Anterior">${I.esq}</button><button type="button" data-lado="1" data-alvo=".corda-lista" aria-label="Próximo">${I.dir}</button></div>
    <p class="cord-mais">${btn('equipe.html', 'Conhecer a equipe', 'btn-linha')}</p>
  </div>
</section>

${C.depoimentos.mostrar ? `<section class="depo" aria-labelledby="depo-tit">
  <div class="sec-in depo-in">
    <div class="depo-cab">
      <p class="apoio">Sobre o atendimento</p>
      ${tit('h2', 'depo-tit', X.depoTit)}
    </div>
    <div class="relatos" data-relatos aria-roledescription="carrossel" aria-label="Depoimentos" data-cursor="Arrastar">
      ${C.depoimentos.itens.map((d, i) => `<figure class="relato${i === 0 ? ' atual' : ''}" aria-hidden="${i !== 0}">
        <span class="rl-foto"><img src="${foto(d.foto)}" alt="" width="1500" height="1000" loading="lazy"></span>
        <blockquote>${I.aspas}<p>${d.texto}</p></blockquote>
        <figcaption><b>${d.nome}</b><span>${d.sobre}</span></figcaption>
      </figure>`).join('')}
    </div>
    <div class="relatos-ctrl">
      <div class="rl-barras">${C.depoimentos.itens.map((_, i) => `<button type="button" data-rl="${i}" aria-label="Depoimento ${i + 1}"><i></i></button>`).join('')}</div>
      <div class="setas"><button type="button" data-rl-ant aria-label="Depoimento anterior" data-magnetic>${I.esq}</button><button type="button" data-rl-prox aria-label="Próximo depoimento" data-magnetic>${I.dir}</button></div>
    </div>
    <p class="aviso-exemplo">${C.depoimentos.aviso}</p>
  </div>
</section>` : ''}

<section class="conteudos-home" aria-labelledby="ch-tit">
  <div class="sec-in">
    <div class="sec-cab sec-cab-lado">
      <div><p class="apoio">Conteúdos</p>${tit('h2', 'ch-tit', X.chTit)}</div>
      <p>${X.chTxt}</p>
    </div>
    <div class="colagem">${C.artigos.slice(0, 3).map((a, i) => cartaoArtigo(a, `col-${i}`)).join('')}</div>
    <p class="ch-mais">${btn('conteudos.html', 'Ver todos os conteúdos', 'btn-linha')}</p>
  </div>
</section>

<section class="final" aria-labelledby="final-tit">
  <video class="final-video" muted loop playsinline preload="none" poster="${video('cume.webp')}" data-video-tela aria-hidden="true"><source src="${video('cume.mp4')}" type="video/mp4"></video>
  <div class="final-in">
    <p class="apoio">Vamos conversar</p>
    ${tit('h2', 'final-tit', X.finalTit)}
    <div class="final-btns">${btn('solucoes.html#agendar', X.ctaFinal)}${btn(wa(WA_OLA), 'Perguntar no WhatsApp', 'btn-vazado', ' target="_blank" rel="noopener"', I.whats)}</div>
  </div>
</section>

${contato}
${janelaArtigo}`;

// ---------- A CONSULTORIA ----------
const consultoria = `${capaInterna('cc-tit', X.paginaSobre, X.consCapa, X.consSub, btn('solucoes.html#agendar', X.cta), 'escritorio-vidro')}

<section class="sobre" aria-labelledby="sobre-tit">
  <div class="sec-in sobre-grade">
    <p class="frase-txt" data-frase>${X.fraseMarca}</p>
    <div class="sobre-txt">
      <h2 id="sobre-tit" class="vh">Quem somos</h2>
      ${X.sobre.map((p) => `<p>${p}</p>`).join('')}
    </div>
  </div>
  <ul class="sec-in valores">${X.valores.map(([cor, h, p]) => `<li class="valor" data-cor="${cor}"><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul>
</section>

<section class="escritorio-fotos" aria-labelledby="ef-tit">
  <div class="sec-in ef-grade">
    <div class="ef-txt">
      <p class="apoio">Por dentro</p>
      ${tit('h2', 'ef-tit', `Uma sala na ${M.bairro}, <em>com vista para a serra.</em>`)}
      <p>As primeiras conversas acontecem aqui ou por vídeo. O prédio tem estacionamento rotativo e fica a dez minutos a pé da Praça da Liberdade.</p>
    </div>
    <div class="carrossel" data-carrossel aria-roledescription="carrossel" aria-label="Fotos do escritório" data-cursor="Arrastar">
      <div class="car-trilho" data-trilho>
        ${C.carrossel.map((s, i) => `<figure class="car-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${C.carrossel.length}"><img src="${foto(s.foto)}" alt="${s.legenda}" width="1500" height="1000" loading="lazy" draggable="false"><figcaption>${s.legenda}</figcaption></figure>`).join('')}
      </div>
      <div class="car-ctrl">
        <div class="car-barras">${C.carrossel.map((_, i) => `<button type="button" data-ir="${i}" aria-label="Ir para a foto ${i + 1}"><i></i></button>`).join('')}</div>
        <div class="setas"><button type="button" data-ant aria-label="Foto anterior" data-magnetic>${I.esq}</button><button type="button" data-prox aria-label="Próxima foto" data-magnetic>${I.dir}</button></div>
      </div>
    </div>
  </div>
</section>

<section class="galeria" id="galeria" aria-labelledby="gal-tit">
  <div class="sec-in">
    <div class="sec-cab sec-cab-lado">
      ${tit('h2', 'gal-tit', 'Galeria')}
      <div class="filtro" role="group" aria-label="Filtrar fotos" data-iguais data-filtro-gal>
        <button type="button" aria-pressed="true" data-cat="todas">Todas</button>
        ${[...new Set(C.galeria.map((g) => g.cat))].map((c) => `<button type="button" aria-pressed="false" data-cat="${c}">${c}</button>`).join('')}
      </div>
    </div>
    <ul class="gal-grade">
      ${C.galeria.map((g) => `<li data-cat="${g.cat}"><button type="button" data-ampliar="${foto(g.foto)}" data-leg="${g.legenda}" data-cursor="Ampliar"><img src="${foto(g.foto)}" alt="${g.legenda}" width="1500" height="1000" loading="lazy"><span>${g.legenda}</span></button></li>`).join('')}
    </ul>
  </div>
</section>

<section class="bh" aria-labelledby="bh-tit">
  <img class="bh-foto" src="${foto('bh-serra')}" alt="Belo Horizonte vista do alto da serra, com a cidade até o horizonte" width="1920" height="1080" loading="lazy">
  <div class="bh-in">
    ${tit('h2', 'bh-tit', `Na ${M.bairro}, de frente para a serra. <em>E por vídeo, em todo o Brasil.</em>`)}
    <p>${X.bhTxt}</p>
  </div>
</section>

<section class="insta" aria-labelledby="insta-tit">
  <div class="sec-in">
    <div class="sec-cab sec-cab-lado">
      ${tit('h2', 'insta-tit', `No Instagram, <em>${M.instagramUser}</em>`)}
      <p>${X.instaTxt}</p>
    </div>
    <ul class="insta-grade">
      ${C.instagram.map((p) => `<li><a href="${M.instagram}" target="_blank" rel="noopener" data-cursor="Abrir"><img src="${foto(p.foto)}" alt="" width="1500" height="1000" loading="lazy"><span>${p.texto}</span></a></li>`).join('')}
    </ul>
    <p class="insta-link">${btn(M.instagram, `Seguir ${M.instagramUser}`, 'btn-linha', ' target="_blank" rel="noopener"', I.insta)}</p>
  </div>
</section>

<section class="politicas" id="politicas" aria-labelledby="pol-tit">
  <div class="sec-in pol-grade">
    <div class="sec-cab">
      <p class="apoio">Políticas</p>
      ${tit('h2', 'pol-tit', X.polTit)}
      <p>O que você pode esperar antes, durante e depois da contratação.</p>
      <div class="pol-abas" role="tablist" aria-label="Políticas">${C.politicas.map((p, i) => `<button type="button" role="tab" id="pab-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-controls="pol-${p.id}">${p.titulo}</button>`).join('')}</div>
    </div>
    <div class="pol-paineis">${C.politicas.map((p, i) => `<section class="pol ${p.destaque ? 'pol-destaque' : ''}" id="pol-${p.id}" role="tabpanel" aria-labelledby="pab-${p.id}"${i === 0 ? '' : ' hidden'}><h3>${p.titulo}</h3><ul>${p.itens.map((t) => `<li>${t}</li>`).join('')}</ul></section>`).join('')}</div>
  </div>
</section>

${contato}`;

// ---------- EQUIPE ----------
const equipe = `${capaInterna('ce-tit', 'Equipe', X.equipeCapa, X.equipeSub, `<nav class="atalhos atalhos-eq" aria-label="Ir para o perfil" data-iguais>${C.equipe.map((p) => `<a href="#${p.id}">${primeiro(p.nome)}</a>`).join('')}</nav>`)}

<div class="perfis">
  ${C.equipe.map((p, i) => `<article class="perfil ${i % 2 ? 'perfil-inv' : ''}" id="${p.id}" aria-labelledby="pf-${p.id}">
    <figure class="pf-foto revela" data-inclina><img src="${foto(p.foto)}" alt="${p.nome}, ${p.cargo.toLowerCase()}" width="880" height="1100" loading="lazy"><figcaption>${p.registro}</figcaption></figure>
    <div class="pf-txt">
      <p class="apoio">${p.cargo}</p>
      ${tit('h2', `pf-${p.id}`, p.nome)}
      <blockquote class="pf-frase">${p.frase}</blockquote>
      ${p.bio.map((b) => `<p>${b}</p>`).join('')}
      <dl class="pf-dados">
        <div><dt>${TM.frentes.charAt(0).toUpperCase() + TM.frentes.slice(1)}</dt><dd class="pf-frentes">${p.segmentos.map((s) => `<a href="solucoes.html#${s}" data-cor="${sg[s].cor}">${sg[s].nome}</a>`).join('')}</dd></div>
        <div><dt>Formação</dt><dd><ul>${p.formacao.map((f) => `<li>${f}</li>`).join('')}</ul></dd></div>
        <div><dt>No escritório desde</dt><dd>${p.desde}</dd></div>
        <div><dt>Atende</dt><dd>${p.agenda.map((d) => DIAS[d]).join(', ')}, presencial ou por vídeo</dd></div>
        <div><dt>Registro</dt><dd>${p.registro}${ADV ? ` <a href="https://cna.oab.org.br/" target="_blank" rel="noopener">conferir no CNA</a>` : ''}</dd></div>
      </dl>
      ${btn(`solucoes.html?prof=${p.id}#agendar`, `Agendar com ${primeiro(p.nome)}`)}
    </div>
  </article>`).join('')}
</div>

<section class="final final-curto" aria-labelledby="efin-tit">
  ${relevo('relevo-final')}
  <div class="final-in">
    ${tit('h2', 'efin-tit', 'Não sabe com quem falar? <em>A gente indica.</em>')}
    <div class="final-btns">${btn(wa(X.waProf), 'Perguntar no WhatsApp', 'btn-aurora', ' target="_blank" rel="noopener"', I.whats)}</div>
  </div>
</section>`;

// ---------- SOLUÇÕES ----------
const R = C.referencias;
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const solucoes = `${capaInterna('cs-tit', 'Soluções', X.solCapa, X.solSub, `<nav class="atalhos" aria-label="Ir para a ${TM.frente}" data-iguais>${C.segmentos.map((s) => `<a href="#${s.id}" data-ir-seg="${s.id}" data-cor="${s.cor}">${s.curto}</a>`).join('')}</nav>`)}

<section class="servicos" id="servicos" aria-labelledby="serv-tit">
  <div class="sec-in">
    <div class="serv-cab">
      ${tit('h2', 'serv-tit', `Serviços <em>por ${TM.frente}</em>`)}
      <div class="filtro" role="group" aria-label="Filtrar serviços por ${TM.frente}" data-iguais data-filtro-serv>
        <button type="button" aria-pressed="true" data-seg="todas">Todas</button>
        ${C.segmentos.map((s) => `<button type="button" aria-pressed="false" data-seg="${s.id}" data-cor="${s.cor}">${s.curto}</button>`).join('')}
      </div>
    </div>
    <div class="serv-corpo">
      <div class="fichas">
        ${C.segmentos.map((s) => `<span class="ancora" id="${s.id}" aria-hidden="true"></span>${s.servicos.map((x) => `<article class="ficha" data-seg="${s.id}" data-cor="${s.cor}">
          <p class="etiqueta">${s.nome}</p>
          <h3>${x.nome}</h3>
          <p class="fi-para">${x.para}</p>
          <ul class="fi-inclui">${x.inclui.map((t) => `<li>${t}</li>`).join('')}</ul>
          <dl class="fi-dados">
            <div><dt>Duração</dt><dd>${x.duracao}</dd></div>
            ${x.valor ? `<div><dt>Valor</dt><dd class="fi-valor">${x.valor}</dd></div>
            <div><dt>Cobrança</dt><dd>${x.cobranca}</dd></div>` : `<div><dt>Honorários</dt><dd>${valorDe(x)}</dd></div>`}
            <div><dt>Com</dt><dd>${quem(s.id).map((p) => p.nome).join(' ou ')}</dd></div>
          </dl>
          <button type="button" class="btn btn-linha btn-p" data-agendar-seg="${s.id}" data-agendar-serv="${esc(x.nome)}" data-magnetic>${corpoBtn('Agendar sobre este serviço')}</button>
        </article>`).join('')}`).join('')}
      </div>
      <aside class="condicoes" aria-label="Condições de atendimento">
        <h3>Valem para todos os serviços</h3>
        <ul>${X.condLista ? X.condLista.map(([ic, b, txt]) => `
          <li>${I[ic] || I.doc}<span><b>${b}</b> ${txt}</span></li>`).join('') : `
          <li>${I.carteira}<span><b>Pagamento.</b> ${C.condicoes.pagamento}</span></li>
          <li>${I.calendario}<span><b>Cancelamento.</b> ${C.condicoes.cancelamento}</span></li>
          <li>${I.relogio}<span><b>Remarcação e atraso.</b> ${C.condicoes.remarcacao}</span></li>
          <li>${I.escudo}<span><b>Garantia.</b> ${C.condicoes.garantia}</span></li>
          <li>${I.video}<span><b>Primeira conversa.</b> ${C.condicoes.primeira}</span></li>`}
        </ul>
        <p class="cond-destaque">${X.condDestaque} <a href="consultoria.html#politicas">Ver as políticas</a></p>
        <p class="cond-nota">${X.condNota}</p>
      </aside>
    </div>
  </div>
</section>

${TEM.liberais ? `<section class="simulador" id="simulador" aria-labelledby="sim-tit">
  ${relevo('relevo-sim')}
  <div class="sec-in">
    <div class="sec-cab sec-cab-lado">
      <div><p class="apoio">Para profissionais liberais</p>${tit('h2', 'sim-tit', 'Pessoa física <em>ou empresa?</em>')}</div>
      <p>Uma estimativa simplificada do que sai por mês em impostos, INSS e contabilidade nos dois caminhos. Nada do que você digita sai do navegador.</p>
    </div>
    <form class="sim" data-sim novalidate>
      <div class="sim-campos">
        <fieldset><legend>Sua área</legend><div class="sim-ativ" data-iguais>
          <label><input type="radio" name="ativ" value="saude" checked><span>Saúde</span></label>
          <label><input type="radio" name="ativ" value="projeto"><span>Arquitetura e engenharia</span></label>
          <label><input type="radio" name="ativ" value="consultoria"><span>Consultoria, TI e design</span></label>
        </div></fieldset>
        <label class="faixa-campo" data-cursor="Arrastar"><span>Quanto você recebe por mês <output data-out="receita"></output></span><input type="range" name="receita" min="3000" max="60000" step="500" value="18000"></label>
        <label class="faixa-campo" data-cursor="Arrastar"><span>Despesas do consultório ou escritório por mês <output data-out="despesas"></output></span><input type="range" name="despesas" min="0" max="20000" step="250" value="3000"></label>
        <p class="sim-dica" data-sim-dica aria-live="polite"></p>
      </div>
      <div class="sim-result" aria-live="polite">
        <p class="sim-r-tit">Estimativa por mês</p>
        <div class="sim-colunas" data-sim-colunas>
          <div class="sc" data-caminho="pf"><span class="sc-trilho"><i></i></span><b data-v>-</b><span class="sc-nome">Pessoa física</span><small data-p></small></div>
          <div class="sc" data-caminho="pj"><span class="sc-trilho"><i></i></span><b data-v>-</b><span class="sc-nome">Empresa no Simples</span><small data-p></small></div>
        </div>
        <dl class="sim-detalhe" data-sim-detalhe></dl>
        <p class="sim-menor" data-sim-menor></p>
        <details class="sim-premissas"><summary>Premissas desta simulação</summary>
          <ul>
            <li>Pessoa física: INSS de contribuinte individual de 20% sobre a receita, até o teto de ${reais(R.tetoInss)}; imposto de renda pela tabela mensal sobre a receita menos as despesas do livro-caixa e o INSS, com a redução da Lei 15.270/2025 para rendas até R$ 7.350.</li>
            <li>Empresa: Simples Nacional, Anexo III, com pró-labore de 28% da receita (Fator R) e no mínimo um salário mínimo de ${reais(R.salarioMinimo)}; INSS de 11% e imposto de renda sobre o pró-labore. O restante sai como lucro distribuído, isento.</li>
            <li>Contabilidade: ${reais(precoDe('Pacote Carnê-Leão'))} por mês como pessoa física e ${reais(precoDe('Pacote Liberal PJ'))} como empresa (valores de exemplo dos pacotes).</li>
            <li>Fora da conta: ISS fixo de autônomo, anuidade do conselho, taxas de abertura, dependentes e outras deduções do IR, retenções de convênios e a tributação de dividendos acima de R$ 50 mil por mês da mesma empresa.</li>
          </ul>
        </details>
        <p class="sim-aviso">Estimativa ilustrativa, não é recomendação nem promessa de economia. A decisão depende do diagnóstico com os seus números reais.</p>
        ${btn('#agendar', 'Agendar a comparação com o Daniel', 'btn-aurora', ' data-agendar-sim')}
      </div>
    </form>
  </div>
</section>` : ''}

<section class="agendar" id="agendar" aria-labelledby="ag-tit">
  <div class="sec-in ag-grade">
    <div class="ag-txt">
      <p class="apoio">Agendamento</p>
      ${tit('h2', 'ag-tit', X.agTit)}
      <p>Escolha o assunto, quem vai atender, o formato e um dos horários livres. O pedido chega à equipe pelo WhatsApp e a confirmação vem em até 1 dia útil.</p>
      <div class="ag-resumo" data-ag-resumo aria-live="polite">
        <p class="ag-r-tit">Seu pedido</p>
        <dl>
          <div><dt>Assunto</dt><dd data-r="seg">Escolha a ${TM.frente}</dd></div>
          <div><dt>Com</dt><dd data-r="prof">Escolha o ${TM.pessoa}</dd></div>
          <div><dt>Formato</dt><dd data-r="formato">Vídeo</dd></div>
          <div><dt>Quando</dt><dd data-r="quando">Escolha dia e horário</dd></div>
        </dl>
      </div>
    </div>
    <form class="form ag-form" data-agenda novalidate>
      <fieldset><legend>Assunto</legend>
        <div class="ag-opcoes ag-segs" data-iguais>${C.segmentos.map((s) => `<label data-cor="${s.cor}"><input type="radio" name="seg" value="${s.id}" required><span>${s.curto}</span></label>`).join('')}</div>
        <input type="hidden" name="servico" value="">
        <p class="ag-serv" data-ag-serv hidden></p>
      </fieldset>
      <fieldset><legend>${TM.Pessoa}</legend><div class="ag-opcoes ag-profs" data-ag-profs><p class="ag-dica">Escolha a ${TM.frente} para ver quem atende.</p></div></fieldset>
      <fieldset><legend>Formato</legend><div class="ag-opcoes ag-formato" data-iguais>
        <label><input type="radio" name="formato" value="Vídeo" checked><span>${I.video}Vídeo</span></label>
        <label><input type="radio" name="formato" value="Presencial na Savassi"><span>${I.predio}Presencial</span></label>
      </div></fieldset>
      <fieldset><legend>Dia</legend><div class="ag-dias" data-ag-dias><p class="ag-dica">Escolha o ${TM.pessoa} para ver os dias livres.</p></div></fieldset>
      <fieldset><legend>Horários disponíveis</legend><div class="ag-horas" data-ag-horas><p class="ag-dica">Escolha o dia.</p></div></fieldset>
      <div class="form-grade">
        <label class="campo"><span>Nome completo</span><input name="nome" autocomplete="name" required></label>
        <label class="campo"><span>WhatsApp</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(31) 90000-0000" data-mascara required></label>
      </div>
      <p class="sigilo">${I.cadeado}<span>${X.agSigilo}</span></p>
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Li e aceito a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button> e a <a href="consultoria.html#politicas">política de agendamento e cancelamento</a>.</span></label>
      ${botao('Enviar pedido pelo WhatsApp', 'btn-tinta', ' type="submit"', I.whats)}
      <p class="form-msg" data-msg role="status"></p>
    </form>
  </div>
</section>

<section class="duvidas" id="duvidas" aria-labelledby="faq-tit">
  <div class="sec-in faq-grade">
    <div class="sec-cab">
      <p class="apoio">Dúvidas frequentes</p>
      ${tit('h2', 'faq-tit', 'Perguntas que <em>encurtam o caminho.</em>')}
      <p>Não achou a sua? Pergunte pelo WhatsApp.</p>
      ${btn(wa('Olá! Tenho uma dúvida antes de marcar a conversa.'), 'Perguntar no WhatsApp', 'btn-linha', ' target="_blank" rel="noopener"', I.whats)}
    </div>
    <div class="faq" data-faq>
      ${C.faq.map(([p, r], i) => `<div class="faq-item">
        <h3><button type="button" aria-expanded="false" aria-controls="faq-${i}" id="faq-b${i}">${p}<span class="faq-ic">${I.mais}</span></button></h3>
        <div class="faq-resp" id="faq-${i}" role="region" aria-labelledby="faq-b${i}"><div><p>${r}</p></div></div>
      </div>`).join('')}
    </div>
  </div>
</section>

${contato}`;

// ---------- CONTEÚDOS ----------
const [destaque, ...demais] = C.artigos;
const conteudos = `${capaInterna('blog-tit', 'Conteúdos', X.blogCapa, X.blogSub)}

<section class="blog" aria-label="Lista de conteúdos">
  <div class="sec-in">
    <div class="filtro" role="group" aria-label="Filtrar conteúdos" data-iguais data-filtro-blog>
      <button type="button" aria-pressed="true" data-seg="todas">Ver todos</button>
      ${C.segmentos.map((s) => `<button type="button" aria-pressed="false" data-seg="${s.id}" data-cor="${s.cor}">${s.curto}</button>`).join('')}
    </div>
    <div class="blog-grade" data-blog>
      ${cartaoArtigo(destaque, 'art-destaque')}
      ${demais.map((a) => cartaoArtigo(a)).join('')}
    </div>
    <p class="blog-vazio" data-blog-vazio hidden>Ainda não há conteúdos desta ${TM.frente}. Veja os outros temas.</p>
    <p class="blog-mais"><button type="button" class="ver-mais" data-ver-mais><span>Ver mais</span>${I.baixo}</button></p>
  </div>
</section>

<section class="news" aria-labelledby="news-tit">
  ${relevo('relevo-news')}
  <div class="news-in">
    ${tit('h2', 'news-tit', 'Uma carta por mês <em>com o que mudou no mapa.</em>')}
    <p>${X.newsTxt}</p>
    <form class="news-form" data-news novalidate>
      <label class="campo"><span>Primeiro nome</span><input name="nome" autocomplete="given-name" required></label>
      <label class="campo"><span>Seu e-mail</span><input name="email" type="email" autocomplete="email" required></label>
      ${botao('Inscrever-se', 'btn-aurora', ' type="submit"')}
      <label class="aceite"><input type="checkbox" name="lgpd" required><span>Aceito receber os conteúdos e li a <button type="button" class="link" data-legal="privacidade">Política de privacidade</button>. Posso cancelar quando quiser.</span></label>
      <p class="form-msg" data-msg role="status"></p>
    </form>
  </div>
</section>
${janelaArtigo}`;

// ---------- 404 (arquivo único, CSS dentro, links a partir da raiz) ----------
const pagina404 = `<!doctype html>
<html lang="pt-BR" data-tema="claro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página não encontrada | ${M.completo}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/assets/img/emblema.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@600&family=Funnel+Sans:wght@400;600&family=Spline+Sans+Mono:wght@400&display=swap" rel="stylesheet">
${T.head(TEMA_CHAVE)}
<style>
:root { --fundo: #F6F1EA; --tinta: #1C1320; --texto: #4A3F4A; --vinho: #8A1F45; --aurora: #E8836A; --linha: rgba(28,19,32,.16); color-scheme: light; }
[data-tema="escuro"] { --fundo: #120C14; --tinta: #F3ECE6; --texto: #C9BCC2; --vinho: #F09A7E; --linha: rgba(243,236,230,.18); color-scheme: dark; }
* { box-sizing: border-box; margin: 0; }
body { min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: var(--fundo); color: var(--texto); font: 400 17px/1.6 "Funnel Sans", Arial, sans-serif; text-align: center; overflow: hidden; }
body::before { content: ""; position: fixed; inset: -20%; z-index: -1; opacity: .5; background: repeating-radial-gradient(ellipse 60% 44% at 50% 62%, transparent 0 26px, var(--linha) 27px 28px); animation: deriva 14s ease-in-out infinite alternate; }
@keyframes deriva { to { transform: translate(-3%, 2%) scale(1.06); } }
main { max-width: 620px; }
.num { display: flex; align-items: center; justify-content: center; gap: .08em; font: 600 clamp(110px, 26vw, 200px)/.9 "Funnel Display", Arial, sans-serif; letter-spacing: -.05em; color: var(--tinta); }
.zero { width: .9em; height: .75em; }
.zero svg { width: 100%; height: 100%; overflow: visible; color: var(--tinta); }
.c { fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 90; animation: traca 3.2s ease-in-out infinite; }
.c2 { animation-delay: .25s; } .c3 { animation-delay: .5s; }
@keyframes traca { 0% { stroke-dashoffset: 90; } 40%, 70% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -90; } }
.marco { fill: var(--aurora); animation: pisca 1.6s ease-in-out infinite; transform-origin: 24px 7px; }
@keyframes pisca { 50% { opacity: .25; transform: scale(.8); } }
.mono { font: 400 13px/1.4 "Spline Sans Mono", monospace; letter-spacing: .1em; text-transform: uppercase; margin: 24px 0 8px; }
h1 { font: 600 clamp(28px, 5vw, 42px)/1.08 "Funnel Display", Arial, sans-serif; letter-spacing: -.03em; color: var(--tinta); margin-bottom: 12px; }
p { margin: 0 auto 28px; max-width: 46ch; }
.btns { display: inline-grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 10px; }
a { display: inline-flex; align-items: center; justify-content: center; height: 52px; padding: 0 22px; border-radius: 14px; text-decoration: none; font-weight: 600; transition: background-color .3s, color .3s; }
.a1 { background: var(--tinta); color: var(--fundo); } .a2 { border: 1.5px solid var(--linha); color: var(--tinta); }
a:hover { background: var(--vinho); color: #fff; border-color: var(--vinho); }
@media (max-width: 480px) { .btns { grid-auto-flow: row; width: 100%; } }
@media (prefers-reduced-motion: reduce) { .c, .marco, body::before { animation: none; } .c { stroke-dasharray: none; } }
</style>
</head>
<body>
<main>
  <p class="num" aria-label="404"><span>4</span><span class="zero"><svg viewBox="0 0 48 40" aria-hidden="true"><path class="c c1" d="M3 36.5C6 25 12.5 17.5 21 15.5c8.5-2 17 2.5 21.5 9.5 1.8 2.8 2.8 6.2 3 11.5"/><path class="c c2" d="M11 36.5c2-7.5 6.5-12.5 12.5-13.3 6.2-.8 11.5 3.5 13 13.3"/><path class="c c3" d="M19.5 36.5c.9-4 2.8-6.2 5-6.4 2.4-.2 4.2 2.2 5 6.4"/><path class="marco" d="M24 2.5l5.2 8.6H18.8Z"/></svg></span><span>4</span></p>
  <p class="mono">Fora da trilha</p>
  <h1>Esta trilha não leva a lugar nenhum.</h1>
  <p>O endereço não existe ou mudou de lugar. Volte ao início para retomar a rota ou fale com a equipe.</p>
  <div class="btns"><a class="a1" href="/">Voltar ao início</a><a class="a2" href="${wa(WA_OLA)}" target="_blank" rel="noopener">Falar no WhatsApp</a></div>
</main>
</body>
</html>
`;

// ---------- grava ----------
const copiaPasta = (de, para) => {
  fs.mkdirSync(para, { recursive: true });
  for (const f of fs.readdirSync(de)) if (!FORA.has(f.replace(/\.webp$/, ''))) fs.copyFileSync(path.join(de, f), path.join(para, f));
};

fs.mkdirSync(SAIDA, { recursive: true });
for (const f of fs.readdirSync(SAIDA)) fs.rmSync(path.join(SAIDA, f), { recursive: true, force: true });
fs.mkdirSync(path.join(SAIDA, 'assets', 'img'), { recursive: true });
copiaPasta(path.join(__dirname, 'img', 'fotos'), path.join(SAIDA, 'assets', 'img', 'fotos'));
copiaPasta(path.join(__dirname, 'img', 'video'), path.join(SAIDA, 'assets', 'video'));
fs.copyFileSync(path.join(__dirname, 'img', 'mapa_savassi.webp'), path.join(SAIDA, 'assets', 'img', 'mapa_savassi.webp'));
fs.writeFileSync(path.join(SAIDA, 'assets', 'img', 'emblema.svg'), emblema().replace('class="emblema "', 'xmlns="http://www.w3.org/2000/svg"').replace('var(--em-marco, currentColor)', '#E8836A').replace(/currentColor/g, '#8A1F45'));
fs.writeFileSync(path.join(SAIDA, 'assets', 'style.css'), fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8') + T.css);
fs.writeFileSync(path.join(SAIDA, 'assets', 'app.js'), fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8') + T.js(TEMA_CHAVE, COR_CLARO, COR_ESCURO));

fs.writeFileSync(path.join(SAIDA, 'index.html'), pagina('index.html', X.titulo, X.desc, inicio));
fs.writeFileSync(path.join(SAIDA, 'consultoria.html'), pagina('consultoria.html', `${X.paginaSobre} | ${M.completo}`, X.descCons, consultoria));
fs.writeFileSync(path.join(SAIDA, 'equipe.html'), pagina('equipe.html', `Equipe | ${M.completo}`, X.descEq, equipe));
fs.writeFileSync(path.join(SAIDA, 'solucoes.html'), pagina('solucoes.html', `${ADV ? 'Áreas e serviços' : `Soluções${TEM.pacotes ? ', pacotes' : ''}${TEM.liberais ? ' e simulador' : ''}`} | ${M.completo}`, X.descSol, solucoes));
fs.writeFileSync(path.join(SAIDA, 'conteudos.html'), pagina('conteudos.html', `Conteúdos | ${M.completo}`, X.descBlog, conteudos));
fs.writeFileSync(path.join(SAIDA, '404.html'), pagina404);
fs.writeFileSync(path.join(SAIDA, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${M.dominio}/sitemap.xml\n`);
fs.writeFileSync(path.join(SAIDA, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGINAS.map(([p]) => `  <url><loc>${M.dominio}/${p === 'index.html' ? '' : p}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('ok', path.relative(process.cwd(), SAIDA), `(${ATIVOS.join(' + ')}: ${C.segmentos.length} ${TM.frentes}, ${C.equipe.length} ${TM.pessoas})`);
