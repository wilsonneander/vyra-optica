# Escritórios

Categoria dos escritórios de profissionais com conselho de classe: advocacia (OAB), contabilidade (CRC) e consultoria e planejamento (CRC e CRA). Aberta em 2026-11-27 com o primeiro modelo de advocacia; o primeiro de contabilidade veio no mesmo dia.

- **Ortiva Premium**: Ortiva Contabilidade (marca de demonstração), em Curitiba. Premium de 5 páginas: início, o escritório, profissionais, serviços (com simulador de regime e agendamento) e conteúdos. Referência enviada pelo cliente (site Nexo feito no Figma Make: tinta verde-petróleo, lima elétrica, títulos enormes, painel financeiro), refeita com marca, textos e composição próprios. Detalhes na seção da Ortiva, no fim.
- **Cotavia Premium**: Cotavia Consultoria (marca de demonstração), em Belo Horizonte. Premium de 5 páginas: início, a consultoria, equipe, soluções (com simulador pessoa física x empresa e agendamento) e conteúdos. Planejamento tributário, consultoria empresarial e pacotes para MEI, microempresas e profissionais liberais. Referências enviadas pelo cliente (midfalconi.com e a página de consultoria de gestão: fundo escuro com linhas de relevo, montanha e cume, números, sinais, método em etapas), refeitas com marca, textos e composição próprios. Detalhes na seção da Cotavia, no fim.
- **Vilela Standard Atendimento**: a mesma Vilela Rocha Advocacia, em página única (o "Standard 1" do briefing), com desenho próprio. Foco em quem atende (cada advogado com a OAB e o link para conferir no CNA), nos canais de contato e no primeiro atendimento. Referências enviadas pelo cliente (sites de advogados com fundo marinho ou verde e detalhes dourados, áreas em mosaico de fotos, "como funciona" em cartões com setas), refeitas com marca, textos e composição próprios. Detalhes na seção dele, no fim.
- **Vilela Standard**: Vilela Rocha Advocacia (marca de demonstração), em Salvador. Standard de 4 páginas (o "Standard 2" do briefing): início, o escritório e a equipe, áreas de atuação e conteúdos. Desenho a partir de referências enviadas pelo cliente (site da ABS Advocacia: marinho, névoa e lima pálida, arcos, equipe em abas e blog filtrado), refeito com marca, textos e composição próprios.

| Pasta | O que é |
|---|---|
| `_build-vilela-standard/` | Código-fonte e conteúdo (`content.js`, `icons.js`, `style.css`, `app.js`, `build.js`, `gerar-mapa.js`, `preparar-imagens.js`, fotos e créditos) |
| `standard/vilela-standard/` | **Site pronto**, com `404.html`, `sitemap.xml` e `robots.txt` |
| `_build-vilela-standard-atendimento/` | Código-fonte da página única (`content.js`, `style.css`, `app.js`, `build.js`); marca, equipe, áreas, políticas, fotos, ícones e mapa vêm do `_build-vilela-standard/` |
| `standard/vilela-standard-atendimento/` | **Site pronto**, com `404.html`, `sitemap.xml` e `robots.txt` |
| `_build-ortiva-premium/` | Código-fonte e conteúdo da Ortiva (mesmos arquivos do Vilela) |
| `premium/ortiva-premium/` | **Site pronto** da Ortiva, com `404.html`, `sitemap.xml` e `robots.txt` |
| `_build-cotavia-premium/` | Código-fonte e conteúdo da Cotavia (os mesmos arquivos, mais `videos.js` e `img/video/`) |
| `premium/cotavia-premium/` | **Site pronto** da Cotavia, com `404.html`, `sitemap.xml` e `robots.txt` |

## Gerar

```bash
node templates/escritorios/_build-vilela-standard/build.js
node templates/escritorios/_build-vilela-standard-atendimento/build.js   # rodar de novo quando o Vilela Standard mudar marca, equipe ou fotos
node templates/escritorios/_build-ortiva-premium/build.js
node templates/escritorios/_build-cotavia-premium/build.js
```

