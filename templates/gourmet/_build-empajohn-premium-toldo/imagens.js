// Gera as imagens próprias deste modelo em img/:
//  - perfil-instagram.webp: arte do perfil feita pela agência (fundo da seção do Instagram);
//  - rec-*.webp: as MiniJohns recortadas do fundo de madeira das fotos do cardápio, para aparecerem soltas na página.
// As outras fotos, a marca, os vídeos e o mapa vêm dos dois primeiros modelos, sem cópia no git.
// Uso (sharp instalado fora do projeto): NODE_PATH=<pasta com node_modules> node imagens.js
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const BASE = path.join(__dirname, '..', '_build-empajohn-premium', 'img');
const RECORTES = ['frango-requeijao', 'carne-sol', 'carne-cerveja', 'caipira', 'palmijohn', 'caprese', 'funghi', 'cheesecake', 'johnnybrown'];

// a forminha é convexa: o contorno dela é a casca convexa dos pontos que não são madeira
const cascaConvexa = (pts) => {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const meia = (lista) => {
    const h = [];
    for (const p of lista) {
      while (h.length > 1 && cruz(h.at(-2), h.at(-1), p) <= 0) h.pop();
      h.push(p);
    }
    h.pop();
    return h;
  };
  return [...meia(pts), ...meia([...pts].reverse())];
};

async function recortar(id) {
  const arq = path.join(BASE, `mj-${id}.webp`);
  const { data, info } = await sharp(arq).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  // papel-alumínio (cinza, pouca saturação) e massa (clara); a madeira é escura e muito saturada
  const alvo = new Uint8Array(w * h);
  for (let y = Math.round(h * 0.2); y < h * 0.9; y++) {
    for (let x = Math.round(w * 0.06); x < w * 0.94; x++) {
      const k = (y * w + x) * 3;
      const mx = Math.max(data[k], data[k + 1], data[k + 2]), mn = Math.min(data[k], data[k + 1], data[k + 2]);
      const sat = (mx - mn) / mx;
      if ((mx > 85 && sat < 0.34) || (mx > 196 && sat < 0.66)) alvo[y * w + x] = 1;
    }
  }
  // tira pontos soltos (reflexos na madeira): só fica quem tem vizinhança cheia
  const pts = [];
  for (let y = 4; y < h - 4; y++) {
    for (let x = 4; x < w - 4; x++) {
      if (!alvo[y * w + x]) continue;
      let n = 0;
      for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) n += alvo[(y + j) * w + x + i];
      if (n > 30) pts.push([x, y]);
    }
  }
  const casca = cascaConvexa(pts);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><polygon points="${casca.map((p) => p.join(',')).join(' ')}" fill="#fff" stroke="#fff" stroke-width="1" stroke-linejoin="round"/></svg>`;
  const mascara = await sharp(Buffer.from(svg)).blur(1.1).png().toBuffer();
  const xs = casca.map((p) => p[0]), ys = casca.map((p) => p[1]);
  const left = Math.max(0, Math.min(...xs) - 4), top = Math.max(0, Math.min(...ys) - 4);
  const saida = path.join(__dirname, 'img', `rec-${id}.webp`);
  const solta = await sharp(arq).ensureAlpha().composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  await sharp(solta).extract({ left, top, width: Math.min(w - left, Math.max(...xs) - left + 5), height: Math.min(h - top, Math.max(...ys) - top + 5) })
    .resize({ width: 720, kernel: 'lanczos3' }).sharpen({ sigma: 0.8 }).webp({ quality: 86, alphaQuality: 95 }).toFile(saida);
  const m = await sharp(saida).metadata();
  console.log('ok', path.basename(saida), `${m.width}x${m.height}`, Math.round(fs.statSync(saida).size / 1024) + 'KB');
}

// latas enviadas com fundo branco: o branco ligado à borda sai e entra a cor da carta
const LATAS = [['pepsi-black', '#12306E'], ['sprite', '#0A5A2C']];
async function lata(id, cor) {
  const W = 760;
  const base = sharp(path.join(__dirname, 'fotos', `${id}.png`)).flatten({ background: '#fff' });
  const recorte = await sharp(await base.trim({ background: '#fff', threshold: 12 }).extend({ top: 4, bottom: 4, left: 4, right: 4, background: '#fff' }).toBuffer())
    .resize({ height: 560 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info: { width: w, height: h } } = recorte;
  const fora = new Uint8Array(w * h), fila = [0];
  fora[0] = 1;
  while (fila.length) {
    const k = fila.pop(), x = k % w;
    for (const v of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) {
      if (v < 0 || v >= w * h || fora[v] || Math.min(data[v * 3], data[v * 3 + 1], data[v * 3 + 2]) < 238) continue;
      fora[v] = 1;
      fila.push(v);
    }
  }
  const alfa = Buffer.from(fora.map((v) => (v ? 0 : 255)));
  // encolhe a borda um pouco para não sobrar contorno branco
  const suave = await sharp(alfa, { raw: { width: w, height: h, channels: 1 } }).blur(1.4).linear(2.4, -230).toColourspace('b-w').raw().toBuffer();
  const rgba = Buffer.alloc(w * h * 4);
  for (let k = 0; k < w * h; k++) { data.copy(rgba, k * 4, k * 3, k * 3 + 3); rgba[k * 4 + 3] = suave[k]; }
  const solta = await sharp(rgba, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  await sharp({ create: { width: W, height: W, channels: 3, background: cor } }).composite([{ input: solta, left: Math.round((W - w) / 2), top: 62 }])
    .webp({ quality: 86 }).toFile(path.join(__dirname, 'img', `${id}.webp`));
  console.log('ok', id);
}

(async () => {
  for (const [id, cor] of LATAS) await lata(id, cor);
  await sharp(path.join(__dirname, 'fotos', 'perfil-instagram.png')).webp({ quality: 84 }).toFile(path.join(__dirname, 'img', 'perfil-instagram.webp'));
  for (const id of RECORTES) await recortar(id);
})();
