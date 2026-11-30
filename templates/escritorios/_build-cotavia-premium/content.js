// Cotavia Premium: conteúdo da Cotavia Consultoria (marca de demonstração, Belo Horizonte).
// Planejamento tributário, consultoria empresarial e pacotes para MEI, microempresas e profissionais liberais.
// Marca, pessoas, registros profissionais, endereço, telefones, CNPJ, preços, depoimentos e perfis são de demonstração: [EXEMPLO].
// O planejamento tributário é assinado por contadores (CRC) e segue o Código de Ética Profissional do Contador (NBC PG 01):
// sem promessa de economia e sem aviltamento de honorários. Os preços "a partir de" são de exemplo e passam pela revisão do cliente.
// Valores legais (limite do MEI, tabelas do Simples e do IR, teto do INSS) ficam em `referencias`: conferir a cada ano.

const marca = {
  nome: 'Cotavia',
  completo: 'Cotavia Consultoria',
  razao: 'Cotavia Consultoria e Planejamento Ltda.', // [EXEMPLO]
  cnpj: '00.000.000/0001-00', // [EXEMPLO] fictício
  registroEmpresa: 'Organização contábil registrada no CRC-MG sob o nº 000000/O-0', // [EXEMPLO]
  responsavel: 'Beatriz Arantes, contadora, CRC-MG 000001/O-1', // [EXEMPLO]
  desde: 2012,
  rua: 'Rua Pernambuco, 1000, sala 1204', // [EXEMPLO]
  bairro: 'Savassi',
  cidade: 'Belo Horizonte',
  uf: 'MG',
  cep: '30130-150', // [EXEMPLO]
  telefone: '(31) 3000-0000', // [EXEMPLO]
  telefoneLink: '+553130000000',
  whatsapp: '5531900000000', // [EXEMPLO]
  whatsappTexto: '(31) 90000-0000',
  email: 'ola@cotavia.com.br', // [EXEMPLO]
  dominio: 'https://cotavia.com.br', // [EXEMPLO]
  instagram: 'https://instagram.com/cotavia.consultoria', // [EXEMPLO]
  instagramUser: '@cotavia.consultoria',
  linkedin: 'https://www.linkedin.com/company/cotavia-consultoria', // [EXEMPLO]
  mapsUrl: 'https://www.openstreetmap.org/?mlat=-19.93690&mlon=-43.93470#map=17/-19.93690/-43.93470',
  rotaUrl: 'https://www.openstreetmap.org/directions?to=-19.93690%2C-43.93470',
};

// ---------- RAMOS: ligue (true) ou desligue (false) cada um para montar o site do cliente ----------
// Cada frente, profissional, sinal e artigo pertence a um ramo e some do site inteiro quando o ramo está desligado
// (menus, filtros, pacotes, simulador, agenda, formulários, rodapé, conteúdos). Pelo terminal, sem editar este arquivo:
//   node build.js --ramos=contabilidade            (só os pacotes de MEI, micro e liberais)
//   node build.js --ramos=advocacia --saida=<pasta> (só advocacia, gravando em outra pasta)
// Advocacia só liga sozinha: o Código de Ética da OAB (art. 40, IV) proíbe anunciar a advocacia junto com outra
// atividade, e a sociedade de advogados usa o nome de sócios advogados, não nome fantasia (Estatuto, art. 16).
// Com a advocacia ligada, o site troca a marca pelos dados de `marcaAdvocacia`, esconde preços e usa os textos do perfil jurídico.
const ramos = {
  consultoria: { ativo: true, nome: 'Consultoria' },
  contabilidade: { ativo: true, nome: 'Contabilidade' },
  advocacia: { ativo: false, nome: 'Advocacia' },
};

// marca usada quando a advocacia está ligada (sociedade de advogados de demonstração, nome buscado na web) [EXEMPLO]
const marcaAdvocacia = {
  nome: 'Quintão',
  completo: 'Quintão Ferraz Advogados',
  descritor: 'Advogados',
  razao: 'Quintão Ferraz Sociedade de Advogados', // [EXEMPLO]
  registroEmpresa: 'Sociedade de advogados registrada na OAB/MG sob o nº 0.000', // [EXEMPLO]
  responsavel: 'Renata Quintão, OAB/MG 100.001', // [EXEMPLO]
  responsavelRotulo: 'Advogada responsável',
  email: 'contato@quintaoferraz.adv.br', // [EXEMPLO]
  dominio: 'https://quintaoferraz.adv.br', // [EXEMPLO]
  instagram: 'https://instagram.com/quintaoferraz.adv', // [EXEMPLO]
  instagramUser: '@quintaoferraz.adv',
  linkedin: 'https://www.linkedin.com/company/quintao-ferraz-advogados', // [EXEMPLO]
};

// horário por dia da semana (0 = domingo); null = fechado
const horario = { 0: null, 1: ['08:30', '18:00'], 2: ['08:30', '18:00'], 3: ['08:30', '18:00'], 4: ['08:30', '18:00'], 5: ['08:30', '17:00'], 6: null };
const horarioTexto = ['Segunda a quinta, das 8h30 às 18h', 'Sexta, das 8h30 às 17h', 'Sábado, domingo e feriados: fechado', 'WhatsApp com resposta no mesmo dia útil'];

// valores de referência usados no simulador e nos textos. [REVISAR] a cada ano ou quando a lei mudar.
const referencias = {
  limiteMei: 81000,
  tetoInss: 8157.41, // teto do INSS usado na simulação; trocar pelo valor vigente
  salarioMinimo: 1518, // idem
  // tabela mensal do IR: [até, alíquota, parcela a deduzir]
  irMensal: [[2428.80, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]],
  // redução mensal da Lei 15.270/2025: zera o imposto até R$ 5 mil e diminui até R$ 7.350
  redutor: { ate: 5000, valor: 312.89, faixaAte: 7350, a: 978.62, b: 0.133145 },
  // Simples Nacional, Anexo III (LC 123/2006): [limite da faixa em 12 meses, alíquota nominal, parcela a deduzir]
  anexoIII: [[180e3, 0.06, 0], [360e3, 0.112, 9360], [720e3, 0.135, 17640], [1.8e6, 0.16, 35640], [3.6e6, 0.21, 125640], [4.8e6, 0.33, 648000]],
  anexoV: [[180e3, 0.155, 0], [360e3, 0.18, 4500], [720e3, 0.195, 9900], [1.8e6, 0.205, 17100], [3.6e6, 0.23, 62100], [4.8e6, 0.305, 540000]],
};