## Ramos liga e desliga nos Premium (Ortiva e Cotavia)

Os dois Premium atendem advocacia, contabilidade e consultoria, para servir também quem trabalha só com um desses ramos. Cada ramo liga ou desliga em `ramos`, no começo do `content.js`. Cada frente, profissional, artigo e sinal pertence a um ramo e some do site inteiro quando o ramo está desligado: menus, filtros, faixa, agenda, formulários, rodapé e conteúdos. Para testar sem editar o arquivo:

```bash
node templates/escritorios/_build-ortiva-premium/build.js --ramos=contabilidade
node templates/escritorios/_build-ortiva-premium/build.js --ramos=advocacia --saida=<pasta>    # gravar fora do catálogo
node templates/escritorios/_build-cotavia-premium/build.js --ramos=consultoria
node templates/escritorios/_build-cotavia-premium/build.js --ramos=advocacia --saida=<pasta>
```

| Ramo | Ortiva | Cotavia |
|---|---|---|
| Contabilidade | abertura, contábil, fiscal, pessoal, pessoa física; simulador de regime, agenda fiscal e painel | MEI, microempresas, liberais; pacotes com preço e simulador pessoa física x empresa |
| Consultoria | BPO financeiro | planejamento tributário e consultoria empresarial |
| Advocacia | tributário, societário e contratos, trabalhista (Brandt Siqueira Advogados, OAB/PR) | tributário, empresarial e contratos, trabalhista (Quintão Ferraz Advogados, OAB/MG) |

- **Advocacia só liga sozinha.** O Código de Ética da OAB (art. 40, IV) proíbe anunciar a advocacia junto com outra atividade, e o build recusa a combinação com uma mensagem. A sociedade de advogados usa o nome de sócios advogados, não nome fantasia (Estatuto, art. 16). Por isso, com a advocacia ligada, o site usa a marca de `marcaAdvocacia`, mas mantém o desenho, o emblema e as cores do modelo.
- **Perfil jurídico** (`perfis.js`):
  - Sai: preços, simulador, agenda fiscal, painel, pacotes, depoimentos de clientes e anúncio de gratuidade.
  - Entra: OAB com o link "conferir no CNA", "advogado" e "área" no lugar de "contador/consultor" e "frente", políticas de honorários e conflito de interesses, FAQ e artigos jurídicos.
- **Contabilidade e consultoria** usam os textos de sempre. Contagens ("seis frentes", "cinco contadores"), descritor da marca e listas se ajustam ao que está ligado. Revise a capa e o "quem somos" quando só um ramo pequeno ficar ligado.
- Os retratos de quem ficou de fora não vão para o site nem para os créditos. O catálogo (`premium/`) guarda só a versão padrão; as versões de um ramo só são geradas com `--saida`.

Fotos e mapa só precisam ser refeitos se mudarem (sharp instalado fora do projeto):

```bash
NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg do Unsplash>   # dentro de _build-vilela-standard/
NODE_PATH=<pasta com node_modules> node gerar-mapa.js ardosia img/mapa_caminho-das-arvores.webp   # apagar a pasta tiles/ depois
```

## Vilela Standard: Vilela Rocha Advocacia

Marinho de tinta `#13212C`, névoa `#EEF1F2` e lima pálida `#D6EBB6`; fontes Cormorant Garamond (títulos, com itálico no fim da frase) e Public Sans. Sem biblioteca: tudo em `app.js`. O emblema é uma balança dentro de um arco de portal, e o § aparece como separador e marcador ao longo do site.

### Páginas

