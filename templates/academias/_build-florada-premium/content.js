// Conteúdo do Florada Premium (clube feminino de bem-estar, Florianópolis). Marca fictícia criada para este modelo.
// Tudo o que é número de negócio (preços, endereço, registros profissionais, telefones, CNPJ, números do clube) é de
// demonstração: [EXEMPLO]. Pessoas e depoimentos são fictícios.

const marca = {
  nome: 'Florada',
  completo: 'Florada Clube Feminino',
  slogan: 'Seu tempo de florescer.',
  razao: 'Florada Clube Feminino de Bem-Estar Ltda.',
  cnpj: '00.000.000/0001-00', // [EXEMPLO] fictício
  cidade: 'Florianópolis',
  uf: 'SC',
  dominio: 'https://floradaclube.com.br', // [EXEMPLO]
  whatsapp: '5548900000000', // [EXEMPLO]
  whatsappTexto: '(48) 90000-0000', // [EXEMPLO]
  telefone: '(48) 3000-0000', // [EXEMPLO]
  telefoneLink: '+554830000000',
  email: 'ola@floradaclube.com.br', // [EXEMPLO]
  instagram: 'https://instagram.com/floradaclube',
  instagramUser: '@floradaclube',
  facebook: 'https://facebook.com/floradaclube',
  responsavel: 'Helena Duarte, CREFITO-10 000000-F', // [EXEMPLO]
  desde: 2019,
};

// sede única, de frente para a lagoa [EXEMPLO]
const sede = {
  nome: 'Lagoa da Conceição',
  rua: 'Rua Henrique Veras do Nascimento, 640',
  bairro: 'Lagoa da Conceição',
  cep: '88062-020',
  lat: -27.6019,
  lon: -48.4682,
  horario: 'Segunda a sexta, das 6h às 22h. Sábado, das 7h às 18h. Domingo, das 8h às 13h (deck e piscina)',
};
// bairros de onde vêm as alunas (bloco "Onde atendemos" do rodapé)
const bairros = ['Lagoa da Conceição', 'Rio Tavares', 'Campeche', 'Itacorubi', 'Trindade', 'Barra da Lagoa', 'Córrego Grande', 'Santa Mônica'];

// números do clube [EXEMPLO]
const numeros = [
  { valor: 6000, fim: ' m²', texto: 'entre deck, gramado dos ipês e piscina' },
  { valor: 12, fim: '', texto: 'alunas por turma, no máximo' },
  { valor: 30, fim: ' °C', texto: 'na água da piscina o ano inteiro' },
  { valor: 6, fim: '', texto: 'modalidades num mesmo plano' },
];

