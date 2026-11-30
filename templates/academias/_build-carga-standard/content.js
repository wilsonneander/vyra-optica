// Conteúdo do Carga Standard (academia, página única). Tudo que é texto ou dado da academia fica aqui.
// Marca, pessoas, registros no CREF, endereços, telefones, preços e CNPJ são de demonstração: [EXEMPLO].
// Para uma academia cliente, trocar este arquivo e as fotos; o build.js não muda.

const marca = {
  nome: 'Carga',
  completo: 'Carga Academia',
  slogan: 'Sobe a carga.',
  razao: 'Carga Academia de Ginástica Ltda.', // [EXEMPLO]
  cnpj: '00.000.000/0001-00', // [EXEMPLO] fictício
  responsavel: 'Rafael Moreira, CREF 000000-G/SP', // [EXEMPLO] responsável técnico
  desde: 2016, // [EXEMPLO]
  cidade: 'Campinas',
  uf: 'SP',
  telefone: '(19) 3000-0000', // [EXEMPLO]
  telefoneLink: '+551930000000',
  whatsapp: '5519900000000', // [EXEMPLO]
  whatsappTexto: '(19) 90000-0000',
  email: 'ola@cargaacademia.com.br', // [EXEMPLO]
  instagram: 'https://www.instagram.com/',
  instagramUser: '@carga.academia', // [EXEMPLO]
  facebook: 'https://www.facebook.com/',
  linkedin: 'https://www.linkedin.com/',
  dominio: 'https://cargaacademia.com.br', // [EXEMPLO]
};

// ---------- campanha da capa (some sozinha depois do fim) ----------
const campanha = {
  nome: 'Black Friday Carga',
  oferta: 'Pague só em 2027',
  apoio: 'Matrículas abertas',
  periodo: 'De 26/11 a 30/11',
  inicio: '2026-11-26T00:00:00-03:00',
  fim: '2026-11-30T23:59:59-03:00',
  texto: 'Matricule-se agora no Carga Total ou no Carga Rede, treine dezembro inteiro e pague a primeira mensalidade só em janeiro de 2027.',
  regra: 'Novas matrículas de 26 a 30 de novembro de 2026, nos planos com 12 meses. Primeira mensalidade em 10/01/2027.',
};

// ---------- unidades ----------
// a primeira é a sede: endereço do rodapé, do mapa e dos dados legais
const unidades = [
  {
    id: 'cambui', nome: 'Cambuí', foto: 'fachada-cambui',
    rua: 'Rua Coronel Quirino, 1.200', bairro: 'Cambuí', cep: '13025-002', // [EXEMPLO]
    nota: 'A maior das três, com área de lutas e estúdio de pilates.',
    tem: ['musculacao', 'funcional', 'muay-thai', 'boxe', 'pilates', 'danca'],
    lat: -22.89350, lon: -47.05170,
  },
  {
    id: 'taquaral', nome: 'Taquaral', foto: 'fachada-taquaral',
    rua: 'Av. Heitor Penteado, 850', bairro: 'Taquaral', cep: '13087-000', // [EXEMPLO]
    nota: 'A duas quadras da Lagoa, com sala de dança e funcional ao ar livre.',
    tem: ['musculacao', 'funcional', 'danca', 'pilates'],
    lat: -22.87300, lon: -47.05100,
  },
  {
    id: 'barao', nome: 'Barão Geraldo', foto: 'fachada-barao',
    rua: 'Av. Albino J. B. de Oliveira, 1.500', bairro: 'Barão Geraldo', cep: '13084-008', // [EXEMPLO]
    nota: 'Perto da Unicamp, com ringue e o horário mais cedo da rede.',
    tem: ['musculacao', 'funcional', 'muay-thai', 'boxe'],
    lat: -22.82000, lon: -47.07900,
  },
];