- **Início** (`index.html`): capa marinho com o título que sobe linha a linha, foto que se abre em círculo, aro de texto que gira com as áreas separadas por §, três fotos pequenas que flutuam e seguem o mouse, e faixa corrida das áreas; lista das cinco áreas (no computador, a foto da área segue o mouse; no celular, miniatura); **como funciona o atendimento** em linha do tempo que se preenche com a rolagem, mais os três compromissos (sem promessa de resultado, sigilo, honorários por escrito); o escritório com números que contam e **carrossel** (setas, barras de progresso, arrastar, pausa com o mouse); equipe (foto em preto e branco que ganha cor e mostra a frase do advogado); depoimentos sobre o atendimento; três conteúdos; faixa "atendimento em todo o Brasil" por vídeo; contato.
- **O escritório** (`escritorio.html`): capa com arco que se desenha; quem somos com o nome em contorno; valores; frase que acende palavra por palavra; **equipe em abas** (foto, nome, OAB, áreas, bio, formação, dias de atendimento e "Agendar com" que abre o agendamento já com o advogado); **galeria por categoria** com foto ampliada; **Instagram**; **políticas** em abas.
- **Áreas de atuação** (`atuacao.html`): atalhos por área; **serviços em cards por área** com filtro (para quem, o que inclui, primeira reunião, o que levar, honorários) e as condições que valem para todos; como funciona o atendimento; **agendamento** com área, advogado (só quem atende aquela área), formato, dia (dias de agenda de cada um) e horário, com resumo ao lado e envio pelo WhatsApp; **FAQ**; contato. `atuacao.html#familia` abre já filtrado.
- **Conteúdos** (`conteudos.html`): filtro por área, destaque, "Ver mais" e artigo em janela com autor, OAB, data, tempo de leitura e aviso de conteúdo informativo.
- **404**: o zero é o emblema com a balança oscilando. "Esta página saiu da pauta."

### Extras

- **Carregando** (uma vez por visita, `sessionStorage` `vilela-cg`): a balança se desenha, oscila até ficar em equilíbrio, o nome sobe letra a letra e a tela sobe em arco. Mínimo de 2,3 s, máximo de 4,2 s. O título da capa só anima quando o carregando sai.
- **Transição entre páginas**: a cortina marinho com o emblema sobe ao clicar num link interno e sai em arco na página seguinte (`vilela-troca`), sem tela branca.
- **Tema claro e escuro**: botão novo em `templates/_comum/tema-balanca.js`, uma balança com o sol num prato e a lua no outro; o prato do tema escolhido desce com mola. Fica na lateral direita no computador e no topo do celular. Guarda em `localStorage` (`vilela-tema`); padrão claro.
- **Formulário de contato**: nome, e-mail, WhatsApp, assunto (área), canal de retorno, mensagem curta com contador e aviso de sigilo; consentimento LGPD obrigatório. Confirma na tela com protocolo e oferece seguir no WhatsApp **só com nome e assunto**, para que nada sigiloso saia pelo site.
- **Rodapé**: razão social, CNPJ, registro da sociedade, responsável técnica com OAB, endereço, telefone, e-mail, canais de atendimento (telefone, WhatsApp, e-mail, presencial, vídeo), horário com "Aberto agora", mapa padrão `.map-box` do OpenStreetMap (tema `ardosia`), "Onde atendemos" e os links de Termos de prestação de serviço, Termos de uso, Política de privacidade, políticas de atendimento e Preferências de cookies.

### Regras da OAB aplicadas (validar na revisão jurídica)

O Código de Ética e Disciplina e o **Provimento 205/2021** do CFOAB proíbem promessa de resultado, divulgação de valores, gratuidade ou formas de pagamento e captação de clientela. Por isso este modelo **foge de propósito** de dois itens do padrão Standard do DIRETRIZES-SITES.md:

- **Valor ou "a partir de" e condições de pagamento** nos cards: trocados por "Honorários: proposta por escrito após a reunião", com a explicação da regra nas condições e na política de honorários.
- **Depoimentos**: só sobre a forma de atendimento, nunca sobre casos ou resultados, com aviso na página. Muitos conselhos seccionais desaconselham; para tirar a seção, `depoimentos.mostrar: false` no `content.js`.

Também: nome da sociedade com sobrenome de sócios, como exige o Estatuto; nada de "ganhe sua causa", "especialista em vitórias" ou números de processos ganhos; números do escritório só sobre a estrutura (fundação, áreas, equipe, prazo de retorno); conteúdos sempre com aviso de que são informativos.

### Dados de demonstração

