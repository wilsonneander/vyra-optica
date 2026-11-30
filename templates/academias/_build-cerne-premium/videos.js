// Monta os vídeos do Cerne Premium a partir de clipes do Mixkit (licença livre Mixkit, sem marca d'água).
// Saem em preto e branco, para combinar com a paleta (preto, branco, cinza e o roxo só nos detalhes).
// Os clipes originais (720p) ficam numa pasta fora do projeto; o resultado vai para img/video/ (MP4 sem som + pôster WebP).
// Uso:
//   FFMPEG=<caminho do ffmpeg> CLIPES=<pasta com os .mp4 do Mixkit> node videos.js
// Download dos clipes: https://assets.mixkit.co/videos/<id>/<id>-720.mp4
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FF = process.env.FFMPEG || 'ffmpeg';
const CLIPES = process.env.CLIPES;
if (!CLIPES) { console.error('defina CLIPES=<pasta com os clipes do Mixkit>'); process.exit(1); }
const OUT = path.join(__dirname, 'img', 'video');
fs.mkdirSync(OUT, { recursive: true });
const X = 0.4; // duração do escurecer entre clipes

// [arquivo, largura, altura, crf, [[id, início, duração], ...]]
const VIDEOS = [
  // capa: halteres, levantamento terra, barra e avanço, no escuro
  ['capa', 1280, 720, 30, [[11830, 2, 3.4], [44414, 3, 3.4], [23635, 2, 3.4], [52110, 2, 3.4]]],
  // método: o professor acompanhando o treino
  ['metodo', 1280, 720, 30, [[47757, 3, 4.2], [44434, 2, 4]]],
  // aula experimental: o primeiro treino
  ['aula', 1280, 720, 31, [[45874, 1, 4], [16190, 2, 4]]],
];

for (const [nome, W, H, crf, segs] of VIDEOS) {
  const args = ['-v', 'error', '-y'];
  let fil = '';
  segs.forEach(([id, ini, dur], n) => {
    args.push('-ss', String(ini), '-t', String(dur), '-i', path.join(CLIPES, `${id}.mp4`));
    const fades = segs.length > 1 ? `,fade=t=in:st=0:d=${n ? X : 0.01},fade=t=out:st=${(dur - X).toFixed(2)}:d=${X}` : '';
    fil += `[${n}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=25,hue=s=0,eq=contrast=1.08,format=yuv420p,setsar=1,setpts=PTS-STARTPTS${fades}[v${n}];`;
  });
  fil += `${segs.map((_, n) => `[v${n}]`).join('')}concat=n=${segs.length}:v=1:a=0[saida]`;
  args.push('-filter_complex', fil, '-map', '[saida]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-movflags', '+faststart', path.join(OUT, `${nome}.mp4`));
  execFileSync(FF, args);
  execFileSync(FF, ['-v', 'error', '-y', '-ss', '1', '-i', path.join(OUT, `${nome}.mp4`), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '70', path.join(OUT, `${nome}.webp`)]);
  console.log('ok', nome, `${(fs.statSync(path.join(OUT, `${nome}.mp4`)).size / 1e6).toFixed(1)} MB`);
}
