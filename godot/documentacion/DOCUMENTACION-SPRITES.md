# AURELION — Documentación Técnica de Sprites 2D e Iconos de Habilidad

## 1. Estándar Visual de los Sprites (Héroes Chibi y Monstruos)

1. **Estilo artístico:** Ilustración 2D anime isekai / JRPG por turnos con sombreado *cel-shading* nítido y **contorno exterior oscuro completamente cerrado** (*closed dark ink lineart*).
2. **Proporciones de personajes:** **Chibi estilizado de 2.5 cabezas de alto** (extremidades compactas bien dibujadas, dos manos y dos botas limpias, armas a escala heroica consistente).
3. **Perspectiva de cámara («estilo terraza»):**
   - Vista diagonal isométrica suave (~25° de elevación).
   - **Aliados:** cuerpo y pies orientados en diagonal hacia la **derecha**, manteniendo rostro y torso visibles en **3/4** hacia la cámara.
   - **Monstruos/Enemigos:** orientados en diagonal hacia **abajo-izquierda**, enfrentando al escuadrón aliado.
4. **Poses por personaje (3 sprites por héroe):**
   - `idle` — Guardia / listo para el combate.
   - `attack` — Acción ofensiva / canalización hacia la derecha.
   - `ko` — Caído / derrotado horizontalmente sobre el suelo en la misma perspectiva 3/4 (sin sangre ni rotaciones CSS).

---

## 2. Reglas Estrictas de Generación para Evitar Deformaciones o Cambios de Diseño

1. **Sin modo de opciones aleatorias (`offer_options: false`):** evita que entren modelos secundarios que deformen extremidades o cambien el diseño de las armas.
2. **Normalización previa a `1024×1024` (`design_refs/norm/*_1024.png`):**
   - Antes de usar cualquier pose `idle` como referencia para `attack` o `ko`, se recorta y centra sobre un lienzo cuadrado `#FFFFFF` de `1024×1024` con altura estándar de `800 px` de pie.
   - Esto evita que distintas relaciones de aspecto (`1:2`, `2:3`, `1:1`) estiren o encojan el cuerpo o las armas.
3. **Identidad de referencia (`images`):**
   - Para acción, usar la guardia del propio personaje como referencia principal de identidad y equipo.
   - Para derrota, si hace falta, añadir otra imagen exclusivamente como guía de postura, sin copiar su identidad ni sus armas.
4. **Auditoría visual obligatoria (`read_file`):** cada imagen generada se revisa visualmente antes de recortarla. Si no cambia la postura o presenta cualquier fallo anatómico o de arma, se regenera antes de pasar a producción.
5. **Límite por turno de la herramienta:** máximo **10 generaciones por turno** (planificar tandas de `3 héroes × 3 poses = 9` o bloques de iconos sin exceder 10).

---

## 3. Pipeline de Recorte y Empaquetado (`OpenCV + PIL`)

1. **Extracción sin halo blanco:**
   - *Flood-fill* desde los 4 bordes sobre blanco puro (`>= 243`) para no tocar ojos, armaduras blancas ni filos plateados.
   - Revisar los huecos internos individualmente: eliminar únicamente los que sean fondo, preservando vestuario, pelo y armas blancos.
   - Desmezcla de color (*color unmixing*) en el anillo exterior de `2 px` para eliminar cualquier borde blanco sobre fondos oscuros.
2. **Alineación de pivote (`512×512` WebP):**
   - `idle` y `attack`: altura máxima `90–91 %`, apoyados a `16 px` del borde inferior (`~35–60 KB` por `.webp`).
   - `ko`: altura máxima `62–65 %`, apoyados a `18–20 px` del borde inferior para conservar exactamente el mismo tamaño de cabeza/cuerpo que estando de pie.

---

## Presentación de los trece héroes

La carga reúne los trece sprites de guardia originales sobre un nuevo horizonte, con una composición adaptada para móvil. En la selección se usa un escenario del Gran Salón y se muestran únicamente los datos de la pestaña elegida. Los compañeros aparecen después de confirmar al protagonista, con diálogos y biografías opcionales. El prólogo utiliza escenarios propios para la guagua y el desfiladero.