// cores semânticas: cada frente usa a cor do que ela significa (ver README)
// rumo (verde) = começo e o que está em dia; alerta (âmbar) = imposto e prazo; marca (vinho) = gestão;
// info (azul) = estrutura e rotina; aurora (terracota) = o profissional que trabalha por conta própria
const segmentos = [
  {
    id: 'tributario', ramo: 'consultoria', nome: 'Planejamento tributário', curto: 'Tributário', cor: 'alerta', foto: 'trib-calculadora',
    resumo: 'Pagar o imposto certo, no regime certo, com tudo por escrito e dentro da lei.',
    servicos: [
      { nome: 'Diagnóstico tributário', para: 'Empresas que querem saber se pagam o que devem pagar', duracao: '15 dias úteis', valor: 'A partir de R$ 1.800', cobranca: 'por projeto', // [EXEMPLO]
        inclui: ['Leitura das declarações e guias dos últimos 12 meses', 'Conferência do regime, do anexo e das atividades (CNAE)', 'Mapa de riscos e de oportunidades legais', 'Relatório escrito e reunião de 60 min'] },
      { nome: 'Planejamento tributário anual', para: 'Quem vai definir o regime do próximo ano', duracao: '4 semanas, de outubro a janeiro', valor: 'A partir de R$ 4.500', cobranca: 'por projeto', // [EXEMPLO]
        inclui: ['Simulação de Simples, Presumido e Real com os seus números', 'Fator R, pró-labore e distribuição de lucros', 'Calendário do ano com as decisões e os prazos', 'Revisão no meio do ano'] },
      { nome: 'Preparação para a reforma (IBS e CBS)', para: 'Empresas que querem atravessar a transição sem susto', duracao: '20 dias úteis', valor: 'A partir de R$ 3.200', cobranca: 'por projeto', // [EXEMPLO]
        inclui: ['Impacto estimado de 2027 a 2033 no preço e no caixa', 'Opção do Simples: recolher dentro ou fora', 'Revisão de cadastros, notas e contratos', 'Plano de acompanhamento ano a ano'] },
    ],
  },
  {
    id: 'empresarial', ramo: 'consultoria', nome: 'Consultoria empresarial', curto: 'Empresarial', cor: 'marca', foto: 'estrategia-quadro',
    resumo: 'Metas, margem e rotina de gestão para a empresa crescer sem depender só do dono.',
    servicos: [
      { nome: 'Diagnóstico de gestão', para: 'Empresas que cresceram e sentem o improviso pesar', duracao: '2 semanas', valor: 'A partir de R$ 3.900', cobranca: 'por projeto', // [EXEMPLO]
        inclui: ['Entrevistas com sócios e líderes', 'Leitura de margem, caixa e indicadores', 'Mapa dos gargalos por área', 'Plano de 90 dias com dono e prazo'] },
      { nome: 'Planejamento estratégico e metas', para: 'Quem quer um plano do ano que vire rotina', duracao: '8 semanas', valor: 'A partir de R$ 12.000', cobranca: 'por projeto', // [EXEMPLO]
        inclui: ['Oficinas com a liderança', 'Metas por área, com indicador e responsável', 'Orçamento ligado às metas', 'Painel mensal de acompanhamento'] },
      { nome: 'Rotina de gestão mensal', para: 'Empresas que já têm plano e precisam de cadência', duracao: 'Mínimo de 6 meses', valor: 'A partir de R$ 2.800 por mês', cobranca: 'mensal', // [EXEMPLO]
        inclui: ['Reunião de resultado todo mês', 'Revisão dos indicadores e dos planos de ação', 'Visita presencial a cada trimestre', 'Canal direto com o consultor'] },
      { nome: 'Precificação e margem', para: 'Quem vende mais e lucra igual', duracao: '3 semanas', valor: 'A partir de R$ 2.600', cobranca: 'por projeto', // [EXEMPLO]
        inclui: ['Custo real de cada produto ou serviço', 'Margem de contribuição por linha', 'Tabela de preços com impostos e taxas', 'Simulador de preço para o seu time'] },
    ],
  },
  {
    id: 'mei', ramo: 'contabilidade', nome: 'MEI', curto: 'MEI', cor: 'rumo', foto: 'mei-costura',
    resumo: 'Para quem trabalha por conta própria e quer o CNPJ em dia, sem surpresa no fim do ano.',
    servicos: [
      { nome: 'Pacote MEI Essencial', para: 'MEI que quer tirar as obrigações da cabeça', duracao: 'Mensal', valor: 'R$ 89 por mês', cobranca: 'mensal', pacote: true, // [EXEMPLO]
        inclui: ['DAS de todo mês enviado no WhatsApp', 'Declaração anual (DASN-SIMEI)', 'Controle do limite de faturamento', 'Ajuda com notas fiscais'] },
      { nome: 'Pacote MEI em Crescimento', para: 'MEI perto do limite ou com um funcionário', duracao: 'Mensal', valor: 'R$ 149 por mês', cobranca: 'mensal', // [EXEMPLO]
        inclui: ['Tudo do Essencial', 'Folha e eSocial do funcionário', 'Aviso quando chegar a 80% do limite', 'Plano de passagem para microempresa'] },
      { nome: 'Formalização do MEI', para: 'Quem vai abrir o CNPJ agora', duracao: '1 a 3 dias úteis', valor: 'A partir de R$ 190', cobranca: 'uma vez', // [EXEMPLO]
        inclui: ['Conferência se a atividade pode ser MEI', 'Abertura no Portal do Empreendedor (o registro é gratuito; o valor é da orientação)', 'Inscrição municipal e alvará', 'Primeira conversa sobre preço e caixa'] },
    ],
  },
  {
    id: 'micro', ramo: 'contabilidade', nome: 'Microempresas', curto: 'Micro', cor: 'info', foto: 'escritorio-reuniao',
    resumo: 'Contabilidade, impostos e números do mês para quem já tem equipe, loja ou escritório.',
    servicos: [
      { nome: 'Pacote Micro Rotina', para: 'Microempresas do Simples com até 3 funcionários', duracao: 'Mensal', valor: 'A partir de R$ 690 por mês', cobranca: 'mensal', pacote: true, // [EXEMPLO]
        inclui: ['Contabilidade, fiscal e folha', 'Guias enviadas 5 dias antes do vencimento', 'Revisão do anexo e do Fator R a cada trimestre', 'Atendimento por WhatsApp e vídeo'] },
      { nome: 'Pacote Micro Gestão', para: 'Quem quer decidir com os números do mês', duracao: 'Mensal', valor: 'A partir de R$ 1.190 por mês', cobranca: 'mensal', // [EXEMPLO]
        inclui: ['Tudo do Micro Rotina', 'Relatório de margem e caixa todo mês', 'Reunião trimestral com o consultor', 'Projeção de caixa para 90 dias'] },
      { nome: 'Abertura ou saída do MEI', para: 'Quem vai abrir uma ME ou deixar de ser MEI', duracao: '10 a 30 dias úteis', valor: 'A partir de R$ 890', cobranca: 'uma vez', // [EXEMPLO]
        inclui: ['Tipo de empresa e atividades', 'Contrato social e registro na Junta', 'CNPJ, inscrições e alvará', 'Regime inicial simulado'] },
    ],
  },
  {
    id: 'liberais', ramo: 'contabilidade', nome: 'Profissionais liberais', curto: 'Liberais', cor: 'aurora', foto: 'liberal-arquiteto',
    resumo: 'Médicos, dentistas, psicólogos, arquitetos, engenheiros e consultores: pessoa física ou empresa, com a conta feita.',
    servicos: [
      { nome: 'Pacote Liberal PJ', para: 'Quem atende pela própria empresa no Simples', duracao: 'Mensal', valor: 'R$ 390 por mês', cobranca: 'mensal', pacote: true, // [EXEMPLO]
        inclui: ['Pró-labore ajustado para o Fator R', 'Notas fiscais e DAS do mês', 'Distribuição de lucros registrada', 'Imposto de renda do sócio incluído'] },
      { nome: 'Pacote Carnê-Leão', para: 'Quem atende como pessoa física', duracao: 'Mensal', valor: 'R$ 190 por mês', cobranca: 'mensal', // [EXEMPLO]
        inclui: ['Livro-caixa com as despesas dedutíveis', 'Carnê-leão calculado todo mês', 'Recibos e informe dos convênios conferidos', 'Declaração anual do imposto de renda'] },
      { nome: 'Passagem de pessoa física para PJ', para: 'Quem vai abrir empresa para atender', duracao: '20 a 30 dias úteis', valor: 'A partir de R$ 690', cobranca: 'uma vez', // [EXEMPLO]
        inclui: ['Simulação pessoa física x empresa', 'Abertura com as atividades certas', 'Cadastro no conselho e na prefeitura', 'Primeiro mês acompanhado'] },
    ],
  },
  // advocacia (Provimento 205/2021 da OAB): sem valor, sem promessa de resultado; honorários só em proposta por escrito
  {
    id: 'tributario-adv', ramo: 'advocacia', nome: 'Direito tributário', curto: 'Tributário', cor: 'alerta', foto: 'trib-papeis',
    resumo: 'Defesa em autuações, revisão de tributos pagos e pareceres antes das decisões fiscais.',
    servicos: [
      { nome: 'Defesa em autos de infração', para: 'Empresas autuadas pela Receita, pelo estado ou pelo município', duracao: 'Conforme o prazo de defesa, em geral 30 dias',
        inclui: ['Leitura do auto e dos documentos', 'Impugnação e recursos administrativos', 'Acompanhamento no CARF ou no conselho estadual', 'Relatório escrito de cada etapa'] },
      { nome: 'Revisão de tributos pagos', para: 'Quem suspeita ter pago a mais nos últimos 5 anos', duracao: 'Análise inicial em 15 dias úteis',
        inclui: ['Levantamento das teses aplicáveis', 'Parecer com chances e riscos, sem garantia', 'Pedido administrativo ou ação judicial', 'Acompanhamento da compensação'] },
    ],
  },
  {
    id: 'empresarial-adv', ramo: 'advocacia', nome: 'Empresarial e contratos', curto: 'Empresarial', cor: 'marca', foto: 'estrategia-quadro',
    resumo: 'Contrato social, acordo de sócios, contratos do dia a dia e a reorganização da empresa.',
    servicos: [
      { nome: 'Contrato social e acordo de sócios', para: 'Sociedades novas ou que vão mudar a composição', duracao: '15 a 30 dias úteis',
        inclui: ['Reunião com os sócios', 'Regras de entrada, saída e decisão', 'Registro na Junta Comercial', 'Revisão a cada mudança relevante'] },
      { nome: 'Contratos empresariais', para: 'Fornecimento, prestação de serviço, parceria e franquia', duracao: '5 a 10 dias úteis por contrato',
        inclui: ['Redação ou revisão do contrato', 'Pontos de risco explicados por escrito', 'Negociação com a outra parte, se você pedir', 'Modelos para o seu time usar'] },
      { nome: 'Reorganização societária', para: 'Grupos familiares e empresas que vão crescer ou se dividir', duracao: 'Cronograma na proposta',
        inclui: ['Mapa das empresas e dos sócios', 'Caminhos possíveis, com custos e riscos', 'Atos societários e registros', 'Trabalho junto com o contador da empresa'] },
    ],
  },
  {
    id: 'trabalhista-adv', ramo: 'advocacia', nome: 'Trabalhista empresarial', curto: 'Trabalhista', cor: 'info', foto: 'escritorio-reuniao',
    resumo: 'Orientação antes de contratar e de desligar, e defesa da empresa quando a ação chega.',
    servicos: [
      { nome: 'Consultoria trabalhista preventiva', para: 'Empresas com equipe própria', duracao: 'Resposta em até 2 dias úteis',
        inclui: ['Contratos de trabalho e políticas internas', 'Orientação antes de cada desligamento', 'Jornada, banco de horas e teletrabalho', 'Treinamento curto para os gestores'] },
      { nome: 'Defesa em reclamações trabalhistas', para: 'Empresas que receberam uma ação', duracao: 'Conforme a data da audiência',
        inclui: ['Análise da ação e dos documentos', 'Contestação e audiências', 'Avaliação de acordo, com os números por escrito', 'Recursos, se for o caso'] },
    ],
  },
];

