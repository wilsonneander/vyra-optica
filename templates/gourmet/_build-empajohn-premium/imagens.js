// Gera as imagens do Empajohn Premium em img/:
//  - fotos dos produtos, baixadas do cardápio digital do próprio cliente (menudino), em WebP 760x760
//  - latas desenhadas para as bebidas sem foto no cardápio
//  - logo, mascote e rosto recortados dos arquivos da marca (marca/*.png), com fundo transparente
// Uso (sharp instalado fora do projeto):
//   NODE_PATH=<pasta com node_modules> node templates/gourmet/_build-empajohn-premium/imagens.js
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const C = require('./content');

const OUT = path.join(__dirname, 'img');
const MARCA = path.join(__dirname, 'marca');
const BASE = 'https://files.menudino.com/merchants/e9c5c565-6472-11f1-85b5-6045bd38ebc1';

const baixar = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
};

// lata desenhada em SVG (só para as bebidas sem foto)
const lata = ([corpo, letra], nome) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="760" height="760" viewBox="0 0 760 760">
  <rect width="760" height="760" fill="#F4EEDF"/>
  <ellipse cx="380" cy="640" rx="150" ry="22" fill="#000" opacity=".12"/>
  <rect x="250" y="150" width="260" height="480" rx="34" fill="${corpo}"/>
  <rect x="262" y="132" width="236" height="40" rx="18" fill="#C9C9C9"/>
  <rect x="270" y="600" width="220" height="30" rx="14" fill="#BDBDBD"/>
  <rect x="286" y="190" width="24" height="380" rx="12" fill="#fff" opacity=".18"/>
  <text x="380" y="400" font-family="Arial Black, Arial" font-weight="900" font-size="46" fill="${letra}" text-anchor="middle" transform="rotate(-90 380 400)">${nome}</text>