---

## 4. Progreso Actual de Activos Ilustrados

### Héroes Jugables (13 / 13 COMPLETADOS — 7 Chicos + 6 Chicas = 39 / 39 sprites `.webp` en producción)
> Guía maestra de prompts de los héroes: ver **`PROMPTS-HEROES-AURELION.md`**.

| # | Género | ID | Héroe | Arma Divina | `idle` | `attack` | `ko` |
|---|---|---|---|---|---|---|---|
| 1 | Chico | `ren` | **Ren Takahashi** | *Helios, Espada del Alba* | ✅ `ren_idle.webp` | ✅ `ren_attack.webp` | ✅ `ren_ko.webp` |
| 2 | Chico | `liam` | **Liam Vance** | *Aegis Astral* | ✅ `liam_idle.webp` | ✅ `liam_attack.webp` | ✅ `liam_ko.webp` |
| 3 | Chico | `kaelen` | **Kaelen Moreau** | *Longinus, Lanza del Horizonte* | ✅ `kaelen_idle.webp` | ✅ `kaelen_attack.webp` | ✅ `kaelen_ko.webp` |
| 4 | Chico | `dante` | **Dante Bellini** | *Ignis, Guanteletes del Titán* | ✅ `dante_idle.webp` | ✅ `dante_attack.webp` | ✅ `dante_ko.webp` |
| 5 | Chico | `sora` | **Sora Hoshino** | *Codex Aeterna* | ✅ `sora_idle.webp` | ✅ `sora_attack.webp` | ✅ `sora_ko.webp` |
| 6 | Chico | `noel` | **Noel Richter** | *Nyx & Erebus* | ✅ `noel_idle.webp` | ✅ `noel_attack.webp` | ✅ `noel_ko.webp` |
| 7 | Chico | `aiden` | **Aiden Cross** | *Céfiro, Arco de las Mil Leguas* | ✅ `aiden_idle.webp` | ✅ `aiden_attack.webp` | ✅ `aiden_ko.webp` |
| 8 | Chica | `aria` | **Aria Lindholm** | *Lumina, Cetro de la Gracia* | ✅ `aria_idle.webp` | ✅ `aria_attack.webp` | ✅ `aria_ko.webp` |
| 9 | Chica | `yuki` | **Yuki Shinohara** | *Murakumo, Hoja de Escarcha* | ✅ `yuki_idle.webp` | ✅ `yuki_attack.webp` | ✅ `yuki_ko.webp` |
| 10 | Chica | `elena` | **Elena Kovács** | *Ouroboros, Báculo Estelar* | ✅ `elena_idle.webp` | ✅ `elena_attack.webp` | ✅ `elena_ko.webp` |
| 11 | Chica | `chloe` | **Chloe Dubois** | *Andrómeda, Cadenas de Luz* | ✅ `chloe_idle.webp` | ✅ `chloe_attack.webp` | ✅ `chloe_ko.webp` |
| 12 | Chica | `mei` | **Mei Lin** | *Orfeo, Lira del Viento Eterno* | ✅ `mei_idle.webp` | ✅ `mei_attack.webp` | ✅ `mei_ko.webp` |
| 13 | Chica | `valeria` | **Valeria Solís** | *Némesis, Guadaña Carmesí* | ✅ `valeria_idle.webp` | ✅ `valeria_attack.webp` | ✅ `valeria_ko.webp` |

### Monstruos normales (65 de 65 guardias completas)

Las 65 criaturas normales cuentan con guardia propia; Acechajuncos, Cría de Vermis Glacial y Escarabajo Solar completan el catálogo. Los 24 perfiles de jefe se siguen por separado en `CATALOGO-DE-MONSTRUOS.md`.

Por decisión del jugador, ya no se necesitan ni se usan poses de caída de monstruos. Al ser derrotados se desintegran en fragmentos cuadrados azules con un sonido suave; los dibujos de caída anteriores se conservan únicamente como archivo. Los héroes y compañeros conservan sus propias poses de derrota. El efecto respeta la opción de movimiento reducido y la preferencia de accesibilidad del dispositivo.

