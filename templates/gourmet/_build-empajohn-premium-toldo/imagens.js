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

(async () => {
  await sharp(path.join(__dirname, 'fotos', 'perfil-instagram.png')).webp({ quality: 84 }).toFile(path.join(__dirname, 'img', 'perfil-instagram.webp'));
  for (const id of RECORTES) await recortar(id);
})();