Marca, sócios e associados, números de OAB, registro da sociedade, endereço (Av. Tancredo Neves, Caminho das Árvores, Salvador), telefones, e-mail, domínio, perfil do Instagram, depoimentos e o CNPJ `00.000.000/0001-00` são fictícios e estão marcados com `[EXEMPLO]` no `content.js`. Para um cliente real, copiar para `clientes/<cliente>/`, trocar o `content.js` e as fotos da equipe (mesmos nomes de arquivo) e passar os textos pela revisão jurídica. Fotos do Unsplash, com crédito em `_build-vilela-standard/img/creditos.json` e no rodapé; os retratos da equipe são de banco de imagens e não são advogados reais.

## Ortiva Premium: Ortiva Contabilidade

Verde-petróleo de tinta `#0B1C1F`, papel `#F4F5EF` e lima elétrica `#CBF24B`; fontes Host Grotesk (títulos enormes com espaçamento apertado e texto) e Azeret Mono (números e textos de apoio). O nome vem de orto, que quer dizer reto, e o desenho da marca é o prumo, o fio com um peso na ponta que mostra se uma parede está reta: aparece no emblema, no carregando, na cortina entre páginas, no seletor de tema, na linha do tempo, nos controles do simulador e na 404. Sem biblioteca: tudo em `app.js`.

### Páginas

- **Início** (`index.html`): capa escura com o título que sobe linha a linha e o botão redondo magnético; a foto se abre até a borda com a rolagem e traz a **agenda fiscal ao vivo** (os três próximos vencimentos gerais, contados a partir de hoje); faixa lima que corre no sentido da rolagem; **seis frentes numa faixa horizontal guiada pela rolagem** (no celular, faixa de lado com dedo, setas ou arraste do mouse); visão com números que contam de novo ao voltar; **painel com gráfico de barras em 3D** (CSS 3D, cresce e encolhe com a rolagem e gira com o mouse, dados fictícios); chamada do simulador; como funciona (o peso do prumo desce pela linha do tempo); **equipe em leque** que se abre com a rolagem; **depoimentos em pilha de cartas** (arrastar ou setas); conteúdos em colagem; chamada final; contato.
- **O escritório** (`escritorio.html`): frase que acende palavra por palavra, quem somos, valores em fichas inclinadas, **carrossel**, **galeria por categoria** com foto ampliada, faixa de Curitiba com paralaxe, **Instagram** e **políticas** em abas (atendimento, honorários, confidencialidade, agendamento e cancelamento, e prazos fiscais em destaque).
- **Profissionais** (`profissionais.html`): nomes grandes com a foto que segue o mouse e o perfil de cada contador (CRC, frentes, formação, desde quando, dias de atendimento, "Agendar com"), com índice que acompanha a leitura e foto que inclina com o mouse.
- **Serviços** (`servicos.html`): **serviços por frente** em fichas com filtro (para quem, o que inclui, prazo, responsável, honorários em proposta), condições que valem para todos, como funciona, **simulador de enquadramento tributário**, **agendamento** (frente, contador, formato, dia e **horários livres** de meia em meia hora), **FAQ** e contato. `servicos.html#fiscal` abre já filtrado; `servicos.html?prof=laura#agendar` abre com a contadora escolhida.
- **Conteúdos** (`conteudos.html`): filtro por frente, destaque, "Ver mais", artigo em janela com autor, CRC, data e aviso de conteúdo informativo, e a carta mensal por e-mail.
- **404**: o zero é o prumo balançando. "Esta página saiu do alinhamento."

### Camada Premium

Carregando (uma vez por visita, `ortiva-cg`: o fio desce, o peso balança até assentar, o contador vai a 100 e a tela sobe com uma faixa lima); cortina lima com o prumo entre as páginas (`ortiva-troca`); cursor próprio só no computador (anel e peso; com uma janela aberta volta o cursor do sistema; com a palavra "Ver", "Agendar", "Arrastar", "Girar" ou "Ler" sobre o que dá para fazer); botões com barras de gráfico que sobem no hover e texto que rola, magnéticos (`data-magnetic`); títulos palavra por palavra e fotos por máscara, que se desfazem e se refazem nos dois sentidos; **rolagem com direção** (`--p` e `--q`, `data-rolagem` no `<html>`); topo que some descendo e volta subindo. Com `prefers-reduced-motion`, tudo parado e visível.

