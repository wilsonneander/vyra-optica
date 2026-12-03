// Conteúdo do Empajohn Premium Toldo (3º Premium gourmet, mesma Empajohn dos dois primeiros).
// Marca, cardápio, preços, horários, avaliações, FAQ, políticas, história, galeria e rodapé vêm dos outros modelos
// (fonte única: mudou lá, muda aqui no próximo build). Aqui ficam só os textos próprios deste desenho.
// [PREENCHER] = dado real que o cliente ainda precisa passar. [EXEMPLO] = texto provisório para aprovação.
const base = require('../_build-empajohn-premium-letreiro/content');

// bebidas que só este modelo troca: as duas latas sem foto dão lugar às que o cliente mandou
const BEBIDAS = {
  'coca-zero': { id: 'pepsi-black', cat: 'bebida', nome: 'Pepsi Black', peso: '350ml', preco: 7, tags: [], desc: 'Lata de 350ml, gelada, sem açúcares.' }, // [EXEMPLO] confirmar o preço
  'guarana-zero': { id: 'sprite', cat: 'bebida', nome: 'Sprite', peso: '350ml', preco: 7, tags: [], desc: 'Lata de 350ml, gelada, sabor limão.' }, // [EXEMPLO] confirmar o preço
};

module.exports = {
  ...base,
  itens: base.itens.map((it) => BEBIDAS[it.id] || it),

  // fitas cruzadas abaixo da capa
  fitas: ['Massa podre da casa', 'Recheio até a borda', 'Assada todo dia', 'Salgadas e doces'],

  // adesivos que dá para arrastar na fachada da capa
  adesivos: [['Massa', 'da casa'], ['Recheio', 'até a borda'], ['Três', 'tamanhos']],

  // as queridinhas: um recheio por tela, com a foto recortada da MiniJohn; `cor` = fundo da tela
  pratos: [
    { sabor: 'carne-cerveja', cor: 'noite', frase: 'Carne cozida na cerveja preta com requeijão tipo Catupiry.' },
    { sabor: 'carne-sol', cor: 'dourado', frase: 'Carne de sol desfiada num molho à base de nata.' },
    { sabor: 'frango-requeijao', cor: 'creme', frase: 'Frango cremoso e requeijão tipo Catupiry.' },
    { sabor: 'caipira', cor: 'verde', frase: 'Frango com açafrão da terra, milho e linguicinha de frango defumada.' },
  ],

  // o caminho do John, da massa até a mesa (cada parada usa um dos três fatos da história)
  historia: {
    ...base.historia,
    paradas: [
      { foto: 'foto-tortas', alt: 'Três tortas de massa podre, uma fechada e duas com queijo gratinado' },
      { foto: 'foto-variadas', alt: 'Empadas salgadas e doces em vários tamanhos sobre a mesa' },
      { foto: 'foto-brownie', alt: 'Empada doce de brownie com paçoca, cortada' },
    ],
    chegada: { foto: 'foto-cliente', alt: 'Cliente rindo com uma garfada de empadão', texto: 'E aí é com você.' },
  },

  // camadas da assinatura, de cima para baixo
  camadas: [
    ['tampa', 'Massa podre da casa', 'aberta na mão'],
    ['creme', 'Requeijão tipo Catupiry', 'até a borda'],
    ['carne', 'Carne na cerveja preta', 'cozida devagar'],
    ['fundo', 'Mais massa podre', 'que desmancha'],
  ],

  perfil: {
    titulo: 'Nosso forno em tempo real.',
    texto: 'Siga e acompanhe as novidades da Empajohn',
    botao: 'Acessar Instagram',
  },
};
