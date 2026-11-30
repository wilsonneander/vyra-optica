// Conteúdo do Cerne Premium (clube de treino, São Paulo). Marca fictícia criada para este modelo.
// Tudo o que é número de negócio (preços, endereços, CREF, telefones, CNPJ, avaliações dos alunos) é de demonstração:
// [EXEMPLO]. O painel administrativo (painel.html) sobrescreve estes dados no navegador; aqui fica o padrão do modelo.

const marca = {
  nome: 'Cerne',
  completo: 'Cerne Clube de Treino',
  slogan: 'Treine o que sustenta você.',
  razao: 'Cerne Clube de Treino Ltda.',
  cnpj: '00.000.000/0001-00', // [EXEMPLO] fictício
  cidade: 'São Paulo',
  uf: 'SP',
  dominio: 'https://cerneclube.com.br', // [EXEMPLO]
  whatsapp: '5511900000000', // [EXEMPLO]
  whatsappTexto: '(11) 90000-0000', // [EXEMPLO]
  telefone: '(11) 3000-0000', // [EXEMPLO]
  telefoneLink: '+551130000000',
  email: 'ola@cerneclube.com.br', // [EXEMPLO]
  instagram: 'https://instagram.com/cerne.clube',
  instagramUser: '@cerne.clube',
  facebook: 'https://facebook.com/cerneclube',
  linkedin: 'https://linkedin.com/company/cerne-clube',
  responsavel: 'Hélio Tanaka, CREF 000000-G/SP', // [EXEMPLO]
  desde: 2014,
};

// catálogo de seções: a ordem daqui é a ordem padrão dentro de cada página (pagina: em qual arquivo a seção fica). tipo 'modalidade' = capítulo do filme de modalidades.
// nav: aparece no menu do topo; img: foto principal que o painel pode trocar.
const secoes = [
  { id: 'capa', pagina: 'index', nome: 'Capa', titulo: 'Treine o que | sustenta você.', texto: 'Clube de treino nos Jardins, em Pinheiros e na Vila Nova Conceição. Professor perto, turma pequena e um plano que acompanha a sua evolução de verdade.', img: 'capa-acao' },
  { id: 'sobre', pagina: 'index', nome: 'O clube', nav: true, titulo: 'Um clube pequeno | de propósito.', texto: 'Limitamos o número de alunos por horário para que cada treino tenha professor perto, aparelho livre e tempo para corrigir o movimento.', img: 'sobre-turma' },
  { id: 'atalhos', pagina: 'index', nome: 'Conheça o clube', titulo: 'Tudo o que | a Cerne oferece.', texto: 'Escolha por onde começar: as modalidades, os planos, a grade de aulas, a equipe ou as histórias de quem treina aqui.' },
  { id: 'modalidades', pagina: 'modalidades', nome: 'Modalidades', nav: true, titulo: 'Sete jeitos de treinar. | Um mesmo cuidado.', texto: 'Role a página para atravessar as modalidades. Cada uma tem professor responsável, horários e o que está incluído.' },
  { id: 'musculacao', pagina: 'modalidades', tipo: 'modalidade', nome: 'Musculação' },
  { id: 'pilates', pagina: 'modalidades', tipo: 'modalidade', nome: 'Pilates' },
  { id: 'muay-thai', pagina: 'modalidades', tipo: 'modalidade', nome: 'Muay Thai' },
  { id: 'boxe', pagina: 'modalidades', tipo: 'modalidade', nome: 'Boxe' },
  { id: 'danca', pagina: 'modalidades', tipo: 'modalidade', nome: 'Dança' },
  { id: 'crossfit', pagina: 'modalidades', tipo: 'modalidade', nome: 'CrossFit' },
  { id: 'personal', pagina: 'modalidades', tipo: 'modalidade', nome: 'Personal Trainer' },
  { id: 'planos', pagina: 'planos', nome: 'Planos', nav: true, titulo: 'Planos claros, | sem letra miúda.', texto: 'Escolha pelo jeito que você treina. As condições de pagamento, cancelamento e congelamento estão escritas logo abaixo.' },
  { id: 'horarios', pagina: 'horarios', nome: 'Horários', nav: true, titulo: 'A semana inteira, | aula por aula.', texto: 'Escolha o dia. As aulas mostram o professor, a unidade e as vagas da turma.' },
  { id: 'equipe', pagina: 'equipe', nome: 'Equipe', nav: true, titulo: 'Quem cuida | do seu treino.', texto: 'Professores contratados, registrados no CREF e em formação contínua.' },
  { id: 'galeria', pagina: 'modalidades', nome: 'Estrutura e galeria', titulo: 'Por dentro | do clube.', texto: 'Salão, studios, ringue, piscina de recuperação e vestiários. Escolha a categoria, arraste para o lado e toque na foto para ampliar.' },
  { id: 'evolucao', pagina: 'evolucao', nome: 'Evolução', nav: true, titulo: 'Menos peso. | Mais saúde.', texto: 'Arraste o controle para comparar o começo e o agora. Histórias publicadas só com autorização por escrito do aluno e sempre com acompanhamento profissional.' },
  { id: 'imc', pagina: 'evolucao', nome: 'Calculadora de IMC', titulo: 'Calcule | o seu IMC.', texto: 'Uma referência rápida para adultos. Informativa, não é diagnóstico.' },
  { id: 'depoimentos', pagina: 'index', nome: 'Depoimentos', titulo: 'Eles vieram. | Eles ficaram.', texto: '' },
  { id: 'conteudos', pagina: 'equipe', nome: 'Conteúdos', titulo: 'Para ler entre | um treino e outro.', texto: 'Textos curtos da equipe sobre treino, recuperação e rotina.' },
  { id: 'experimental', pagina: 'horarios', nome: 'Aula experimental', titulo: 'Venha treinar | um dia com a gente.', texto: 'Escolha a modalidade, o professor, o dia e o horário. A recepção confirma pelo WhatsApp.', img: 'aula-caixa' },
  { id: 'instagram', pagina: 'index', nome: 'Instagram', titulo: '@cerne.clube', texto: '' },
  { id: 'duvidas', pagina: 'planos', nome: 'Dúvidas', titulo: 'Antes da | primeira visita.', texto: 'Não achou a sua? Pergunte no WhatsApp.' },
  { id: 'contato', pagina: 'index', nome: 'Contato', titulo: 'Fale com | a recepção.', texto: 'Deixe o pedido e respondemos no mesmo dia, pelo canal que você escolher.' },
];

