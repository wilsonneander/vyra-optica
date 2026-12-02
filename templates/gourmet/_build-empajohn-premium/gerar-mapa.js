// Gera o mapa estático do Empajohn a partir de tiles do OpenStreetMap, recolorido na paleta da marca.
// Mesmo método do THD (templates/assessoria-provedor/_build/gerar-mapa.js). Nunca usar mapa do Google.
//
// Uso (sharp instalado fora do projeto), dentro de _build-empajohn-premium/:
//   node gerar-mapa.js img/mapa_asa-sul.webp
//
// Ponto: CLS 209/210, Asa Sul, Brasília (coordenada do OpenStreetMap).
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const [lat, lon, Z] = [-15.82312, -47.90510, 16];
const W = 1240, H = 760;
const OUT = process.argv[2];
if (!OUT) { console.error('uso: node gerar-mapa.js <saida.webp>'); process.exit(1); }

// rampa de cor do escuro dos rótulos ao claro das ruas, e cor dos parques e da água
const RAMPA = [[0, [5, 52, 33]], [0.55, [70, 120, 92]], [0.82, [222, 214, 192]], [0.92, [242, 235, 219]], [1, [253, 250, 243]]];
const AGUA = [178, 205, 186];

const n = 2 ** Z;
const px = (lon + 180) / 360 * n * 256;
const r = lat * Math.PI / 180;
const py = (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n * 256;
const x0 = px - W * 0.68, y0 = py - H / 2; // ponto a 68% da largura, livre do cartão de informações
const tx0 = Math.floor(x0 / 256), ty0 = Math.floor(y0 / 256);
const tx1 = Math.floor((x0 + W) / 256), ty1 = Math.floor((y0 + H) / 256);

const cache = path.join(__dirname, 'tiles');
fs.mkdirSync(cache, { recursive: true });

async function tile(x, y) {
  const f = path.join(cache, `${Z}_${x}_${y}.png`);
  if (!fs.existsSync(f)) {
    const res = await fetch(`https://tile.openstreetmap.org/${Z}/${x}/${y}.png`, { headers: { 'User-Agent': 'static-map-builder/1.0' } });
    if (!res.ok) throw new Error(`tile ${x},${y}: ${res.status}`);
    fs.writeFileSync(f, Buffer.from(await res.arrayBuffer()));
    await new Promise((ok) => setTimeout(ok, 150));
  }
  return f;
}

const cor = (t) => {
  for (let i = 1; i < RAMPA.length; i++) if (t <= RAMPA[i][0]) {
    const [a, ca] = RAMPA[i - 1], [b, cb] = RAMPA[i], k = (t - a) / (b - a);
    return ca.map((v, j) => v + (cb[j] - v) * k);
  }
  return RAMPA.at(-1)[1];
};

(async () => {
  const comps = [];
  for (let x = tx0; x <= tx1; x++) for (let y = ty0; y <= ty1; y++)
    comps.push({ input: await tile(x, y), left: (x - tx0) * 256, top: (y - ty0) * 256 });
  const big = await sharp({ create: { width: (tx1 - tx0 + 1) * 256, height: (ty1 - ty0 + 1) * 256, channels: 3, background: '#fff' } })
    .composite(comps).png().toBuffer();
  const { data } = await sharp(big)
    .extract({ left: Math.round(x0 - tx0 * 256), top: Math.round(y0 - ty0 * 256), width: W, height: H })
    .removeAlpha().raw().toBuffer({ resolveWithObject: true });

  for (let i = 0; i < data.length; i += 3) {
    const R = data[i], G = data[i + 1], B = data[i + 2];
    const l = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
    const verdeOuAgua = (B > R + 25 && B > G) || (G > R + 18 && G > B + 8);
    const c = verdeOuAgua ? AGUA : cor(Math.min(1, Math.max(0, l)));
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2];
  }
  await sharp(data, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 84 }).toFile(OUT);
  console.log('ok', OUT, tx1 - tx0 + 1, 'x', ty1 - ty0 + 1, 'tiles');
})();
