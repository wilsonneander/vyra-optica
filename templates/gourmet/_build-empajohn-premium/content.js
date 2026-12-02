// Conteúdo do Empajohn Premium. Cliente real: Empajohn, Empadaria Artesanal (CLS 209 Sul, Brasília).
// Cardápio, preços e fotos vêm do cardápio digital do cliente (empajohn.menudino.com).
// [PREENCHER] = dado real que o cliente ainda precisa passar. [EXEMPLO] = texto provisório para aprovação.

module.exports = {
  marca: {
    nome: 'Empajohn',
    completo: 'Empajohn Empadaria Artesanal',
    slogan: 'A empada mais amada de BSB.',
    grito: 'Empada não... EMPAJOHN!',
    frase: 'Empadões artesanais de massa leve, recheio generoso e muito carinho. O melhor da nossa cozinha direto para você.',
    url: 'https://empajohn.com.br/', // [PREENCHER] domínio
    whatsapp: '5561900000000', // [PREENCHER] WhatsApp de pedidos
    whatsappTexto: '(61) 90000-0000', // [PREENCHER]
    telefone: '(61) 90000-0000', // [PREENCHER]
    email: 'contato@empajohn.com.br', // [PREENCHER]
    instagram: 'https://www.instagram.com/empajohn/', // [PREENCHER] conferir o perfil
    instagramUser: '@empajohn', // [PREENCHER]
    cardapioDigital: 'https://empajohn.menudino.com/',
    grupoVip: '', // [PREENCHER] link do grupo VIP do WhatsApp
    endereco: 'CLS 209, Asa Sul', // [PREENCHER] bloco e loja
    cidade: 'Brasília, DF',
    mapsQuery: 'CLS 209 Sul, Asa Sul, Brasília, DF',
    razao: 'Empajohn Empadaria Artesanal', // [PREENCHER] razão social
    cnpj: '00.000.000/0001-00', // [EXEMPLO] fictício
    entregaMinima: 30, // pedido mínimo do cardápio digital
    tempoEntrega: '20 a 30 minutos', // do cardápio digital
  },

  // dia da semana (0 = domingo) => [abre, fecha] em horas decimais
  horarios: {
    0: [[10, 15]],
    1: [[12, 20]],
    2: [[12, 20]],
    3: [[12, 20]],
    4: [[12, 20]],
    5: [[10, 17]],
    6: [],
  },
  horariosTexto: [
    ['Segunda a quinta', '12h às 20h'],
    ['Sexta', '10h às 17h'],
    ['Sábado', 'Fechado'],
    ['Domingo', '10h às 15h'],
  ],
  // linha da tabela de horários de cada dia da semana (para destacar o dia de hoje)
  linhaDoDia: ['Domingo', 'Segunda a quinta', 'Segunda a quinta', 'Segunda a quinta', 'Segunda a quinta', 'Sexta', 'Sábado'],

  bairros: [ // [EXEMPLO] confirmar a área de entrega com o cliente
    ['Asa Sul', true], ['Asa Norte', true], ['Sudoeste', true], ['Noroeste', true],
    ['Lago Sul', false], ['Cruzeiro', false],
  ],

  tamanhos: [
    { id: 'mini', nome: 'MiniJohn', peso: '200g', texto: 'A individual. Pra matar a vontade no meio da tarde.' },
    { id: 'empajohn', nome: 'Empajohn', peso: '700g', texto: 'O empadão que dá nome à casa. Pra dividir na mesa.' },
    { id: 'big', nome: 'BigJohn', peso: '1,5kg', texto: 'Pra festa, almoço de família e reunião que promete.' },
  ],

  categorias: [
    { id: 'empajohn', nome: 'Empajohn', titulo: 'Empajohn, o empadão de 700g' },
    { id: 'mini', nome: 'MiniJohn', titulo: 'MiniJohn, a de 200g' },
    { id: 'big', nome: 'BigJohn', titulo: 'BigJohn, o de 1,5kg' },
    { id: 'cafe', nome: 'Café', titulo: 'Café especial' },
    { id: 'bebida', nome: 'Bebidas', titulo: 'Bebidas geladas' },
  ],

  // tags: veg (vegetariano), doce, semporco (sem carne suína)
  // sabor: liga o mesmo recheio nos três tamanhos (o prato aberto troca de tamanho)
  // foto: arquivo no cardápio digital do cliente (files.menudino.com/.../items/images/large/<foto>.webp)
  itens: [
    { id: 'ej-frango-caipira', cat: 'empajohn', sabor: 'caipira', nome: 'Frango Caipira', peso: '700g', preco: 49, tags: ['semporco'],
      foto: '1e04916b-2280-41e0-9752-ca51d1ec0bfa_20260823124336',
      desc: 'Massa podre especial do John, recheada de frango desfiado com tempero à base de açafrão da terra, milho e cubos de linguicinha de frango defumada.' },
    { id: 'ej-frango-requeijao', cat: 'empajohn', sabor: 'frango-requeijao', nome: 'Frango com Requeijão', peso: '700g', preco: 49, tags: [], fav: true,
      foto: 'ec54a236-98fd-4b22-8ff3-7a4eb4623574_20260714232336',
      desc: 'Massa podre especial do John, recheada com frango cremoso e requeijão tipo Catupiry.' },
    { id: 'ej-carne-sol', cat: 'empajohn', sabor: 'carne-sol', nome: 'Carne de Sol com Nata', peso: '700g', preco: 60, tags: [],
      foto: 'cf8b49c6-5648-48ef-8128-36b6d6a03cf4_20260715030043',
      desc: 'Massa podre especial do John, recheada com carne de sol desfiada num molho à base de nata.' },
    { id: 'ej-carne-cerveja', cat: 'empajohn', sabor: 'carne-cerveja', nome: 'Carne na Cerveja', peso: '700g', preco: 60, tags: [], fav: true,
      foto: 'a1fa99c3-433d-4453-8abd-72f1a7be04c8_20260714232335',
      desc: 'Massa podre especial do John, recheada com carne cozida na cerveja preta e requeijão tipo Catupiry.' },
    { id: 'ej-funghi', cat: 'empajohn', sabor: 'funghi', nome: 'Funghi', peso: '700g', preco: 60, tags: [],
      foto: 'be8d29b8-d059-41e2-8a6a-f4d642a0ef13_20260715030043',
      desc: 'Massa podre especial do John, recheada com mix de cogumelos (shiitake e shimeji) cremoso, finalizado com cebolete.' },
    { id: 'ej-palmijohn', cat: 'empajohn', sabor: 'palmijohn', nome: 'PalmiJohn', peso: '700g', preco: 49, tags: ['veg'],
      foto: 'b7ec213b-5667-446a-97aa-967fba3d818d_20260714234040',
      desc: 'Massa podre especial do John, recheada com bobó de palmito. Produto vegetariano.' },
    { id: 'ej-caprese', cat: 'empajohn', sabor: 'caprese', nome: 'Caprese com Brócolis', peso: '700g', preco: 49, tags: [],
      foto: 'e8cc7067-ecbe-4e70-9909-90996e689727_20260714232335',
      desc: 'Massa podre especial do John, recheada com brócolis salteado no alho, creme de queijo e tomate cereja.' },
    { id: 'ej-johnnybrown', cat: 'empajohn', sabor: 'johnnybrown', nome: 'JohnnyBrown', peso: '700g', preco: 60, tags: ['doce'],
      foto: '3f948cd3-3d25-44bf-8132-781296f641d7_20260714234040',
      desc: 'Massa podre doce especial do John, recheada com brownie fudge meio amargo, coberta com caramelo e finalizada com flor de sal.' },

    { id: 'mj-frango-requeijao', cat: 'mini', sabor: 'frango-requeijao', nome: 'Frango com Requeijão', peso: '200g', preco: 16, tags: [],
      foto: 'a13344b9-e08b-4d85-8c0f-468b004723c2_20260823124338',
      desc: 'Massa podre especial do John, recheada com frango cremoso e requeijão tipo Catupiry.' },
    { id: 'mj-carne-sol', cat: 'mini', sabor: 'carne-sol', nome: 'Carne de Sol com Nata', peso: '200g', preco: 19, tags: [], fav: true,
      foto: '9a364725-2d53-4829-bbc0-4135ba6efd0f_20260823124338',
      desc: 'Massa podre especial do John, recheada com carne de sol desfiada num molho à base de nata.' },
    { id: 'mj-carne-cerveja', cat: 'mini', sabor: 'carne-cerveja', nome: 'Carne na Cerveja', peso: '200g', preco: 19, tags: [],
      foto: 'cf770406-0240-4387-9cdb-35c1ea54e231_20260823124338',
      desc: 'Massa podre especial do John, recheada com carne cozida na cerveja preta e requeijão tipo Catupiry.' },
    { id: 'mj-caipira', cat: 'mini', sabor: 'caipira', nome: 'Caipira', peso: '200g', preco: 16, tags: ['semporco'], fav: true,
      foto: 'c38cd9e1-4c7e-4b88-812f-c556a79ed01d_20260823124337',
      desc: 'Massa podre especial do John, recheada de frango desfiado com tempero à base de açafrão da terra, milho e cubos de linguicinha de frango defumada.' },
    { id: 'mj-palmijohn', cat: 'mini', sabor: 'palmijohn', nome: 'PalmiJohn', peso: '200g', preco: 16, tags: ['veg'],
      foto: '7ca751db-0d9b-4dc5-996d-85d2f699061a_20260823124339',
      desc: 'Massa podre especial do John, recheada com bobó de palmito. Produto vegetariano.' },
    { id: 'mj-caprese', cat: 'mini', sabor: 'caprese', nome: 'Caprese com Brócolis', peso: '200g', preco: 16, tags: [],
      foto: '1a85d3b3-d35a-4a29-82ca-4276696530ee_20260823124338',
      desc: 'Massa podre especial do John, recheada com brócolis salteado no alho, creme de queijo e tomate cereja.' },
    { id: 'mj-funghi', cat: 'mini', sabor: 'funghi', nome: 'Funghi', peso: '200g', preco: 19, tags: [],
      foto: 'aa571692-8c2c-4861-847c-ffe614eb7d8f_20260823124339',
      desc: 'Massa podre especial do John, recheada com mix de cogumelos (shiitake e shimeji) cremoso, finalizado com cebolete.' },
    { id: 'mj-cheesecake', cat: 'mini', sabor: 'cheesecake', nome: 'Cheesecake', peso: '200g', preco: 16, tags: ['doce'],
      foto: 'c595b5c8-9bd9-4833-9603-5d1635470f0b_20260823124338',
      desc: 'A massa podre especial do John em versão doce e crocante, base de um recheio ultra cremoso, leve e aveludado de cream cheese. Finalizado com uma generosa calda artesanal da sua escolha.' },
    { id: 'mj-johnnybrown', cat: 'mini', sabor: 'johnnybrown', nome: 'JohnnyBrown', peso: '200g', preco: 19, tags: ['doce'],
      foto: '1cba8071-02d5-457f-af07-5e86f7d2b47f_20260823124339',
      desc: 'Massa podre especial do John, recheada com brownie fudge meio amargo, coberta com caramelo e finalizada com flor de sal.' },

    { id: 'bj-frango-requeijao', cat: 'big', sabor: 'frango-requeijao', nome: 'Frango com Requeijão', peso: '1,5kg', preco: 100, tags: [],
      foto: 'e14c8503-1271-4bc3-980c-9a28967eccb0_20260715031648',
      desc: 'Massa podre especial do John, recheada com frango cremoso e requeijão tipo Catupiry.' },
    { id: 'bj-carne-cerveja', cat: 'big', sabor: 'carne-cerveja', nome: 'Carne na Cerveja', peso: '1,5kg', preco: 125, tags: [],
      foto: 'd943ee74-2041-44e2-a470-f8fad5ecf04e_20260715031648',
      desc: 'Massa podre especial do John, recheada com carne cozida na cerveja preta e requeijão tipo Catupiry.' },
    { id: 'bj-caipira', cat: 'big', sabor: 'caipira', nome: 'Caipira', peso: '1,5kg', preco: 100, tags: ['semporco'],
      foto: 'c30f4026-9b7a-4df8-bfd4-804b46b8cba7_20260715031648',
      desc: 'Massa podre especial do John, recheada de frango desfiado com tempero à base de açafrão da terra, milho e cubos de linguicinha de frango defumada.' },

    { id: 'cafe-especial', cat: 'cafe', nome: 'Café Especial', peso: '250g', preco: 50, tags: [],
      foto: '165e91a0-19cb-4f80-9d95-002ae9acb18c_20260715032219',
      desc: 'Café especial em pacote de 250g, pra levar o cheirinho da Empajohn pra casa.' }, // [EXEMPLO] descrição

    { id: 'agua-gas', cat: 'bebida', nome: 'Água com Gás', preco: 5, tags: [],
      foto: 'ee65486a-1612-4364-b4b0-47516d9e3372_20260823124959', desc: 'Gelada.' },
    { id: 'coca', cat: 'bebida', nome: 'Coca-Cola', peso: '350ml', preco: 7, tags: [],
      foto: '2d177ca0-30e8-4a2c-a11d-98018253076d_20260714232337', desc: 'Lata de 350ml, gelada.' },
    { id: 'coca-zero', cat: 'bebida', nome: 'Coca-Cola Zero', peso: '350ml', preco: 7, tags: [],
      lata: ['#1B1B1B', '#E4002B'], desc: 'Lata de 350ml, gelada.' },
    { id: 'guarana', cat: 'bebida', nome: 'Guaraná Antarctica', peso: '350ml', preco: 7, tags: [],
      foto: '3b744e60-ad75-4dba-9d34-a74e919a7fd4_20260714232337', desc: 'Lata de 350ml, gelada.' },
    { id: 'guarana-zero', cat: 'bebida', nome: 'Guaraná Antarctica Zero', peso: '350ml', preco: 7, tags: [],
      lata: ['#0B5C2E', '#F2F2F2'], desc: 'Lata de 350ml, gelada.' },
  ],

  // oito recheios da roleta "Gira a empada" (tamanho Empajohn)
  roleta: ['ej-frango-requeijao', 'ej-carne-cerveja', 'ej-frango-caipira', 'ej-carne-sol', 'ej-funghi', 'ej-palmijohn', 'ej-caprese', 'ej-johnnybrown'],
  rotulosRoleta: ['Frango', 'Cerveja', 'Caipira', 'Carne Sol', 'Funghi', 'Palmito', 'Caprese', 'Brownie'],

  ocasioes: ['Aniversário', 'Almoço de família', 'Reunião', 'Presente'],

  // [EXEMPLO] quem faz: funções da cozinha; nomes e fotos reais entram quando o cliente mandar
  equipe: [
    { funcao: 'Massa', titulo: 'Quem abre a massa', texto: 'A massa podre do John é feita na casa, aberta na mão e assada até a borda ficar dourada e quebradiça.' },
    { funcao: 'Recheio', titulo: 'Quem cuida dos recheios', texto: 'Frango desfiado, carne na cerveja preta, carne de sol na nata, bobó de palmito. Recheio generoso e cremoso, do jeito que o John gosta.' },
    { funcao: 'Balcão', titulo: 'Quem te atende', texto: 'Na loja da CLS 209 Sul ou pelo WhatsApp, a turma separa seu pedido, embala com cuidado e manda pra você.' },
  ],

  // [EXEMPLO] trocar pelas avaliações reais (Google ou Instagram) antes de publicar
  depoimentos: [
    { nome: 'Cliente da Asa Sul', texto: 'A Carne na Cerveja é absurda. A massa desmancha e o recheio vem até a borda.', item: 'ej-carne-cerveja' },
    { nome: 'Cliente do Sudoeste', texto: 'Levei uma BigJohn pro aniversário da minha mãe e não sobrou nem farelo.', item: 'bj-frango-requeijao' },
    { nome: 'Cliente da Asa Norte', texto: 'Passo na 209 toda semana pra pegar uma MiniJohn de Caipira. Virou ritual.', item: 'mj-caipira' },
  ],

  faq: [ // [EXEMPLO] confirmar as respostas com o cliente
    ['Vocês entregam?', 'Sim. Pelo WhatsApp a gente confere seu endereço, a taxa e o tempo de entrega. O pedido mínimo para entrega é de R$ 30.'],
    ['Posso encomendar para uma data?', 'Pode e deve, principalmente a BigJohn. Escolha o dia e o horário na página Encomenda e confirme pelo WhatsApp.'],
    ['Qual tamanho eu peço?', 'A MiniJohn (200g) é individual. A Empajohn (700g) é pra dividir na mesa. A BigJohn (1,5kg) é pra festa e família grande.'],
    ['Tem opção vegetariana?', 'Tem. A PalmiJohn, de bobó de palmito, é vegetariana. Para outras restrições, pergunte pelo WhatsApp antes de pedir.'],
    ['Tem empada doce?', 'Tem a JohnnyBrown, de brownie com caramelo e flor de sal, e a MiniJohn de Cheesecake com calda artesanal.'],
    ['Quais as formas de pagamento?', 'Pix, cartão de crédito ou débito e dinheiro. Na entrega, avise no pedido se precisa de troco.'],
  ],

  pagamento: ['Pix', 'Cartão de crédito', 'Cartão de débito', 'Dinheiro'], // [PREENCHER] confirmar

  politicas: [ // [EXEMPLO] confirmar com o cliente
    ['Encomendas', 'Encomendas de BigJohn e pedidos grandes pedem pelo menos 24 horas de antecedência. A encomenda fica confirmada depois da resposta da loja no WhatsApp.'],
    ['Atraso na retirada', 'Seu pedido fica separado até o fim do expediente do dia marcado. Se precisar mudar o horário, avise pelo WhatsApp.'],
    ['Cancelamento e remarcação', 'Dá para cancelar ou remarcar sem custo até 12 horas antes da retirada. Depois disso a empada já está no forno e o valor não é devolvido.'],
    ['Garantia', 'Se algo chegar diferente do pedido, mande uma foto pelo WhatsApp no mesmo dia que a gente resolve.'],
  ],
};
