// Prepara as fotos do Arranque Standard: lê os JPGs originais do Unsplash (pasta passada no argumento,
// um arquivo <id>.jpg por foto), recorta, converte para WebP e grava img/fotos/ e img/creditos.json.
//
// Uso (sharp instalado fora do projeto):
//   NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>
// Para baixar os originais: https://unsplash.com/photos/<id>/download?force=true&w=2400
// Os slides da capa saem em duas medidas: largo (computador e tablet) e em pé (celular), servidos por <picture>.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ORIGEM = process.argv[2];
if (!ORIGEM) { console.error('uso: node preparar-imagens.js <pasta com os jpg>'); process.exit(1); }

// nome final, id no Unsplash, formato e, se preciso, o enquadramento (pos e posCel) e a área aproveitada da foto
// (area e areaCel: x, y, largura e altura em fração; tiram bandeiras e letreiros de outras marcas e aproximam quem está longe)
const FOTOS = [
  ['capa-campanha', 'nRk1pGCQCOw', 'capa', { pos: 'east', areaCel: [0.46, 0.26, 0.5, 0.74] }],
  ['capa-planos', '-8lajF7J8T0', 'capa', { pos: 'centre', posCel: 'east' }],
  ['capa-aulas', 'kufLAiPoIlI', 'capa', { area: [0, 0.1, 1, 0.9], areaCel: [0, 0.3, 0.62, 0.7] }],
  ['mod-musculacao', '_iD3Eew2p6s', 'card', { pos: 'centre' }],
  ['mod-funcional', '2E88kAUppf8', 'card', { pos: 'centre' }],
  ['mod-muay-thai', 's7qdWx_0iJg', 'card', { area: [0, 0.22, 0.88, 0.78] }],
  ['mod-boxe', '9RF7fK7ujFs', 'card'],
  ['mod-pilates', 'OzALplac19o', 'card'],
  ['mod-danca', '75T4846Y3DQ', 'card', { pos: 'centre' }],
  ['prof-caio', 'nBpvOy0OC8c', 'retrato', { pos: 'north' }],
  ['prof-lara', '-zLdcQhi4Bc', 'retrato', { pos: 'north' }],
  ['prof-diego', 'NnvuuecD0c4', 'retrato', { area: [0.22, 0.08, 0.5, 0.92] }],
  ['prof-bianca', 'xsKw28cW_g0', 'retrato', { area: [0.12, 0.42, 0.78, 0.56], pos: 'north' }],
  ['sobre-treino', 'tj27cwu86Wk', 'paisagem'],
  ['sobre-salao', 'bYe3FbB4ReY', 'paisagem', { pos: 'centre' }],
  ['fachada-bueno', 'Mj-QmzjZ8uQ', 'paisagem', { pos: 'centre' }],
  ['fachada-marista', 'C1QJ6QpM90s', 'paisagem', { pos: 'centre' }],
  ['fachada-jardim', 'hFRxrJ40nrc', 'paisagem', { pos: 'centre' }],
  ['salao-musculacao', 'v5w5NbV2dmI', 'paisagem', { pos: 'centre' }],
  ['halteres', 'EZ94bPuaxW4', 'paisagem', { pos: 'centre' }],
  ['rack', 'j4T5z94b8ns', 'paisagem', { pos: 'centre' }],
  ['banco', '7_Q3kiJ_pZs', 'paisagem', { pos: 'centre' }],
  ['acessorios', 'm56-PAdMhM0', 'paisagem', { pos: 'centre' }],
  ['estudio', 'A2gCxqX9bsI', 'paisagem', { pos: 'centre' }],
  ['sala-funcional', 'nGqp4FL1Mtg', 'paisagem', { pos: 'centre' }],
  ['recepcao', '5EX5H5enXFs', 'paisagem', { pos: 'centre' }],
  ['vestiario', 'O1XrOVjyBOw', 'paisagem', { pos: 'centre' }],
  ['cardio', 'CC8kc3ONwtk', 'paisagem', { pos: 'centre' }],
  ['pista', 'vc09nUKk5xI', 'paisagem', { pos: 'centre' }],
];

// largura, altura e foco padrão de cada formato; a capa ganha também a versão em pé (-cel)
const MEDIDAS = { capa: [1920, 1080, 'centre'], card: [1200, 900, 'attention'], retrato: [800, 1000, 'attention'], paisagem: [1500, 1000, 'attention'] };
const CAPA_CEL = [900, 1400];

const recorta = async (buf, area) => {
  if (!area) return buf;
  const { width: W, height: H } = await sharp(buf).metadata();
  const [x, y, w, h] = area;
  return sharp(buf).extract({ left: Math.round(x * W), top: Math.round(y * H), width: Math.round(w * W), height: Math.round(h * H) }).toBuffer();
};

const grava = (buf, w, h, pos, arq, q = 72) => sharp(buf)
  .resize(w, h, { fit: 'cover', position: pos === 'attention' ? sharp.strategy.attention : pos })
  .webp({ quality: q })
  .toFile(arq);

(async () => {
  const destino = path.join(__dirname, 'img', 'fotos');
  fs.mkdirSync(destino, { recursive: true });
  const creditos = [];
  for (const [nome, id, formato, opcoes = {}] of FOTOS) {
    const [w, h, foco] = MEDIDAS[formato];
    const original = fs.readFileSync(path.join(ORIGEM, `${id}.jpg`));
    const buf = await recorta(original, opcoes.area);
    await grava(buf, w, h, opcoes.pos || foco, path.join(destino, `${nome}.webp`), formato === 'capa' ? 70 : 72);
    if (formato === 'capa') await grava(opcoes.areaCel ? await recorta(original, opcoes.areaCel) : buf, ...CAPA_CEL, opcoes.posCel || 'centre', path.join(destino, `${nome}-cel.webp`), 68);
    // o autor vem do nome de arquivo que o Unsplash devolve no download (dl=<autor>-<id>-unsplash.jpg)
    const r = await fetch(`https://unsplash.com/photos/${id}/download?force=true&w=10`, { redirect: 'manual' });
    const dl = new URL(r.headers.get('location')).searchParams.get('dl') || '';
    const autor = dl.replace(`-${id}-unsplash.jpg`, '').split('-').filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(' ');
    creditos.push({ arq: nome, autor, fonte: 'Unsplash', url: `https://unsplash.com/photos/${id}` });
    console.log('ok', nome, autor);
  }
  fs.writeFileSync(path.join(__dirname, 'img', 'creditos.json'), JSON.stringify(creditos, null, 1));
})();
