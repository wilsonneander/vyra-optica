// Prepara as fotos do Carga Standard: lê os JPGs originais do Unsplash (pasta passada no argumento,
// um arquivo <id>.jpg por foto), recorta, converte para WebP e grava img/fotos/ e img/creditos.json.
//
// Uso (sharp instalado fora do projeto):
//   NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>
// Para baixar os originais: https://unsplash.com/photos/<id>/download?force=true&w=2000
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ORIGEM = process.argv[2];
if (!ORIGEM) { console.error('uso: node preparar-imagens.js <pasta com os jpg>'); process.exit(1); }

// nome final, id no Unsplash, formato e, se preciso, o enquadramento (pos) e a área a desfocar (x, y, largura e altura em fração da foto)
// pos fixa o corte onde o "attention" do sharp erraria (ele mira nas luzes de LED e corta rostos)
const FOTOS = [
  // capa: o letreiro em outra língua no fundo vira só luz desfocada
  ['capa-black', 'g9yC9xrtBA0', 'capa', { desfoca: [0, 0.08, 0.47, 0.42] }],
  ['mod-musculacao', '0Rgef9seVpo', 'paisagem', { pos: 'north' }],
  ['mod-funcional', '43SarXeWNYg', 'paisagem'],
  ['mod-muay-thai', 'Nq60UX7qzyk', 'paisagem'],
  ['mod-boxe', 'nHDTLmC2kXQ', 'paisagem'],
  ['mod-pilates', 'lriXRISG-m0', 'paisagem'],
  ['mod-danca', 'vPDyN8wmMHQ', 'paisagem'],
  ['prof-rafael', 'V-gUIqzSXig', 'retrato', { pos: 'north' }],
  ['prof-juliana', 'PZ0Lw5uY1Tk', 'retrato', { pos: 'north' }],
  ['prof-andre', 'nBpvOy0OC8c', 'retrato', { pos: 'north' }],
  ['prof-bruna', '3n5ToXciSmU', 'retrato'],
  ['prof-leticia', 'EpoA8dWLnRM', 'retrato', { pos: 'west' }],
  ['prof-debora', 'o0DEhZiKmy8', 'retrato', { pos: 'north' }],
  ['fachada-cambui', '3H9RH6YP3_E', 'paisagem', { pos: 'north' }],
  ['fachada-taquaral', 'W_fkXtW1iM0', 'paisagem'],
  ['fachada-barao', 'aEW9W-rdP5U', 'paisagem'],
  ['salao-pesos', 'ER28K86K4Ho', 'paisagem', { pos: 'centre' }],
  ['racks', '2e4lbLTqPIo', 'paisagem', { pos: 'centre' }],
  ['halteres', '8MCy6GeU490', 'paisagem'],
  ['maquinas', 'iW79tgCbiMs', 'paisagem', { pos: 'centre' }],
  ['cardio', 'GwZNzva8NBQ', 'paisagem'],
  ['estudio-coletivas', 'hiN34TajdUo', 'paisagem'],
  ['ringue', 'W9lvjLgjtJk', 'paisagem', { pos: 'centre' }],
  ['recepcao', 'nDcP3l8dbjM', 'paisagem'],
  ['vestiario', 'run2RLJ_fb0', 'paisagem'],
];

const MEDIDAS = { capa: [1100, 1375, 'north'], retrato: [880, 1100, 'attention'], paisagem: [1500, 1000, 'attention'] };

// desfoca um retângulo da foto com borda suave, para não aparecer o recorte
const desfoca = async (buf, [fx, fy, fw, fh]) => {
  const { width: W, height: H } = await sharp(buf).metadata();
  const borrada = await sharp(buf).blur(48).toBuffer();
  const mascara = Buffer.from(`<svg width="${W}" height="${H}"><defs><filter id="f"><feGaussianBlur stdDeviation="${Math.round(W * 0.03)}"/></filter></defs><rect x="${fx * W - W * 0.06}" y="${fy * H}" width="${fw * W}" height="${fh * H}" fill="#fff" filter="url(#f)"/></svg>`);
  const camada = await sharp(borrada).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  return sharp(buf).composite([{ input: camada }]).toBuffer();
};

(async () => {
  const destino = path.join(__dirname, 'img', 'fotos');
  fs.mkdirSync(destino, { recursive: true });
  const creditos = [];
  for (const [nome, id, formato, opcoes = {}] of FOTOS) {
    const [w, h, foco] = MEDIDAS[formato];
    let buf = fs.readFileSync(path.join(ORIGEM, `${id}.jpg`));
    if (opcoes.desfoca) buf = await desfoca(buf, opcoes.desfoca);
    await sharp(buf)
      .resize(w, h, { fit: 'cover', position: opcoes.pos || (foco === 'attention' ? sharp.strategy.attention : foco) })
      .webp({ quality: 74 })
      .toFile(path.join(destino, `${nome}.webp`));
    // o autor vem do nome de arquivo que o Unsplash devolve no download (dl=<autor>-<id>-unsplash.jpg)
    const r = await fetch(`https://unsplash.com/photos/${id}/download?force=true&w=10`, { redirect: 'manual' });
    const dl = new URL(r.headers.get('location')).searchParams.get('dl') || '';
    const autor = dl.replace(`-${id}-unsplash.jpg`, '').split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join(' ');
    creditos.push({ arq: nome, autor, fonte: 'Unsplash', url: `https://unsplash.com/photos/${id}` });
    console.log('ok', nome, autor);
  }
  fs.writeFileSync(path.join(__dirname, 'img', 'creditos.json'), JSON.stringify(creditos, null, 1));
})();
