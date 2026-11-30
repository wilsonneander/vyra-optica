# Academias

Categoria das academias de ginástica, estúdios e centros de treinamento. Aberta em 2026-11-30 com o primeiro modelo Standard. A marca de demonstração de todos os modelos do nicho é a **Carga Academia** (Campinas, três unidades); identidade, tom de voz e perfis digitais de exemplo (Instagram, Facebook, LinkedIn e WhatsApp Business com catálogo, boas-vindas e respostas rápidas) estão em [MARCA.md](MARCA.md).

- **Carga Standard**: página única (o "Standard 1" do briefing), com a campanha de Black Friday na capa ("Pague só em 2027", de 26/11 a 30/11, botão "Matricule-se já!"). Referências enviadas pelo cliente (ironside.framer.media: blocos grandes, grade "no salão hoje", planos simples com o mais popular em destaque; smartfit.com.br: planos com fidelidade e condições), refeitas com marca, textos e composição próprios.

| Pasta | O que é |
|---|---|
| `_build-carga-standard/` | Código-fonte e conteúdo (`content.js`, `icons.js`, `style.css`, `app.js`, `build.js`, `gerar-mapa.js`, `preparar-imagens.js`, fotos e créditos) |
| `standard/carga-standard/` | **Site pronto**, com `404.html`, `sitemap.xml` e `robots.txt` |
| `MARCA.md` | Identidade da Carga e perfis digitais de exemplo |

Faltam 3 modelos para o mínimo de 4 da categoria.

## Gerar

```bash
node templates/academias/_build-carga-standard/build.js
```

Fotos e mapa (só quando mudarem; precisam do `sharp` instalado fora do projeto):

```bash
cd templates/academias/_build-carga-standard
NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg do Unsplash>
NODE_PATH=<pasta com node_modules> node gerar-mapa.js grafite img/mapa_cambui.webp   # apague a pasta tiles/ depois
```

## Carga Standard

Página única, tema escuro como padrão (o claro troca fundo e texto e mantém o limão). Preto `#000000`, branco `#FFFFFF` e verde-limão `#A0E74B`, com grafite `#1C1F20` e verde-escuro `#2F6B1E` nos detalhes. Títulos em Saira itálica condensada, texto em Red Hat Text.

Seções, na ordem: capa da campanha (contagem até o fim, selo girando, faixa corrida), números, a academia (texto, diferenciais e carrossel), modalidades por segmento (o que inclui, duração, nível, valor e unidades), grade de aulas por dia e unidade (hoje já marcado), professores (com CREF), estrutura e galeria por categoria, unidades (foto, endereço e botão do Google Maps), planos (o mais escolhido em destaque, condições de pagamento, cancelamento e congelamento), horário de funcionamento (cada dia como uma barra de 24 horas, com a hora atual), aula experimental (botão direto do WhatsApp com "Olá! Gostaria de agendar uma aula experimental." e o agendamento com modalidade, unidade, professor, dia e horário), depoimentos, Instagram, dúvidas, regras da casa (com saúde e segurança em destaque: questionário PAR-Q, atestado, equipamento das lutas), contato com consentimento LGPD e rodapé com mapa do OpenStreetMap e CNPJ fictício.

- **A campanha some sozinha**: `campanha.inicio` e `campanha.fim` no `content.js`. Depois do fim, a contagem e as faixas "Na Black Friday" dos planos desaparecem; para trocar de campanha, mude os textos de `campanha` e as linhas `black` dos planos.
- **Grade e agendamento vêm do mesmo lugar**: a lista `grade` do `content.js` (dias, hora, modalidade, professor e unidade) monta a tabela de horários e os dias e horários livres da aula experimental. Musculação não tem turma: qualquer hora cheia do funcionamento, com os professores de musculação.
- **Unidades**: cada uma diz em `tem` quais modalidades oferece; no agendamento, a unidade sem a modalidade escolhida aparece riscada.
- Botão de tema novo em `templates/_comum/tema-anilha.js`: uma anilha que rola pela barra até o sol ou a lua. Chaves do navegador: `carga-tema` e `carga-cookies`.
- SEO básico: título e descrição por página, Open Graph, `canonical`, `sitemap.xml`, `robots.txt` e dados estruturados `ExerciseGym` de cada unidade.
- O briefing pede a "imagem enviada como referência" na capa, mas ela não veio junto. A capa usa uma foto do Unsplash de uma aluna sorrindo na barra fixa; o letreiro em chinês do fundo foi desfocado no `preparar-imagens.js`. Para usar a foto da referência, troque `capa-black` em `img/fotos/` (1100x1375).
- Fotos do Unsplash com créditos em `img/creditos.json` e no rodapé. Preços, endereços, CREF, telefones e CNPJ são de demonstração (`// [EXEMPLO]` no `content.js`).