// condições que valem para todos os serviços (pagamento, cancelamento, remarcação e garantia)
const condicoes = {
  pagamento: 'Mensalidades por Pix ou boleto, com vencimento no dia 10. Projetos em até 3 vezes no cartão, ou 40% na assinatura e o restante nas entregas.',
  cancelamento: 'Pacotes mensais sem fidelidade: cancelamento com 30 dias de aviso, sem multa. Em projetos, você paga só as etapas entregues.',
  remarcacao: 'Reuniões remarcadas sem custo até 24 horas antes. Atrasos de até 15 minutos mantêm o horário; depois disso, a conversa é remarcada.',
  garantia: 'Erro nosso é corrigido sem custo, e multa causada por falha do escritório é paga pelo escritório.',
  primeira: 'Primeira conversa de 30 minutos sem custo, por vídeo ou na Savassi.',
};

const equipe = [
  {
    id: 'beatriz', nome: 'Beatriz Arantes', cargo: 'Sócia fundadora, planejamento tributário', registro: 'CRC-MG 000001/O-1', // [EXEMPLO]
    foto: 'equipe-beatriz', segmentos: ['tributario', 'micro'], agenda: [1, 3, 4], desde: 2012,
    frase: 'Planejamento tributário bom é o que você consegue explicar para a Receita e para o seu sócio.',
    bio: ['Fundou a Cotavia em 2012, depois de dez anos em auditoria de empresas médias. Cuida do planejamento tributário e da revisão anual de regime.', 'Acompanha a transição para o IBS e a CBS e conduz as oficinas sobre a reforma com os clientes.'],
    formacao: ['Ciências Contábeis, UFMG', 'Especialização em Direito Tributário'],
  },
  {
    id: 'henrique', nome: 'Henrique Valadares', cargo: 'Sócio, consultoria empresarial', registro: 'CRA-MG 00-000002', // [EXEMPLO]
    foto: 'equipe-henrique', segmentos: ['empresarial'], agenda: [1, 2, 4], desde: 2015,
    frase: 'Meta sem dono e sem data é só desejo. A gente transforma em rotina.',
    bio: ['Lidera a consultoria empresarial: diagnóstico de gestão, planejamento estratégico e a rotina mensal de resultados.', 'Antes da Cotavia, foi diretor de operações numa rede de varejo mineira com 40 lojas.'],
    formacao: ['Administração, PUC Minas', 'MBA em Gestão Estratégica'],
  },
  {
    id: 'luisa', nome: 'Luísa Fontenelle', cargo: 'Consultora de MEI e microempresas', registro: 'CRC-MG 000003/O-3', // [EXEMPLO]
    foto: 'equipe-luisa', segmentos: ['mei', 'micro'], agenda: [2, 3, 5], desde: 2018,
    frase: 'Todo negócio grande já foi um MEI com uma planilha. A diferença é o que vem depois.',
    bio: ['Atende quem está abrindo o primeiro CNPJ e quem está deixando de ser MEI. Cuida dos pacotes MEI e Micro.', 'Dá aulas de gestão para pequenos negócios em parceria com associações comerciais de Belo Horizonte.'],
    formacao: ['Ciências Contábeis, PUC Minas', 'Gestão de Pequenas Empresas'],
  },
  {
    id: 'daniel', nome: 'Daniel Rezende', cargo: 'Consultor de profissionais liberais', registro: 'CRC-MG 000004/O-4', // [EXEMPLO]
    foto: 'equipe-daniel', segmentos: ['liberais', 'tributario'], agenda: [1, 2, 5], desde: 2019,
    frase: 'Pessoa física ou empresa? Depende. E eu mostro a conta das duas.',
    bio: ['Atende médicos, dentistas, psicólogos, arquitetos e consultores: carnê-leão, Fator R, pró-labore e a passagem para PJ.', 'Também cuida do imposto de renda dos sócios dos clientes da Cotavia.'],
    formacao: ['Ciências Contábeis, UFMG', 'Especialização em Planejamento Tributário'],
  },
  {
    id: 'rafael', nome: 'Rafael Couto', cargo: 'Consultor de finanças e gestão', registro: 'CORECON-MG 0000', // [EXEMPLO]
    foto: 'equipe-rafael', segmentos: ['empresarial', 'micro'], agenda: [3, 4, 5], desde: 2020,
    frase: 'Caixa não aceita desaforo. A projeção de 90 dias é o melhor seguro que existe.',
    bio: ['Monta orçamentos, projeções de caixa e precificação. Conduz o Pacote Micro Gestão e os projetos de margem.', 'Veio do mercado financeiro, onde analisava crédito para pequenas e médias empresas.'],
    formacao: ['Ciências Econômicas, Ibmec', 'Finanças Corporativas'],
  },
  // advogados (aparecem só com a advocacia ligada) [EXEMPLO]
  {
    id: 'renata', nome: 'Renata Quintão', cargo: 'Sócia fundadora, empresarial e contratos', registro: 'OAB/MG 100.001', // [EXEMPLO]
    foto: 'equipe-renata-q', segmentos: ['empresarial-adv', 'tributario-adv'], agenda: [1, 3, 4], desde: 2012,
    frase: 'Contrato bem escrito é conversa que não precisa acontecer no fórum.',
    bio: ['Fundou o escritório em 2012, depois de anos no jurídico de uma mineradora. Cuida de contratos, acordos de sócios e reorganizações de empresas familiares.', 'Trabalha junto com o contador de cada cliente, para que a decisão jurídica e a fiscal sigam a mesma rota.'],
    formacao: ['Direito, UFMG', 'Especialização em Direito Empresarial', 'Mediadora certificada'],
  },
  {
    id: 'tiago', nome: 'Tiago Ferraz', cargo: 'Sócio, direito tributário', registro: 'OAB/MG 100.002', // [EXEMPLO]
    foto: 'equipe-tiago', segmentos: ['tributario-adv'], agenda: [1, 2, 5], desde: 2014,
    frase: 'Antes de discutir com o Fisco, a gente lê o processo inteiro.',
    bio: ['Responde pelo direito tributário: defesa em autuações, revisão de tributos pagos e pareceres sobre operações das empresas.', 'Acompanha processos no CARF e no Conselho de Contribuintes de Minas Gerais e explica cada etapa por escrito.'],
    formacao: ['Direito, PUC Minas', 'Mestrado em Direito Tributário'],
  },
  {
    id: 'livia', nome: 'Lívia Duarte', cargo: 'Advogada associada, trabalhista', registro: 'OAB/MG 100.003', // [EXEMPLO]
    foto: 'equipe-livia', segmentos: ['trabalhista-adv', 'empresarial-adv'], agenda: [2, 3, 4], desde: 2020,
    frase: 'A melhor defesa trabalhista começa antes da contratação.',
    bio: ['Atende a área trabalhista empresarial: orientação preventiva, desligamentos e defesa em reclamações.', 'Apoia a revisão de contratos de prestação de serviço e de parceria.'],
    formacao: ['Direito, Milton Campos', 'Especialização em Direito e Processo do Trabalho'],
  },
];

