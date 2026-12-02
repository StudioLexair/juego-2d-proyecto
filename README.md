# AURELION — Crónicas de las Trece Estrellas

RPG isekai chibi anime por turnos con un mundo simulado: 24 regiones, 12 rangos (G→EX),
13 héroes (tú + 12 con IA de destino), reinos con economía, gremios independientes,
mazmorras que evolucionan, mapa con 5 niveles de conocimiento y enemigos que aprenden.

**Juego en vivo:** https://aurelion-trece-estrellas.pages.dev

## Arte
- Personajes chibi anime vectoriales con base de rejilla **64×64** (render suave, *no* pixel art).
- Fondos de pantalla ilustrados (título, gremio, ciudad, bosque, ruinas, mazmorra, abismo, mapa).
- Música y SFX procedurales generados en tiempo real con WebAudio (sin archivos externos).

## Stack
React 19 + Vite 7 + Tailwind 4. La build produce un único `dist/index.html`.

## Desarrollo
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Despliegue
- **GitHub → Cloudflare Pages (automático):** cada push a `main` ejecuta
  `.github/workflows/deploy.yml` y publica en el proyecto `aurelion-trece-estrellas`.
  Secrets del repo: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (ya configurados).
- **Manual:**
```bash
export CLOUDFLARE_API_TOKEN=xxx
export CLOUDFLARE_ACCOUNT_ID=xxx
npm run build
npx wrangler pages deploy dist --project-name aurelion-trece-estrellas --branch main
```