### Tema claro e escuro

Botão novo em `templates/_comum/tema-prumo.js`: um prumo entre o sol e a lua, que pende para o lado do tema escolhido e chega com mola. Reaproveita o script do `<head>` e os desenhos do sol e da lua do `tema-balanca.js`. No computador (acima de 1024px) fica na lateral direita; no celular e no tablet vira dois botões compactos, Claro e Escuro, dentro do menu (`T.compacto`). Guarda em `localStorage` (`ortiva-tema`); padrão claro. Capas, painel, rodapé e chamadas ficam escuros nos dois temas.

### Simulador de enquadramento

Atividade (comércio, indústria, serviços, serviços intelectuais), faturamento de 12 meses, folha com pró-labore e margem. Calcula o Simples pelas tabelas da LC 123/2006 (Anexos I, II, III e V, com Fator R), o Presumido (presunção de 8% e 12% ou 32%, PIS e Cofins cumulativos) e o Real (sobre a margem, PIS e Cofins com créditos estimados), mais ISS de 3% em serviços e contribuição patronal de 27,8% fora do Simples. ICMS fica fora da comparação. As premissas aparecem na página, o resultado diz "a menor estimativa neste cenário" e nunca fala em economia. Nada sai do navegador. Atualizar as tabelas quando a lei mudar e incluir IBS e CBS quando a transição pesar no cálculo (a partir de 2027).

### Regras do CFC aplicadas (validar na revisão jurídica)

O Código de Ética Profissional do Contador (NBC PG 01) e as normas do CFC pedem publicidade sóbria, com o registro no CRC, sem aviltamento de honorários, sem concorrência desleal e sem promessa de resultado. Por isso este modelo **foge de propósito** de dois itens do padrão:

- **Valor ou "a partir de" e condições de pagamento** nos cards: trocados por "Proposta por escrito após o diagnóstico", com a explicação nas condições e na política de honorários. Se a revisão jurídica liberar uma faixa de referência, ela entra no `content.js`.
- **Depoimentos**: só sobre a forma de atendimento, nunca sobre economia ou resultado, com aviso na página. Para tirar a seção, `depoimentos.mostrar: false` no `content.js`.

Também: registro da organização contábil e da responsável técnica no rodapé; CRC de cada profissional nos perfis, no agendamento e nos artigos; números do escritório só sobre a estrutura; nada de "economia média" nem "redução garantida"; conteúdos com data e aviso de que são informativos.

### Dados de demonstração

Marca, profissionais, números de CRC, registro da organização contábil, endereço (Av. do Batel, Curitiba), telefones, e-mail, domínio, perfis, depoimentos e o CNPJ `00.000.000/0001-00` são fictícios e estão marcados com `[EXEMPLO]` no `content.js`. Os artigos citam regras vigentes em novembro de 2026 (reforma tributária, limite do MEI, Lei 15.270/2025): revisar antes de usar com um cliente. Fotos do Unsplash, com crédito em `_build-ortiva-premium/img/creditos.json` e no rodapé; os retratos são de banco de imagens e não são contadores reais. Fotos e mapa se refazem como no Vilela (`preparar-imagens.js` e `gerar-mapa.js petroleo img/mapa_batel.webp`).

## Cotavia Premium: Cotavia Consultoria

O nome junta **cota**, a altura de cada curva de nível num mapa topográfico, e **via**, o caminho: planejar é saber em que altura a empresa está e subir um degrau de cada vez. As curvas de nível são o desenho da marca: no emblema (três curvas que se fecham para o alto e o marco do cume), no fundo das capas, do menu e do rodapé, no carregando, no altímetro e na 404. Belo Horizonte foi escolhida por ser cercada de serra (a cota final do altímetro, 1.390 m, é a da Serra do Curral).