// páginas do site: a home apresenta e as outras aprofundam. secao = a seção principal da página (se o painel desligar,
// a página some do menu e dos atalhos). chamada, foto e meta aparecem nos atalhos da home.
const paginas = [
  { id: 'index', arquivo: 'index.html', nome: 'Início', titulo: 'Cerne Clube de Treino | Academia premium nos Jardins, Pinheiros e Vila Nova Conceição', descricao: 'Clube de treino em São Paulo: musculação, pilates, Muay Thai, boxe, dança, CrossFit e personal trainer em turmas pequenas. Três unidades e aula experimental grátis.' },
  { id: 'modalidades', arquivo: 'modalidades.html', nome: 'Modalidades', secao: 'modalidades', titulo: 'Modalidades | Musculação, pilates, lutas, dança e CrossFit na Cerne', descricao: 'Sete modalidades com professor responsável, horários, o que inclui e valor, mais a estrutura das três unidades da Cerne em São Paulo.', chamada: 'Musculação, pilates, lutas, dança, CrossFit e personal, com a estrutura do clube.', foto: 'mod-crossfit', meta: '7 modalidades' },
  { id: 'planos', arquivo: 'planos.html', nome: 'Planos', secao: 'planos', titulo: 'Planos e preços | Cerne Clube de Treino', descricao: 'Planos Livre, Completo, Studio e Personal da Cerne, com benefícios, modalidades incluídas, condições de pagamento, cancelamento e congelamento.', chamada: 'Quatro planos sem letra miúda, com o mapa das modalidades de cada um.', foto: 'est-lounge', meta: 'A partir de R$ 349' },
  { id: 'horarios', arquivo: 'horarios.html', nome: 'Horários', secao: 'horarios', titulo: 'Horários das aulas e aula experimental | Cerne Clube de Treino', descricao: 'Grade semanal das aulas de pilates, lutas, dança e CrossFit da Cerne e agendamento da aula experimental grátis.', chamada: 'A grade da semana e o agendamento da aula experimental.', foto: 'aula-danca', meta: 'Aula grátis' },
  { id: 'equipe', arquivo: 'equipe.html', nome: 'Equipe', secao: 'equipe', titulo: 'Professores e equipe | Cerne Clube de Treino', descricao: 'Conheça os professores da Cerne: formação, registro no CREF, especialidades e os conteúdos que eles escrevem.', chamada: 'Professores contratados, registrados no CREF, e o que eles escrevem.', foto: 'prof-helio', meta: '6 professores' },
  { id: 'evolucao', arquivo: 'evolucao.html', nome: 'Evolução', secao: 'evolucao', titulo: 'Evolução dos alunos e calculadora de IMC | Cerne Clube de Treino', descricao: 'Histórias de alunos da Cerne, com antes e depois autorizados, e a calculadora de IMC para adultos.', chamada: 'Histórias de quem treina aqui e a calculadora de IMC.', foto: 'evo-rodrigo-depois', meta: 'Antes e depois' },
];

// perfis prontos de negócio: o painel liga só estas seções (o resto fica desligado, nada é apagado)
// unidades, Portal do Aluno e regras não são seções: ficam no rodapé, no menu e na janela de regras
const BASE = ['capa', 'sobre', 'atalhos', 'modalidades', 'planos', 'horarios', 'equipe', 'galeria', 'evolucao', 'imc', 'depoimentos', 'conteudos', 'experimental', 'instagram', 'duvidas', 'contato'];
const perfis = [
  { id: 'completa', nome: 'Academia completa', texto: 'Todas as modalidades, planos, horários, estrutura e equipe.', ativas: [...BASE, 'musculacao', 'pilates', 'muay-thai', 'boxe', 'danca', 'crossfit', 'personal'] },
  { id: 'pilates', nome: 'Studio de Pilates', texto: 'Pilates, professores, horários, planos e agendamento.', ativas: [...BASE.filter((s) => s !== 'galeria'), 'pilates'] },
  { id: 'danca', nome: 'Studio de dança', texto: 'Dança, professores, horários e aula experimental.', ativas: [...BASE.filter((s) => !['imc', 'evolucao'].includes(s)), 'danca'] },
  { id: 'crossfit', nome: 'Box de CrossFit', texto: 'Treinos, programação, equipe, planos e comunidade.', ativas: [...BASE, 'crossfit', 'personal'] },
  { id: 'luta', nome: 'Studio de luta', texto: 'Muay Thai e boxe, com equipe, horários e planos.', ativas: [...BASE.filter((s) => s !== 'conteudos'), 'muay-thai', 'boxe'] },
];

