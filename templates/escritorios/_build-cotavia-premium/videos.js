// Monta os vídeos do Cotavia Premium a partir de clipes do Mixkit (licença livre Mixkit, sem marca d'água).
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
const X = 0.45; // duração do escurecer entre clipes (passagem pelo preto, compatível com ffmpeg antigo sem xfade)

// [arquivo, largura, altura, crf, [[id, início, duração], ...]]
const VIDEOS = [
  // capa: a crista acima das nuvens e o nascer do sol na serra
  ['capa', 1280, 720, 31, [[10075, 1, 6], [30899, 1, 5], [35487, 2, 4.5]]],
  // método: a equipe no quadro, na mesa e com o cliente
  ['metodo', 1280, 720, 31, [[13231, 1, 4], [49288, 1, 4], [46682, 2, 4]]],
  // chamada final: chegar ao cume
  ['cume', 1280, 720, 31, [[16118, 0.5, 7]]],
];

for (const [nome, W, H, crf, segs] of VIDEOS) {
  const args = ['-v', 'error', '-y'];
  let fil = '';
  segs.forEach(([id, ini, dur], n) => {
    args.push('-ss', String(ini), '-t', String(dur), '-i', path.join(CLIPES, `${id}.mp4`));
    const fades = segs.length > 1 ? `,fade=t=in:st=0:d=${n ? X : 0.01},fade=t=out:st=${(dur - X).toFixed(2)}:d=${X}` : '';
    fil += `[${n}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=25,format=yuv420p,setsar=1,setpts=PTS-STARTPTS${fades}[v${n}];`;
  });
  fil += `${segs.map((_, n) => `[v${n}]`).join('')}concat=n=${segs.length}:v=1:a=0[saida]`;
  args.push('-filter_complex', fil, '-map', '[saida]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-movflags', '+faststart', path.join(OUT, `${nome}.mp4`));
  execFileSync(FF, args);
  execFileSync(FF, ['-v', 'error', '-y', '-ss', '0.8', '-i', path.join(OUT, `${nome}.mp4`), '-frames:v', '1', '-c:v', 'libwebp', '-quality', '72', path.join(OUT, `${nome}.webp`)]);
  console.log('ok', nome, `${(fs.statSync(path.join(OUT, `${nome}.mp4`)).size / 1e6).toFixed(1)} MB`);
}
