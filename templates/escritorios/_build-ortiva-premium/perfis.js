// Textos que mudam conforme os ramos ligados no content.js.
// Perfil "contabil": contabilidade e/ou consultoria (a Ortiva de sempre).
// Perfil "advocacia": só advocacia, com a marca de sociedade de advogados e as regras da OAB
// (Provimento 205/2021 e Código de Ética): sem valores, sem promessa de resultado, sem depoimentos de clientes.
// Cada texto recebe x = { M, n: { frentes, pessoas }, num(n, fem), qt(n, fem, singular, plural), cap(s), temSim }.

const contabil = (x) => ({
  termos: { frente: 'frente', frentes: 'frentes', pessoa: 'contador', pessoas: 'contadores', Pessoa: 'Contador' },
  waOla: `Olá! Vim pelo site da ${x.M.completo}.`,
  waFlutua: `Olá! Vim pelo site da ${x.M.completo} e gostaria de conversar com um contador.`,
  waProf: `Olá! Vim pelo site da ${x.M.completo} e quero saber com qual contador devo falar.`,
  capaApoio: `${x.M.descritor} em ${x.M.cidade} desde ${x.M.desde}`,
  capaSub: `Contabilidade consultiva, fiscal, folha e financeiro para empresas que querem entender os próprios números. No ${x.M.bairro} ou por vídeo, em todo o Brasil.`,
  capaLegenda: ['Rotina em dia', 'Fechamento até o dia 20. Decisão com calma.'],
  capaAside: null, // usa a agenda fiscal ao vivo
  frentesTit: `${x.cap(x.qt(x.n.frentes, true, 'frente', 'frentes'))}, <em>uma contabilidade só.</em>`,
  frentesTxt: 'Cada frente tem um contador responsável, com registro no CRC-PR. Role para passar por elas.',
  visaoTit: 'Crescer pede números claros, <em>não complicados.</em>',
  visaoTxt: 'Acreditamos numa contabilidade presente, que explica antes de entregar e avisa antes do prazo. O dono da empresa não precisa virar contador: precisa entender o suficiente para decidir.',
  painel: true,
  comoTit: 'Do primeiro contato à rotina do mês, <em>tudo no prumo.</em>',
  comoTxt: 'Você sabe o que acontece em cada etapa, quem cuida de cada frente e quando recebe cada entrega.',
  eqTit: 'Quem cuida <em>dos seus números.</em>',
  eqTxt: `${x.cap(x.qt(x.n.pessoas, false, 'contador', 'contadores'))}, cada um responsável por uma frente, com registro no CRC-PR e agenda própria.`,
  depoTit: 'O que os clientes dizem <em>do jeito de trabalhar.</em>',
  chTit: 'Conteúdos <em>para decidir melhor.</em>',
  chTxt: 'Reforma tributária, folha, imposto de renda e caixa explicados pela equipe, em linguagem simples.',
  finalTit: 'A próxima boa decisão da sua empresa <em>começa com uma pergunta.</em>',
  contatoTit: 'Conte o momento da empresa. <em>A gente responde em 1 dia útil.</em>',
  contatoTxt: 'Diga o assunto e o melhor canal. Documentos e números ficam para a conversa e para o portal, protegidos pelo sigilo profissional.',
  urgente: '<b>Guia vencendo hoje?</b> Ligue ou mande "prazo" no WhatsApp. O formulário não é o canal para urgências.',
  msgExemplo: 'Ex.: quero trocar de contador e revisar o regime para 2027',
  artAviso: 'Conteúdo informativo, com as regras vigentes na data de publicação. Não substitui a orientação de um contador para o seu caso.',
  rodFrase: 'Contabilidade consultiva para empresas e pessoas que querem decidir com os números na mão.',
  rodAviso: `Site informativo, conforme o Código de Ética Profissional do Contador (NBC PG 01). Não divulga valores de honorários e não promete resultados.${x.temSim ? ' Simulações são estimativas e não substituem o diagnóstico.' : ''}`,
  escCapa: ['Pequeno o bastante', '<em>para conhecer cada cliente.</em>'],
  escSub: `Contabilidade consultiva no ${x.M.bairro}, em ${x.M.cidade}, desde ${x.M.desde}. ${x.cap(x.qt(x.n.pessoas, false, 'contador', 'contadores'))}, ${x.qt(x.n.frentes, true, 'frente', 'frentes')} e um jeito de trabalhar: explicar antes de entregar.`,
  fraseMarca: 'Ortiva vem de orto, que quer dizer reto. Nosso desenho é o prumo, o fio com um peso na ponta que mostra se uma parede está reta. É o que fazemos com os números da sua empresa: mostrar com clareza se está tudo alinhado, antes que algo entorte.',
  sobre: [
    `A ${x.M.completo} nasceu em ${x.M.desde}, no ${x.M.bairro}, quando Laura Tavares deixou a auditoria para atender empresas pequenas e médias de perto. Hoje somos ${x.qt(x.n.pessoas, false, 'contador', 'contadores')} e uma equipe de apoio.`,
    'Atendemos empresas do Simples, do Lucro Presumido e do Lucro Real, e pessoas físicas. Cada cliente tem um contador de referência por frente e um calendário de entregas no portal.',
    'O registro da organização contábil é no CRC-PR, e cada profissional assina com o próprio registro.',
  ],
  valores: [
    ['Clareza', 'Relatório que se lê, reunião que explica e resposta com nome de quem respondeu.'],
    ['Antecedência', 'Guias com 5 dias de folga, avisos antes do prazo e calendário do mês sempre à vista.'],
    ['Sobriedade', 'Sem promessa de economia, sem atalho fiscal. Planejamento dentro da lei, com premissas por escrito.'],
  ],
  cwbTxt: 'Portal do cliente, assinatura eletrônica e reuniões por vídeo: a mesma rotina e o mesmo contador de referência para quem está longe.',
  instaTxt: 'Glossário contábil, datas do mês e bastidores do fechamento.',
  profCapa: [`${x.cap(x.qt(x.n.pessoas, false, 'contador', 'contadores'))}.`, '<em>Um responsável por frente.</em>'],
  profSub: 'Todos com registro ativo no CRC-PR. Passe pelos nomes para ver quem é e clique para ler o perfil.',
  servCapa: [`${x.cap(x.qt(x.n.frentes, true, 'frente', 'frentes'))}.`, '<em>Escolha por onde começar.</em>'],
  servSub: 'O que inclui cada serviço, para quem é e em quanto tempo fica pronto. Honorários sempre em proposta por escrito, depois do diagnóstico.',
  honorarios: 'Proposta por escrito após o diagnóstico',
  condNota: 'O site não divulga valores de honorários, em respeito às normas do Conselho Federal de Contabilidade.',
  agTit: 'Marque a conversa <em>com o contador da frente.</em>',
  agSigilo: 'Não envie documentos nem números da empresa aqui. O contador vê tudo na conversa, sob sigilo profissional.',
  blogCapa: ['Números explicados', '<em>em linguagem simples.</em>'],
  blogSub: 'Reforma tributária, Simples Nacional, folha, imposto de renda e caixa. Textos da equipe, com a data e as regras vigentes quando foram escritos.',
  newsTxt: 'Prazos do mês seguinte e mudanças na legislação explicadas pela equipe. Sem ofertas de serviço.',
  titulo: `${x.M.completo} | ${x.M.descritor} em ${x.M.cidade}`,
  desc: `${x.M.completo}: contabilidade consultiva, fiscal, departamento pessoal, BPO financeiro e imposto de renda em ${x.M.cidade}, ${x.M.uf}, e por vídeo.`,
  descProf: `Os contadores da ${x.M.completo}, com registro no CRC-PR, frentes de atuação e agenda.`,
  descServ: `Serviços por frente${x.temSim ? ', simulador de enquadramento tributário' : ''}, agendamento de conversa e dúvidas frequentes.`,
  descBlog: `Reforma tributária, Simples Nacional, folha e imposto de renda explicados pela equipe da ${x.M.completo}.`,
  legais: {
    servico: `
    <p>Estes termos resumem como a ${x.M.razao} presta serviços contábeis. O que vale para cada cliente é o contrato de prestação de serviços assinado, que prevalece sobre este resumo.</p>
    <h3>Contratação</h3><p>O serviço começa depois do diagnóstico, da proposta por escrito e do contrato assinado pelas duas partes. O contrato descreve o escopo, os prazos, os honorários e seu reajuste, e o contador responsável por cada frente, com o registro no CRC.</p>
    <h3>Responsabilidade técnica</h3><p>O escritório executa os serviços com técnica e zelo, conforme as Normas Brasileiras de Contabilidade. O valor dos tributos depende da lei, das informações e dos documentos do cliente: nenhuma simulação ou estudo é garantia de economia.</p>
    <h3>Documentos e prazos</h3><p>O cliente envia os documentos do mês até o dia 5, pelo portal. Documentos fora do prazo podem mudar a data das entregas, e o escritório avisa por escrito o que muda. Multas causadas por atraso do cliente ficam com o cliente; por falha do escritório, com o escritório.</p>
    <h3>Comunicação</h3><p>Guias, relatórios e avisos são enviados pelo portal e pelos canais combinados no contrato.</p>
    <h3>Sigilo</h3><p>O escritório guarda sigilo sobre tudo o que souber em razão do trabalho, conforme o Código de Ética Profissional do Contador (NBC PG 01) e a LGPD.</p>
    <h3>Encerramento</h3><p>Qualquer das partes pode encerrar o contrato com o aviso prévio previsto nele. O escritório entrega a documentação e as informações necessárias ao novo responsável.</p>`,
    usoAbre: `Ao usar este site, você concorda com estes termos. O site da ${x.M.completo} tem caráter informativo e segue o Código de Ética Profissional do Contador.`,
    usoConteudo: 'Os conteúdos explicam temas contábeis e tributários de forma geral e não substituem a orientação para o seu caso. As regras mudam com frequência: confira a data de cada texto.',
    sigilo: 'o sigilo profissional do contador',
    guarda: 'Dados de clientes são guardados pelo tempo exigido pela lei fiscal e trabalhista.',
  },
});