const segmentos = [
  { id: 'forca', nome: 'Força e condicionamento' },
  { id: 'movimento', nome: 'Corpo e movimento' },
  { id: 'lutas', nome: 'Lutas' },
];

// modalidades: o que inclui, duração, nível e valor (ou "incluso" e "a partir de")
const modalidades = [
  {
    id: 'musculacao', nome: 'Musculação', seg: 'forca', foto: 'mod-musculacao', prof: 'helio',
    frase: 'Força com método.',
    descricao: 'Salão com racks, plataformas de levantamento e máquinas guiadas, aberto do primeiro ao último horário. Você recebe uma ficha montada a partir da avaliação e um professor acompanha a execução no salão.',
    inclui: ['Avaliação física e ficha de treino', 'Reavaliação a cada 3 meses', 'Professor no salão o dia todo'],
    duracao: 'Livre, no horário do clube', nivel: 'Todos os níveis', valor: 'Incluída em todos os planos',
    horario: 'Segunda a sexta, das 5h30 às 23h. Sábado, das 7h às 19h. Domingo, das 8h às 14h.',
  },
  {
    id: 'pilates', nome: 'Pilates', seg: 'movimento', foto: 'mod-pilates', prof: 'julia',
    frase: 'Controle antes da carga.',
    descricao: 'Aparelhos de estúdio (reformer, cadillac e chair) em turmas de até 4 alunos. Bom para começar, para voltar de lesão com liberação médica e para quem já treina e quer mais mobilidade.',
    inclui: ['Turmas de até 4 alunos', 'Avaliação postural na primeira aula', 'Reposição de 1 aula por mês'],
    duracao: '50 min', nivel: 'Iniciante ao avançado', valor: 'A partir de R$ 520 por mês, no plano Studio',
  },
  {
    id: 'muay-thai', nome: 'Muay Thai', seg: 'lutas', foto: 'mod-muay-thai', prof: 'mei',
    frase: 'Técnica, fôlego e respeito.',
    descricao: 'Aulas com manopla, saco e trabalho em dupla, sem contato pesado nas turmas de base. O equipamento de proteção é obrigatório e pode ser emprestado nas primeiras aulas.',
    inclui: ['Bandagem e luvas emprestadas no 1º mês', 'Turma de base e turma avançada', 'Ringue para treino técnico'],
    duracao: '60 min', nivel: 'Iniciante ao avançado', valor: 'Incluído no plano Completo',
  },
  {
    id: 'boxe', nome: 'Boxe', seg: 'lutas', foto: 'mod-boxe', prof: 'mei',
    frase: 'Guarda alta, cabeça fria.',
    descricao: 'Fundamentos de base, deslocamento e combinações no saco e na manopla. Condicionamento forte, sem obrigação de luta: o sparring é opcional e só na turma avançada.',
    inclui: ['Sparring opcional com protetores', 'Aula técnica e aula de condicionamento', 'Armário para o equipamento'],
    duracao: '60 min', nivel: 'Iniciante ao avançado', valor: 'Incluído no plano Completo',
  },
  {
    id: 'danca', nome: 'Dança', seg: 'movimento', foto: 'mod-danca', prof: 'naira',
    frase: 'O treino que não parece treino.',
    descricao: 'Dança contemporânea e ritmos em studio com piso flutuante e espelho. Coreografias novas a cada mês e uma apresentação aberta para familiares no fim do semestre.',
    inclui: ['Studio com piso flutuante', 'Coreografia nova todo mês', 'Mostra semestral aberta'],
    duracao: '55 min', nivel: 'Todos os níveis', valor: 'Incluída nos planos Livre, Studio e Completo',
  },
  {
    id: 'crossfit', nome: 'CrossFit', seg: 'forca', foto: 'mod-crossfit', prof: 'thiago',
    frase: 'Treino do dia, em comunidade.',
    descricao: 'Programação semanal publicada no Portal do Aluno, com versão adaptada para cada nível. Levantamento olímpico, ginástica e condicionamento em turmas de até 14 alunos.',
    inclui: ['Programação semanal no portal', 'Treino adaptado por nível', 'Desafio aberto todo trimestre'],
    duracao: '60 min', nivel: 'Do iniciante ao competidor', valor: 'Incluído no plano Completo',
  },
  {
    id: 'personal', nome: 'Personal Trainer', seg: 'forca', foto: 'mod-personal', prof: 'rafael',
    frase: 'Uma pessoa olhando só para você.',
    descricao: 'Sessões individuais ou em dupla, no horário combinado, com planejamento por ciclos e registro de cargas no portal. Para objetivos específicos, retorno de lesão ou quem gosta de treinar acompanhado.',
    inclui: ['Planejamento por ciclos de 4 semanas', 'Registro de cargas no portal', 'Sessão em dupla com 30% de desconto'],
    duracao: '50 min por sessão', nivel: 'Individual', valor: 'A partir de R$ 1.290 por mês (8 sessões)',
  },
];