// "sinais" do início: cada um marcado sobe o altímetro de alerta; o terceiro item é a frente sugerida (some com o ramo dela)
const sinais = [
  ['Vende mais e lucra igual', 'O faturamento sobe, mas o custo sobe junto. No fim do mês sobra o mesmo, às vezes menos.', 'empresarial'],
  ['O imposto parece alto demais', 'Ninguém mostrou a conta do regime, do anexo ou do Fator R nos últimos 12 meses.', 'tributario'],
  ['O MEI está ficando pequeno', 'O faturamento chegou perto dos R$ 81 mil ou você já quer contratar mais gente.', 'mei'],
  ['Tudo passa pela mesa do dono', 'Se você tira uma semana de folga, as decisões param.', 'empresarial'],
  ['O caixa é surpresa no dia 30', 'Você só descobre que falta dinheiro quando a conta já venceu.', 'micro'],
  ['Pessoa física ou PJ? Ninguém sabe', 'Você atende por conta própria e nunca viu a comparação com os seus números.', 'liberais'],
];

// a rota do método: quatro acampamentos até o cume
const rota = [
  { nome: 'Diagnóstico', cota: 'cota 820', texto: 'Uma conversa sem custo e a leitura dos seus números: impostos, margem, caixa e rotina. Você sai sabendo onde está.', prazo: '30 minutos e, se seguir, 2 semanas' },
  { nome: 'Plano', cota: 'cota 1.040', texto: 'O regime certo, as metas do ano e o orçamento, por escrito e com as premissas à vista. Cada ação com dono e data.', prazo: '2 a 8 semanas, conforme o escopo' },
  { nome: 'Execução', cota: 'cota 1.260', texto: 'Guias, folha, relatórios e reuniões de resultado no ritmo combinado. Você recebe tudo antes do prazo.', prazo: 'Todo mês' },
  { nome: 'Revisão', cota: 'cota 1.390', texto: 'A cada trimestre, o plano é revisto com os números reais. O que mudou na lei ou no negócio entra no plano.', prazo: 'A cada 3 meses' },
];