const advocacia = (x) => ({
  termos: { frente: 'área', frentes: 'áreas', pessoa: 'advogado', pessoas: 'advogados', Pessoa: 'Advogado' },
  waOla: `Olá! Vim pelo site do ${x.M.completo}.`,
  waFlutua: `Olá! Vim pelo site do ${x.M.completo} e gostaria de marcar uma conversa.`,
  waProf: `Olá! Vim pelo site do ${x.M.completo} e quero saber com qual advogado devo falar.`,
  capaApoio: `Advocacia empresarial em ${x.M.cidade} desde ${x.M.desde}`,
  capaSub: `Direito tributário, societário e trabalhista para empresas que querem decidir com informação clara. No ${x.M.bairro} ou por vídeo, em todo o Brasil.`,
  capaLegenda: ['Primeira reunião', 'Análise com calma. Proposta por escrito.'],
  capaAside: {
    cab: 'Como começa',
    itens: [['Conversa inicial', '30 min'], ['Análise dos documentos', 'até 5 dias úteis'], ['Proposta por escrito', 'antes de assinar']],
    nota: 'Sem promessa de resultado. Honorários só em proposta por escrito.',
  },
  frentesTit: `${x.cap(x.qt(x.n.frentes, true, 'área', 'áreas'))}, <em>um escritório só.</em>`,
  frentesTxt: 'Cada área tem um advogado responsável, com inscrição na OAB/PR. Role para passar por elas.',
  visaoTit: 'Decidir bem pede direito claro, <em>não complicado.</em>',
  visaoTxt: 'Acreditamos numa advocacia presente, que explica antes de agir e avisa antes do prazo. O dono da empresa não precisa virar advogado: precisa entender o suficiente para decidir.',
  painel: false,
  comoTit: 'Da primeira conversa ao acompanhamento, <em>tudo no prumo.</em>',
  comoTxt: 'Você sabe o que acontece em cada etapa, quem cuida do seu assunto e quando recebe notícia.',
  eqTit: 'Quem cuida <em>do seu assunto.</em>',
  eqTxt: `${x.cap(x.qt(x.n.pessoas, false, 'advogado', 'advogados'))}, cada um responsável por uma área, com inscrição na OAB/PR e agenda própria.`,
  depoTit: '',
  chTit: 'Conteúdos <em>para decidir melhor.</em>',
  chTxt: 'Autuações, contratos, sócios e relações de trabalho explicados pela equipe, em linguagem simples.',
  finalTit: 'Uma boa decisão jurídica <em>começa com uma pergunta.</em>',
  contatoTit: 'Conte o assunto em poucas linhas. <em>A gente responde em 1 dia útil.</em>',
  contatoTxt: 'Diga o tema e o melhor canal. Documentos e detalhes ficam para a reunião, protegidos pelo sigilo profissional.',
  urgente: '<b>Prazo correndo?</b> Se recebeu uma intimação ou um auto de infração com prazo curto, ligue. O formulário não é o canal para urgências.',
  msgExemplo: 'Ex.: recebemos um auto de infração do estado e queremos entender o prazo',
  artAviso: 'Conteúdo informativo, com as regras vigentes na data de publicação. Não substitui a orientação de um advogado para o seu caso.',
  rodFrase: 'Advocacia empresarial para quem quer decidir com o direito explicado.',
  rodAviso: 'Site informativo, conforme o Código de Ética e Disciplina da OAB e o Provimento 205/2021. Não divulga valores de honorários, não promete resultados e não oferece serviços a quem não os procurou.',
  escCapa: ['Pequeno o bastante', '<em>para conhecer cada cliente.</em>'],
  escSub: `Advocacia empresarial no ${x.M.bairro}, em ${x.M.cidade}, desde ${x.M.desde}. ${x.cap(x.qt(x.n.pessoas, false, 'advogado', 'advogados'))}, ${x.qt(x.n.frentes, true, 'área', 'áreas')} e um jeito de trabalhar: explicar antes de agir.`,
  fraseMarca: 'Nosso desenho é o prumo, o fio com um peso na ponta que mostra se uma parede está reta. É o que buscamos em cada contrato e em cada defesa: mostrar com clareza onde a empresa está, antes que algo entorte.',
  sobre: [
    `O ${x.M.completo} nasceu em ${x.M.desde}, no ${x.M.bairro}, quando Carolina Brandt deixou o jurídico de uma indústria para atender empresas pequenas e médias de perto. Hoje somos ${x.qt(x.n.pessoas, false, 'advogado', 'advogados')} e uma equipe de apoio.`,
    'Atendemos empresas e seus sócios em direito tributário, societário e trabalhista. Cada cliente tem um advogado de referência e recebe notícia de cada etapa por escrito.',
    'A sociedade é registrada na OAB/PR, e cada advogado atua com a própria inscrição, que pode ser conferida no Cadastro Nacional dos Advogados.',
  ],
  valores: [
    ['Clareza', 'Parecer que se lê, reunião que explica e resposta com o nome de quem respondeu.'],
    ['Antecedência', 'Prazos acompanhados com folga e aviso antes de cada etapa importante.'],
    ['Sobriedade', 'Sem promessa de resultado. Chances e riscos explicados por escrito.'],
  ],
  cwbTxt: 'Assinatura eletrônica, processo eletrônico e reuniões por vídeo: o mesmo advogado de referência para quem está longe.',
  instaTxt: 'Direito explicado em poucas linhas, datas importantes e bastidores do escritório.',
  profCapa: [`${x.cap(x.qt(x.n.pessoas, false, 'advogado', 'advogados'))}.`, '<em>Um responsável por área.</em>'],
  profSub: 'Todos com inscrição ativa na OAB/PR, que pode ser conferida no Cadastro Nacional dos Advogados. Passe pelos nomes e clique para ler o perfil.',
  servCapa: [`${x.cap(x.qt(x.n.frentes, true, 'área', 'áreas'))}.`, '<em>Escolha por onde começar.</em>'],
  servSub: 'O que inclui cada serviço, para quem é e em quanto tempo anda. Honorários sempre em proposta por escrito, depois da primeira análise.',
  honorarios: 'Proposta por escrito após a primeira análise',
  condNota: 'O site não divulga valores de honorários, conforme o Código de Ética e Disciplina da OAB.',
  agTit: 'Marque a conversa <em>com o advogado da área.</em>',
  agSigilo: 'Não envie documentos nem detalhes do caso aqui. O advogado vê tudo na reunião, sob sigilo profissional.',
  blogCapa: ['Direito explicado', '<em>em linguagem simples.</em>'],
  blogSub: 'Autuações, contratos, sócios e relações de trabalho. Textos da equipe, com a data e as regras vigentes quando foram escritos.',
  newsTxt: 'Mudanças na legislação e nos tribunais explicadas pela equipe. Sem ofertas de serviço.',
  titulo: `${x.M.completo} | Advocacia empresarial em ${x.M.cidade}`,
  desc: `${x.M.completo}: direito tributário, societário e trabalhista para empresas em ${x.M.cidade}, ${x.M.uf}, e por vídeo.`,
  descProf: `Os advogados do ${x.M.completo}, com inscrição na OAB/PR, áreas de atuação e agenda.`,
  descServ: 'Áreas de atuação e serviços, agendamento de conversa e dúvidas frequentes.',
  descBlog: `Autuações, contratos e relações de trabalho explicados pela equipe do ${x.M.completo}.`,
  legais: {
    servico: `
    <p>Estes termos resumem como o ${x.M.razao} presta serviços advocatícios. O que vale para cada cliente é o contrato de honorários assinado, que prevalece sobre este resumo.</p>
    <h3>Contratação</h3><p>O trabalho começa depois da primeira análise, da proposta por escrito e do contrato de honorários assinado pelas duas partes. O contrato descreve o escopo, os honorários e o advogado responsável, com a inscrição na OAB.</p>
    <h3>Obrigação de meio</h3><p>A advocacia é obrigação de meio: o escritório atua com técnica e zelo, mas o resultado depende das provas, da lei e da decisão de terceiros. Nenhum parecer é garantia de resultado.</p>
    <h3>Documentos e prazos</h3><p>O cliente entrega os documentos pedidos dentro do prazo combinado. Prazos processuais são acompanhados pelo escritório, que avisa por escrito o que depende do cliente.</p>
    <h3>Comunicação</h3><p>Andamentos, peças e avisos são enviados pelos canais combinados no contrato.</p>
    <h3>Sigilo</h3><p>O escritório guarda sigilo sobre tudo o que souber em razão do trabalho, conforme o Estatuto da Advocacia, o Código de Ética e Disciplina da OAB e a LGPD.</p>
    <h3>Encerramento</h3><p>O cliente pode revogar o mandato e o advogado pode renunciar a ele, nas formas da lei. Os documentos do cliente são devolvidos ao fim do trabalho.</p>`,
    usoAbre: `Ao usar este site, você concorda com estes termos. O site do ${x.M.completo} tem caráter informativo e segue o Código de Ética e Disciplina da OAB e o Provimento 205/2021.`,
    usoConteudo: 'Os conteúdos explicam temas jurídicos de forma geral e não substituem a orientação para o seu caso. As regras e a jurisprudência mudam: confira a data de cada texto.',
    sigilo: 'o sigilo profissional do advogado',
    guarda: 'Dados de clientes são guardados pelo tempo exigido pela lei e pelos prazos de responsabilidade profissional.',
  },
  // listas próprias do perfil jurídico
  numeros: [
    { valor: x.M.desde, texto: 'ano de fundação, no Batel', ano: true },
    { valor: x.n.pessoas, texto: 'advogados com inscrição na OAB/PR' },
    { valor: x.n.frentes, texto: 'áreas de atuação, um advogado responsável por área' },
    { valor: 1, texto: 'dia útil para responder a qualquer pedido' },
  ],
  atendimento: [
    { titulo: 'Conversa inicial', texto: 'Você conta o assunto em linhas gerais e diz o que espera.', nota: '30 min, por vídeo ou no escritório' },
    { titulo: 'Primeira análise', texto: 'O advogado da área lê os documentos e estuda os caminhos possíveis.', nota: 'Até 5 dias úteis' },
    { titulo: 'Proposta por escrito', texto: 'Escopo, etapas, riscos e honorários no papel, antes de qualquer assinatura.', nota: 'Contrato de honorários' },
    { titulo: 'Trabalho', texto: 'Peças, reuniões e negociações conduzidas pelo advogado responsável.', nota: 'Prazos acompanhados pela equipe' },
    { titulo: 'Acompanhamento', texto: 'Notícia de cada andamento relevante, com a explicação do que muda para você.', nota: 'Por escrito, nos canais combinados' },
  ],
  compromissos: [
    { titulo: 'Sem promessa de resultado', texto: 'O resultado depende de provas, da lei e da decisão de terceiros. Explicamos chances e riscos, nunca garantias.' },
    { titulo: 'Sigilo profissional', texto: 'Tudo o que você conta é protegido pelo sigilo do Estatuto da Advocacia, mesmo que você não nos contrate.' },
    { titulo: 'Honorários por escrito', texto: 'Proposta e contrato antes do início, sem cobrança surpresa e sem valores divulgados fora da reunião.' },
  ],
  condicoes: {
    reuniao: 'Primeira conversa de 30 min, no Batel ou por videochamada.',
    retorno: 'Resposta em até 1 dia útil por WhatsApp, e-mail ou telefone.',
    honorarios: 'Honorários em proposta por escrito, depois da primeira análise, considerando a complexidade e o tempo de cada assunto.',
    remarcar: 'Remarque ou cancele a reunião com 24 horas de antecedência, pelo WhatsApp.',
  },
  politicas: [
    { id: 'atendimento', titulo: 'Atendimento', itens: [
      'Cada cliente tem um advogado de referência, com nome e inscrição na OAB informados no contrato.',
      'Canais: WhatsApp, e-mail, telefone e reunião presencial ou por vídeo.',
      'Resposta em até 1 dia útil. Assuntos com prazo processual curto recebem prioridade.',
      'Não enviamos mensagens oferecendo serviços a quem não nos procurou.',
    ] },
    { id: 'honorarios', titulo: 'Honorários', itens: [
      'Os honorários são definidos em proposta por escrito, depois da primeira análise, e formalizados em contrato de honorários.',
      'O valor considera a complexidade, o tempo previsto e a tabela de honorários da OAB/PR como referência.',
      'Custas, perícias e despesas do processo são informadas antes e pagas pelo cliente.',
      'O site não divulga valores, conforme o Código de Ética e Disciplina da OAB.',
    ] },
    { id: 'confidencialidade', titulo: 'Confidencialidade', itens: [
      'Tudo o que o escritório souber em razão do trabalho é sigiloso, conforme o Estatuto da Advocacia e o Código de Ética.',
      'Documentos ficam em pastas com acesso restrito à equipe do seu assunto.',
      'Dados pessoais são tratados conforme a LGPD. Assinamos termo de confidencialidade adicional quando o cliente pede.',
      'Não envie documentos pelos formulários do site: use a reunião ou o canal combinado.',
    ] },
    { id: 'agendamento', titulo: 'Agendamento e cancelamento', itens: [
      'Reuniões marcadas pelo site são confirmadas pela equipe em até 1 dia útil.',
      'Remarcação ou cancelamento com 24 horas de antecedência, sem custo.',
      'Tolerância de 15 minutos para atraso; depois disso a reunião é remarcada.',
      'Videochamadas recebem o link no WhatsApp ou no e-mail na véspera.',
    ] },
    { id: 'prazos', titulo: 'Prazos', destaque: true, itens: [
      'Prazos processuais e administrativos são o ponto mais sensível do trabalho: avise o escritório assim que receber qualquer intimação.',
      'Documentos pedidos pelo advogado têm data combinada por escrito. Se algo atrasar, o escritório explica o que muda.',
      'Conflito de interesses é verificado antes de aceitar cada assunto. Se houver conflito, o escritório recusa e explica o motivo.',
    ] },
  ],
  faq: [
    ['Vocês atendem empresas fora de Curitiba?', 'Sim. Com processo eletrônico, assinatura digital e reuniões por vídeo, atendemos empresas de todo o Brasil. A sociedade é registrada na OAB/PR.'],
    ['Quanto custam os honorários?', 'Depende da complexidade e do tempo de cada assunto. Os honorários vêm em proposta por escrito depois da primeira análise. O site não divulga valores, como pede o Código de Ética da OAB.'],
    ['Vocês garantem o resultado?', 'Não. A advocacia é obrigação de meio: explicamos chances e riscos por escrito, mas o resultado depende das provas, da lei e de quem decide.'],
    ['Posso conferir a inscrição dos advogados?', 'Sim. Cada advogado informa o número da inscrição na OAB/PR, e você pode conferir no Cadastro Nacional dos Advogados, no site da OAB.'],
    ['Como é a primeira conversa?', 'São 30 minutos, no Batel ou por vídeo, para entender o assunto e explicar como o escritório trabalha. Se fizer sentido seguir, a análise e o trabalho entram na proposta por escrito.'],
    ['Vocês trabalham junto com o meu contador?', 'Sim, quando o assunto pede. Muitas decisões tributárias e societárias precisam do contador e do advogado juntos, cada um na sua função.'],
    ['Recebi uma intimação. E agora?', 'Não espere: ligue ou mande mensagem com a data em que recebeu. Prazos processuais correm mesmo antes da primeira reunião.'],
  ],
  depoimentos: { mostrar: false, aviso: '', itens: [] }, // depoimentos de clientes ficam fora na advocacia (sigilo e Provimento 205/2021)
  carrossel: [
    { foto: 'noite-laptop', legenda: 'Fim de tarde de estudo de um caso, no Batel' },
    { foto: 'sala-reuniao', legenda: 'Sala de reuniões, onde acontecem as conversas iniciais' },
    { foto: 'reuniao-mesa', legenda: 'Reunião com os sócios de um cliente' },
    { foto: 'salao-aberto', legenda: 'A equipe trabalha em mesas compartilhadas por área' },
    { foto: 'sala-arquivo', legenda: 'Arquivo físico, para o que ainda chega em papel' },
  ],
  galeria: [
    { foto: 'noite-laptop', cat: 'Equipe', legenda: 'Estudo de caso' },
    { foto: 'sala-reuniao', cat: 'Escritório', legenda: 'Sala de reuniões' },
    { foto: 'salao-aberto', cat: 'Escritório', legenda: 'Área de trabalho' },
    { foto: 'sala-arquivo', cat: 'Escritório', legenda: 'Arquivo' },
    { foto: 'equipe-risos', cat: 'Equipe', legenda: 'Equipe no dia a dia' },
    { foto: 'reuniao-quadro', cat: 'Equipe', legenda: 'Planejamento da semana' },
    { foto: 'reuniao-janela', cat: 'Atendimento', legenda: 'Conversa inicial' },
    { foto: 'reuniao-mesa', cat: 'Atendimento', legenda: 'Reunião com os sócios' },
    { foto: 'assinatura', cat: 'Atendimento', legenda: 'Assinatura do contrato' },
    { foto: 'jardim-botanico', cat: 'Curitiba', legenda: 'Jardim Botânico de Curitiba' },
    { foto: 'predio-curvo', cat: 'Curitiba', legenda: 'Arquitetura do Batel' },
  ],
  instagram: [
    { foto: 'calculadora-oculos', texto: 'O que é um auto de infração?' },
    { foto: 'equipe-risos', texto: 'Bastidores do escritório' },
    { foto: 'assinatura', texto: 'Acordo de sócios em 5 pontos' },
    { foto: 'reuniao-quadro', texto: 'Banco de horas: o que diz a lei' },
    { foto: 'jardim-botanico', texto: 'Curitiba, 8h30 de segunda' },
    { foto: 'anotacoes', texto: 'Checklist antes de assinar um contrato' },
  ],
});

module.exports = { contabil, advocacia };
