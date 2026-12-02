# AURELION — Crónicas de las Trece Estrellas

RPG isekai chibi anime por turnos con un mundo simulado: 24 regiones, 12 rangos (G→EX),
13 héroes (tú + 12 con IA de destino), reinos con economía, gremios independientes,
mazmorras que evolucionan, mapa con 5 niveles de conocimiento y enemigos que aprenden.

**Juego en vivo:** https://aurelion-trece-estrellas.pages.dev

## Novedades de esta versión
- **Iconografía propia**: más de 110 glifos ilustrados (`GameIcons.tsx`) para habilidades, objetos, clases, gremios, mazmorras, estados y eventos. Sustituyen a *todos* los emoji; los iconos de interfaz (flechas, sonido…) son trazos SVG propios.
- **Combate animado**: poses de ataque y conjuro, proyectiles con estela, ráfagas por elemento (tajo, impacto, fuego, rayo, flecha, curación, luz, oscuridad, veneno, hielo), temblor de cámara, destellos, barras de vida con estela, entrada y muerte animadas, ambiente por bioma y confeti de victoria.
- **12 criaturas nuevas** (cangrejo, ave, escarabajo, pez, serpiente, ent, mímico, espectro, jabalí, hidra, escorpión, zorro) y **8 modificadores elementales** (hielo, fuego, tormenta, hoja, agua, vacío, oro, cuernos): las 65 criaturas y 23 jefes ya no repiten silueta.
- **Mazmorras explorables**: laberinto por pisos con niebla de guerra, cofres, trampas, fuentes, altares, élites, antorchas, raciones y jefe final. Caminar con clic, flechas/WASD o cruceta táctil.
- **Archivo**: bestiario con ficha por criatura y jefe, y 21 logros con recompensa.
- **12 habilidades nuevas** de nivel alto (hasta nivel 30) y objetos de campo (antorcha, ración).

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
