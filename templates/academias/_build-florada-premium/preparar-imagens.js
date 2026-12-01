// Prepara as fotos do Florada Premium: lê os JPGs originais do Unsplash (pasta passada no argumento, um <id>.jpg por
// foto), recorta, converte para WebP e grava img/fotos/ e img/creditos.json.
//
// Uso (sharp instalado fora do projeto):
//   NODE_PATH=<pasta com node_modules> node preparar-imagens.js <pasta com os jpg>
// Para baixar os originais: https://unsplash.com/photos/<id>/download?w=2400
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ORIGEM = process.argv[2];
if (!ORIGEM) { console.error('uso: node preparar-imagens.js <pasta com os jpg>'); process.exit(1); }

// nome final, id no Unsplash, autor, formato e enquadramento (pos) ou área aproveitada (x, y, largura e altura em fração)
const FOTOS = [
  // capa: um dia no clube (manhã, tarde e fim de tarde), na versão larga e na em pé do celular
  ['capa-manha', 'GaprWyIw66o', 'Kaylee Garrett', 'largo'],
  ['capa-manha-cel', 'GaprWyIw66o', 'Kaylee Garrett', 'alto'],
  ['capa-tarde', 'GA2sc8nIOsk', 'Drew Dau', 'largo'],
  ['capa-tarde-cel', 'GA2sc8nIOsk', 'Drew Dau', 'alto'],
  ['capa-noite', 'zdSoe8za6Hs', 'Levi Guzman', 'largo'],
  ['capa-noite-cel', 'zdSoe8za6Hs', 'Levi Guzman', 'alto'],
  // modalidades
  ['mod-ioga', 'wmZNEGkcsmw', 'Erik Brolin', 'coluna'],
  ['mod-pilates', 'cZ0WYsBFHhs', 'Roxana Popovici', 'coluna'],
  ['mod-danca', 'JPSKw2XEiGg', 'Pedro Pulido', 'coluna'],
  ['mod-natacao', 'LkaGRQiic78', 'Jeremy Bishop', 'coluna'],
  ['mod-sauna', 'DikHsTqNWKY', 'HUUM', 'coluna'],
  ['mod-nutricao', 'GrdJp16CPk8', 'Jason Briscoe', 'coluna', { area: [0.1, 0, 0.46, 1] }],
  // espaços do clube (carrossel)
  ['esp-deck', 'NR5AxLbyNNI', 'Abhayaranya Yoga Ashram', 'paisagem'],
  ['esp-piscina', 'LVn0HMq1Pcg', 'Alea Long', 'paisagem', { area: [0, 0.3, 1, 0.55] }],
  ['esp-pilates', '5JQxj-zc5ng', 'Roxana Popovici', 'paisagem'],
  ['esp-jardim', '3iGhO66QD44', 'Federico Velazco', 'paisagem'],
  ['esp-sauna', 'Yr27GeesjZU', 'Auroom Wellness', 'paisagem'],
  ['esp-cozinha', 'VepJDAuitQ4', 'Clark Douglas', 'paisagem', { area: [0, 0.34, 1, 0.66] }],
  // galeria por categoria
  ['gal-gramado', 'dQm-kS_l1dg', 'Abhayaranya Yoga Ashram', 'retrato'],
  ['gal-meditacao', 'rOn57CBgyMo', 'Benjamin Child', 'paisagem'],
  ['gal-cachorro', 'OzmSK5OnQrw', 'Vitaly Gariev', 'paisagem'],
  ['gal-guerreira', 'k-sCcKy6ED4', 'Vitaly Gariev', 'paisagem'],
  ['gal-arvores', 'V22ox7acPRQ', 'Vitaly Gariev', 'paisagem'],
  // fotos das seções (manifesto, fundos, faixa, planos e contato)
  ['manif-dupla', 'q5Ngc7auKJI', 'Vitaly Gariev', 'retrato', { area: [0.25, 0, 0.5, 1] }],
  ['manif-deck', 'CBHwsbwpTKA', 'Rodrigo Rodrigues, WOLF ART', 'retrato'],
  ['manif-estudio', 'snM3yEpvklU', 'SUNDAY II SUNDAY', 'retrato'],
  ['dia-fundo', '5jFgXl7JTec', 'Annegret Kammer', 'banda'],
  ['pausa-fundo', '3QDlhW8Sr6s', 'Benjamin Child', 'banda', { area: [0, 0.18, 1, 0.6] }],
  ['faixa-parque', 'iS8HtwKw_SY', 'Vitaly Gariev', 'banda'],
  ['depo-fundo', '2cSiUpeySm0', 'Marcos Paulo Prado', 'banda', { area: [0, 0.32, 1, 0.42] }],
  ['planos-turma', 'gJtDg6WfMlQ', 'bruce mars', 'retrato', { area: [0.2, 0, 0.6, 1] }],
  ['contato-foto', 'jBPn5_4kfO4', 'Kira Severinova', 'retrato'],
  ['gal-flores', 'MMlGbX9BmAo', 'Roxxie Blackham', 'paisagem'],
  ['gal-turma', 'uttmX1JMdKU', 'Vitaly Gariev', 'paisagem'],
  ['gal-salto', 'eNj4Kw4qu2g', 'Dynamic Wang', 'retrato'],
  ['gal-reformer', 'Zp4APUiwEsM', 'Roxana Popovici', 'paisagem'],
  ['gal-reformer-2', 'lKe5jm-Sypw', 'Roxana Popovici', 'retrato'],
  ['gal-solo', 'Mlnt5avLxaY', 'Jan Suchánek', 'retrato'],
  ['gal-janela', 'SIqmq_6726Y', 'Dmitriy Frantsev', 'retrato'],
  ['gal-mar', 'mVXZfwNkZ68', 'Anastase Maragos', 'retrato'],
  ['gal-nado', 'i9QWgoRAdxI', 'Efe Kurnaz', 'retrato'],
  ['gal-boia', 'S-llxYh3GzI', 'Haley Phelps', 'paisagem'],
  ['gal-petalas', 'v8ePm909ySM', 'Klara Kulikova', 'retrato'],
  ['gal-roupao', 'I3VF9Cu4agc', 'Usen Parmanov', 'paisagem'],
  ['gal-bowl', 'pH5iJPNf6zA', 'Alexis Chloe', 'paisagem'],
  ['gal-acai', 'yIh0i6TYGrs', 'Vicky Ng', 'retrato'],
  ['gal-suco', 'emCo5aD03Dk', 'Farzan Farzadi', 'retrato'],
  // equipe
  ['prof-livia', 't1NEMSm1rgI', 'Dane Wetton', 'retrato', { area: [0.22, 0, 0.56, 1] }],
  ['prof-helena', '6qt97brSGYo', 'Devin Santiago', 'retrato', { area: [0.12, 0, 0.62, 1] }],
  ['prof-bianca', 'zvq2QmT0GAY', 'Rodrigo Rodrigues, WOLF ART', 'retrato', { area: [0, 0.12, 1, 0.66] }],
  ['prof-marina', 'hn2oWbKODUc', 'Gabriel Martin', 'retrato', { area: [0, 0.05, 1, 0.66] }],
  ['prof-julia', 'Wizx_W6ZNnM', 'Vitaly Gariev', 'retrato'],
  ['prof-carolina', 'Z72YujnOrlY', 'Julia Rekamie', 'retrato', { area: [0, 0, 1, 0.66] }],
  // Instagram, agendamento, dúvidas e rodapé
  ['insta-arvore', 'tm_uZJlYPR8', 'Vitaly Gariev', 'quadrado'],
  ['insta-danca', 'p0IHSp2MeEw', 'Dynamic Wang', 'quadrado'],
  ['insta-shake', 'XB1Hf_4z80w', 'Caroline Attwood', 'quadrado'],
  ['insta-palmeiras', 'otiIoNQz7Ag', 'Rodrigo Rodrigues, WOLF ART', 'quadrado', { area: [0, 0.08, 1, 0.66] }],
  ['insta-ipe-amarelo', '3gGArcO-7Hc', 'José Antônio De Freitas Neto', 'quadrado'],
  ['insta-dupla', 'Wcqs1onUH8k', 'Vitaly Gariev', 'quadrado'],
  ['agenda-fundo', 'F2qh3yjz6Jk', 'kike vega', 'banda'],
  ['duvidas', 'RCdHGrKosqM', 'Salah Pictures', 'retrato'],
  ['rodape-ipe', '3iGhO66QD44', 'Federico Velazco', 'banda'],
];

// largura, altura de cada formato
const MEDIDAS = { largo: [1920, 1080], alto: [900, 1500], coluna: [900, 1350], paisagem: [1400, 940], retrato: [900, 1200], quadrado: [720, 720], banda: [1920, 1100] };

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
    await img.resize(w, h, { fit: 'cover', position: op.pos || 'attention' }).webp({ quality: ['largo', 'banda'].includes(formato) ? 70 : 74 }).toFile(path.join(destino, `${nome}.webp`));
    if (!creditos.some((c) => c.url.endsWith(id))) creditos.push({ arq: nome, autor, fonte: 'Unsplash', url: `https://unsplash.com/photos/${id}` });
    console.log('ok', nome);
  }
  fs.writeFileSync(path.join(__dirname, 'img', 'creditos.json'), JSON.stringify(creditos, null, 1));
})();