// dia da semana (0 = domingo) e faixa de funcionamento, usados no "Aberto agora" e na aula experimental
const horario = {
  0: ['08:00', '14:00'], 1: ['05:00', '23:00'], 2: ['05:00', '23:00'], 3: ['05:00', '23:00'],
  4: ['05:00', '23:00'], 5: ['05:00', '23:00'], 6: ['08:00', '18:00'],
};
const horarioFeriado = 'Feriados: das 8h às 14h, nas três unidades';

// ---------- números da faixa ----------
const numeros = [
  { valor: 3, texto: 'unidades em Campinas' },
  { valor: 48, texto: 'aulas coletivas por semana' },
  { valor: 18, texto: 'horas abertas por dia' },
  { valor: 6, texto: 'modalidades no mesmo plano' },
];

// ---------- a academia ----------
const academia = {
  titulo: 'Uma academia séria, fácil de entrar.',
  texto: [
    `A Carga abriu em ${marca.desde} no Cambuí, num galpão antigo de tecelagem. Ficaram o tijolo e o pé-direito alto. Entraram equipamentos novos e professores que aprendem o seu nome na primeira semana.`,
    'Aqui ninguém fica perdido no salão: todo aluno começa com avaliação física, recebe a ficha de treino e tem um professor de referência para tirar dúvida, ajustar carga e mudar o plano quando o corpo pedir.',
  ],
  diferenciais: [
    { titulo: 'Professor no salão o dia todo', texto: 'Das 5h às 23h sempre tem alguém de olho na execução, inclusive no treino livre.' },
    { titulo: 'Sem fila no rack', texto: 'Doze racks, oito plataformas e 260 m² só de pesos livres na unidade Cambuí.' },
    { titulo: 'Ficha que muda com você', texto: 'Reavaliação a cada três meses e treino novo sempre que a meta muda.' },
    { titulo: 'Vestiário de verdade', texto: 'Chuveiro quente, armário com cadeado digital e toalha nos planos anuais.' },
  ],
};

// fotos do carrossel "por dentro"
const carrossel = [
  { foto: 'salao-pesos', legenda: 'Salão de pesos livres da unidade Cambuí' },
  { foto: 'racks', legenda: 'Doze racks com plataforma, sem fila no horário de pico' },
  { foto: 'cardio', legenda: 'Esteiras e bikes de frente para a janela' },
  { foto: 'estudio-coletivas', legenda: 'Estúdio de aulas coletivas com piso amortecido' },
  { foto: 'ringue', legenda: 'Área de lutas com sacos e ringue' },
];

// ---------- modalidades (por segmento) ----------
const segmentos = [
  { id: 'forca', nome: 'Força e condicionamento' },
  { id: 'lutas', nome: 'Lutas' },
  { id: 'corpo', nome: 'Corpo e ritmo' },
];

