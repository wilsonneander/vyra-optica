// Conteúdo do Arranque Standard (academia, página única). Tudo que é texto ou dado da academia fica aqui.
// Marca, pessoas, registros no CREF, endereços, telefones, preços e CNPJ são de demonstração: [EXEMPLO].
// Para uma academia cliente, trocar este arquivo e as fotos; o build.js não muda.

const marca = {
  nome: 'Arranque',
  completo: 'Arranque Academia',
  slogan: 'Daqui pra cima.',
  razao: 'Arranque Academia de Ginástica Ltda.', // [EXEMPLO]
  cnpj: '00.000.000/0001-00', // [EXEMPLO] fictício
  responsavel: 'Caio Rezende, CREF 000000-G/GO', // [EXEMPLO] responsável técnico
  desde: 2019, // [EXEMPLO]
  cidade: 'Goiânia',
  uf: 'GO',
  telefone: '(62) 3000-0000', // [EXEMPLO]
  telefoneLink: '+556230000000',
  whatsapp: '5562900000000', // [EXEMPLO]
  whatsappTexto: '(62) 90000-0000',
  email: 'ola@arranqueacademia.com.br', // [EXEMPLO]
  instagram: 'https://www.instagram.com/',
  instagramUser: '@arranque.academia', // [EXEMPLO]
  facebook: 'https://www.facebook.com/',
  linkedin: 'https://www.linkedin.com/',
  dominio: 'https://arranqueacademia.com.br', // [EXEMPLO]
};

// ---------- campanha do primeiro slide da capa ----------
// Entre inicio e fim o slide mostra a campanha (com contagem); fora dessas datas mostra o texto de "depois".
const campanha = {
  nome: 'Black Friday Arranque',
  oferta: 'Pague só em 2027',
  apoio: 'Matrículas abertas',
  periodo: 'Até 07/12',
  inicio: '2026-11-20T00:00:00-03:00',
  fim: '2026-12-07T23:59:59-03:00',
  texto: 'Matricule-se agora no plano Anual ou no Total, treine dezembro inteiro e pague a primeira mensalidade só em janeiro.',
  regra: 'Novas matrículas de 20/11 a 07/12/2026 nos planos de 12 meses. Primeira mensalidade em 10/01/2027.',
  depois: {
    apoio: 'Matrículas abertas',
    titulo: 'Seu treino começa nesta semana',
    texto: 'Avaliação física na entrada, ficha montada por um professor e as três unidades abertas das 5h30 às 23h.',
  },
};

// ---------- unidades ----------
// a primeira é a sede: endereço do rodapé, do mapa e dos dados legais
const unidades = [
  {
    id: 'bueno', nome: 'Setor Bueno', foto: 'fachada-bueno',
    rua: 'Av. T-1, 1.450', bairro: 'Setor Bueno', cep: '74210-030', // [EXEMPLO]
    nota: 'A sede: três andares, ringue, estúdio de pilates e o maior salão de musculação da rede.',
    tem: ['musculacao', 'funcional', 'muay-thai', 'boxe', 'pilates', 'danca'],
    lat: -16.70560, lon: -49.26900,
  },
  {
    id: 'marista', nome: 'Setor Marista', foto: 'fachada-marista',
    rua: 'Av. 85, 2.100', bairro: 'Setor Marista', cep: '74160-010', // [EXEMPLO]
    nota: 'Vitrine na Avenida 85, com sala de dança, pilates e estacionamento conveniado.',
    tem: ['musculacao', 'funcional', 'danca', 'pilates'],
    lat: -16.70200, lon: -49.26000,
  },
  {
    id: 'jardim', nome: 'Jardim Goiás', foto: 'fachada-jardim',
    rua: 'Av. Jamel Cecílio, 3.300', bairro: 'Jardim Goiás', cep: '74810-100', // [EXEMPLO]
    nota: 'Perto do Parque Flamboyant, com área de lutas e treino funcional na varanda.',
    tem: ['musculacao', 'funcional', 'muay-thai', 'boxe'],
    lat: -16.70850, lon: -49.23900,
  },
];

// dia da semana (0 = domingo) e faixa de funcionamento, usados no "Aberto agora", na tabela e na aula experimental
const horario = {
  0: ['08:00', '13:00'], 1: ['05:30', '23:00'], 2: ['05:30', '23:00'], 3: ['05:30', '23:00'],
  4: ['05:30', '23:00'], 5: ['05:30', '23:00'], 6: ['07:00', '17:00'],
};
const horarioNota = 'Feriados: das 8h às 13h, nas três unidades. A recepção atende das 6h às 22h.';