// planos [EXEMPLO]: preço por mês; mods = modalidades incluídas (o site só mostra as que estão ligadas)
const planos = [
  {
    id: 'livre', nome: 'Livre', preco: '349,00', periodo: 'por mês', fidelidade: 'Mensal, sem fidelidade',
    resumo: 'Para quem treina sozinho e quer flexibilidade.',
    mods: ['musculacao', 'danca'],
    beneficios: ['Avaliação física na entrada', 'Portal do Aluno com ficha e evolução', '1 unidade à escolha'],
    condicoes: 'Cancele quando quiser, com 30 dias de aviso. Sem taxa de matrícula.',
  },
  {
    id: 'completo', nome: 'Completo', preco: '459,00', periodo: 'por mês, no anual', fidelidade: 'Anual, 12 meses',
    resumo: 'O clube inteiro, nas três unidades.', destaque: 'Mais escolhido',
    mods: ['musculacao', 'pilates', 'muay-thai', 'boxe', 'danca', 'crossfit'],
    beneficios: ['Todas as modalidades de turma', 'As três unidades', 'Reavaliação a cada 3 meses', '1 convidado por mês', 'Toalha e armário no dia'],
    condicoes: 'Cancelamento antes de 12 meses: multa de 10% sobre as mensalidades restantes. Congelamento de até 60 dias por ano.',
  },
  {
    id: 'studio', nome: 'Studio', preco: '520,00', periodo: 'por mês, no semestral', fidelidade: 'Semestral, 6 meses',
    resumo: 'Pilates em turma pequena, com dança e salão.',
    mods: ['pilates', 'danca', 'musculacao'],
    beneficios: ['Pilates 2 vezes por semana', 'Avaliação postural trimestral', 'Reposição de 1 aula por mês'],
    condicoes: 'Cancelamento antes de 6 meses: multa de 10% sobre o restante. Congelamento de até 30 dias.',
  },
  {
    id: 'personal', nome: 'Personal', preco: '1.290,00', periodo: 'por mês, a partir de', fidelidade: 'Mensal, renovação automática',
    resumo: 'Acompanhamento individual com o plano Completo junto.',
    mods: ['personal', 'musculacao', 'pilates', 'muay-thai', 'boxe', 'danca', 'crossfit'],
    beneficios: ['8 sessões por mês com o mesmo professor', 'Plano Completo incluído', 'Planejamento por ciclos no portal'],
    condicoes: 'Sessão desmarcada com menos de 12 horas conta como feita. Cancele com 30 dias de aviso.',
  },
];

const condicoes = {
  pagamento: 'Cartão de crédito recorrente (não ocupa o limite inteiro), Pix ou boleto. No anual à vista, 8% de desconto. Sem taxa de matrícula. [EXEMPLO]',
  cancelamento: 'Plano mensal: 30 dias de aviso, sem multa. Planos com fidelidade: multa de 10% sobre as mensalidades restantes. O pedido é feito no Portal do Aluno ou na recepção.',
  congelamento: 'Até 60 dias por ano no Completo e 30 dias no Studio, em períodos de no mínimo 15 dias, com aviso de 7 dias.',
};

// equipe [EXEMPLO]: CREF e formações fictícios
const equipe = [
  { id: 'helio', nome: 'Hélio Tanaka', cargo: 'Responsável técnico', foto: 'prof-helio', cref: 'CREF 000000-G/SP', mods: ['musculacao', 'personal'], formacao: 'Educação Física, especialização em fisiologia do exercício', texto: 'Treina gente há 22 anos e montou o método de avaliação do clube. Gosta de aluno que pergunta o porquê de cada exercício.' },
  { id: 'rafael', nome: 'Rafael Moretti', cargo: 'Personal trainer', foto: 'prof-rafael', cref: 'CREF 000001-G/SP', mods: ['personal', 'musculacao'], formacao: 'Educação Física, pós em treinamento de força', texto: 'Especialista em força para iniciantes e em retorno de lesão. Registra cada carga no portal para você ver o progresso.' },
  { id: 'julia', nome: 'Júlia Brandão', cargo: 'Pilates', foto: 'prof-julia', cref: 'CREF 000002-G/SP', mods: ['pilates'], formacao: 'Fisioterapia e formação completa em pilates de estúdio', texto: 'Coordena o studio e as turmas de até 4 alunos. Começa toda turma nova com avaliação postural.' },
  { id: 'mei', nome: 'Ana Mei Sato', cargo: 'Muay Thai e boxe', foto: 'prof-mei', cref: 'CREF 000003-G/SP', mods: ['muay-thai', 'boxe'], formacao: 'Educação Física, graduação em Muay Thai e técnica de boxe olímpico', texto: 'Ex-atleta de competição. Nas turmas de base, a regra é técnica antes de força e ninguém sai machucado.' },
  { id: 'thiago', nome: 'Thiago Ferraz', cargo: 'CrossFit', foto: 'prof-thiago', cref: 'CREF 000004-G/SP', mods: ['crossfit'], formacao: 'Educação Física, certificação em levantamento olímpico', texto: 'Escreve a programação semanal e adapta cada treino para três níveis. Organiza o desafio do trimestre.' },
  { id: 'naira', nome: 'Naíra Souza', cargo: 'Dança', foto: 'prof-naira', cref: 'CREF 000005-G/SP', mods: ['danca'], formacao: 'Dança pela Unicamp, especialização em dança contemporânea', texto: 'Monta uma coreografia nova por mês e a mostra do fim do semestre. Turma iniciante sem vergonha de errar.' },
];