const modalidades = [
  {
    id: 'musculacao', nome: 'Musculação', seg: 'forca', foto: 'mod-musculacao',
    resumo: 'Pesos livres, máquinas e cardio, com ficha montada na avaliação.',
    inclui: ['Avaliação física e ficha de treino', 'Professor no salão em todo o horário', 'Reavaliação a cada 3 meses'],
    duracao: 'Livre, no horário da unidade', nivel: 'Todos os níveis', valor: 'Incluída em todos os planos',
  },
  {
    id: 'funcional', nome: 'Funcional', seg: 'forca', foto: 'mod-funcional',
    resumo: 'Circuitos curtos com kettlebell, corda e peso do corpo, em turmas de até 16.',
    inclui: ['Aquecimento e circuito guiado', 'Versão mais leve de cada exercício', 'Turmas de manhã, almoço e noite'],
    duracao: '45 minutos', nivel: 'Todos os níveis', valor: 'Incluída em todos os planos',
  },
  {
    id: 'muay-thai', nome: 'Muay Thai', seg: 'lutas', foto: 'mod-muay-thai',
    resumo: 'Técnica, manopla e condicionamento. Sparring só para quem quer e com professor.',
    inclui: ['Bandagem e luvas de empréstimo na primeira semana', 'Turma iniciante separada', 'Graduação por prajied'],
    duracao: '60 minutos', nivel: 'Iniciante e avançado', valor: 'Incluída no Carga Total e no Carga Rede',
  },
  {
    id: 'boxe', nome: 'Boxe', seg: 'lutas', foto: 'mod-boxe',
    resumo: 'Base, guarda, saco e manopla. Treino de lutador sem precisar lutar.',
    inclui: ['Trabalho de saco e manopla em duplas', 'Condicionamento no fim da aula', 'Luvas de empréstimo na primeira semana'],
    duracao: '60 minutos', nivel: 'Todos os níveis', valor: 'Incluída no Carga Total e no Carga Rede',
  },
  {
    id: 'pilates', nome: 'Pilates', seg: 'corpo', foto: 'mod-pilates',
    resumo: 'Aparelhos e solo em turmas pequenas, com fisioterapeuta e educador físico.',
    inclui: ['Turmas de até 6 pessoas no aparelho', 'Avaliação postural na primeira aula', 'Reposição de aula avisando com 2 horas'],
    duracao: '50 minutos', nivel: 'Todos os níveis', valor: '4 aulas por mês no Carga Rede, ou a partir de R$ 89,90 por mês',
  },
  {
    id: 'danca', nome: 'Dança', seg: 'corpo', foto: 'mod-danca',
    resumo: 'Ritmos, coreografia e muito suor. Ninguém precisa saber dançar para entrar.',
    inclui: ['Ritmos brasileiros e pop', 'Coreografia nova todo mês', 'Turmas no fim da tarde e sábado'],
    duracao: '50 minutos', nivel: 'Todos os níveis', valor: 'Incluída em todos os planos',
  },
];

// ---------- equipe (professores) ----------
const equipe = [
  {
    id: 'rafael', nome: 'Rafael Moreira', cargo: 'Coordenador técnico', cref: 'CREF 000000-G/SP', // [EXEMPLO]
    foto: 'prof-rafael', modalidades: ['musculacao', 'funcional'],
    especialidades: ['Hipertrofia', 'Força para iniciantes', 'Treino para mais de 50'],
  },
  {
    id: 'juliana', nome: 'Juliana Prado', cargo: 'Professora de funcional', cref: 'CREF 000000-G/SP', // [EXEMPLO]
    foto: 'prof-juliana', modalidades: ['funcional', 'musculacao'],
    especialidades: ['Condicionamento', 'Emagrecimento', 'Kettlebell'],
  },
  {
    id: 'andre', nome: 'André Kenji', cargo: 'Professor de Muay Thai', cref: 'CREF 000000-G/SP', // [EXEMPLO]
    foto: 'prof-andre', modalidades: ['muay-thai'],
    especialidades: ['Muay Thai iniciante', 'Prajied preto', 'Preparação para luta'],
  },
  {
    id: 'bruna', nome: 'Bruna Salles', cargo: 'Professora de boxe', cref: 'CREF 000000-G/SP', // [EXEMPLO]
    foto: 'prof-bruna', modalidades: ['boxe', 'funcional'],
    especialidades: ['Boxe fitness', 'Técnica de base', 'Turma feminina'],
  },
  {
    id: 'leticia', nome: 'Letícia Arruda', cargo: 'Fisioterapeuta, pilates', cref: 'CREFITO 000000-F', // [EXEMPLO]
    foto: 'prof-leticia', modalidades: ['pilates'],
    especialidades: ['Pilates em aparelho', 'Postura e coluna', 'Gestantes'],
  },
  {
    id: 'debora', nome: 'Débora Lins', cargo: 'Professora de dança', cref: 'CREF 000000-G/SP', // [EXEMPLO]
    foto: 'prof-debora', modalidades: ['danca'],
    especialidades: ['Ritmos', 'Coreografia', 'Aulas de sábado'],
  },
];