// ---------- faixa de destaques logo abaixo da capa ----------
const destaques = [
  { valor: '3', texto: 'unidades em Goiânia' },
  { valor: '5h30', texto: 'abrimos de segunda a sexta' },
  { valor: '6', texto: 'modalidades no mesmo lugar' },
  { valor: 'R$ 0', texto: 'na aula experimental' },
];

// ---------- a academia ----------
const academia = {
  titulo: 'Academia grande, atendimento de perto.',
  texto: [
    `A Arranque abriu em ${marca.desde} no Setor Bueno com uma ideia simples: academia boa é aquela em que você sabe o que fazer desde o primeiro dia. Por isso todo aluno começa com avaliação física, ficha de treino e um professor de referência.`,
    'Hoje são três unidades em Goiânia, com equipamentos de força de linha profissional, salas de aula climatizadas e horário estendido para quem treina antes do trabalho ou depois da faculdade.',
  ],
  diferenciais: [
    { titulo: 'Estrutura', texto: 'Três unidades, 2.600 m² de área de treino e vestiários com armário digital.' },
    { titulo: 'Equipamentos', texto: 'Máquinas de força, racks, pesos livres até 50 kg e esteiras novas, revisados toda semana.' },
    { titulo: 'Ambiente', texto: 'Salão climatizado, música na medida e professor circulando em todo o horário.' },
    { titulo: 'Acompanhamento', texto: 'Reavaliação a cada três meses e ficha nova sempre que a meta muda.' },
  ],
};

// ---------- modalidades (por segmento) ----------
const segmentos = [
  { id: 'forca', nome: 'Força' },
  { id: 'lutas', nome: 'Lutas' },
  { id: 'corpo', nome: 'Corpo e ritmo' },
];

const modalidades = [
  {
    id: 'musculacao', nome: 'Musculação', seg: 'forca', foto: 'mod-musculacao',
    resumo: 'Pesos livres, máquinas e cardio, com ficha feita na avaliação física.',
    inclui: ['Avaliação física e ficha de treino', 'Professor no salão em todo o horário', 'Reavaliação a cada 3 meses'],
    duracao: 'Livre', valor: 'Em todos os planos',
    livre: 'Livre, no horário de funcionamento',
  },
  {
    id: 'funcional', nome: 'Funcional', seg: 'forca', foto: 'mod-funcional',
    resumo: 'Circuitos com halteres, kettlebell e peso do corpo, em turmas de até 14 pessoas.',
    inclui: ['Aquecimento e circuito guiado', 'Versão mais leve de cada exercício', 'Turmas cedo, à noite e sábado'],
    duracao: '45 min', valor: 'Em todos os planos',
  },
  {
    id: 'muay-thai', nome: 'Muay Thai', seg: 'lutas', foto: 'mod-muay-thai',
    resumo: 'Técnica, manopla e condicionamento. Ninguém é obrigado a fazer sparring.',
    inclui: ['Bandagem e luvas emprestadas na primeira semana', 'Turma para quem está começando', 'Graduação por prajied'],
    duracao: '60 min', valor: 'Nos planos Anual e Total',
  },
  {
    id: 'boxe', nome: 'Boxe', seg: 'lutas', foto: 'mod-boxe',
    resumo: 'Base, guarda, saco e manopla. Treino de lutador sem precisar lutar.',
    inclui: ['Saco e manopla em duplas', 'Condicionamento no fim da aula', 'Luvas emprestadas na primeira semana'],
    duracao: '60 min', valor: 'Nos planos Anual e Total',
  },
  {
    id: 'pilates', nome: 'Pilates', seg: 'corpo', foto: 'mod-pilates',
    resumo: 'Aparelhos e solo em turmas de até 6 pessoas, com fisioterapeuta.',
    inclui: ['Avaliação postural na primeira aula', 'Turmas de até 6 pessoas', 'Reposição avisando com 2 horas'],
    duracao: '50 min', valor: '8 aulas por mês no plano Total, ou a partir de R$ 99,90 por mês',
  },
  {
    id: 'danca', nome: 'Dança', seg: 'corpo', foto: 'mod-danca',
    resumo: 'Ritmos, coreografia e muito suor. Não precisa saber dançar para entrar.',
    inclui: ['Ritmos brasileiros e pop', 'Coreografia nova todo mês', 'Aulão de sábado'],
    duracao: '50 min', valor: 'Em todos os planos',
  },
];