// unidades [EXEMPLO]: endereços de demonstração; tem = modalidades oferecidas
const unidades = [
  { id: 'jardins', nome: 'Jardins', rua: 'Alameda Lorena, 1.300', bairro: 'Jardim Paulista', cep: '01424-000', lat: -23.56405, lon: -46.66720, foto: 'est-lounge', nota: 'Sede, com studio de pilates, ringue e piscina de recuperação.', tem: ['musculacao', 'pilates', 'muay-thai', 'boxe', 'danca', 'crossfit', 'personal'] },
  { id: 'pinheiros', nome: 'Pinheiros', rua: 'Rua dos Pinheiros, 900', bairro: 'Pinheiros', cep: '05422-001', lat: -23.56590, lon: -46.68370, foto: 'est-salao', nota: 'Salão de dois andares e box de CrossFit.', tem: ['musculacao', 'muay-thai', 'boxe', 'crossfit', 'personal'] },
  { id: 'vnc', nome: 'Vila Nova Conceição', rua: 'Rua Afonso Braz, 600', bairro: 'Vila Nova Conceição', cep: '04511-001', lat: -23.58960, lon: -46.67010, foto: 'est-fachada', nota: 'Studio de dança e pilates, perto do Ibirapuera.', tem: ['musculacao', 'pilates', 'danca', 'personal'] },
];

// funcionamento por dia da semana (0 = domingo), igual nas três unidades
const horario = { 0: ['08:00', '14:00'], 1: ['05:30', '23:00'], 2: ['05:30', '23:00'], 3: ['05:30', '23:00'], 4: ['05:30', '23:00'], 5: ['05:30', '23:00'], 6: ['07:00', '19:00'] };

// grade de aulas: alimenta os horários, a agenda do portal e a aula experimental
const grade = [
  { id: 'g1', dias: [1, 3, 5], hora: '07:00', mod: 'pilates', prof: 'julia', un: 'jardins', vagas: 4 },
  { id: 'g2', dias: [2, 4], hora: '08:00', mod: 'pilates', prof: 'julia', un: 'vnc', vagas: 4 },
  { id: 'g3', dias: [1, 3, 5], hora: '18:30', mod: 'pilates', prof: 'julia', un: 'jardins', vagas: 4 },
  { id: 'g4', dias: [1, 3], hora: '19:00', mod: 'muay-thai', prof: 'mei', un: 'jardins', vagas: 16 },
  { id: 'g5', dias: [2, 4], hora: '07:00', mod: 'muay-thai', prof: 'mei', un: 'pinheiros', vagas: 16 },
  { id: 'g6', dias: [2, 4], hora: '20:00', mod: 'boxe', prof: 'mei', un: 'pinheiros', vagas: 14 },
  { id: 'g7', dias: [6], hora: '10:00', mod: 'boxe', prof: 'mei', un: 'jardins', vagas: 14 },
  { id: 'g8', dias: [2, 4], hora: '19:30', mod: 'danca', prof: 'naira', un: 'vnc', vagas: 18 },
  { id: 'g9', dias: [6], hora: '11:00', mod: 'danca', prof: 'naira', un: 'jardins', vagas: 18 },
  { id: 'g10', dias: [1, 2, 3, 4, 5], hora: '06:00', mod: 'crossfit', prof: 'thiago', un: 'pinheiros', vagas: 14 },
  { id: 'g11', dias: [1, 2, 3, 4, 5], hora: '18:00', mod: 'crossfit', prof: 'thiago', un: 'pinheiros', vagas: 14 },
  { id: 'g12', dias: [6], hora: '09:00', mod: 'crossfit', prof: 'thiago', un: 'jardins', vagas: 14 },
  { id: 'g13', dias: [1, 3], hora: '12:15', mod: 'musculacao', prof: 'helio', un: 'jardins', vagas: 10, nome: 'Força em turma' },
  { id: 'g14', dias: [2, 4], hora: '06:30', mod: 'personal', prof: 'rafael', un: 'jardins', vagas: 2, nome: 'Personal em dupla' },
];