// ---------- grade de aulas ----------
// dias: 1 = segunda ... 6 = sábado; un: id da unidade; prof: id do professor; dur em minutos
const grade = [
  { dias: [1, 3, 5], hora: '06:00', mod: 'funcional', prof: 'juliana', un: 'cambui', dur: 45 },
  { dias: [1, 3, 5], hora: '06:00', mod: 'boxe', prof: 'bruna', un: 'barao', dur: 60 },
  { dias: [2, 4], hora: '06:30', mod: 'muay-thai', prof: 'andre', un: 'barao', dur: 60 },
  { dias: [2, 4], hora: '07:00', mod: 'pilates', prof: 'leticia', un: 'cambui', dur: 50 },
  { dias: [1, 2, 3, 4, 5], hora: '07:00', mod: 'musculacao', prof: 'rafael', un: 'cambui', dur: 60, nota: 'Treino guiado de força' },
  { dias: [1, 3, 5], hora: '08:00', mod: 'pilates', prof: 'leticia', un: 'taquaral', dur: 50 },
  { dias: [2, 4], hora: '09:00', mod: 'funcional', prof: 'juliana', un: 'taquaral', dur: 45, nota: 'Ao ar livre, na Lagoa' },
  { dias: [1, 2, 3, 4, 5], hora: '12:15', mod: 'funcional', prof: 'juliana', un: 'cambui', dur: 45 },
  { dias: [2, 4], hora: '12:15', mod: 'boxe', prof: 'bruna', un: 'cambui', dur: 60 },
  { dias: [1, 3], hora: '17:00', mod: 'pilates', prof: 'leticia', un: 'cambui', dur: 50 },
  { dias: [1, 3, 5], hora: '18:00', mod: 'danca', prof: 'debora', un: 'taquaral', dur: 50 },
  { dias: [2, 4], hora: '18:00', mod: 'danca', prof: 'debora', un: 'cambui', dur: 50 },
  { dias: [1, 3, 5], hora: '18:30', mod: 'muay-thai', prof: 'andre', un: 'cambui', dur: 60, nota: 'Turma iniciante' },
  { dias: [2, 4], hora: '18:30', mod: 'boxe', prof: 'bruna', un: 'barao', dur: 60 },
  { dias: [1, 2, 3, 4], hora: '19:00', mod: 'funcional', prof: 'juliana', un: 'barao', dur: 45 },
  { dias: [1, 3], hora: '19:30', mod: 'boxe', prof: 'bruna', un: 'cambui', dur: 60 },
  { dias: [2, 4], hora: '19:45', mod: 'muay-thai', prof: 'andre', un: 'cambui', dur: 60, nota: 'Turma avançada' },
  { dias: [1, 3, 5], hora: '20:00', mod: 'musculacao', prof: 'rafael', un: 'taquaral', dur: 60, nota: 'Treino guiado de força' },
  { dias: [6], hora: '09:00', mod: 'funcional', prof: 'juliana', un: 'taquaral', dur: 45, nota: 'Ao ar livre, na Lagoa' },
  { dias: [6], hora: '09:30', mod: 'muay-thai', prof: 'andre', un: 'barao', dur: 60 },
  { dias: [6], hora: '10:00', mod: 'danca', prof: 'debora', un: 'cambui', dur: 50, nota: 'Aulão de sábado' },
  { dias: [6], hora: '11:00', mod: 'boxe', prof: 'bruna', un: 'cambui', dur: 60 },
];

