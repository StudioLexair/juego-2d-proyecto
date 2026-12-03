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

### Expansión integrada (`enhance-and-expand-2d-game`)
- **Iconografía propia completa:** `GameIcons.tsx` (+110 glifos ilustrados `32×32`) sustituyendo todos los emoji restantes en habilidades, objetos, gremios, mazmorras, estados y eventos, más `public/favicon.svg`.
- **Mazmorras explorables (`crawl.ts` + `DungeonCrawl.tsx`):** laberintos `11×11` por pisos con niebla de guerra, antorchas, cofres, trampas, fuentes, altares, élites, escaleras y jefe final (control por clic, teclado WASD/flechas y cruceta táctil).
- **Combate animado (`BattleFx.tsx` + `BattleScreen.tsx` + `index.css`):** poses de ataque/conjuro, proyectiles con estela, ráfagas elementales, temblor de cámara, destellos, ambiente por bioma y confeti de victoria.
- **Variedad total en bestiario (`Sprites.tsx` + `monsterContent.ts`):** 12 siluetas nuevas (`crab`, `bird`, `beetle`, `fish`, `serpent`, `treant`, `mimic`, `wraith`, `boar`, `hydra`, `scorpion`, `fox`) y 8 modificadores elementales (`+leaf`, `+gold`, `+aqua`, `+void`, `+ice`, `+fire`, `+storm`, `+horn`).
- **Archivo (`Codex.tsx`) y progresión:** nueva pestaña con Bestiario consultable (criaturas y jefes) + 21 logros con recompensa, 12 habilidades nuevas de nivel alto (hasta Nv 30) y objetos de campo (*Antorcha* y *Ración de viaje*).
- Limpieza de archivos `.zip` redundantes en raíz; `tsc --noEmit` y `vite build` limpios.

### Versión 1.2 — Pantalla de carga, Menú Principal, Nuevo Emblema y PWA Offline-First
- **Pantalla de carga (`LoadingScreen.tsx` + `src/assets/loading.webp`):** arte panorámico de los 13 héroes descansando sin armas frente al horizonte, precarga real de todos los assets + barra de progreso dorada con duración mínima garantizada (4,6 s o más si descarga recursos).
- **Nuevo emblema oficial (`logo.webp` + iconos PWA + `favicon.svg`):** astrolabio celeste de las Trece Estrellas sin armas (eliminadas la espada y la vara cruzadas).
- **Rediseño del Menú Principal (`Title.tsx`):** entrada cinemática de cámara y paralaje, nuevo diseño tipográfico del título con relieve dorado, entrada escalonada de botones (*Nueva partida*, *Continuar*, *Novedades*, *Configuración*), eliminación de la tarjeta *Héroes del Gremio* (`party.webp`) y de los chips inferiores.
- **Limpieza de retratos (`src/assets/portraits/`):** eliminados todos los retratos `.webp` previos para dar paso a la siguiente etapa artística, manteniendo fallback limpio a sprites chibi.
- **PWA Offline-First real (`vite.config.ts` + `sw.js` + `pwa.ts`):** activos individuales con hash + Service Worker `Cache-First` / `Stale-While-Revalidate` para no volver a descargar el juego en cada visita y funcionar sin conexión.
- **Sistema de Versión (`version.ts`) + Novedades y Configuración (`Modals.tsx`):** resumen claro y breve por versión y panel completo de sonido, cámara, pantalla completa, modo sin conexión y datos.

### Versión 1.3 — Prólogo Narrado, 13 Amigos Jugables, Armas Divinas y Escuadrón Completo
- **Prólogo interactivo en 4 actos (`PrologueScreen.tsx` + `heroes13.ts`):** narrador literario + diálogos entre los personajes sobre el viaje en la guagua hacia la casa de campo, el estallido del neumático delantero derecho en el paso montañoso con barrancos sin sobrevivientes, la compasión del Dios de Aurelion, y la Gran Convocatoria de Reyes, Reinas y Maestros de Gremio en el Reino Central.
- **13 Amigos Jugables desde el inicio (`HeroSelectScreen.tsx` + `heroes13.ts`):** reemplaza la antigua creación genérica («Kaito») por la elección libre entre los **13 amigos de la Tierra** (7 chicos y 6 chicas, 18–22 años), sin bloqueos. Los otros 12 amigos quedan activos en el mundo vivo progresando de forma autónoma con sus propios escuadrones.
- **13 Armas Benditas / Divinas evolutivas (`DIVINE_SKILLS` + `divineWeaponBonus`):** cada héroe porta un Arma Divina única ligada a su alma que despierta en 12 etapas al ganar experiencia, otorga una técnica divina exclusiva desde nivel 1 y justifica en la historia la **Ley de Resonancia** (por la cual los 13 amigos deben luchar por separado).
- **Combate de Escuadrón Completo (4 a 7 aliados simultáneos en pantalla):** cada amigo cuenta con **3 a 6 compañeros asignados** por su Reino/Gremio patrocinador en el Reino Central (`BattleScreen.tsx`, `TabsCity.tsx`, `TabsInfo.tsx`), con formación táctica en vanguardia/retaguardia y selectores rápidos de objetivo.
- **Siguiente etapa:** creación de los retratos/ilustraciones definitivos de los 13 protagonistas.