// galeria e carrossel da estrutura (estrutura: true entra no carrossel)
const galeria = [
  { id: 'f1', foto: 'est-salao', cat: 'Musculação', legenda: 'Salão de dois andares na unidade Pinheiros' },
  { id: 'f2', foto: 'est-halteres', cat: 'Equipamentos', legenda: 'Halteres de 2 a 50 kg, sempre no lugar' },
  { id: 'f3', foto: 'est-pilates', cat: 'Studios', legenda: 'Studio de pilates com reformers e cadillac' },
  { id: 'f4', foto: 'est-lounge', cat: 'Recepção', legenda: 'Lounge da recepção nos Jardins' },
  { id: 'f5', foto: 'est-ringue', cat: 'Studios', legenda: 'Ringue e sacos para as aulas de luta' },
  { id: 'f6', foto: 'est-vestiario', cat: 'Vestiário', legenda: 'Vestiário com armário individual e banco de madeira' },
  { id: 'f7', foto: 'est-piscina', cat: 'Recuperação', legenda: 'Piscina de recuperação aquecida' },
  { id: 'f8', foto: 'est-fachada', cat: 'Fachada', legenda: 'Fachada da unidade Vila Nova Conceição' },
  { id: 'f9', foto: 'capa-fundo', cat: 'Musculação', legenda: 'Plataformas de levantamento e racks' },
  { id: 'f10', foto: 'est-pesos', cat: 'Equipamentos', legenda: 'Área de pesos livres' },
  { id: 'f11', foto: 'est-sala', cat: 'Studios', legenda: 'Sala de dança com piso flutuante' },
  { id: 'f12', foto: 'est-cardio', cat: 'Equipamentos', legenda: 'Esteiras curvas e bikes' },
  { id: 'f13', foto: 'est-box', cat: 'Musculação', legenda: 'Box de CrossFit em Pinheiros' },
  { id: 'f14', foto: 'aula-danca', cat: 'Aulas', legenda: 'Turma de dança de sábado' },
  { id: 'f15', foto: 'aula-kettlebell', cat: 'Aulas', legenda: 'Treino em dupla com kettlebell' },
  { id: 'f16', foto: 'aula-caixa', cat: 'Aulas', legenda: 'Saltos na caixa com acompanhamento' },
];

// histórias de evolução [EXEMPLO]: fotos ilustrativas, sem rosto e de pessoas diferentes.
// No site real, só com termo de autorização de imagem assinado (autorizado: true) e sem promessa de resultado.
const evolucao = [
  {
    id: 'rodrigo', nome: 'Rodrigo T.', idade: 34, mod: 'musculacao', prof: 'rafael', antes: 'evo-rodrigo-antes', depois: 'evo-rodrigo-depois',
    rotAntes: 'Janeiro', rotDepois: 'Dezembro', autorizado: true,
    resumo: 'Menos 22 kg em onze meses, com força e paciência.',
    jornada: 'Chegou com dor nas costas e pressão alta. Musculação quatro vezes por semana com o Rafael, cardio leve nos outros dias e acompanhamento médico e nutricional. O abdômen apareceu no fim; a saúde mudou bem antes.',
    marcos: [['Peso', '-22 kg'], ['Cintura', '-18 cm'], ['Tempo', '11 meses']],
    depoimento: 'Ninguém me prometeu tanquinho. Me prometeram acompanhamento, e foi isso que fez diferença.',
  },
  {
    id: 'sofia', nome: 'Sofia R.', idade: 29, mod: 'crossfit', prof: 'thiago', antes: 'evo-sofia-antes', depois: 'evo-sofia-depois',
    rotAntes: 'Fevereiro', rotDepois: 'Agosto', autorizado: true,
    resumo: 'Menos 9 kg em seis meses, treinando em turma.',
    jornada: 'Começou na turma de iniciantes do CrossFit, com o treino adaptado e reavaliação a cada ciclo. O grupo das 6h virou compromisso.',
    marcos: [['Peso', '-9 kg'], ['Cintura', '-8 cm'], ['Treinos', '96']],
    depoimento: 'Não foi rápido, foi constante. E pela primeira vez eu gostei de treinar.',
  },
];

const depoimentos = [
  { id: 'd1', nome: 'Carolina V.', sobre: 'Pilates, plano Studio', nota: 5, texto: 'Turma de quatro pessoas faz toda a diferença. A Júlia corrige cada detalhe e lembra do que eu fiz na semana anterior.' },
  { id: 'd2', nome: 'Renato K.', sobre: 'Musculação, plano Completo', nota: 5, texto: 'Treino às 6h e nunca esperei aparelho. O salão é silencioso, limpo e sempre tem professor olhando.' },
  { id: 'd3', nome: 'Beatriz L.', sobre: 'Muay Thai, plano Completo', nota: 5, texto: 'Tinha receio de luta. A turma de base é tranquila e a técnica vem antes da força. Saio leve de toda aula.' },
  { id: 'd4', nome: 'Fernando P.', sobre: 'Personal com o Rafael', nota: 4, texto: 'Ver as cargas no portal me prendeu. Só queria mais horários de personal no sábado.' },
  { id: 'd5', nome: 'Lívia S.', sobre: 'Dança, plano Livre', nota: 5, texto: 'Virou o melhor horário da minha semana. A mostra do semestre foi a primeira vez que dancei em público.' },
];

