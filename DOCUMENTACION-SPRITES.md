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
3. **Referencias múltiples obligatorias (`images`):**
   - Para `attack`: pasar el `*_idle_1024.png` del personaje junto con la referencia maestra `ren_idle_1024.png` / `ren_attack_1024.png` para fijar escala corporal y tamaño de arma.
   - Para `ko`: pasar el `*_idle_1024.png` del personaje junto con una referencia maestra horizontal (`ren_ko_1024.png` o `aria_ko_raw.png`) para garantizar que quede tendido horizontalmente con su arma exacta al lado.
4. **Auditoría visual obligatoria (`read_file`):** cada imagen generada se revisa visualmente antes de recortarla. Si no cambia la postura o presenta cualquier fallo anatómico o de arma, se regenera antes de pasar a producción.
5. **Límite por turno de la herramienta:** máximo **10 generaciones por turno** (planificar tandas de `3 héroes × 3 poses = 9` o bloques de iconos sin exceder 10).

---

## 3. Pipeline de Recorte y Empaquetado (`OpenCV + PIL`)

1. **Extracción sin halo blanco:**
   - *Flood-fill* desde los 4 bordes sobre blanco puro (`>= 243`) para no tocar ojos, armaduras blancas ni filos plateados.
   - Eliminación automática de huecos blancos internos cerrados (entre brazo y empuñadura/arma) rodeados por tinta oscura (`mediana < 85`).
   - Desmezcla de color (*color unmixing*) en el anillo exterior de `2 px` para eliminar cualquier borde blanco sobre fondos oscuros.
2. **Alineación de pivote (`512×512` WebP):**
   - `idle` y `attack`: altura máxima `90–91 %`, apoyados a `16 px` del borde inferior (`~35–60 KB` por `.webp`).
   - `ko`: altura máxima `62–65 %`, apoyados a `18–20 px` del borde inferior para conservar exactamente el mismo tamaño de cabeza/cuerpo que estando de pie.

---

## 4. Progreso Actual de Activos Ilustrados

### Héroes Jugables (4 / 13 completados — 12 sprites `.webp` en producción)
| # | ID | Héroe | Arma Divina | `idle` | `attack` | `ko` | Icono Habilidad Divina |
|---|---|---|---|---|---|---|---|
| 1 | `ren` | **Ren Takahashi** | *Helios, Espada del Alba* | ✅ `ren_idle.webp` | ✅ `ren_attack.webp` | ✅ `ren_ko.webp` | ✅ `sk_helios.webp` (*Tajo del Sol Naciente*) |
| 2 | `liam` | **Liam Vance** | *Aegis Astral* | ✅ `liam_idle.webp` | ✅ `liam_attack.webp` | ✅ `liam_ko.webp` | ⏳ Pendiente siguiente tanda (*Égida de las Estrellas*) |
| 3 | `aria` | **Aria Lindholm** | *Lumina, Cetro de la Gracia* | ✅ `aria_idle.webp` | ✅ `aria_attack.webp` | ✅ `aria_ko.webp` | ⏳ Pendiente siguiente tanda (*Milagro de la Aurora*) |
| 4 | `yuki` | **Yuki Shinohara** | *Murakumo, Hoja de Escarcha* | ✅ `yuki_idle.webp` | ✅ `yuki_attack.webp` | ✅ `yuki_ko.webp` | ⏳ Pendiente siguiente tanda (*Corte del Cero Absoluto*) |
| 5–13 | `kaelen`, `dante`, `sora`, `noel`, `aiden`, `elena`, `chloe`, `mei`, `valeria` | Restantes 9 amigos | Sus 9 Armas Divinas | ⏳ Siguientes tandas | ⏳ | ⏳ | ⏳ |

### Monstruos (1 familia base completada — 2 sprites `.webp` en producción)
- `wolf` (*Lobo Sombrío* + variantes elementales): ✅ `wolf_idle.webp` + ✅ `wolf_ko.webp`.
