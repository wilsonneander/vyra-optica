// Converte as fotos próprias deste modelo (fotos/*.png) para webp em img/.
// As outras fotos, a marca, os vídeos e o mapa vêm do primeiro modelo (_build-empajohn-premium/img), sem cópia no git.
// Uso (sharp instalado fora do projeto): NODE_PATH=<pasta com node_modules> node imagens.js
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const FOTOS = [
  // fachada horizontal, sem guarda-sol e cadeiras, enviada pelo cliente: metade da seção "A loja"
  ['fachada-horizontal.png', 'fachada-horizontal.webp', 1672],
  // Empajohn e empadão na mesa de Natal, enviada pelo cliente: o fundo que aparece quando a porta da capa abre
  ['capa-aberta.png', 'capa-aberta.webp', 1600],
];

(async () => {
  for (const [de, para, larg] of FOTOS) {
    const saida = path.join(__dirname, 'img', para);
    await sharp(path.join(__dirname, 'fotos', de)).resize({ width: larg, withoutEnlargement: true }).webp({ quality: 80 }).toFile(saida);
    console.log('ok', para, Math.round(fs.statSync(saida).size / 1024) + 'KB');
  }
})();