const compromissos = [
  { titulo: 'Sem promessa de economia', texto: 'Mostramos as premissas e a conta. Planejamento sempre dentro da lei.' },
  { titulo: 'Preço antes de começar', texto: 'Pacote ou proposta por escrito, com o que inclui e o que não inclui.' },
  { titulo: 'Resposta em 1 dia útil', texto: 'Com o nome de quem respondeu e o prazo do próximo passo.' },
];

const numeros = [
  { valor: 2012, texto: 'na Savassi, em Belo Horizonte', ano: true },
  { valor: 5, conta: 'frentes', texto: 'frentes, com um consultor responsável por cada uma' },
  { valor: 30, texto: 'minutos de primeira conversa, sem custo' },
  { valor: 1, texto: 'dia útil para responder qualquer pedido' },
];

const carrossel = [
  { foto: 'escritorio-vidro', legenda: 'A sala da Savassi, com as salas de reunião de vidro' },
  { foto: 'estrategia-quadro', legenda: 'Oficina de metas com a liderança de um cliente' },
  { foto: 'escritorio-reuniao', legenda: 'Sala de reunião, com vídeo para quem está longe' },
  { foto: 'reuniao-mesa', legenda: 'Reunião trimestral de resultado' },
  { foto: 'escritorio-sala', legenda: 'Estações de trabalho da equipe' },
];