// ---------- equipe (professores) ----------
const equipe = [
  {
    id: 'caio', nome: 'Caio Rezende', cargo: 'Coordenador técnico e professor de lutas', cref: 'CREF 000000-G/GO', // [EXEMPLO]
    foto: 'prof-caio', modalidades: ['muay-thai', 'boxe'],
    especialidades: ['Muay Thai', 'Boxe para iniciantes', 'Condicionamento'],
  },
  {
    id: 'lara', nome: 'Lara Fontes', cargo: 'Professora de funcional e dança', cref: 'CREF 000000-G/GO', // [EXEMPLO]
    foto: 'prof-lara', modalidades: ['funcional', 'danca'],
    especialidades: ['Treino em grupo', 'Emagrecimento', 'Ritmos'],
  },
  {
    id: 'diego', nome: 'Diego Amaral', cargo: 'Professor de musculação', cref: 'CREF 000000-G/GO', // [EXEMPLO]
    foto: 'prof-diego', modalidades: ['musculacao', 'funcional'],
    especialidades: ['Hipertrofia', 'Força para iniciantes', 'Treino para mais de 50'],
  },
  {
    id: 'bianca', nome: 'Bianca Teles', cargo: 'Fisioterapeuta, pilates e musculação', cref: 'CREFITO 000000-F', // [EXEMPLO]
    foto: 'prof-bianca', modalidades: ['pilates', 'musculacao'],
    especialidades: ['Pilates em aparelho', 'Postura e coluna', 'Volta depois de lesão'],
  },
];

// ---------- grade de aulas ----------
// dias: 1 = segunda ... 6 = sábado; un: id da unidade; prof: id do professor; dur em minutos.
// Alimenta os horários de cada card de modalidade e os dias e horários livres da aula experimental.
// Musculação não tem turma: qualquer hora cheia do funcionamento, com os professores de musculação.
const grade = [
  { dias: [1, 3, 5], hora: '06:30', mod: 'funcional', prof: 'lara', un: 'bueno', dur: 45 },
  { dias: [2, 4], hora: '07:00', mod: 'funcional', prof: 'diego', un: 'jardim', dur: 45 },
  { dias: [1, 3], hora: '19:00', mod: 'funcional', prof: 'lara', un: 'marista', dur: 45 },
  { dias: [6], hora: '09:00', mod: 'funcional', prof: 'lara', un: 'bueno', dur: 45 },
  { dias: [1, 3], hora: '19:30', mod: 'muay-thai', prof: 'caio', un: 'bueno', dur: 60 },
  { dias: [2, 4], hora: '19:00', mod: 'muay-thai', prof: 'caio', un: 'jardim', dur: 60 },
  { dias: [6], hora: '10:00', mod: 'muay-thai', prof: 'caio', un: 'jardim', dur: 60 },
  { dias: [2, 4], hora: '07:00', mod: 'boxe', prof: 'caio', un: 'bueno', dur: 60 },
  { dias: [1, 3], hora: '18:00', mod: 'boxe', prof: 'caio', un: 'jardim', dur: 60 },
  { dias: [1, 3, 5], hora: '08:00', mod: 'pilates', prof: 'bianca', un: 'bueno', dur: 50 },
  { dias: [2, 4], hora: '18:30', mod: 'pilates', prof: 'bianca', un: 'marista', dur: 50 },
  { dias: [2, 4], hora: '18:30', mod: 'danca', prof: 'lara', un: 'bueno', dur: 50 },
  { dias: [6], hora: '10:30', mod: 'danca', prof: 'lara', un: 'marista', dur: 50, nota: 'Aulão de sábado' },
];

// ---------- planos ----------
const planos = [
  {
    id: 'livre', nome: 'Livre', preco: '119,90', fidelidade: 'Sem fidelidade',
    resumo: 'Para quem quer começar sem compromisso longo.',
    beneficios: ['Musculação, funcional e dança na unidade escolhida', 'Avaliação física na entrada', 'Professor no salão em todo o horário'],
    condicoes: 'Mensal no cartão de crédito recorrente ou Pix. Cancele com 30 dias de aviso, sem multa.',
    campanha: 'Na Black Friday: matrícula grátis (normal R$ 69)',
  },
  {
    id: 'anual', nome: 'Anual', preco: '89,90', fidelidade: '12 meses', destaque: 'Mais escolhido',
    resumo: 'Todas as modalidades, menos pilates, pelo menor preço.',
    beneficios: ['Todas as modalidades, menos pilates, na unidade escolhida', 'Reavaliação física a cada 3 meses', 'Toalha no vestiário', 'Um convidado por mês'],
    condicoes: 'No cartão de crédito recorrente, sem ocupar o limite. Congelamento de até 60 dias por ano.',
    campanha: 'Na Black Friday: pague só em 2027',
  },
  {
    id: 'total', nome: 'Total', preco: '139,90', fidelidade: '12 meses',
    resumo: 'As três unidades e o pilates no mesmo plano.',
    beneficios: ['Tudo do plano Anual', 'Acesso às três unidades', '8 aulas de pilates por mês', 'Bioimpedância todo mês e 4 convidados por mês'],
    condicoes: 'No cartão de crédito recorrente, sem ocupar o limite. Congelamento de até 90 dias por ano.',
    campanha: 'Na Black Friday: pague só em 2027',
  },
];