// segmentos e modalidades: o que inclui, duração, valor avulso, horários, profissional e cuidados
const segmentos = [
  { id: 'movimento', nome: 'Movimento' },
  { id: 'agua', nome: 'Água e calor' },
  { id: 'cuidado', nome: 'Cuidado' },
];
const modalidades = [
  {
    id: 'ioga', seg: 'movimento', nome: 'Ioga', lugar: 'no deck da lagoa', foto: 'mod-ioga', prof: 'livia',
    texto: 'Hatha e vinyasa ao ar livre, de frente para a água. Em dia de chuva, a aula vai para a sala de vidro, com a mesma vista.',
    inclui: ['Tapete, bloco e manta do clube', 'Chá de ervas no fim da aula', 'Turma de até 12 alunas', 'Versão para gestantes com liberação médica'],
    duracao: '60 min', valor: 'R$ 70', // [EXEMPLO]
    horarios: [['Seg, qua e sex', '6h40 e 18h'], ['Ter e qui', '7h30'], ['Sábado', '8h']],
  },
  {
    id: 'pilates', seg: 'movimento', nome: 'Pilates', lugar: 'no estúdio claro', foto: 'mod-pilates', prof: 'helena',
    texto: 'Aparelhos e solo com fisioterapeuta. Começa com uma avaliação postural, e o treino muda conforme o seu corpo responde.',
    inclui: ['Avaliação postural na primeira aula', 'Reformer, cadillac e chair', 'Até 4 alunas nos aparelhos', 'Reavaliação a cada 3 meses'],
    duracao: '50 min', valor: 'R$ 95', // [EXEMPLO]
    horarios: [['Segunda a sexta', '7h às 12h e 15h às 21h'], ['Sábado', '8h às 12h']],
  },
  {
    id: 'danca', seg: 'movimento', nome: 'Dança ao ar livre', lugar: 'no gramado dos ipês', foto: 'mod-danca', prof: 'bianca',
    texto: 'Dança contemporânea e ritmos brasileiros no gramado, no fim da tarde. Ninguém precisa saber dançar: a aula começa soltando o corpo.',
    inclui: ['Ritmos que mudam a cada mês', 'Aula ao pôr do sol', 'Tênis ou pés descalços na grama', 'Encontro aberto a convidadas no último sábado'],
    duracao: '60 min', valor: 'R$ 60', // [EXEMPLO]
    horarios: [['Ter e qui', '17h30'], ['Sábado', '16h']],
  },
  {
    id: 'natacao', seg: 'agua', nome: 'Natação', lugar: 'na piscina externa', foto: 'mod-natacao', prof: 'marina',
    texto: 'Piscina semiolímpica aquecida, ao ar livre, com raias separadas por nível. Do medo da água ao nado contínuo, com professora dentro da raia nas primeiras aulas.',
    inclui: ['Raias por nível', 'Água a 30 °C o ano inteiro', 'Técnica dos quatro estilos', 'Hidroginástica às terças e quintas'],
    duracao: '45 min', valor: 'R$ 80', // [EXEMPLO]
    horarios: [['Seg, qua e sex', '6h30, 12h10 e 19h'], ['Ter e qui', '8h (hidro) e 18h'], ['Sábado', '9h']],
    cuidado: 'Exame dermatológico a cada 6 meses e touca na água.',
  },
  {
    id: 'sauna', seg: 'agua', nome: 'Saunas', lugar: 'na casa de banhos', foto: 'mod-sauna', prof: 'carolina',
    texto: 'Sauna seca finlandesa, vapor com eucalipto e ofurô frio, num circuito guiado para relaxar o corpo depois do treino.',
    inclui: ['Circuito guiado de 40 minutos', 'Roupão, toalha e chinelo', 'Ofurô frio e chá gelado', 'Horário só para descanso, sem conversa'],
    duracao: '40 min', valor: 'R$ 55', // [EXEMPLO]
    horarios: [['Segunda a sexta', '10h às 21h30'], ['Sábado', '9h às 17h30']],
    cuidado: 'Não indicada para gestantes, pressão alta sem controle ou depois de bebida alcoólica.',
  },
  {
    id: 'nutricao', seg: 'cuidado', nome: 'Nutrição', lugar: 'na cozinha-escola', foto: 'mod-nutricao', prof: 'julia',
    texto: 'Consulta com nutricionista e um plano alimentar que cabe na sua rotina. Uma vez por mês, aula prática na cozinha-escola do clube.',
    inclui: ['Bioimpedância e anamnese', 'Plano alimentar em até 5 dias', 'Retorno em 30 dias incluso', 'Aula de cozinha mensal'],
    duracao: '60 min', valor: 'R$ 220', // [EXEMPLO]
    horarios: [['Ter e qui', '9h às 18h'], ['Sábado', '9h às 12h']],
  },
];

