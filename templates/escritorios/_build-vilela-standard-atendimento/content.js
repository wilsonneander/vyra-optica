// Conteúdo do Vilela Standard Atendimento (advocacia, página única).
// A marca, a equipe, as áreas, as políticas e os textos comuns vêm do Vilela Standard, para os dois modelos
// mostrarem o mesmo escritório. Aqui ficam só os textos desta página: capa, canais de contato e primeiro atendimento.
// Regras de publicidade da advocacia (Código de Ética e Disciplina da OAB e Provimento 205/2021 do CFOAB):
// nada de promessa de resultado, de valores de honorários, de formas de pagamento ou de chamada para captar clientela.
const base = require('../_build-vilela-standard/content');

const M = base.marca;

// consulta pública da inscrição de qualquer advogado no Cadastro Nacional dos Advogados
const cna = 'https://cna.oab.org.br/';

// ordem das áreas no mosaico: a primeira ocupa o quadro grande
const ordemAreas = ['familia', 'previdenciario', 'trabalhista', 'civel', 'empresarial'];

const capa = {
  apoio: `${M.completo}, em ${M.cidade} e por vídeo`,
  titulo: 'Fale direto com quem vai cuidar do seu caso.',
  texto: 'Quatro advogados, cinco áreas e um primeiro atendimento sem pressa: você conta o assunto, o advogado da área explica o que a lei diz e quais caminhos existem, e a proposta chega por escrito.',
  nota: 'Pode mandar áudio no WhatsApp. O que você contar fica sob sigilo profissional desde a primeira mensagem.',
};

// faixa embaixo da capa: o que a pessoa encontra, sem promessa de resultado
const faixa = [
  { titulo: 'Advogado de referência', texto: 'Quem atende na reunião acompanha o caso até o fim.' },
  { titulo: 'Presencial ou por vídeo', texto: `No ${M.bairro} ou de qualquer lugar do Brasil.` },
  { titulo: 'Linguagem clara', texto: 'Sem juridiquês, e por escrito quando importa.' },
  { titulo: 'Registro conferível', texto: 'Cada advogado com a OAB à mostra, para você consultar.' },
];

// canais de contato: para que serve cada um e quando a resposta chega
const canais = [
  {
    id: 'whatsapp', nome: 'WhatsApp', valor: M.whatsappTexto, tipo: 'whats',
    para: 'Primeiro contato, marcar ou remarcar a reunião e tirar dúvidas sobre o atendimento. Pode mandar áudio.',
    prazo: 'Resposta em até 1 dia útil',
  },
  {
    id: 'telefone', nome: 'Telefone', valor: M.telefone, tipo: 'fone',
    para: 'Prazo correndo, audiência marcada ou qualquer urgência. Diga "prazo" logo no início da ligação.',
    prazo: 'No horário de atendimento',
  },
  {
    id: 'email', nome: 'E-mail', valor: M.email, tipo: 'email',
    para: 'Envio de documentos depois da reunião, quando o advogado pedir, e pedidos de cópia ou de resumo por escrito.',
    prazo: 'Resposta em até 1 dia útil',
  },
  {
    id: 'presencial', nome: 'No escritório', valor: `${M.rua}, ${M.bairro}`, tipo: 'predio',
    para: 'Reunião em sala reservada, com hora marcada. Estacionamento no prédio e acesso para cadeira de rodas.',
    prazo: 'Com hora marcada',
  },
  {
    id: 'video', nome: 'Videochamada', valor: 'Todo o Brasil', tipo: 'video',
    para: 'A mesma reunião, de onde você estiver. O link chega junto da confirmação, pelo WhatsApp ou e-mail.',
    prazo: 'Link enviado na confirmação',
  },
];

// o que a pessoa leva da primeira reunião (sem falar em resultado)
const saiSabendo = [
  'O que a lei diz sobre a sua situação',
  'Quais caminhos existem e o que cada um envolve',
  'Os riscos e o tempo que cada caminho costuma levar',
  'Como seria a proposta de honorários, que chega por escrito',
];

// documentos que ajudam, sem exigência
const oQueLevar = ['Documento com foto e CPF', 'Contratos, cartas e notificações', 'Mensagens e comprovantes', 'Suas perguntas anotadas'];

// perguntas desta página antes das gerais
const faq = [
  ['Falo direto com o advogado ou com uma secretária?', 'O primeiro contato passa pela equipe, só para entender o assunto e marcar a reunião. A partir daí, quem atende você é o advogado da área, que vira o seu advogado de referência e responde pelos canais combinados.'],
  ...base.faq,
];

module.exports = { ...base, cna, ordemAreas, capa, faixa, canais, saiSabendo, oQueLevar, faq };