const conteudos = [
  { id: 'c1', titulo: 'Quantas vezes por semana treinar para começar', cat: 'Treino', data: '2026-11-18', autor: 'helio', foto: 'blog-comeco', resumo: 'Duas vezes bem feitas valem mais que cinco que não se sustentam.', corpo: ['Quem começa costuma exagerar na primeira semana e sumir na terceira. O que traz resultado é a constância: duas ou três sessões por semana, com descanso entre elas, já mudam força, fôlego e disposição em poucos meses.', 'Na Cerne, a primeira ficha é montada a partir da avaliação física e da sua agenda real. Se você só tem terça e quinta, o treino é pensado para terça e quinta.', 'Depois de 8 a 12 semanas, a reavaliação mostra o que evoluiu e o que precisa de ajuste. É nesse momento que faz sentido aumentar a frequência.'] },
  { id: 'c2', titulo: 'Pilates ou musculação? Os dois, e em que ordem', cat: 'Pilates', data: '2026-11-04', autor: 'julia', foto: 'mod-pilates', resumo: 'Como combinar controle e carga na mesma semana.', corpo: ['As duas práticas se completam. O pilates trabalha controle, respiração e mobilidade; a musculação constrói força com carga progressiva.', 'Uma combinação que funciona para a maioria dos alunos: pilates no começo da semana, musculação dois dias depois, com um dia de descanso entre treinos intensos.', 'Em caso de dor ou lesão, a ordem muda e o plano é feito junto com a avaliação postural.'] },
  { id: 'c3', titulo: 'Recuperação: o treino que acontece fora do clube', cat: 'Rotina', data: '2026-10-21', autor: 'rafael', foto: 'blog-descanso', resumo: 'Sono, comida e descanso fazem parte do plano.', corpo: ['O músculo se adapta no descanso, não durante a série. Dormir pouco e treinar muito é o caminho mais curto para a estagnação.', 'Sete a nove horas de sono, refeições com proteína ao longo do dia e pelo menos um dia sem treino intenso na semana são a base.', 'No Portal do Aluno você pode registrar como dormiu e como chegou ao treino. Esses dados ajudam o professor a ajustar a carga.'] },
];

const instagram = [
  { foto: 'est-pilates', texto: 'Turma das 7h nos Jardins' },
  { foto: 'mod-muay-thai', texto: 'Técnica antes de força' },
  { foto: 'est-ringue', texto: 'Ringue pronto para o sábado' },
  { foto: 'aula-kettlebell', texto: 'Treino em dupla' },
  { foto: 'est-lounge', texto: 'Café depois do treino' },
  { foto: 'mod-danca', texto: 'Ensaio da mostra' },
];

const faq = [
  ['Preciso de atestado para começar?', 'Para musculação, pilates e dança, você responde ao questionário de saúde (PAR-Q) na primeira visita. Para lutas e CrossFit, ou se o questionário indicar, pedimos liberação médica.'],
  ['A aula experimental é grátis mesmo?', 'Sim. Uma aula por modalidade, sem cartão e sem compromisso, com horário confirmado pela recepção.'],
  ['Posso treinar nas três unidades?', 'No plano Completo e no Personal, sim. Nos planos Livre e Studio, você escolhe uma unidade e pode trocar uma vez por semestre.'],
  ['Quantos alunos por professor?', 'No salão, no máximo 12 alunos por professor no horário de pico. No pilates, até 4 por turma. Nas lutas e no CrossFit, até 16.'],
  ['Como funciona o Portal do Aluno?', 'Você entra com e-mail e senha e acompanha o plano, reserva e cancela aulas, registra peso e medidas e vê a sua evolução em gráficos. Os dados físicos são privados e só os professores autorizados veem.'],
  ['Tem estacionamento?', 'Nos Jardins e na Vila Nova Conceição há manobrista conveniado com 2 horas grátis para alunos. Em Pinheiros, bicicletário coberto.'],
];

// regras do clube: abrem numa janela (rodapé, planos e formulários), não são seção da página
const politicas = [
  { id: 'matricula', titulo: 'Matrícula e pagamento', itens: ['A matrícula é feita na recepção ou pelo WhatsApp, com documento com foto.', condicoes.pagamento, 'Preços e condições podem mudar para novas matrículas; vale o contrato assinado.'] },
  { id: 'cancelamento', titulo: 'Cancelamento e congelamento', itens: [condicoes.cancelamento, condicoes.congelamento, 'O pedido gera protocolo e a confirmação chega por e-mail em até 2 dias úteis.'] },
  { id: 'aulas', titulo: 'Aulas, atrasos e reservas', itens: ['Reserve as aulas de turma pelo Portal do Aluno com até 7 dias de antecedência.', 'Cancele até 2 horas antes. Três faltas sem cancelar no mês suspendem as reservas por 7 dias.', 'Tolerância de 10 minutos de atraso; depois disso, a entrada fica a critério do professor, por segurança.'] },
  { id: 'saude', titulo: 'Saúde e segurança', destaque: true, itens: ['Todo aluno responde ao questionário de saúde (PAR-Q) antes do primeiro treino.', 'Lutas e CrossFit pedem liberação médica. Gestantes, pessoas em pós-operatório ou com doença cardíaca treinam só com liberação por escrito.', 'O equipamento de proteção das lutas é obrigatório. Sentiu dor, tontura ou falta de ar? Pare e chame o professor.'] },
  { id: 'imagem', titulo: 'Uso de imagem e evolução', destaque: true, itens: ['Fotos de antes e depois só são publicadas com termo de autorização assinado, que pode ser revogado a qualquer momento.', 'Os relatos mostram a experiência de cada aluno. Resultados variam de pessoa para pessoa e não são promessa.', 'Medidas e avaliações físicas são privadas: só você e os professores autorizados acessam pelo portal.'] },
];