// equipe [EXEMPLO]: registros profissionais fictícios
const equipe = [
  { id: 'livia', nome: 'Lívia Ramos', funcao: 'Professora de ioga', registro: 'Formação de 500 horas em ioga', foto: 'prof-livia', mods: ['ioga'], espec: ['Vinyasa', 'Ioga para gestantes', 'Respiração'] },
  { id: 'helena', nome: 'Helena Duarte', funcao: 'Fisioterapeuta e coordenadora técnica', registro: 'CREFITO-10 000000-F', foto: 'prof-helena', mods: ['pilates'], espec: ['Pilates clínico', 'Pós-parto', 'Coluna'] },
  { id: 'bianca', nome: 'Bianca Sá', funcao: 'Professora de dança', registro: 'Licenciada em dança', foto: 'prof-bianca', mods: ['danca'], espec: ['Contemporâneo', 'Ritmos brasileiros', 'Consciência corporal'] },
  { id: 'marina', nome: 'Marina Kowalski', funcao: 'Professora de natação', registro: 'CREF 000000-G/SC', foto: 'prof-marina', mods: ['natacao'], espec: ['Adaptação ao meio líquido', 'Técnica de nado', 'Hidroginástica'] },
  { id: 'julia', nome: 'Júlia Prates', funcao: 'Nutricionista', registro: 'CRN-10 0000', foto: 'prof-julia', mods: ['nutricao'], espec: ['Nutrição esportiva', 'Saúde hormonal', 'Comida de verdade'] },
  { id: 'carolina', nome: 'Carolina Mendes', funcao: 'Terapeuta corporal', registro: 'Massoterapeuta formada', foto: 'prof-carolina', mods: ['sauna'], espec: ['Circuito de banhos', 'Recuperação', 'Drenagem'] },
];

// grade da semana (0 = domingo): alimenta a escolha de data e horário do agendamento
const grade = {
  ioga: { 1: ['06:40', '18:00'], 2: ['07:30'], 3: ['06:40', '18:00'], 4: ['07:30'], 5: ['06:40', '18:00'], 6: ['08:00'] },
  pilates: { 1: ['07:00', '09:00', '15:00', '19:00'], 2: ['08:00', '10:00', '17:00', '20:00'], 3: ['07:00', '09:00', '15:00', '19:00'], 4: ['08:00', '10:00', '17:00', '20:00'], 5: ['07:00', '09:00', '15:00', '19:00'], 6: ['08:00', '10:00'] },
  danca: { 2: ['17:30'], 4: ['17:30'], 6: ['16:00'] },
  natacao: { 1: ['06:30', '12:10', '19:00'], 2: ['08:00', '18:00'], 3: ['06:30', '12:10', '19:00'], 4: ['08:00', '18:00'], 5: ['06:30', '12:10', '19:00'], 6: ['09:00'] },
  sauna: { 1: ['10:00', '14:00', '19:00', '20:30'], 2: ['10:00', '14:00', '19:00', '20:30'], 3: ['10:00', '14:00', '19:00', '20:30'], 4: ['10:00', '14:00', '19:00', '20:30'], 5: ['10:00', '14:00', '19:00', '20:30'], 6: ['09:00', '11:00', '15:00'] },
  nutricao: { 2: ['09:00', '11:00', '14:00', '16:00'], 4: ['09:00', '11:00', '14:00', '16:00'], 6: ['09:00', '11:00'] },
};

// "Monte o seu dia": como a aluna quer se sentir e o roteiro pelo clube que combina com isso
const dias = [
  {
    id: 'energia', nome: 'Com energia', frase: 'Um dia que começa cedo e com o corpo acordado.',
    passos: [
      { hora: '06:40', mod: 'ioga', titulo: 'Vinyasa no deck', texto: 'Saudação ao sol de frente para a lagoa, ainda com a névoa da manhã.' },
      { hora: '07:50', mod: 'natacao', titulo: 'Nado na raia', texto: 'Vinte minutos de nado contínuo, na água morna.' },
      { hora: '08:40', mod: 'nutricao', titulo: 'Café da cozinha-escola', texto: 'Um bowl de frutas da estação e uma conversa rápida com a nutri.' },
    ],
  },
  {
    id: 'calma', nome: 'Em calma', frase: 'Um fim de tarde para baixar o volume.',
    passos: [
      { hora: '18:00', mod: 'ioga', titulo: 'Ioga restaurativa', texto: 'Posturas longas, apoiadas, enquanto o céu fica rosa.' },
      { hora: '19:10', mod: 'sauna', titulo: 'Vapor com eucalipto', texto: 'Quinze minutos de calor e respiração lenta.' },
      { hora: '19:50', mod: 'sauna', titulo: 'Ofurô e chá no jardim', texto: 'Água fria, roupão e um chá gelado debaixo dos ipês.' },
    ],
  },
  {
    id: 'leve', nome: 'Mais leve', frase: 'Para soltar o corpo e rir um pouco.',
    passos: [
      { hora: '17:30', mod: 'danca', titulo: 'Dança no gramado', texto: 'Ritmos brasileiros, pés na grama e a turma inteira junto.' },
      { hora: '18:40', mod: 'natacao', titulo: 'Piscina livre', texto: 'Boiar, conversar na borda, ver a primeira estrela.' },
      { hora: '19:20', mod: 'sauna', titulo: 'Sauna seca', texto: 'Dez minutos de calor para fechar o dia.' },
    ],
  },
  {
    id: 'forte', nome: 'Mais forte', frase: 'Uma manhã para construir força com calma.',
    passos: [
      { hora: '07:00', mod: 'pilates', titulo: 'Pilates nos aparelhos', texto: 'Centro forte, coluna longa e a fisioterapeuta corrigindo cada detalhe.' },
      { hora: '08:00', mod: 'natacao', titulo: 'Técnica de nado', texto: 'Educativos de crawl com a professora na raia.' },
      { hora: '09:00', mod: 'nutricao', titulo: 'Consulta de nutrição', texto: 'Bioimpedância e o plano alimentar que acompanha o treino.' },
    ],
  },
];