Fontes Funnel Display (títulos), Funnel Sans (texto) e Spline Sans Mono (cotas, números e apoio). Sem biblioteca: tudo em `app.js`.

### Paleta semântica

Base: noite ameixa `#160F19`, papel quente `#F6F1EA`, vinho `#8A1F45` (a marca) e aurora `#E8836A` (a luz do nascer na serra, nos botões e destaques sobre o escuro). Cada cor de apoio tem um significado e só aparece com ele, nos dois temas (cada uma tem versão clara para fundo escuro):

| Cor | Significa | Onde aparece |
|---|---|---|
| Verde `--rumo` | no rumo, em dia, começo | MEI, zona "No rumo" do medidor, menor estimativa do simulador, mensagem de envio |
| Âmbar `--alerta` | imposto, prazo, atenção | Planejamento tributário, zona "Atenção", política de planejamento tributário em destaque |
| Rubi `--risco` | risco, erro | zona "Hora de planejar", campo inválido |
| Vinho `--enfase` | gestão, a marca | Consultoria empresarial |
| Azul `--info` | estrutura e rotina | Microempresas |
| Terracota `--c-aurora` | quem trabalha por conta própria | Profissionais liberais |

No HTML, `data-cor="rumo|alerta|marca|info|aurora"` liga a variável `--c` do bloco (fichas, filtros, atalhos, pacotes, artigos).

### Páginas

- **Início** (`index.html`): capa com **vídeo** da crista sobre as nuvens e **curvas de nível vivas** por cima (o mouse levanta um morro e as linhas se curvam em volta dele), números que contam; faixa aurora que corre no sentido da rolagem; **teste de sinais** (seis sinais marcáveis e um medidor que sobe do verde ao rubi e sugere a frente por onde começar, com o link já preenchido para o agendamento); **cinco frentes em escada**, cartas empilhadas que se abrem em degraus com a rolagem, cada uma na cor da frente e com os preços; **a rota**, montanha em 3D feita de curvas de nível (canvas), que gira com o mouse, com a trilha que sobe até o cume conforme a rolagem e os quatro acampamentos do método (diagnóstico, plano, execução, revisão); **vídeo da equipe** que se abre com a rolagem, com os compromissos; **pacotes em perfil de serra** (MEI Essencial, Micro Rotina e Liberal PJ); chamada do simulador; **equipe na cordada** (fotos em degraus ligadas por uma corda que se desenha); **relatos** que trocam por máscara circular; conteúdos em colagem; chamada final com **vídeo do cume**; contato.
- **A consultoria** (`consultoria.html`): frase que acende palavra por palavra, quem somos, valores em degraus, **carrossel**, **galeria por categoria** com foto ampliada, Belo Horizonte vista da serra com paralaxe, **Instagram** e **políticas** em abas (planejamento tributário em destaque âmbar).
- **Equipe** (`equipe.html`): perfil de cada consultor (registro no CRC, CRA ou Corecon, frentes, formação, desde quando, dias de atendimento, "Agendar com"), com foto que inclina com o mouse.
- **Soluções** (`solucoes.html`): **serviços por frente** com filtro (para quem, o que inclui, duração, valor "a partir de", cobrança, responsável), **condições** (pagamento, cancelamento, remarcação e atraso, garantia, primeira conversa), **simulador pessoa física x empresa**, **agendamento** (frente, consultor, formato, dia e horários livres, fecha no WhatsApp), **FAQ** e contato. Aceita `#mei` (abre filtrado), `?prof=daniel#agendar` e `?seg=mei&servico=...#agendar` (vindo dos pacotes e do teste de sinais).
- **Conteúdos** (`conteudos.html`): filtro por frente, destaque, "Ver mais", artigo em janela com autor, registro, data e aviso de conteúdo informativo, e a carta mensal.
- **404**: o zero é o emblema com as curvas se desenhando e o marco piscando. "Esta trilha não leva a lugar nenhum."

### Camada Premium

