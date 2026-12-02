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
    { id: 'mj-caipira', alt: 'MiniJohn Caipira na forminha', lado: 'e' },
    { id: 'capa-doce', alt: 'Empada doce de brownie com creme e paçoca', lado: 'd' },
    { id: 'ej-carne-cerveja', alt: 'Empajohn de Carne na Cerveja assada na forma', lado: 'd' },
    { id: 'capa-torta', alt: 'Torta de massa podre com tomate e queijo gratinado', lado: 'd' },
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

  // foto do cardápio quando a do tamanho Empajohn não serve (a do Frango com Requeijão está borrada)
  fotoCardapio: { 'frango-requeijao': 'bj-frango-requeijao' },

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
    { id: 'capa-mesa', cats: ['loja'], alta: true, leg: 'Empajohn na mesa.', alt: 'Empajohn servida na mesa, com suco e refrigerante' },
    { id: 'ej-carne-cerveja', cats: ['salgadas'], alt: 'Empajohn de Carne na Cerveja' },
    { id: 'capa-doce', cats: ['doces'], alta: true, leg: 'Tem doce também.', alt: 'Empada doce de brownie com creme e paçoca' },
    { id: 'fachada', cats: ['loja'], alta: true, alt: 'Fachada da Empajohn na CLS 209 Sul, com toldo laranja e o balcão aberto' },
    { id: 'capa-recheio', cats: ['salgadas'], alta: true, leg: 'Recheio até a borda.', alt: 'Garfada de empadão com recheio de carne desfiada' },
    { id: 'mj-cheesecake', cats: ['doces'], alt: 'MiniJohn de Cheesecake com calda' },
    { id: 'loja', cats: ['loja', 'salgadas'], alt: 'MiniJohn, Empajohn e BigJohn lado a lado numa tábua' },
    { id: 'capa-torta', cats: ['salgadas'], alta: true, leg: 'Feito na casa.', alt: 'Torta de massa podre com tomate e queijo gratinado' },
    { id: 'ej-johnnybrown', cats: ['doces'], alt: 'Empajohn JohnnyBrown, de brownie com caramelo' },
    { id: 'bj-caipira', cats: ['salgadas'], alt: 'BigJohn Caipira, de 1,5kg' },
    { id: 'avaliacao', cats: ['loja'], leg: 'Cliente feliz é assim.', alt: 'Cliente sorrindo com uma Empajohn na mão' },
    { id: 'mj-johnnybrown', cats: ['doces'], alt: 'MiniJohn JohnnyBrown' },
  ],
  galeriaCats: [['tudo', 'Tudo'], ['salgadas', 'Salgadas'], ['doces', 'Doces'], ['loja', 'A loja']],

  insta: ['ej-carne-cerveja', 'mj-cheesecake', 'fachada', 'ej-funghi', 'mj-caipira', 'ej-johnnybrown'],

  rodape: {
    titulo: 'Uma paradinha na 209 Sul.',
    texto: 'Passa pra buscar a sua, escolhe na vitrine ou pede pra levar. O John separa uma quentinha.',
    clube: 'Grupo VIP do John',
    clubeTexto: 'Fornada nova, sabor do dia e promoção primeiro pra quem está no grupo.', // [EXEMPLO]
  },
};