const galeria = [
  { foto: 'escritorio-sala', cat: 'Escritório', legenda: 'Estações de trabalho' },
  { foto: 'escritorio-mesa', cat: 'Escritório', legenda: 'Sala de reunião pequena' },
  { foto: 'escritorio-estacao', cat: 'Escritório', legenda: 'Mesa de atendimento' },
  { foto: 'escritorio-canto', cat: 'Escritório', legenda: 'Canto de leitura dos relatórios' },
  { foto: 'estrategia-tela', cat: 'Reuniões', legenda: 'Apresentação do painel de metas' },
  { foto: 'estrategia-roda', cat: 'Reuniões', legenda: 'Oficina com o time do cliente' },
  { foto: 'recepcao-telefone', cat: 'Reuniões', legenda: 'Atendimento no dia a dia' },
  { foto: 'reuniao-mesa', cat: 'Reuniões', legenda: 'Reunião de resultado' },
  { foto: 'bh-cidade', cat: 'Belo Horizonte', legenda: 'A cidade vista da serra' },
  { foto: 'bh-praca', cat: 'Belo Horizonte', legenda: 'Praça da Liberdade, a dez minutos a pé' },
  { foto: 'bh-horizonte', cat: 'Belo Horizonte', legenda: 'Belo Horizonte no fim da tarde' },
];

// depoimentos só sobre o atendimento, nunca sobre economia ou resultado. [EXEMPLO]
const depoimentos = {
  mostrar: true,
  aviso: 'Depoimentos de exemplo, sobre a forma de atendimento. Não falam de economia de impostos nem de resultado, que dependem de cada caso.',
  itens: [
    { texto: 'Pela primeira vez entendi por que estou no anexo em que estou. A Beatriz explicou com a minha planilha aberta na tela.', nome: 'Camila R.', sobre: 'Clínica de fisioterapia, cliente desde 2021', foto: 'liberal-psicologa' },
    { texto: 'O DAS chega no WhatsApp antes de eu lembrar que existe. Quando cheguei perto do limite, a Luísa me avisou com dois meses de folga.', nome: 'Patrícia M.', sobre: 'Ateliê de costura, MEI', foto: 'mei-atelie' },
    { texto: 'A reunião de resultado virou o compromisso mais importante do mês. Cada meta tem um nome do nosso time do lado.', nome: 'Gustavo L.', sobre: 'Padaria com 12 funcionários', foto: 'micro-padaria' },
    { texto: 'Fiz a conta de pessoa física e de empresa com o Daniel antes de decidir. Saí da reunião com as duas colunas no papel.', nome: 'Renato A.', sobre: 'Arquiteto, cliente desde 2023', foto: 'liberal-arquiteto' },
  ],
};

const instagram = [
  { foto: 'trib-papeis', texto: 'Fator R em 4 cartões' },
  { foto: 'mei-salao', texto: 'MEI pode ter funcionário?' },
  { foto: 'estrategia-roda', texto: 'Bastidores da oficina de metas' },
  { foto: 'bh-serra', texto: 'Por que curvas de nível?' },
  { foto: 'liberal-medica', texto: 'Carnê-leão sem susto' },
  { foto: 'micro-loja', texto: 'Caixa em 15 minutos por semana' },
];

const politicas = [
  { id: 'atendimento', titulo: 'Atendimento', itens: ['Primeira conversa de 30 minutos sem custo, por vídeo ou na Savassi.', 'Todo cliente tem um consultor de referência por frente, com nome e registro profissional.', 'Pedidos respondidos em até 1 dia útil, pelo canal escolhido.', 'Documentos e números trocados só pelo portal do cliente, nunca por formulário do site.'] },
  { id: 'pagamento', titulo: 'Preços e pagamento', itens: ['Pacotes com preço fixo mensal, reajustado uma vez por ano pelo IPCA, com aviso de 30 dias.', 'Projetos com proposta por escrito: escopo, prazo, entregas e valor antes de começar.', 'Mensalidades por Pix ou boleto, vencimento no dia 10. Projetos em até 3 vezes no cartão.', 'Os valores do site são "a partir de" e podem mudar conforme o volume de notas, funcionários e atividades.'] },
  { id: 'cancelamento', titulo: 'Agendamento e cancelamento', itens: ['Reuniões remarcadas sem custo até 24 horas antes.', 'Atrasos de até 15 minutos mantêm o horário; depois disso, a conversa é remarcada.', 'Pacotes mensais sem fidelidade: cancelamento com 30 dias de aviso, sem multa.', 'Em projetos, o cancelamento cobra só as etapas já entregues, e tudo o que foi produzido fica com você.'] },
  { id: 'tributario', titulo: 'Planejamento tributário', destaque: true, itens: ['Trabalhamos só com planejamento dentro da lei: escolher o regime, o anexo e a forma de remuneração que a lei permite.', 'Recusamos operações sem propósito real de negócio, simulação de atividades ou divisão artificial de empresas.', 'Nenhum estudo promete economia. Cada relatório traz as premissas, os riscos e a data da legislação usada.', 'As decisões tributárias ficam registradas por escrito e assinadas por um contador com registro no CRC-MG.'] },
  { id: 'garantia', titulo: 'Garantia e confidencialidade', itens: ['Erro do escritório é corrigido sem custo, e multa causada por falha nossa é paga por nós.', 'Multa por documento enviado fora do prazo fica com o cliente; avisamos antes, por escrito.', 'Sigilo profissional sobre tudo o que soubermos em razão do trabalho, conforme a NBC PG 01 e a LGPD.', 'Ao encerrar o contrato, entregamos a documentação ao novo responsável.'] },
];

