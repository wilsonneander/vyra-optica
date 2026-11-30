// Prepara as fotos do Cerne Premium: lê os JPGs originais do Unsplash (pasta passada no argumento, um <id>.jpg por
// foto), recorta, converte para WebP e grava img/fotos/ e img/creditos.json.
//
// Uso (sharp instalado fora do projeto):
//   NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>
// Para baixar os originais: https://unsplash.com/photos/<id>/download?force=true&w=2400
// Os pares de evolução (evo-*-antes e evo-*-depois) são a mesma pessoa na mesma sessão de fotos, recortados no mesmo formato.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ORIGEM = process.argv[2];
if (!ORIGEM) { console.error('uso: node preparar-imagens.js <pasta com os jpg>'); process.exit(1); }

// nome final, id no Unsplash, autor, formato e enquadramento (pos) ou área aproveitada (x, y, largura e altura em fração)
const FOTOS = [
  ['capa-retrato', 'Jx81mPHWnts', 'Nate Johnston', 'alto', { pos: 'attention' }],
  ['capa-acao', 'Jx81mPHWnts', 'Nate Johnston', 'largo', { area: [0, 0.4, 1, 0.44] }],
  ['capa-fundo', 'wZlsHihO2g4', 'Ambitious Studio, Rick Barrett', 'largo'],
  ['sobre-turma', '6ESp0qoio_I', 'Vitaly Gariev', 'paisagem'],
  ['mod-musculacao', 'fzRHBwNygMI', 'Samuel Girven', 'capitulo', { pos: 'centre' }],
  ['mod-pilates', '8Olu7LKfpOQ', 'Ahmet Kurt', 'capitulo', { area: [0.3, 0, 0.5, 1] }],
  ['mod-muay-thai', 'M8UwjHgMA5E', 'Anastase Maragos', 'capitulo', { area: [0, 0.18, 1, 0.82] }],
  ['mod-boxe', 'JDJp2YHy6ow', 'Virgyl Sowah', 'capitulo', { area: [0.2, 0, 0.62, 1] }],
  ['mod-danca', '_JhIXm__XiI', 'Dynamic Wang', 'capitulo', { pos: 'centre' }],
  ['mod-crossfit', 'HvAWrI2Pbjs', 'Marvin Cors', 'capitulo', { area: [0.18, 0, 0.6, 1] }],
  ['mod-personal', 'qbktVctZKL4', 'Vitaly Gariev', 'capitulo', { area: [0.3, 0, 0.55, 1] }],
  ['prof-helio', 'Tf2Tp7bDk3I', 'Asso Myron', 'retrato', { area: [0.25, 0, 0.5, 1] }],
  ['prof-rafael', '8a4vflYr7gs', 'Vitaly Gariev', 'retrato', { area: [0.3, 0, 0.42, 1] }],
  ['prof-julia', 'eA158eRB13E', 'Ahmet Kurt', 'retrato', { area: [0, 0.18, 1, 0.7] }],
  ['prof-mei', 'HtJH8BPw_As', 'Diao Darius', 'retrato', { area: [0, 0.12, 1, 0.66] }],
  ['prof-thiago', 'lLdE0P2SJBM', 'Marvin Cors', 'retrato', { area: [0.05, 0.22, 0.9, 0.62] }],
  ['prof-naira', 'BW9F8VI4fzE', 'Mhajr Invincible', 'retrato', { area: [0, 0.08, 1, 0.66] }],
  ['est-salao', 'aw9cszR7FGU', 'Ambitious Studio, Rick Barrett', 'paisagem'],
  ['est-halteres', 'uGw4uTB5TfA', 'Brett Jordan', 'paisagem'],
  ['est-pilates', 'GQuXJnv4t60', 'Maverick Frame', 'paisagem'],
  ['est-lounge', 'A215zjbHZq0', 'David Clarke', 'paisagem'],
  ['est-ringue', 'TeL4E6S5BQU', 'Temple Noble Art', 'paisagem'],
  ['est-vestiario', 'B2ZQeEBvr64', 'Claudio Schwarz', 'paisagem'],
  ['est-piscina', 'wv1_sjfz_Es', 'Maverick Frame', 'paisagem'],
  ['est-fachada', '_b4NT2WV1p4', 'Kouji Tsuru', 'paisagem'],
  ['est-pesos', 'hMz9BimiFRQ', 'Amine Ben Mohamed', 'paisagem'],
  ['est-sala', 'y2r8vr9Rwrk', 'Julia Taubitz', 'paisagem'],
  ['est-cardio', 'M60S0E3XuM8', 'Palak Pitroda', 'paisagem'],
  ['est-box', 'CtqoeOJlImQ', 'Labib Jaffar', 'paisagem'],
  ['aula-danca', '3ckWUnaCxzc', 'Danielle Cerullo', 'paisagem'],
  ['aula-kettlebell', 'SMaujCcYGHo', 'Vitaly Gariev', 'paisagem'],
  ['aula-caixa', 'wy_L8W0zcpI', 'Meghan Holmes', 'paisagem'],
  // evolução: fotos ilustrativas em preto e branco, sem rosto, de pessoas diferentes (no site real, só fotos autorizadas do mesmo aluno)
  ['evo-carla-antes', 'Fu7RNjl-pW0', 'Fuu J', 'evolucao', { area: [0.12, 0, 0.62, 1], cinza: true }],
  ['evo-carla-depois', 'die0bUSQ4js', 'Alexander Krivitskiy', 'evolucao', { area: [0, 0, 0.82, 1], cinza: true }],
  ['evo-sofia-antes', 'KswNFGi1s44', 'Sasun Bughdaryan', 'evolucao', { area: [0, 0.18, 1, 0.62], cinza: true }],
  ['evo-sofia-depois', 'v3jlOMgK6V8', 'Alexander Krivitskiy', 'evolucao', { area: [0, 0.12, 1, 0.75], cinza: true }],
  ['blog-comeco', 'gWQNG2wMLwA', 'Sincerely Media', 'paisagem'],
  ['blog-descanso', 'wRV4i6LhRoE', 'Gabbiistudios', 'paisagem'],
];

// largura, altura e foco padrão de cada formato
const MEDIDAS = { alto: [1000, 1400], largo: [1920, 1080], capitulo: [1100, 1400], retrato: [800, 1000], paisagem: [1500, 1000], evolucao: [1100, 1100] };

(async () => {
  const destino = path.join(__dirname, 'img', 'fotos');
  fs.mkdirSync(destino, { recursive: true });
  const creditos = [];
  for (const [nome, id, autor, formato, op = {}] of FOTOS) {
    const [w, h] = MEDIDAS[formato];
    let img = sharp(path.join(ORIGEM, `${id}.jpg`)).rotate();
    if (op.area) {
      const m = await img.metadata();
      const [x, y, lw, lh] = op.area;
      img = sharp(await img.extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(lw * m.width), height: Math.round(lh * m.height) }).toBuffer());
    }
    if (op.cinza) img = img.grayscale();
    await img.resize(w, h, { fit: 'cover', position: op.pos || 'attention' }).webp({ quality: formato === 'largo' ? 70 : 74 }).toFile(path.join(destino, `${nome}.webp`));
    creditos.push({ arq: nome, autor, fonte: 'Unsplash', url: `https://unsplash.com/photos/${id}` });
    console.log('ok', nome);
  }
  fs.writeFileSync(path.join(__dirname, 'img', 'creditos.json'), JSON.stringify(creditos, null, 1));
})();