Carregando (uma vez por visita, `cotavia-cg`): as curvas se desenham de fora para dentro, o marco pousa, o nome sobe letra a letra, o altímetro conta até 1.390 m e a tela se fecha num círculo em direção ao cume. Cortina entre páginas (`cotavia-troca`): um morro aurora cresce de baixo e se põe no alto da página seguinte. **Altímetro** fixo na lateral (computador largo): a página inteira é uma subida de 820 a 1.390 m. Cursor próprio (anel duplo e o marco do cume; palavras "Ver", "Girar", "Arrastar", "Ler", "Ampliar"), botões com **onda** que sobe como água enchendo um vale e texto que rola, magnéticos (`data-magnetic`), fotos que se abrem por uma elipse (um morro surgindo), títulos palavra por palavra e **rolagem com direção** (`--p` e `--q`). Vídeos tocam só quando estão na tela. Com `prefers-reduced-motion`, tudo parado: a capa usa o pôster do vídeo e a montanha aparece com a trilha completa.

### Tema claro e escuro

Botão novo em `templates/_comum/tema-bussola.js`: uma bússola cuja agulha aponta para o sol ou para a lua e chega com mola (na lateral fica em pé; tocar no tema atual faz a agulha tremer). Reaproveita o script do `<head>` e os desenhos do `tema-balanca.js` e os botões compactos do `tema-prumo.js`. No celular e no tablet vai para o menu. Guarda em `localStorage` (`cotavia-tema`); padrão claro. Capas, rota, simulador, rodapé e chamadas ficam escuros nos dois temas; no escuro o mapa é invertido por filtro.

### Simulador pessoa física x empresa

Para profissionais liberais. Receita e despesas do mês: como pessoa física, INSS de 20% até o teto e IR pela tabela mensal sobre a receita menos o livro-caixa e o INSS, com a redução da Lei 15.270/2025; como empresa, Simples Anexo III com pró-labore de 28% (Fator R), INSS de 11% e IR sobre o pró-labore. Soma a contabilidade de cada pacote e mostra a alíquota do Anexo V sem o Fator R. Premissas na página, sem a palavra economia, nada sai do navegador. **Os valores de referência ficam em `referencias` no `content.js` e precisam ser revistos a cada ano**: o teto do INSS e o salário mínimo estão com os valores de 2025, marcados com [REVISAR].

### Preços e regras do CFC (validar na revisão jurídica)

Ao contrário da Ortiva, este modelo **mostra preços** ("a partir de" e pacotes mensais), porque o pedido era de pacotes para MEI, microempresas e liberais. O Código de Ética Profissional do Contador (NBC PG 01) veda o aviltamento de honorários e a promessa de resultado, não a divulgação de preço; ainda assim os valores são de exemplo e passam pela revisão do cliente. O planejamento tributário aparece sempre como "dentro da lei", com premissas por escrito e sem promessa de economia; depoimentos só sobre o atendimento (`depoimentos.mostrar` no `content.js`); registro de cada profissional nos perfis, no agendamento e nos artigos.

### Dados de demonstração

Marca, consultores, registros (CRC-MG, CRA-MG, Corecon-MG), endereço (Rua Pernambuco, Savassi), telefones, e-mail, domínio, perfis, preços, depoimentos e o CNPJ `00.000.000/0001-00` são fictícios e estão marcados com `[EXEMPLO]` no `content.js`. O nome foi buscado na web antes de ser fixado (nenhuma consultoria com esse nome; `cotavia.com.br` livre). Os artigos citam regras vigentes em novembro de 2026: revisar antes de usar com um cliente. Fotos do Unsplash (os cinco retratos são da mesma sessão de fotos e não são consultores reais) e vídeos do Mixkit, com crédito em `_build-cotavia-premium/img/creditos.json` e no rodapé.

Fotos, vídeos e mapa só precisam ser refeitos se mudarem:

```bash
NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg do Unsplash>   # dentro de _build-cotavia-premium/
FFMPEG=<caminho do ffmpeg> CLIPES=<pasta com os mp4 do Mixkit> node videos.js
NODE_PATH=<pasta com node_modules> node gerar-mapa.js ameixa img/mapa_savassi.webp            # apagar a pasta tiles/ depois
```

