// Prepara as fotos do Cotavia Premium: lê os JPGs originais do Unsplash (pasta passada no argumento,
// um arquivo <id>.jpg por foto), recorta, converte para WebP e grava img/fotos/ e img/creditos.json.
//
// Uso (sharp instalado fora do projeto):
//   NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ORIGEM = process.argv[2];
if (!ORIGEM) { console.error('uso: node preparar-imagens.js <pasta com os jpg>'); process.exit(1); }

// nome final, id no Unsplash e formato (retrato 4:5, alto 3:4, paisagem 3:2 ou largo 16:9)
// os cinco retratos são da mesma sessão de fotos, para a equipe parecer uma equipe
const FOTOS = [
  ['equipe-beatriz', 'WpY9Bh0vTDU', 'retrato'],
  ['equipe-henrique', 'gsxSEDbyzsE', 'retrato'],
  ['equipe-luisa', 'niyAwrzx8jc', 'retrato'],
  ['equipe-daniel', 'oBvOQWDZBXY', 'retrato'],
  ['equipe-rafael', 'd7y0cuJP-G8', 'retrato'],
  // advogados (só com a advocacia ligada)
  ['equipe-renata-q', '4mUk_DFImbI', 'retrato'],
  ['equipe-tiago', 'qIZNyuZe638', 'retrato'],
  ['equipe-livia', 'mpDV4xaFP8c', 'retrato'],
  ['bh-serra', '2SrlqYNVd9M', 'largo'],
  ['bh-cidade', 'jZ5bhl_PI-E', 'paisagem'],
  ['bh-praca', 'KCcrQM9A6ow', 'alto'],
  ['bh-horizonte', 'ZRde8kThj3U', 'paisagem'],
  ['mei-costura', 'U9P-TqsilE8', 'paisagem'],
  ['mei-atelie', '_dgsediw0wA', 'alto'],
  ['mei-salao', 'PLKUiQNKcLo', 'paisagem'],
  ['micro-padaria', 'gXtjafs-2CE', 'paisagem'],
  ['micro-loja', 'Mis5fyJi7Q0', 'paisagem'],
  ['liberal-arquiteto', 'HtBlQdxfG9k', 'paisagem'],
  ['liberal-psicologa', 'rG5elqddGzo', 'paisagem'],
  ['liberal-medica', 'GBcLdqOBbXE', 'paisagem'],
  ['trib-calculadora', '41Tt5VQFSdA', 'paisagem'],
  ['trib-papeis', 'PUd6C90Isp0', 'paisagem'],
  ['trib-guia', '8XrYtOYQDRU', 'alto'],
  ['estrategia-quadro', 'CdTQI-Nh7J4', 'paisagem'],
  ['estrategia-tela', 'NNFACGKyzZw', 'paisagem'],
  ['estrategia-roda', 'rgKX4o2xSqI', 'paisagem'],
  ['reuniao-mesa', 's2Tcv1uulc8', 'paisagem'],
  ['cliente-empresaria', 'VyDCzdXNZP0', 'alto'],
  ['escritorio-sala', 'xaGFrbbJuAo', 'paisagem'],
  ['escritorio-vidro', 'fllxjm9v_eE', 'paisagem'],
  ['escritorio-reuniao', 'ZDFEZO9uemE', 'paisagem'],
  ['escritorio-mesa', 'ML5m44ZgIsU', 'paisagem'],
  ['escritorio-estacao', 'K9DZz7B8sCU', 'paisagem'],
  ['escritorio-canto', 'ieDXimQcLeM', 'paisagem'],
  ['recepcao-telefone', '00LhOqFc90Q', 'paisagem'],
];

const MEDIDAS = { retrato: [880, 1100], alto: [1050, 1400], paisagem: [1500, 1000], largo: [1920, 1080] };

(async () => {
  const destino = path.join(__dirname, 'img', 'fotos');
  fs.mkdirSync(destino, { recursive: true });
  const creditos = [];
  for (const [nome, id, formato] of FOTOS) {
    const [w, h] = MEDIDAS[formato];
    await sharp(path.join(ORIGEM, `${id}.jpg`))
      .resize(w, h, { fit: 'cover', position: sharp.strategy.attention })
      .webp({ quality: 72 })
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