// planos [EXEMPLO]: preço mensal no plano anual e no mensal
const planos = [
  { id: 'essencial', nome: 'Essencial', anual: '289', mensal: '339', frase: 'Para começar com uma modalidade.', itens: ['2 aulas por semana de ioga, pilates no solo ou dança', 'Piscina livre aos sábados', 'Avaliação de entrada'] },
  { id: 'inteiro', nome: 'Inteiro', anual: '449', mensal: '519', destaque: true, frase: 'O clube quase todo, no seu ritmo.', itens: ['Aulas livres de ioga, dança e natação', '4 aulas de pilates nos aparelhos por mês', 'Circuito de saunas 2 vezes por semana', 'Reserva de aula com 7 dias de antecedência'] },
  { id: 'florada', nome: 'Florada', anual: '649', mensal: '749', frase: 'Tudo, com cuidado de perto.', itens: ['Todas as modalidades sem limite', 'Consulta de nutrição a cada 3 meses', 'Saunas livres', 'Uma convidada por mês'] },
];
const condicoes = {
  pagamento: ['Pix, cartão de débito ou crédito.', 'No plano anual, até 12 vezes sem juros no cartão ou débito automático mensal.', 'Matrícula grátis no plano anual. No mensal, taxa única de R$ 90.', 'Aulas avulsas e consultas de nutrição também podem ser pagas na recepção.'],
  cancelamento: ['Plano mensal sem fidelidade: cancele com 30 dias de aviso, pelo WhatsApp ou na recepção.', 'Plano anual: cancelamento com multa de 10% sobre os meses que faltam.', 'Congelamento de até 60 dias por ano, por viagem, gestação ou saúde.', 'Primeira semana sem risco: se não gostar, devolvemos o valor do primeiro mês.'],
};

// espaços do clube (carrossel)
const espacos = [
  { foto: 'esp-deck', titulo: 'Deck da lagoa', texto: 'Ioga e meditação ao ar livre, com cobertura retrátil para os dias de chuva.' },
  { foto: 'esp-piscina', titulo: 'Piscina externa', texto: '25 metros, seis raias e água aquecida a 30 °C.' },
  { foto: 'esp-pilates', titulo: 'Estúdio de pilates', texto: 'Luz natural, aparelhos completos e no máximo quatro alunas por horário.' },
  { foto: 'esp-jardim', titulo: 'Gramado dos ipês', texto: 'Onde a dança acontece. Em agosto e setembro, o chão fica rosa e amarelo.' },
  { foto: 'esp-sauna', titulo: 'Casa de banhos', texto: 'Sauna seca, vapor, ofurô frio e um jardim de descanso.' },
  { foto: 'esp-cozinha', titulo: 'Cozinha-escola', texto: 'Consultas, aulas de cozinha e o café depois do treino.' },
];

