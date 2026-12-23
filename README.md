# Portfolio

Site estático de uma página (HTML, CSS e JS com GSAP). Não precisa de build.

## Rodar localmente
`python -m http.server 4173` e abra http://localhost:4173

## Adicionar uma gameplay
1. Coloque o clipe em `assets/video/`, em MP4 H.264, sem áudio, até uns 3 MB:
   `ffmpeg -i bruto.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 26 -pix_fmt yuv420p -movflags +faststart assets/video/eleons-boss.mp4`
2. No `index.html`, adicione `data-video="./assets/video/eleons-boss.mp4"` ao botão da aba do jogo. A imagem vira a capa, e o vídeo toca só quando está visível.

## Publicar
Cada push na branch `main` publica o site pela Action "Publish site" (Settings > Pages > Source: GitHub Actions).

## Números do Roblox
`node scripts/update-stats.mjs` atualiza `data/stats.json`. No GitHub, a Action "Publish site" faz isso todo dia.
Inscritos do YouTube e alunos são fixos no `index.html`.
