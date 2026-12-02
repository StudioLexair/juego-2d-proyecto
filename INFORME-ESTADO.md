# AURELION — Informe de estado, verificación y hoja de ruta

**Fecha:** 2 de diciembre de 2026
**Repo:** https://github.com/StudioLexair/juego-2d-proyecto
**Juego en vivo:** https://aurelion-trece-estrellas.pages.dev

---

## 1. Verificación de tokens (sin exponer valores)

| Token | Prueba | Resultado |
|---|---|---|
| **GitHub** (`ghp_…`, 40 car.) | `GET /user` | ✅ 200 — cuenta **StudioLexair** (plan free) |
| | `GET /repos/StudioLexair/juego-2d-proyecto` | ✅ 200 — `permissions.push = true` (puede subir commits) |
| | `GET/PUT /actions/secrets` | ✅ puede gestionar secretos del repo |
| **Cloudflare** (53 car.) | `GET /user/tokens/verify` | ⚠️ 401 — **esperado**: el token es de ámbito de cuenta, sin permiso «User API Tokens: Read». No indica token inválido. |
| | `GET /accounts` | ✅ 200 — cuenta `46f1f1c0…` (*Studio.lexair@gmail.com's Account*) |
| | `GET /accounts/…/pages/projects` | ✅ 200 — 6 proyectos existentes |
| | `POST /pages/projects` + **deploy real** | ✅ proyecto `aurelion-trece-estrellas` creado y publicado |

**Conclusión:** ambos tokens son válidos y suficientes. El de Cloudflare tiene permiso de **Pages: Edit** sobre la cuenta.

### Despliegue ya operativo por dos vías
1. **Manual (wrangler):** `npx wrangler pages deploy dist --project-name aurelion-trece-estrellas --branch main` → ✅ *Deployment complete*.
2. **CI/CD automático:** secrets `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` cargados en el repo; el workflow `.github/workflows/deploy.yml` corre en cada push a `main`. Último run: ✅ **success** (run 46908697658), deployment de producción `9e178046`. El run anterior de tu repo fallaba porque los secretos aún no existían.

HTTP de producción: **200**, `index.html` de 1,98 MB (todo inline: JS, CSS y arte en base64).

---

## 2. Qué hay ya construido (análisis del código)

**Stack:** React 19 + Vite 7 + Tailwind 4 + `vite-plugin-singlefile`. TypeScript estricto. ~2.050 líneas propias.

| Módulo | Contenido real |
|---|---|
`src/game/core.ts` | 12 rangos **G→EX** con reputación y nivel requeridos, moneda cobre/plata/oro/platino (100:1), 6 clases jugables, **41 habilidades**, tabla de objetos y monstruos, fórmulas de recompensa |
`src/game/data.ts` | **24 regiones** (Valtheris, Sylvaris, Qadresh, Nórdheim, Arcanum, Eclipsia, Abismo de Vorn, Cumbres Ocultas, Torre Celeste…), **12 gremios** (Aventureros, Ladrones, Comerciantes, Magos, Artesanos, Sanadores, Exploradores, Informantes, Alquimistas, Mercenarios, Cazadores, Navegantes), **12 héroes NPC** con nombre, título, personalidad e IA |
`src/game/state.ts` | Simulación global: día a día, economía de reinos (tesoro, impuestos, estabilidad, guerra), mercados con precios por región, mazmorras generadas por región con amenaza creciente y jefes, rumores con veracidad variable, **planes de los 12 héroes** (objetivo → pasos → riesgo → memoria), ascensos de rango, muertes permanentes, tablón de misiones por gremio (12 plantillas de contrato) |
`src/game/combat.ts` | Combate por turnos por oleadas, IA de decisión con puntuación de acciones, aprendizaje de patrones del jugador, estados, críticos, huida, economía de botín y EXP |
`src/game/audio.ts` | Motor musical procedural WebAudio: 7 temas (título, ciudad, mapa, mazmorra, combate, jefe, victoria) con escalas, progresiones, pads, arpegios, percusión + SFX |
`src/components/*` | Pantallas: Título, Creación de personaje (nombre, clase, pelo, ojos, piel, atuendo, arma con previsualización en vivo), Hub con 8 pestañas (Ciudad, Mapa, Mazmorras, Equipo, Héroes, Reinos, Gremios, Crónica), Batalla, y UI (paneles, modal, barras, insignias de rango, motas ambientales) |
`src/components/Sprites.tsx` | Generador **chibi anime vectorial** sobre rejilla 64×64: 6 peinados, 8 armas, 6 atuendos, accesorios, auras, gradientes de piel/pelo/ojo. **No es pixel art.** |
`src/assets/` | 10 ilustraciones de fondo (título, gremio, ciudad, bosque, ruinas, mazmorra, abismo, mapa, logo, grupo) |

Esto cubre casi todo el diseño que planteaste: rangos, neutralidad de gremios, mundo que funciona sin el jugador, 24 regiones, mazmorras múltiples y evolutivas, 5 niveles de conocimiento del mapa, economía con NPC que compran/venden/invierten/endeudan, IA en 4 niveles y combate por turnos.

---

## 3. Huecos detectados (por orden de impacto)

1. **Catálogo de monstruos muy corto:** 10 enemigos para 24 regiones y 11 rangos. Hacen falta ~60-70 con familias por bioma, resistencias y jefes únicos.
2. **Retratos y arte de personajes:** los 12 héroes y los NPC de gremio solo existen como sprite vectorial genérico. Faltan **retratos chibi ilustrados** por personaje.
3. **Fondos insuficientes:** una imagen por bioma, reutilizada. Faltan: calabozo por región, ciudad por reino, pantalla de tablón, mercado, herrería, gremio por facción, mapa del mundo ilustrado, pantallas de victoria/derrota.
4. **Mazmorras sin mapa jugable:** hoy son una lista de niveles con combate automático. Falta el *dungeon crawler* con celdas, trampas, cofres y niebla de guerra.
5. **Sin iconografía propia:** habilidades, objetos y rangos usan emoji.
6. **Música procedural:** suena sintética. Conviene pista musical real (mp3/ogg) por escena.
7. **Sin tutorial/escalado inicial guiado** ni guardado en la nube (solo `localStorage`).
8. **Móvil:** el Hub funciona, la creación de personaje y la batalla necesitan pulido táctil.

---

## 4. Hoja de ruta propuesta

**Hito 1 — Identidad visual (arte)**
- Set de **retratos chibi 512×512** para los 13 héroes (jugador + 12) y 12 maestros de gremio.
- 24–30 fondos de escena 16:9 (reinos, mazmorras por bioma, tablón, mercado, gremio, victoria/derrota).
- Iconos vectoriales de habilidades, objetos y rangos (sustituir emoji).
- Logo/icono de app para el favicon y PWA.

**Hito 2 — Contenido de combate**
- 60+ monstruos con familias, biomas, resistencias y 24 jefes de mazmorra.
- 20 objetos nuevos y sets por rango.

**Hito 3 — Mazmorra jugable**
- Rejilla de celdas, niebla, trampas, cofres, encuentros y jefe de piso, conectado al combate por turnos actual.

**Hito 4 — Audio**
- 8-10 pistas musicales reales + SFX (clic, golpe, magia, subida de nivel, moneda, puerta).

**Hito 5 — Pulido y publicación**
- Tutorial, balanceo de rangos G→EX, guardado en la nube, PWA instalable, dominio propio.

---

## 5. Comandos de trabajo

```bash
npm run dev                                   # desarrollo
npm run build                                 # build único dist/index.html
git push origin main                          # dispara CI → Cloudflare Pages
npx wrangler pages deploy dist --project-name aurelion-trece-estrellas --branch main
```

---

## 6. Registro de progreso

### Hito 1 — Identidad visual (en curso)
**Tanda 1 — completada y desplegada**
- 10 retratos chibi ilustrados 1024² (Nina, Tobias, Mirelle, Ragnar, Selene, Haruto, Isolde, Zephyr, Aurelio, Yuzuki), optimizados a WebP 420×420 (≈396 KB en total).
- Componente `Portrait.tsx`: `HeroPortrait` (tarjeta con marco de color de rango) y `PortraitBust` (ficha y batalla), con **fallback automático** al sprite vectorial si un héroe aún no tiene arte.
- Retratos integrados en: pestaña **Héroes** (rejilla y ficha), **duelos** en batalla (retrato ilustrado del rival) y cola de turnos.
- Set propio de **32 iconos vectoriales** (`Icons.tsx`) + `iconMap.ts`: sustituyen a los emoji en pestañas, habilidades, objetos, clases, gremios y tipos de mazmorra.
- QA: `tsc --noEmit` limpio, build correcto, render SSR verificado (12/12 héroes, 32/32 iconos, 0 errores).
- Desplegado: commit `c62b554` → CI success → https://aurelion-trece-estrellas.pages.dev

**Tanda 2 — pendiente**
- Retratos de **Orión** y **Aeón** (límite de 10 imágenes generadas por turno).
- Fondos nuevos: tablón de misiones, mercado, herrería, victoria, derrota, mapa del mundo ilustrado y variantes regionales (nieve, desierto, pantano).
- Logo/icono de app definitivo + `manifest.json` PWA e iconos 192/512.
- Retratos de los 12 maestros de gremio.

**Tanda 2 — completada y desplegada** (commit `6445d11`)
- Retratos de **Orión** (Héroe Supremo, SS) y **Aeón** (EX) → **12/12 héroes con arte ilustrado**.
- 7 fondos nuevos: **tablón de misiones**, **mercado**, **herrería**, **victoria**, **derrota**, **portal de invocación** y **mapa del mundo ilustrado** (estilo cartografía antigua, sin texto).
- Integrados: `Section` acepta fondo ilustrado (tablón, suministros, armería), overlays de victoria/derrota en batalla, mapa del mundo en la pestaña Mapa y portal en el modal de bienvenida.
- **Logo/icono de app** nuevo + `manifest.webmanifest` PWA (iconos 192/512/maskable, apple-touch, theme-color, Open Graph).
- **Maestros de gremio** y sus miembros con retrato chibi determinista (`masters.ts`), con aura del color de cada gremio. Ya no hay emojis en la ficha de gremio.

**Estado del arte:** 12 retratos + 17 fondos + set de iconos propios.
**Peso:** `dist/index.html` 3,56 MB (2,50 MB gzip) — todo inline por el plugin singlefile.

**Tanda 3 — propuestas**
1. **Rendimiento:** sacar los fondos del bundle único (carga diferida por pestaña) para bajar el primer render a ~1,2 MB.
2. **Hito 2 — contenido de combate:** 60+ monstruos y 24 jefes de mazmorra con familias y biomas.
3. Retratos de los **maestros de gremio** (12 ilustraciones) sustituyendo el chibi vectorial.
4. **Mazmorra jugable** por celdas con niebla, trampas y cofres.

### Hito 2 — Bestiario y jefes (Tanda 1 — completada)
- El catálogo de combate creció de **10 a 65 monstruos** (55 criaturas añadidas), distribuidos por bosque, mazmorra, ruinas y abismo, con estadísticas, habilidades, botín, inteligencia y colores propios.
- Añadidos **24 perfiles de jefe** con atributos, paletas y repertorios propios. Los **51 nombres de jefes de mazmorra** definidos en las 24 regiones ahora resuelven a un perfil de jefe, en lugar de elegir al azar una criatura normal.
- Los monstruos conservan los sprites chibi vectoriales existentes; las nuevas variantes aprovechan siluetas y paletas diferenciadas, sin pixel art.
- QA local: 24 regiones, 65 monstruos; 51 nombres únicos de jefes, todos resueltos; 0 referencias de habilidades inválidas; `tsc --noEmit` y build correctos.
- Siguiente: añadir catálogo consultable en juego / ajustar combates de jefe, luego mazmorra por celdas y retratos ilustrados de maestros (por tandas según límite de imágenes).

### Mejora visual de combate — sprites (en revisión)
- Se mantuvieron intactos retratos de héroes, iconos, paletas y datos de personajes; el trabajo se limita al render del sprite chibi que se muestra en el campo de batalla.
- Refiné volumen del cabello (seis siluetas de flequillo), iris y brillos anime, contorno del rostro, costuras/luces de ropa, manos con dedos y puntos de agarre alineados con armas. Rehice el lobo a proporciones más chibi y sumé brillos y marcas por familia a las criaturas.
- Animaciones: parpadeo, balanceo sutil de cabeza/brazos/arma, respiración de monstruos, aura viva y ataque con impulso + swing; soporte para `prefers-reduced-motion`.
- Archivos de revisión: `review/batalla-antes-despues.png` (escena 1280×720 renderizada desde los mismos componentes SVG del juego) y `review/preview-batalla-animada.html` (demo autónoma; botón «Atacar» reproduce el lunge/hit). No es una captura tomada con navegador real: Chromium del entorno carece de librerías de sistema; la captura está compuesta con los assets y los componentes de combate reales.
- QA local: TypeScript, build y render SSR correctos.

### Prototipo solicitado — cuerpo base y rig de arma/mano
- Se investigó el patrón de animación 2D por capas: separar pivotes y miembros articulados, y controlar explícitamente el orden de dibujo; el arma va adjunta al punto de agarre y el orden de capas puede cambiar según la pose. Referencias: [Godot: cutout animation](https://docs.godotengine.org/en/stable/tutorials/animation/cutout_animation.html), [Spine: slots y draw order](https://esotericsoftware.com/spine-slots).
- Nueva ruta aislada `/?studio=personajes`: ocho maniquíes base (4 femeninos y 4 masculinos), por defecto sin pelo, sin ropa y sin arma; el cuerpo no tiene detalles anatómicos explícitos. Controles para cuerpo, color de piel, seis peinados + “Sin pelo”, ropa sí/no y arma.
- Rig del prototipo: brazo cercano + mano + arma en un mismo pivote; se dibujan en primer plano y el agarre queda por encima del mango. Acciones seleccionables: reposo, atacar, usar objeto, defender y recibir golpe. “Ver puntos de anclaje” muestra hombro y mano.
- Imagen de revisión SSR: `review/cuerpo-base-8-siluetas.png`; generada desde el mismo componente `CharacterRig`. La ruta de estudio no sustituye todavía el avatar de partida/combate: es una base para que StudioLexair revise proporciones antes de integrarla a toda la aventura.
- Pendiente de revisión visual en navegador real: el entorno de desarrollo no incluye Chromium funcional; `tsc` y build son la prueba local disponible.