// galeria por categoria
const galeriaCats = [
  { id: 'ar-livre', nome: 'Ao ar livre' },
  { id: 'estudios', nome: 'Estúdios' },
  { id: 'agua', nome: 'Água' },
  { id: 'bem-estar', nome: 'Bem-estar' },
];
const galeria = [
  { foto: 'gal-gramado', cat: 'ar-livre', alt: 'Turma de ioga em pé com os braços para cima no gramado do clube', alto: true },
  { foto: 'gal-reformer', cat: 'estudios', alt: 'Aluna fazendo prancha no reformer do estúdio de pilates' },
  { foto: 'gal-mar', cat: 'agua', alt: 'Aluna nadando de costas na água verde, vista de cima', alto: true },
  { foto: 'gal-roupao', cat: 'bem-estar', alt: 'Aluna de roupão e toalha na cabeça tomando chá depois da sauna' },
  { foto: 'gal-flores', cat: 'ar-livre', alt: 'Duas amigas dançando de mãos dadas num campo de flores' },
  { foto: 'gal-solo', cat: 'estudios', alt: 'Alunas fazendo exercício de pernas no solo do estúdio', alto: true },
  { foto: 'gal-boia', cat: 'agua', alt: 'Aluna boiando com a cabeça para trás na piscina' },
  { foto: 'gal-acai', cat: 'bem-estar', alt: 'Bowls de açaí com banana, frutas vermelhas e granola', alto: true },
  { foto: 'gal-turma', cat: 'ar-livre', alt: 'Quatro alunas em postura de ioga no parque, com árvores ao fundo' },
  { foto: 'gal-janela', cat: 'estudios', alt: 'Aluna em postura de ioga diante de uma janela grande', alto: true },
  { foto: 'gal-nado', cat: 'agua', alt: 'Nadadora de touca em água azul profunda, vista de cima', alto: true },
  { foto: 'gal-bowl', cat: 'bem-estar', alt: 'Mão segurando um bowl com manga, mirtilo e coco' },
  { foto: 'gal-salto', cat: 'ar-livre', alt: 'Bailarina em movimento contra o céu azul', alto: true },
  { foto: 'gal-reformer-2', cat: 'estudios', alt: 'Aluna alongando a perna no reformer, com o estúdio claro ao fundo', alto: true },
  { foto: 'gal-petalas', cat: 'agua', alt: 'Aluna relaxando na água com pétalas brancas em volta', alto: true },
  { foto: 'gal-suco', cat: 'bem-estar', alt: 'Suco verde com canudo nas mãos da nutricionista', alto: true },
  { foto: 'gal-meditacao', cat: 'ar-livre', alt: 'Aluna meditando sentada na grama' },
  { foto: 'gal-cachorro', cat: 'ar-livre', alt: 'Turma na postura do cachorro olhando para baixo, no gramado' },
  { foto: 'gal-guerreira', cat: 'ar-livre', alt: 'Duas alunas em postura de prece sobre os tapetes, no parque' },
  { foto: 'gal-arvores', cat: 'ar-livre', alt: 'Quatro alunas na postura da árvore, equilibradas num pé só' },
];

// depoimentos fictícios
const depoimentos = [
  { nome: 'Renata', info: 'aluna de natação desde 2023', texto: 'Eu tinha medo de água funda. A Marina entrou na raia comigo nas primeiras aulas, e hoje nado quarenta minutos sem parar.' },
  { nome: 'Patrícia', info: 'pilates e saunas', texto: 'Voltei a treinar depois da gestação sem medo de me machucar. A Helena sabia exatamente o que eu podia fazer em cada semana.' },
  { nome: 'Isadora', info: 'dança ao ar livre', texto: 'A dança no gramado virou o meu encontro preferido da semana. Saio leve, rindo, e sempre com a grama no pé.' },
  { nome: 'Cláudia', info: 'plano Florada', texto: 'Ioga cedo, piscina e café na cozinha-escola. Parece férias, mas é uma terça-feira.' },
  { nome: 'Mariana', info: 'nutrição e ioga', texto: 'A Júlia montou um plano que eu consigo seguir com dois filhos em casa. Nada de dieta impossível.' },
  { nome: 'Beatriz', info: 'aluna desde 2021', texto: 'Um lugar só de mulheres, com calma e sem espelho por todo lado. Eu me sinto em casa.' },
];