const faq = [
  ['A primeira conversa é mesmo sem custo?', 'Sim. São 30 minutos por vídeo ou na Savassi para entender o momento da empresa ou da sua atividade. Se fizer sentido seguir, você recebe o pacote indicado ou uma proposta por escrito.'],
  ['Qual a diferença entre os pacotes e a consultoria?', 'Os pacotes são a rotina do mês (guias, declarações, folha, notas) com preço fixo. A consultoria e o planejamento tributário são projetos com começo, meio e fim, como um diagnóstico ou o plano do ano.'],
  ['Planejamento tributário é legal?', 'É, quando usa as escolhas que a própria lei oferece: o regime, o anexo, a forma de remunerar os sócios. Não fazemos operação sem propósito de negócio nem prometemos economia: mostramos a conta e as premissas.'],
  ['Sou MEI. Preciso de contador?', 'A lei não obriga, e o registro do MEI é gratuito. O pacote serve para quem quer as guias e a declaração em dia, o limite de faturamento controlado e alguém para avisar a hora de virar microempresa.'],
  ['Atendo como pessoa física. Vale abrir empresa?', 'Depende da receita, das despesas e da sua atividade. Use o simulador da página de soluções para uma primeira ideia e traga os números para a conversa: o Daniel monta as duas contas lado a lado.'],
  ['Vocês atendem fora de Belo Horizonte?', 'Sim. Atendemos por vídeo em todo o Brasil, com portal do cliente e assinatura eletrônica. As visitas presenciais da consultoria empresarial são combinadas na proposta.'],
  ['Como funciona a troca de contador?', 'Pedimos os documentos ao escritório anterior, conferimos saldos e pendências e montamos o calendário do primeiro mês. Você não precisa conversar com o antigo escritório.'],
  ['Posso cancelar o pacote quando quiser?', 'Pode. Os pacotes não têm fidelidade: basta avisar com 30 dias de antecedência, sem multa.'],
];

const cidades = ['Belo Horizonte', 'Nova Lima', 'Contagem', 'Betim', 'Lagoa Santa', 'Todo o Brasil por vídeo'];