const condicoes = {
  pagamento: 'Cartão de crédito recorrente (não ocupa o limite), Pix ou débito automático. Planos de 12 meses só no cartão.',
  cancelamento: 'Livre: cancele com 30 dias de aviso, sem multa. Planos de 12 meses: multa de 10% sobre as mensalidades que faltam.',
  congelamento: 'Viagem, cirurgia ou lesão: congele o plano de 12 meses sem custo, dentro do limite do plano.',
};

// ---------- depoimentos ----------
const depoimentos = [
  { texto: 'Eu tinha vergonha de entrar numa academia grande. Na primeira semana o Diego já sabia meu nome e o que eu podia ou não fazer por causa do joelho.', nome: 'Renata Assis', sobre: 'Musculação, Setor Bueno' },
  { texto: 'Comecei no Muay Thai pela aula experimental e não saí mais. O Caio corrige cada chute, mesmo com a turma cheia.', nome: 'Gustavo Melo', sobre: 'Muay Thai, Jardim Goiás' },
  { texto: 'O funcional das 6h30 virou meu café da manhã. Treino curto, puxado e com gente que se cumprimenta.', nome: 'Patrícia Nunes', sobre: 'Funcional, Setor Bueno' },
  { texto: 'Com o plano Total eu treino perto do trabalho e faço pilates perto de casa. A conta fechou.', nome: 'Rodrigo Prado', sobre: 'Plano Total, Marista e Bueno' },
];

// ---------- Instagram (perfil fictício) ----------
const instagram = [
  { foto: 'mod-funcional', texto: 'Funcional das 6h30: quem vem uma vez volta.' },
  { foto: 'salao-musculacao', texto: 'Salão do Setor Bueno pronto para a segunda-feira.' },
  { foto: 'mod-muay-thai', texto: 'Turma iniciante de Muay Thai, segunda e quarta.' },
  { foto: 'mod-danca', texto: 'Aulão de sábado no Marista: coreografia nova todo mês.' },
  { foto: 'mod-pilates', texto: 'Pilates em turma de seis, com fisioterapeuta.' },
  { foto: 'capa-campanha', texto: 'Black Friday: matricule-se e pague só em 2027.' },
];

// ---------- galeria (estrutura) ----------
const galeria = [
  { foto: 'salao-musculacao', cat: 'Musculação', legenda: 'Salão de musculação do Setor Bueno' },
  { foto: 'sobre-salao', cat: 'Musculação', legenda: 'Racks e plataformas de levantamento' },
  { foto: 'halteres', cat: 'Equipamentos', legenda: 'Halteres de 1 a 50 kg' },
  { foto: 'rack', cat: 'Equipamentos', legenda: 'Gaiola com barra olímpica' },
  { foto: 'banco', cat: 'Equipamentos', legenda: 'Bancos e máquinas de força guiada' },
  { foto: 'acessorios', cat: 'Equipamentos', legenda: 'Parede de acessórios do funcional' },
  { foto: 'estudio', cat: 'Aulas coletivas', legenda: 'Estúdio de aulas do Setor Marista' },
  { foto: 'sala-funcional', cat: 'Aulas coletivas', legenda: 'Sala de funcional com piso amortecido' },
  { foto: 'recepcao', cat: 'Recepção', legenda: 'Recepção do Setor Marista' },
  { foto: 'cardio', cat: 'Ambientes', legenda: 'Esteiras de frente para a janela' },
  { foto: 'pista', cat: 'Ambientes', legenda: 'Pista de tiro e área de cardio' },
  { foto: 'vestiario', cat: 'Ambientes', legenda: 'Vestiário com armários digitais' },
];