// Instagram fictício
const instagram = [
  { foto: 'insta-arvore', texto: 'Postura da árvore no gramado, sábado às 8h.' },
  { foto: 'insta-ipe-amarelo', texto: 'Os ipês amarelos abriram. Setembro chegou no clube.' },
  { foto: 'insta-danca', texto: 'Ensaio da turma de contemporâneo.' },
  { foto: 'insta-shake', texto: 'Shake de morango e aveia, receita da cozinha-escola.' },
  { foto: 'insta-palmeiras', texto: 'Alongamento antes da dança, debaixo das palmeiras.' },
  { foto: 'insta-dupla', texto: 'Ioga em dupla: amiga que treina junto fica.' },
];

// dúvidas frequentes
const faq = [
  ['O clube é só para mulheres?', 'Sim. Alunas, professoras e equipe do clube são mulheres. Convidadas também, inclusive nas aulas abertas de dança.'],
  ['Posso fazer uma aula experimental?', 'Pode, uma aula grátis por modalidade. Escolha a aula, a professora, o dia e o horário no agendamento, e a recepção confirma pelo WhatsApp.'],
  ['Preciso de atestado?', 'Para começar, você responde ao questionário de saúde na recepção. Para natação, pedimos exame dermatológico a cada 6 meses. Gestantes, cardiopatas e pós-operatório precisam de liberação médica.'],
  ['E quando chove?', 'A ioga vai para a sala de vidro, a dança para o salão coberto e a piscina continua funcionando, porque é aquecida. Só fechamos a água em caso de raio.'],
  ['Posso levar meus filhos?', 'Temos um espaço de brincar com monitora para crianças de 3 a 10 anos, de segunda a sábado pela manhã, com reserva pelo WhatsApp.'],
  ['Tem estacionamento?', 'Sim, 40 vagas e bicicletário. Quem vem de bicicleta ganha o chá do café da manhã.'],
];

// políticas de agendamento, atraso, cancelamento e garantia (destaque para os cuidados de saúde)
const politicas = [
  { titulo: 'Agendamento', itens: ['Reserve as aulas pelo WhatsApp ou na recepção, com até 7 dias de antecedência.', 'A vaga fica guardada até 10 minutos depois do início da aula.', 'A aula experimental é confirmada pela recepção em até 2 horas no horário comercial.'] },
  { titulo: 'Atraso', itens: ['Na ioga e no pilates, depois de 10 minutos não é possível entrar: o aquecimento protege a coluna e as articulações.', 'Na natação e na dança, você entra e a professora adapta o início.', 'Consulta de nutrição com mais de 15 minutos de atraso é remarcada.'] },
  { titulo: 'Cancelamento e remarcação', itens: ['Cancele a aula até 2 horas antes e o crédito volta para você.', 'Consultas de nutrição podem ser remarcadas sem custo com 24 horas de aviso.', 'Falta sem aviso conta como aula feita.'] },
  { titulo: 'Cuidados de saúde', destaque: true, itens: ['Saunas: até 15 minutos por sessão, com água por perto. Não indicadas para gestantes, pressão alta sem controle, febre ou depois de bebida alcoólica.', 'Natação: exame dermatológico a cada 6 meses e touca na água.', 'Gestantes: ioga e pilates em turma adaptada, com liberação médica.', 'Avise a professora sobre lesões, cirurgias recentes ou medicamentos.'] },
  { titulo: 'Garantia', itens: ['Primeira semana sem risco: se não gostar, devolvemos o valor do primeiro mês.', 'Retorno da consulta de nutrição incluso em até 30 dias.', 'Compras feitas pelo WhatsApp podem ser canceladas em até 7 dias, como prevê o Código de Defesa do Consumidor.'] },
];

module.exports = { marca, sede, bairros, numeros, segmentos, modalidades, equipe, grade, dias, planos, condicoes, espacos, galeriaCats, galeria, depoimentos, instagram, faq, politicas };