### Grandes maestros de gremio

Se ilustran por tandas, respetando `BIBLIA-NPCS-REALEZA-GREMIOS-Y-OFICIOS.md`. Los 12 líderes tienen ilustración propia de guardia; no faltan líderes por ilustrar en esta postura. Odalys y Ysolde aparecen también en el prólogo. El seguimiento está en `CATALOGO-JEFES-DE-GREMIO.md`.

### Compañeros ilustrados (26 completos de 26; 78 posturas)

| Compañero | Guardia | Acción | Derrota |
|---|---|---|---|
| Caelum Thorne | ✅ | ✅ | ✅ |
| Lyra Solenne | ✅ | ✅ | ✅ |
| Soren Lindqvist | ✅ | ✅ | ✅ |
| Astrid Ulfsdottir | ✅ | ✅ | ✅ |
| Darian Valmont | ✅ | ✅ | ✅ |
| Nessa Verdigris | ✅ | ✅ | ✅ |
| Rhea Cobrefuego | ✅ | ✅ | ✅ |
| Mina Chispa | ✅ | ✅ | ✅ |
| Orin Kaelcroft | ✅ | ✅ | ✅ |
| Sylvi Lumis | ✅ | ✅ | ✅ |
| Garran Marbrava | ✅ | ✅ | ✅ |
| Vela Mirell | ✅ | ✅ | ✅ |
| Thalor Raizfirme | ✅ | ✅ | ✅ |
| Liriel Hojaalba | ✅ | ✅ | ✅ |
| Sir Roland de Alba | ✅ | ✅ | ✅ |
| Theo Espinoverde | ✅ | ✅ | ✅ |
| Garrick Murogris | ✅ | ✅ | ✅ |
| Sela Vientoclaro | ✅ | ✅ | ✅ |
| Rashid Al-Hadid | ✅ | ✅ | ✅ |
| Nadia Al-Noor | ✅ | ✅ | ✅ |
| Nerón Coralgrey | ✅ | ✅ | ✅ |
| Marina Perla | ✅ | ✅ | ✅ |
| Fiora Rosalba | ✅ | ✅ | ✅ |
| Puck Brisaverde | ✅ | ✅ | ✅ |
| Seraph Altaire | ✅ | ✅ | ✅ |
| Cassia Aurum | ✅ | ✅ | ✅ |

Los 26 compañeros ya cuentan con sus tres posturas propias. Las guardias de los monstruos normales están completas; su derrota utiliza desintegración en lugar de una postura ilustrada.

### Los siete nuevos subjefes

Siete ilustraciones propias de guardia en estilo anime y chibi están preparadas en 512 × 512 con transparencia y registradas como recursos del juego. Tras su transformación son monstruos sin sentimientos ni expresiones humanas; el Rey Hueco tiene extremidades largas y una gran espada. Los encuentros, habilidades, relaciones con los grandes jefes y ubicación en mazmorras siguen pendientes; no se han sustituido los 24 perfiles provisionales. Véase `CATALOGO-SUBJEFES.md`.

### Los siete grandes jefes

Hay siete ilustraciones propias de guardia en 512 × 512 con transparencia, registradas como recursos del juego. Son seres creados por los dioses malévolos, distintos de los subjefes transformados y de los 24 perfiles provisionales. Sus nombres y diseños son propuestas; combates, fragmentos, mazmorras y relaciones aún no están implementados. Véase `CATALOGO-GRANDES-JEFES.md`.

### El dios malévolo sellado

Las tres formas de guardia —niño, dragón y dragón de maná— cuentan con ilustraciones en 512 × 512 con transparencia, registradas como recursos del juego. Son tres formas del mismo jefe, no tres enemigos distintos. La transformación en combate, las barras de vida, habilidades y encuentros aún no están implementados. Véase `DIOS-SELLADO-TRES-FORMAS.md`.