// Área do Cliente [EXEMPLO]: aluna de demonstração e logins de teste. Nada disso é dado real.
const area = {
  aluno: {
    id: 'marina', email: 'aluna@cerneclube.com.br', senha: 'cerne2026', nome: 'Marina Albuquerque', matricula: 'CRN-000123',
    plano: 'completo', unidade: 'jardins', desde: '2026-02-09', renovacao: '2027-02-09', status: 'Ativa', professor: 'julia',
    avaliacoes: [
      { data: '2026-02-10', peso: 68.4, altura: 166, cintura: 79, quadril: 101, braco: 29, coxa: 58, prof: 'helio' },
      { data: '2026-05-12', peso: 67.1, altura: 166, cintura: 77, quadril: 100, braco: 29.5, coxa: 57.5, prof: 'helio' },
      { data: '2026-08-11', peso: 66.0, altura: 166, cintura: 75, quadril: 99, braco: 30, coxa: 57, prof: 'julia' },
      { data: '2026-11-10', peso: 65.6, altura: 166, cintura: 74, quadril: 98, braco: 30.5, coxa: 56.5, prof: 'julia' },
    ],
  },
  logins: [
    { email: 'admin@cerneclube.com.br', senha: 'admin2026', papel: 'admin', nome: 'Gestão Cerne' },
    { email: 'equipe@cerneclube.com.br', senha: 'equipe2026', papel: 'equipe', nome: 'Júlia Brandão', prof: 'julia' },
  ],
  avisos: [
    { id: 'a1', data: '2026-11-28', titulo: 'Horário de fim de ano', texto: 'De 24/12 a 01/01 o clube abre das 8h às 14h. Dias 25/12 e 01/01, fechado.', unidade: 'todas' },
    { id: 'a2', data: '2026-11-24', titulo: 'Piscina de recuperação em manutenção', texto: 'A piscina dos Jardins fica fechada de 02/12 a 04/12 para troca do aquecedor.', unidade: 'jardins' },
    { id: 'a3', data: '2026-11-20', titulo: 'Desafio do trimestre', texto: 'Inscrições abertas para o desafio de CrossFit de 13/12, com categorias para todos os níveis.', unidade: 'pinheiros' },
  ],
  // medidas que a academia registra; o painel liga e desliga
  metricas: [
    { id: 'peso', nome: 'Peso', un: 'kg', ativo: true },
    { id: 'cintura', nome: 'Cintura', un: 'cm', ativo: true },
    { id: 'quadril', nome: 'Quadril', un: 'cm', ativo: true },
    { id: 'braco', nome: 'Braço', un: 'cm', ativo: true },
    { id: 'coxa', nome: 'Coxa', un: 'cm', ativo: true },
  ],
  atendimento: 'Recepção pelo WhatsApp todos os dias, das 6h às 22h. Pedidos de cancelamento e congelamento pelo portal ou na recepção.',
};

// cores que o painel oferece para o acento da marca (o primeiro é o padrão)
const acentos = [
  { nome: 'Roxo', cor: '#7C4DFF' },
  { nome: 'Violeta', cor: '#9D5CF0' },
  { nome: 'Índigo', cor: '#4F46E5' },
  { nome: 'Grafite', cor: '#52525B' },
  { nome: 'Âmbar', cor: '#D2833A' },
];

const destaques = [
  { valor: 3, texto: 'unidades em São Paulo' },
  { valor: 7, texto: 'modalidades no mesmo plano' },
  { valor: 12, texto: 'alunos por professor, no máximo' },
  { valor: 2014, texto: 'o ano em que abrimos' },
];

const sobre = {
  texto: [
    'A Cerne nasceu nos Jardins em 2014 com uma ideia simples: treino bom é treino acompanhado. Por isso o número de alunos por horário tem limite, o professor fica no salão e a avaliação física se repete a cada três meses.',
    'Hoje são três unidades, sete modalidades e um portal em que cada aluno acompanha a própria evolução. O que não mudou foi o tamanho das turmas.',
  ],
  // método em sequência: a ordem aparece pela linha do tempo, sem números
  metodo: [
    { titulo: 'Avaliar', texto: 'Avaliação física, conversa sobre rotina e objetivo e questionário de saúde antes do primeiro treino.' },
    { titulo: 'Planejar', texto: 'Ficha montada para a sua agenda real e registrada no Portal do Aluno.' },
    { titulo: 'Acompanhar', texto: 'Professor no salão e nas turmas, corrigindo o movimento e ajustando a carga.' },
    { titulo: 'Reavaliar', texto: 'A cada três meses o plano muda com você, com os números na mão.' },
  ],
  // frases da fita inclinada logo abaixo da capa
  fita: ['Sem treino aleatório', 'Turma pequena', 'Professor perto', 'Evolução medida', 'Método antes de promessa'],

};

module.exports = { marca, secoes, paginas, perfis, segmentos, modalidades, planos, condicoes, equipe, unidades, horario, grade, galeria, evolucao, depoimentos, conteudos, instagram, faq, politicas, area, acentos, destaques, sobre };