// artigos (data em ISO). Textos informativos com as regras vigentes em novembro de 2026: revisar antes de usar.
const artigos = [
  {
    id: 'reforma-simples', segmento: 'tributario', autor: 'beatriz', data: '2026-11-10', leitura: 6, foto: 'trib-papeis',
    titulo: 'Reforma tributária em 2027: o que muda para quem está no Simples',
    resumo: 'A CBS começa a valer de verdade em 2027. Quem está no Simples pode continuar como está ou recolher os novos tributos por fora.',
    corpo: [
      'A reforma do consumo troca PIS, Cofins, IPI, ICMS e ISS por dois tributos: a CBS, federal, e o IBS, de estados e municípios. A troca é gradual e vai até 2033.',
      'Para quem está no Simples Nacional, o regime continua. A novidade é uma escolha: seguir recolhendo tudo dentro do DAS ou pagar o IBS e a CBS por fora, no regime regular, o que pode gerar mais crédito para clientes empresas.',
      'Não existe resposta única. Quem vende para consumidor final costuma ganhar pouco com a mudança; quem vende para outras empresas pode ficar mais competitivo. A conta depende do seu preço, da sua margem e de quem compra de você.',
      'O ponto de partida é saber quanto do seu faturamento vai para empresas e quanto vai para pessoas físicas. Com esse número, dá para simular os dois caminhos antes do prazo de opção.',
    ],
  },
  {
    id: 'fator-r', segmento: 'tributario', autor: 'daniel', data: '2026-10-21', leitura: 4, foto: 'trib-calculadora',
    titulo: 'Fator R: a conta que decide o anexo do Simples',
    resumo: 'Para muitos serviços, a folha de pagamento define se a empresa paga a partir de 6% ou de 15,5%.',
    corpo: [
      'O Fator R é a divisão da folha de pagamento dos últimos 12 meses (com o pró-labore dos sócios) pelo faturamento do mesmo período.',
      'Quando ele chega a 28% ou mais, várias atividades de serviço passam do Anexo V para o Anexo III do Simples, com alíquota inicial menor.',
      'Para profissionais liberais com empresa, isso costuma significar ajustar o pró-labore. Mas pró-labore maior também tem INSS e imposto de renda: a conta precisa olhar as três coisas juntas.',
      'Revisar o Fator R a cada trimestre evita surpresas quando o faturamento muda de patamar.',
    ],
  },
  {
    id: 'mei-funcionario', segmento: 'mei', autor: 'luisa', data: '2026-09-30', leitura: 3, foto: 'mei-salao',
    titulo: 'MEI pode ter funcionário? O que a lei permite',
    resumo: 'Pode, um só, recebendo o salário mínimo ou o piso da categoria. E isso muda a rotina do mês.',
    corpo: [
      'O MEI pode contratar um empregado, com remuneração de um salário mínimo ou do piso da categoria profissional.',
      'Com o funcionário vêm obrigações: registro, eSocial, FGTS e a contribuição de 3% sobre a remuneração, além dos 8% de FGTS.',
      'Se o negócio precisa de mais gente, é sinal de que o MEI está ficando pequeno. Vale simular a passagem para microempresa antes de chegar ao limite de faturamento.',
    ],
  },
  {
    id: 'pf-ou-pj', segmento: 'liberais', autor: 'daniel', data: '2026-09-02', leitura: 5, foto: 'liberal-medica',
    titulo: 'Pessoa física ou empresa: quando vale abrir CNPJ para atender',
    resumo: 'A resposta depende da receita, das despesas do consultório e da sua atividade. Veja como montar as duas contas.',
    corpo: [
      'Como pessoa física, o profissional paga imposto de renda pela tabela progressiva no carnê-leão, com as despesas do livro-caixa deduzidas, e contribui para o INSS como contribuinte individual.',
      'Como empresa no Simples, paga o DAS sobre o faturamento, o INSS e o imposto de renda sobre o pró-labore, e recebe o restante como lucro distribuído.',
      'Em geral, a empresa passa a compensar quando a receita cresce e as despesas dedutíveis são baixas. Mas convênios, conselho de classe e o custo da contabilidade também entram na conta.',
      'O simulador do site dá uma primeira ideia. A decisão vem depois da conversa com os seus números reais.',
    ],
  },
  {
    id: 'metas-rotina', segmento: 'empresarial', autor: 'henrique', data: '2026-08-19', leitura: 5, foto: 'estrategia-tela',
    titulo: 'Metas que viram rotina: o ritual mensal de resultado',
    resumo: 'Uma reunião de 90 minutos por mês, com pauta fixa, faz mais pela meta do que o planejamento mais bonito.',
    corpo: [
      'A maioria dos planos não falha no papel: falha na cadência. Sem um momento fixo para olhar os números, a meta vira lembrança.',
      'A reunião de resultado tem pauta fixa: os indicadores do mês, o que saiu do previsto, as causas e os planos de ação com dono e prazo.',
      'O segredo é a disciplina de não pular o mês ruim. É justamente nele que a reunião vale mais.',
    ],
  },
  {
    id: 'caixa-15', segmento: 'micro', autor: 'rafael', data: '2026-07-29', leitura: 4, foto: 'micro-loja',
    titulo: 'Fluxo de caixa em 15 minutos por semana',
    resumo: 'Uma planilha de três colunas e um horário fixo na agenda resolvem a maior parte das surpresas do fim do mês.',
    corpo: [
      'Fluxo de caixa não é contabilidade: é saber quanto entra, quanto sai e quando. Três colunas bastam para começar.',
      'Escolha um dia da semana, atualize o que entrou e saiu e projete as próximas quatro semanas. Leva 15 minutos depois do segundo mês.',
      'Com a projeção na mão, dá para negociar prazo com fornecedor antes de faltar dinheiro, e não depois.',
    ],
  },
  {
    id: 'precificacao', segmento: 'empresarial', autor: 'rafael', data: '2026-06-24', leitura: 6, foto: 'trib-guia',
    titulo: 'Precificação: margem de contribuição sem planilha complicada',
    resumo: 'Preço, menos imposto, menos custo variável. O que sobra paga a estrutura e o lucro.',
    corpo: [
      'Margem de contribuição é o que sobra de cada venda depois dos impostos sobre a venda, das taxas e dos custos que mudam com o volume.',
      'Com ela por produto ou serviço, fica claro o que sustenta a empresa e o que só ocupa espaço no cardápio ou na tabela.',
      'Com a reforma tributária, o imposto sobre a venda vai mudar de forma. Ter a margem separada por linha facilita refazer os preços na transição.',
    ],
  },
  {
    id: 'das-atraso', segmento: 'mei', autor: 'luisa', data: '2026-05-27', leitura: 3, foto: 'mei-costura',
    titulo: 'DAS do MEI atrasado: o que acontece e como resolver',
    resumo: 'Multa e juros, o tempo de contribuição parado e, com o tempo, o risco de perder o CNPJ.',
    corpo: [
      'O DAS em atraso gera multa e juros, e o período não conta para os benefícios do INSS enquanto não for pago.',
      'Com débitos acumulados, o MEI pode ser excluído do Simples e o CNPJ pode chegar à dívida ativa.',
      'Dá para parcelar os débitos pelo próprio portal. O mais importante é voltar a pagar em dia a partir do mês atual.',
    ],
  },
  // artigos jurídicos (só com a advocacia ligada): informativos, sem chamada para contratar
  {
    id: 'auto-infracao', segmento: 'tributario-adv', autor: 'tiago', data: '2026-11-12', leitura: 5, foto: 'trib-guia',
    titulo: 'Recebi um auto de infração. O que fazer nos primeiros 30 dias',
    resumo: 'Prazo, documentos e as escolhas que aparecem logo depois da autuação.',
    corpo: [
      'O auto de infração é o documento em que o Fisco diz que um tributo deixou de ser pago e cobra o valor com multa e juros. Ele não é uma condenação: é o começo de um processo em que a empresa pode se defender.',
      'Na esfera federal, o prazo para a impugnação é de 30 dias a contar da ciência. Em Minas Gerais e nos municípios, o prazo vem escrito no próprio auto.',
      'Nesse período, reúna as notas, as declarações e os registros do período autuado. Muitas autuações nascem de diferenças entre declarações, e os documentos mostram o que de fato aconteceu.',
      'Também é o momento de avaliar se vale discutir, pagar com desconto ou parcelar. Cada caminho tem custos e riscos diferentes, e essa conta deve ser feita com o advogado e o contador juntos.',
    ],
  },
  {
    id: 'acordo-socios', segmento: 'empresarial-adv', autor: 'renata', data: '2026-10-22', leitura: 4, foto: 'estrategia-roda',
    titulo: 'Acordo de sócios: o documento que se escreve quando todos ainda concordam',
    resumo: 'Saída de sócio, herdeiros e decisões importantes: o que o acordo pode prever.',
    corpo: [
      'O contrato social diz quem são os sócios e como a empresa funciona. O acordo de sócios vai além: combina o que acontece nas situações difíceis, antes que elas cheguem.',
      'Os temas mais comuns são a saída de um sócio e o cálculo do valor das quotas, a entrada de herdeiros, a venda para terceiros e as decisões que exigem a concordância de todos.',
      'O acordo vale entre os sócios e, quando arquivado na empresa, também orienta os administradores nos pontos em que a lei permite.',
      'O melhor momento para fazer é quando a relação vai bem. Depois do conflito, cada cláusula vira uma negociação.',
    ],
  },
  {
    id: 'desligamento', segmento: 'trabalhista-adv', autor: 'livia', data: '2026-09-24', leitura: 4, foto: 'escritorio-reuniao',
    titulo: 'Desligar um funcionário com cuidado: um roteiro para o gestor',
    resumo: 'Documentos, conversa e prazos que reduzem o risco de discussão depois da saída.',
    corpo: [
      'Antes da conversa, confira o histórico: advertências, avaliações, banco de horas e férias. O desligamento é mais seguro quando os registros contam a mesma história.',
      'A conversa deve ser feita em lugar reservado, com respeito e sem expor o funcionário. O motivo pode ser dito de forma objetiva, sem acusações.',
      'O pagamento das verbas rescisórias tem prazo de 10 dias a partir do fim do contrato, e a baixa no eSocial também. Atraso gera multa.',
      'Quando houver dúvida sobre justa causa, estabilidade ou acordo, peça orientação antes da conversa: depois dela, as opções diminuem.',
    ],
  },
];

module.exports = { marca, ramos, marcaAdvocacia, horario, horarioTexto, referencias, segmentos, condicoes, equipe, sinais, rota, compromissos, numeros, carrossel, galeria, depoimentos, instagram, politicas, faq, cidades, artigos };