</svg>`);

// apagar: retângulos (no recorte) que ficam transparentes, para tirar pedaços do desenho vizinho
const limpar = (data, info, apagar = []) => apagar.forEach(({ x, y, w, h }) => {
  for (let j = y; j < Math.min(info.height, y + h); j++) for (let i = x; i < Math.min(info.width, x + w); i++) data[(j * info.width + i) * 4 + 3] = 0;
});

// fundo branco vira transparente; a cor do traço vira `cor` (ou mantém a original)
async function recortar(arq, { cor, extrair, largura, saida, apagar }) {
  let img = sharp(path.join(MARCA, arq));
  if (extrair) img = img.extract(extrair);
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const l = (data[i] + data[i + 1] + data[i + 2]) / 3;
    data[i + 3] = Math.round(Math.max(0, Math.min(255, (255 - l) * 1.25)));
    if (cor) { data[i] = cor[0]; data[i + 1] = cor[1]; data[i + 2] = cor[2]; }
  }
  limpar(data, info, apagar);
  await sharp(data, { raw: info }).resize({ width: largura }).png({ compressionLevel: 9 }).toFile(path.join(OUT, saida));
  console.log('ok', saida);
}

// fundo preto vira transparente e o traço branco fica branco (versão para fundo escuro)
async function recortarBranco(arq, { extrair, largura, saida, apagar }) {
  let img = sharp(path.join(MARCA, arq));
  if (extrair) img = img.extract(extrair);
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const l = (data[i] + data[i + 1] + data[i + 2]) / 3;
    data[i + 3] = Math.round(Math.max(0, Math.min(255, l * 1.25)));
    data[i] = data[i + 1] = data[i + 2] = 255;
  }
  limpar(data, info, apagar);
  await sharp(data, { raw: info }).resize({ width: largura }).png({ compressionLevel: 9 }).toFile(path.join(OUT, saida));
  console.log('ok', saida);
}

// avatar da logo: preto e branco com o contorno branco (marca/rosto-contorno.png). Só o fundo preto de fora
// do contorno fica transparente (preenchimento a partir das bordas); cabelo, bigode e traços continuam pretos.
async function rostoLogo() {
  const { data, info } = await sharp(path.join(MARCA, 'rosto-contorno.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const escuro = (i) => data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2] < 3 * 110;
  const visto = new Uint8Array(W * H);
  const fila = [];
  for (let x = 0; x < W; x++) fila.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) fila.push(y * W, y * W + W - 1);
  while (fila.length) {
    const i = fila.pop();
    if (visto[i] || !escuro(i)) continue;
    visto[i] = 1;
    data[i * 4 + 3] = 0;
    const x = i % W;
    if (x > 0) fila.push(i - 1);
    if (x < W - 1) fila.push(i + 1);
    if (i >= W) fila.push(i - W);
    if (i < W * (H - 1)) fila.push(i + W);
  }
  // o arquivo tem uma linha fina de moldura nas bordas: some junto com o fundo
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 8 || y < 8 || x >= W - 8 || y >= H - 8) data[(y * W + x) * 4 + 3] = 0;
  await sharp(data, { raw: info }).trim().resize({ width: 260 }).png({ compressionLevel: 9 }).toFile(path.join(OUT, 'rosto-logo.png'));
  console.log('ok rosto-logo.png');
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });

  for (const it of C.itens) {
    const alvo = path.join(OUT, `${it.id}.webp`);
    if (fs.existsSync(alvo)) continue;
    const buf = it.foto ? await baixar(`${BASE}/items/images/large/${it.foto}.webp`) : await sharp(lata(it.lata, it.nome.toUpperCase())).png().toBuffer();
    await sharp(buf).resize(760, 760, { fit: 'cover' }).webp({ quality: 80 }).toFile(alvo);
    console.log('ok', it.id);
  }

  const capa = await baixar(`${BASE}/cover.webp`);
  await sharp(capa).resize(1600, 900, { fit: 'cover' }).webp({ quality: 80 }).toFile(path.join(OUT, 'loja.webp'));
  await sharp(path.join(OUT, 'ej-carne-cerveja.webp')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(path.join(OUT, 'og.jpg'));

  const VERDE = [5, 84, 52]; // #055434
  // arquivos da marca: 2527 x 2527
  await recortar('logo-verde.png', { cor: VERDE, largura: 380, saida: 'nome.png', extrair: { left: 430, top: 270, width: 1680, height: 540 }, apagar: [{ x: 480, y: 420, w: 640, h: 120 }] });
  await recortar('logo-verde.png', { cor: VERDE, largura: 720, saida: 'mascote.png', extrair: { left: 540, top: 690, width: 1460, height: 1330 }, apagar: [{ x: 0, y: 0, w: 260, h: 120 }, { x: 1200, y: 0, w: 260, h: 120 }] });
  await recortar('rosto-preto.png', { cor: VERDE, largura: 260, saida: 'rosto.png' });
  await recortarBranco('rosto-contorno.png', { largura: 260, saida: 'rosto-branco.png' });
  await rostoLogo();
  // avatar animado (abertura e troca de tela): rosto sem os dois olhos + a piscadela recortada da logo;
  // os olhos abertos são desenhados em CSS por cima. Coordenadas no arquivo da marca (2527 x 2527)
  await recortar('rosto-preto.png', { cor: VERDE, largura: 520, saida: 'rosto-sem-olhos.png', apagar: [{ x: 1238, y: 1398, w: 270, h: 122 }, { x: 1700, y: 1352, w: 118, h: 128 }] });
  await recortar('rosto-preto.png', { cor: VERDE, largura: 56, saida: 'piscada.png', extrair: { left: 1238, top: 1398, width: 270, height: 122 } });
  // fotos do carrossel da capa, enviadas pelo cliente (fotos/capa-*.png)
  for (const f of fs.readdirSync(path.join(__dirname, 'fotos')).filter((x) => /^capa-.*\.png$/.test(x))) {
    await sharp(path.join(__dirname, 'fotos', f)).resize({ width: 1000 }).webp({ quality: 80 }).toFile(path.join(OUT, f.replace('.png', '.webp')));
  }
  // foto das avaliações (fotos/avaliacao.png): só a parte de cima; as métricas do Google são refeitas em HTML
  await sharp(path.join(__dirname, 'fotos', 'avaliacao.png')).extract({ left: 120, top: 0, width: 1200, height: 1075 }).resize({ width: 900 }).webp({ quality: 80 }).toFile(path.join(OUT, 'avaliacao.webp'));
  // foto da fachada enviada pelo cliente (marca/fachada.png)
  await sharp(path.join(MARCA, 'fachada.png')).resize({ width: 900 }).webp({ quality: 80 }).toFile(path.join(OUT, 'fachada.webp'));

  // favicon: rosto verde sobre quadrado claro
  const rosto = await sharp(path.join(OUT, 'rosto.png')).resize(54, 54).toBuffer();
  await sharp({ create: { width: 64, height: 64, channels: 4, background: '#F6EFE0' } }).composite([{ input: rosto, left: 5, top: 5 }]).png().toFile(path.join(OUT, 'favicon.png'));
  console.log('ok marca');
})();