// ---------- planos ----------
const planos = [
  {
    id: 'livre', nome: 'Carga Livre', preco: '129,90', fidelidade: 'Sem fidelidade',
    resumo: 'Para quem quer liberdade de sair quando quiser.',
    beneficios: ['Musculação, funcional e dança na unidade escolhida', 'Avaliação física na entrada', 'Professor no salão em todo o horário'],
    condicoes: 'Mensal no cartão de crédito recorrente ou Pix. Cancele com 30 dias de aviso, sem multa.',
    black: 'Na Black Friday: matrícula grátis (normal R$ 79)',
  },
  {
    id: 'total', nome: 'Carga Total', preco: '99,90', fidelidade: '12 meses', destaque: 'O mais escolhido',
    resumo: 'Todas as modalidades e o menor preço por mês.',
    beneficios: ['Todas as modalidades, menos pilates, na unidade escolhida', 'Reavaliação física a cada 3 meses', 'Toalha no vestiário', 'Um amigo por mês para treinar com você'],
    condicoes: 'No cartão de crédito recorrente, sem ocupar o limite. Congelamento de até 60 dias por ano.',
    black: 'Na Black Friday: pague só em 2027',
  },
  {
    id: 'rede', nome: 'Carga Rede', preco: '149,90', fidelidade: '12 meses',
    resumo: 'As três unidades e o pilates no mesmo plano.',
    beneficios: ['Tudo do Carga Total', 'Acesso às três unidades', '4 aulas de pilates por mês', 'Bioimpedância todo mês e 4 convidados por mês'],
    condicoes: 'No cartão de crédito recorrente, sem ocupar o limite. Congelamento de até 90 dias por ano.',
    black: 'Na Black Friday: pague só em 2027',
  },
];

const condicoes = {
  pagamento: 'Cartão de crédito recorrente (não ocupa o limite), Pix ou débito automático. Planos de 12 meses só no cartão.',
  cancelamento: 'Carga Livre: cancele com 30 dias de aviso, sem multa. Planos de 12 meses: multa de 10% sobre as mensalidades que faltam.',
  congelamento: 'Viagem, cirurgia ou lesão: congele o plano anual pelo app ou na recepção, sem custo, dentro do limite do plano.',
};

// ---------- depoimentos ----------
const depoimentos = [
  { texto: 'Fazia dez anos que eu não pisava numa academia. O Rafael montou um treino que eu consegui fazer desde a primeira semana, e agora vou quatro manhãs por semana.', nome: 'Patrícia Lemos', sobre: 'Aluna da unidade Cambuí desde 2024' },
  { texto: 'Comecei no boxe pela aula experimental e fiquei. A Bruna corrige a guarda de todo mundo, mesmo com a turma cheia.', nome: 'Henrique Tavares', sobre: 'Boxe, unidade Barão Geraldo' },
  { texto: 'O funcional das 6h é o motivo de eu sair da cama. Parece time, todo mundo se conhece pelo nome.', nome: 'Larissa Okada', sobre: 'Funcional, unidade Cambuí' },
  { texto: 'Uso o Carga Rede para treinar perto do trabalho e perto de casa. O pilates no plano fechou a conta.', nome: 'Marcelo Duarte', sobre: 'Carga Rede, Taquaral e Cambuí' },
];

// ---------- Instagram (perfil fictício) ----------
const instagram = [
  { foto: 'mod-funcional', texto: 'Funcional das 6h: quem vem uma vez volta.' },
  { foto: 'racks', texto: 'Doze racks e nenhuma fila. Pode subir a carga.' },
  { foto: 'mod-muay-thai', texto: 'Turma iniciante de Muay Thai, segunda, quarta e sexta.' },
  { foto: 'mod-danca', texto: 'Aulão de sábado: coreografia nova todo mês.' },
  { foto: 'mod-pilates', texto: 'Pilates em turma de seis, com fisioterapeuta.' },
  { foto: 'salao-pesos', texto: 'Black Friday: matricule-se e pague só em 2027.' },
];

// ---------- galeria (estrutura) ----------
const galeria = [
  { foto: 'salao-pesos', cat: 'Musculação', legenda: 'Salão de pesos livres' },
  { foto: 'racks', cat: 'Musculação', legenda: 'Racks e plataformas' },
  { foto: 'halteres', cat: 'Equipamentos', legenda: 'Halteres de 1 a 50 kg' },
  { foto: 'maquinas', cat: 'Equipamentos', legenda: 'Máquinas de força guiada' },
  { foto: 'cardio', cat: 'Equipamentos', legenda: 'Área de cardio' },
  { foto: 'estudio-coletivas', cat: 'Aulas coletivas', legenda: 'Estúdio de aulas coletivas' },
  { foto: 'ringue', cat: 'Aulas coletivas', legenda: 'Área de lutas' },
  { foto: 'recepcao', cat: 'Recepção e vestiário', legenda: 'Recepção da unidade Cambuí' },
  { foto: 'vestiario', cat: 'Recepção e vestiário', legenda: 'Vestiário com armários digitais' },
];