O `videos.js` emenda os clipes passando pelo escuro, porque assim funciona até com ffmpeg antigo, sem o filtro `xfade`.

## Vilela Standard Atendimento: Vilela Rocha Advocacia em página única

Mesmo escritório do Vilela Standard, para o cliente comparar os dois desenhos com a mesma marca. O `content.js` importa marca, equipe, áreas, condições, políticas, depoimentos, galeria e FAQ do `_build-vilela-standard/content.js` e acrescenta só o que é desta página: capa, faixa de compromissos, canais de contato, o que a pessoa leva da primeira reunião, o que levar e uma pergunta a mais no FAQ. Fotos, mapa, ícones e emblema também vêm de lá; o build copia só as fotos usadas.

Verde-toga `#10261E`, papel `#F5F0E6` e latão `#C99A5B` (texto em latão escuro `#85592A` sobre o papel, por contraste); fontes Gloock (títulos) e Albert Sans. O desenho da página é o **arco**, das janelas coloniais de Salvador e do arco de portal do emblema: emoldura os retratos, o carrossel e os depoimentos, marca as listas, aparece sob o item atual do menu e na trama de fundo da capa, e o preenchimento dos botões sobe como uma porta em arco se abrindo. Sem biblioteca: tudo em `app.js`.

### Seções, na ordem

- **Capa**: título que sobe palavra por palavra e uma **fachada de quatro janelas em arco** com os advogados, cada um com nome e OAB (clicar leva ao perfil); responsável técnica e registro da sociedade; faixa com advogado de referência, presencial ou vídeo, linguagem clara e registro conferível.
- **Áreas de atuação**: mosaico de fotos; a área escolhida mostra os **serviços em cards** (para quem, o que inclui, primeira reunião de 50 minutos, o que levar, honorários por proposta e "Agendar sobre este assunto"), mais o quadro "Outras áreas do Direito" e as condições que valem para todos.
- **Advogados**: retrato em arco, cargo, **OAB com o link "Consultar no CNA"** (cna.oab.org.br), áreas, frase, dias de atendimento, formação e trajetória (abre e fecha) e "Agendar com".
- **Primeiro atendimento** (bloco escuro): quatro etapas ligadas por setas, o que a pessoa sai sabendo da primeira reunião, o que levar e os três compromissos (sem promessa de resultado, sigilo, honorários por escrito).
- **Agendamento**: área, advogado (só quem atende a área), formato, dia (dias de agenda de cada um) e horário, com resumo ao lado e envio pelo WhatsApp. "Agendar com" e "Agendar sobre este assunto" chegam já preenchidos; o canal Videochamada marca o formato.
- **Canais de contato**: WhatsApp, telefone, e-mail, escritório e videochamada, cada um com para que serve e o prazo de resposta; horário com "Aberto agora" e o aviso de urgência.
- **O escritório**: números da estrutura, **carrossel** (setas, barras, arrastar, pausa com o mouse) e **galeria por categoria** com foto ampliada.
- **Depoimentos** só sobre o atendimento (`depoimentos.mostrar` no content.js do Vilela Standard), **políticas** em abas (atendimento, honorários, confidencialidade, agendamento e cancelamento, casos sensíveis), **Instagram**, **dúvidas** e **contato** com consentimento LGPD, aviso de sigilo e protocolo na tela.
- **Rodapé**: advogados com OAB, áreas, canais, horário, mapa padrão do OpenStreetMap, "Onde atendemos", razão social, CNPJ fictício, registro da sociedade, responsável técnica e os links legais (termos de prestação de serviço, termos de uso, privacidade, políticas e preferências de cookies).
- **404**: o zero é um arco de porta com a balança oscilando dentro. "Esta porta não leva a nenhuma sala."

Tema claro e escuro com a balança de `_comum/tema-balanca.js` (lateral no computador, topo no celular e no tablet), chave `vilela-at-tema`; cookies em `vilela-at-cookies`. Padrão claro. As regras da OAB e os dados de demonstração são os do Vilela Standard, descritos acima.
