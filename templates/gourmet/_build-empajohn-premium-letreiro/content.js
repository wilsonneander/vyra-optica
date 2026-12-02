// Conteúdo do Empajohn Premium Letreiro (2º Premium gourmet, mesma Empajohn do primeiro).
// Marca, cardápio, preços, horários, avaliações, FAQ e políticas vêm do primeiro modelo (fonte única):
// mudou lá, muda aqui no próximo build. Aqui ficam só os textos próprios deste desenho.
// [PREENCHER] = dado real que o cliente ainda precisa passar. [EXEMPLO] = texto provisório para aprovação.
const base = require('../_build-empajohn-premium/content');

module.exports = {
  ...base,

  // capa: fotos espalhadas sobre o letreiro EMPAJOHN (id da foto, texto alternativo, lado da porta)
  capaFotos: [
    { id: 'capa-recheio', alt: 'Garfada de empadão com recheio de carne desfiada', lado: 'e' },
    { id: 'foto-sacola', alt: 'Três Empajohns com o selo do John e a sacola da loja', lado: 'e' },
    { id: 'foto-brownie', alt: 'Empada doce de brownie com paçoca, cortada', lado: 'd' },
    { id: 'ej-frango-requeijao', alt: 'Empajohn assada sobre a tábua de madeira', lado: 'd' },
    { id: 'ej-caprese', alt: 'Empajohn Caprese com brócolis e tomate-cereja antes de fechar', lado: 'd' },
  ],

  // os mais pedidos (itens marcados com fav no cardápio)
  favoritos: ['ej-carne-cerveja', 'mj-carne-sol', 'ej-frango-requeijao', 'mj-caipira'],

  // assinatura da casa: o mesmo recheio nos três tamanhos
  assinatura: {
    sabor: 'carne-cerveja',
    foto: 'capa-recheio',
    titulo: 'Carne na cerveja, do jeito do John.',
    ingredientes: [
      ['Massa podre da casa', 'aberta na mão'],
      ['Carne na cerveja preta', 'cozida devagar'],
      ['Requeijão tipo Catupiry', 'até a borda'],
    ],
    frase: 'Massa que desmancha e recheio cremoso até a última garfada.',
  },

  loja: {
    titulo: 'Seu cantinho na 209 Sul.',
    legenda: 'Toldo laranja, balcão aberto e cheiro de massa assando.',
    itens: ['Vitrine cheia pra escolher', 'Retirada no balcão', 'Entrega em 20 a 30 minutos'],
  },

  historia: {
    titulo: 'Tudo feito à mão, aqui na Asa Sul.',
    texto: 'A Empajohn nasceu de uma teimosia boa: fazer o empadão do jeito que a gente gosta de comer. Massa podre que desmancha e recheio cremoso até a borda, tudo feito na casa.',
    fatos: [
      ['Massa da casa', 'Aberta na mão todo dia, salgada ou doce.'],
      ['Três tamanhos', 'MiniJohn 200g, Empajohn 700g e BigJohn 1,5kg.'],
      ['Salgadas e doces', 'Do frango caipira ao JohnnyBrown.'],
    ],
  },

  // galeria por categoria; `alta` = foto em retrato; `leg` = legenda curta embaixo
  galeria: [
    { id: 'foto-cliente', cats: ['loja'], alta: true, leg: 'Cliente feliz é assim.', alt: 'Cliente rindo com uma garfada de empadão' },
    { id: 'ej-frango-caipira', cats: ['salgadas'], alta: true, leg: 'Recheio até a borda.', alt: 'Empadão de frango caipira aberto, com o recheio aparecendo' },
    { id: 'foto-brownie', cats: ['doces'], alta: true, leg: 'Tem doce também.', alt: 'Empada doce de brownie com paçoca, cortada' },
    { id: 'fachada', cats: ['loja'], alta: true, alt: 'Fachada da Empajohn na CLS 209 Sul, com toldo laranja e o balcão aberto' },
    { id: 'ej-caprese', cats: ['salgadas'], alta: true, alt: 'Empajohn Caprese com brócolis e tomate-cereja antes de fechar' },
    { id: 'foto-tortas', cats: ['salgadas'], alta: true, leg: 'Feito na casa.', alt: 'Três tortas de massa podre, uma fechada e duas com queijo gratinado' },
    { id: 'foto-variadas', cats: ['salgadas', 'doces'], alta: true, alt: 'Empadas salgadas e doces em vários tamanhos sobre a mesa' },
    { id: 'capa-mesa', cats: ['loja'], alta: true, leg: 'Empajohn na mesa.', alt: 'Empajohn servida na mesa, com suco e refrigerante' },
    { id: 'foto-sacola', cats: ['salgadas'], alta: true, leg: 'Pronta pra viagem.', alt: 'Três Empajohns com o selo do John e a sacola da loja' },
    { id: 'capa-recheio', cats: ['salgadas'], alta: true, alt: 'Garfada de empadão com recheio de carne desfiada' },
    { id: 'capa-doce', cats: ['doces'], alta: true, alt: 'Empada doce de brownie com creme e paçoca' },
    { id: 'ej-frango-requeijao', cats: ['salgadas'], alta: true, alt: 'Empajohn assada sobre a tábua de madeira' },
  ],
  galeriaCats: [['tudo', 'Tudo'], ['salgadas', 'Salgadas'], ['doces', 'Doces'], ['loja', 'A loja']],

  insta: [
    ['foto-brownie', 'empada doce de brownie com paçoca'], ['ej-caprese', 'Caprese com brócolis'], ['fachada', 'a fachada da loja'],
    ['foto-sacola', 'empadas prontas pra viagem'], ['ej-frango-caipira', 'frango caipira por dentro'], ['foto-cliente', 'cliente provando'],
  ],

  rodape: {
    titulo: 'Uma paradinha na 209 Sul.',
    texto: 'Passa pra buscar a sua, escolhe na vitrine ou pede pra levar. O John separa uma quentinha.',
    clube: 'Grupo VIP do John',
    clubeTexto: 'Fornada nova, sabor do dia e promoção primeiro pra quem está no grupo.', // [EXEMPLO]
  },
};