// ---------- dúvidas ----------
const faq = [
  ['Nunca treinei. A Carga é para mim?', 'É. Metade de quem entra nunca treinou antes. A primeira semana começa com avaliação física e uma ficha feita para o seu momento, e o professor do salão acompanha os primeiros treinos.'],
  ['Como funciona o "pague só em 2027" da Black Friday?', 'Quem se matricula de 26 a 30 de novembro de 2026 no Carga Total ou no Carga Rede treina dezembro sem pagar e tem a primeira mensalidade em 10 de janeiro de 2027. A fidelidade de 12 meses conta a partir de janeiro.'],
  ['A aula experimental é paga?', 'Não. Você escolhe a modalidade, a unidade e o horário, e faz uma aula sem compromisso. Para musculação, a experimental inclui uma volta pelo salão com o professor.'],
  ['Preciso de atestado médico?', 'Na matrícula você responde a um questionário de saúde (PAR-Q). Se alguma resposta pedir, o atestado é solicitado antes de começar. Para quem tem mais de 60 anos ou alguma condição de saúde, ele é sempre pedido.'],
  ['Posso treinar em outra unidade?', 'No Carga Rede, nas três. Nos outros planos, na unidade escolhida; uma visita a outra unidade pode ser liberada pela recepção quando a sua estiver fechada.'],
  ['Preciso reservar as aulas coletivas?', 'As aulas de pilates e de lutas têm vagas limitadas e são reservadas pelo WhatsApp ou na recepção. Funcional e dança são por ordem de chegada.'],
  ['O que levo no primeiro dia?', 'Roupa de treino, tênis fechado, garrafa de água e um documento com foto. Toalha e cadeado do armário ficam por nossa conta nos planos anuais.'],
  ['Como cancelo?', 'O Carga Livre é cancelado com 30 dias de aviso, sem multa, pelo WhatsApp ou na recepção. Nos planos de 12 meses, a multa é de 10% sobre as mensalidades que faltam.'],
];

// ---------- políticas ----------
const politicas = [
  {
    id: 'matricula', titulo: 'Matrícula e Black Friday',
    itens: [
      'A matrícula é feita na recepção ou pelo WhatsApp, com documento com foto e o questionário de saúde (PAR-Q) respondido.',
      'Black Friday: válida para novas matrículas de 26 a 30 de novembro de 2026, nos planos Carga Total e Carga Rede. A primeira mensalidade vence em 10/01/2027 e a fidelidade de 12 meses começa em janeiro.',
      'No Carga Livre, a Black Friday isenta a taxa de matrícula (normal R$ 79). As condições não se somam a outras promoções.',
      'Ex-alunos com plano encerrado há mais de 90 dias contam como matrícula nova.',
    ],
  },
  {
    id: 'cancelamento', titulo: 'Cancelamento e congelamento',
    itens: [
      'Carga Livre: cancelamento com 30 dias de aviso, sem multa.',
      'Planos de 12 meses: multa de 10% sobre as mensalidades que faltam. Mudança de cidade comprovada cancela sem multa.',
      'Congelamento sem custo por viagem, cirurgia ou lesão: até 60 dias por ano no Carga Total e até 90 no Carga Rede.',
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
      'Sinta dor, tontura ou falta de ar? Pare e chame o professor. Toda unidade tem desfibrilador e equipe treinada em primeiros socorros.',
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
  marca, campanha, unidades, horario, horarioFeriado, numeros, academia, carrossel, segmentos, modalidades,
  equipe, grade, planos, condicoes, depoimentos, instagram, galeria, faq, politicas,
};
