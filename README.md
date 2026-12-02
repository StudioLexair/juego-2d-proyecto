# AURELION — Crónicas de las Trece Estrellas

RPG isekai chibi anime por turnos con un mundo simulado (24 regiones, 12 rangos G→EX, 12 héroes con IA de destino,
reinos con economía, gremios, mazmorras que evolucionan, sistema de conocimiento del mapa y enemigos que aprenden).

- Sprites chibi vectoriales (cuadrícula base 64×64, no pixel art), fondos generados, música y SFX procedurales (WebAudio).
- Stack: React + Vite + Tailwind. La build genera un único `dist/index.html`.

## Desarrollo
```bash
npm install
npm run dev
npm run build
```

## Publicar (GitHub + Cloudflare Pages)
```bash
export GITHUB_TOKEN=ghp_xxx            # token con permiso "repo"
export CLOUDFLARE_API_TOKEN=xxx        # permiso "Cloudflare Pages: Edit"
export CLOUDFLARE_ACCOUNT_ID=xxx
bash deploy.sh                         # crea el repo, sube el progreso y despliega
```
También hay un workflow en `.github/workflows/deploy.yml` que despliega en cada push a `main`
(secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`).