// ---------- dúvidas ----------
const faq = [
  ['Nunca treinei. A Arranque é para mim?', 'É. Boa parte de quem entra nunca treinou. A primeira semana começa com avaliação física e uma ficha feita para o seu momento, e o professor do salão acompanha os primeiros treinos.'],
  ['Como funciona o "pague só em 2027"?', 'Quem se matricula de 20 de novembro a 7 de dezembro de 2026 no plano Anual ou no Total treina dezembro sem pagar e tem a primeira mensalidade em 10 de janeiro de 2027. A fidelidade de 12 meses conta a partir de janeiro.'],
  ['A aula experimental é paga?', 'Não. Você escolhe a modalidade, a unidade e o horário e faz uma aula sem compromisso. Na musculação, a experimental inclui uma volta pelo salão com o professor.'],
  ['Preciso de atestado médico?', 'Na matrícula você responde a um questionário de saúde (PAR-Q). Se alguma resposta pedir, o atestado é solicitado antes de começar. Para quem tem mais de 60 anos ou alguma condição de saúde, ele é sempre pedido.'],
  ['Posso treinar em outra unidade?', 'No plano Total, nas três. Nos outros planos, na unidade escolhida; a recepção libera uma visita a outra unidade quando a sua estiver fechada.'],
  ['Preciso reservar as aulas coletivas?', 'Pilates e lutas têm vagas limitadas e são reservados pelo WhatsApp ou na recepção. Funcional e dança são por ordem de chegada.'],
  ['O que levo no primeiro dia?', 'Roupa de treino, tênis fechado, garrafa de água e um documento com foto. Toalha e cadeado ficam por nossa conta nos planos de 12 meses.'],
];

// ---------- políticas ----------
const politicas = [
  {
    id: 'matricula', titulo: 'Matrícula e Black Friday',
    itens: [
      'A matrícula é feita na recepção ou pelo WhatsApp, com documento com foto e o questionário de saúde (PAR-Q) respondido.',
      'Black Friday: válida para novas matrículas de 20/11 a 07/12/2026, nos planos Anual e Total. A primeira mensalidade vence em 10/01/2027 e a fidelidade de 12 meses começa em janeiro.',
      'No plano Livre, a Black Friday isenta a taxa de matrícula (normal R$ 69). As condições não se somam a outras promoções.',
      'Ex-alunos com plano encerrado há mais de 90 dias contam como matrícula nova.',
    ],
  },
  {
    id: 'cancelamento', titulo: 'Cancelamento e congelamento',
    itens: [
      'Livre: cancelamento com 30 dias de aviso, sem multa.',
      'Planos de 12 meses: multa de 10% sobre as mensalidades que faltam. Mudança de cidade comprovada cancela sem multa.',
      'Congelamento sem custo por viagem, cirurgia ou lesão: até 60 dias por ano no Anual e até 90 no Total.',
      'Pedidos pelo WhatsApp, pelo e-mail ou na recepção, com confirmação por escrito.',
    ],
  },
  {
    id: 'aulas', titulo: 'Aulas, reservas e atrasos',
    itens: [
      'Pilates e lutas têm vagas limitadas: reserve pelo WhatsApp ou na recepção.',
      'Cancele a reserva até 2 horas antes para liberar a vaga. Três faltas sem aviso no mês suspendem a reserva por uma semana.',
      'Tolerância de 10 minutos de atraso. Depois disso, a entrada fica a critério do professor, pela segurança do aquecimento.',
      'A aula experimental é uma por modalidade e por pessoa, com agendamento.',
    ],
  },
  {
    id: 'saude', titulo: 'Saúde e segurança', destaque: true,
    itens: [
      'Todo aluno responde ao questionário de saúde (PAR-Q) antes do primeiro treino. Se alguma resposta pedir, o atestado médico é obrigatório antes de começar.',
      'Maiores de 60 anos, gestantes e quem tem doença cardíaca, pressão alta ou lesão recente começam só com atestado e avaliação física.',
      'Lutas: bandagem e luvas são obrigatórias; sparring só com o professor presente e com protetor bucal.',
      'Sentiu dor, tontura ou falta de ar? Pare e chame o professor. Toda unidade tem desfibrilador e equipe treinada em primeiros socorros.',
    ],
  },
  {
    id: 'espaco', titulo: 'Uso do espaço',
    itens: [
      'Use toalha nos aparelhos e devolva anilhas e halteres ao lugar.',
      'Tênis fechado no salão. Nas lutas, pés descalços só no tatame e no ringue.',
      'Fotos e vídeos sem mostrar outros alunos, que têm direito à própria imagem.',
      'Armários de uso diário: esvaziados toda noite no fechamento.',
    ],
  },
];

module.exports = {
  marca, campanha, unidades, horario, horarioNota, destaques, academia, segmentos, modalidades,
  equipe, grade, planos, condicoes, depoimentos, instagram, galeria, faq, politicas,
};
