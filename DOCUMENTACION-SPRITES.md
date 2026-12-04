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

### Monstruos (10 familias base con guardia; 8 con derrota ilustrada)
- Lobo, limo, murciélago, goblin, esqueleto, araña, gólem de piedra y fuego fatuo: cada familia cuenta con guardia y derrota.
- La derrota de la araña es el volteo provisional aceptado del original.

#### Nuevos monstruos individuales
- Liebre Espinosa (`thornhare`): guardia y derrota, con diseño propio que no se comparte con los zorros.
- Tronquito Andante (`barkling`): guardia y derrota, con diseño propio que no se comparte con los jefes de raíz.
- Brote Musgoso (`mossling`): guardia y derrota propias.
- Zorro Feérico (`faefox`): guardia y derrota propias, con una sola cola.
- Sapo de Turbera (`miretoad`): guardia y derrota propias.
- Jabalí de Guerra (`warboar`): guardia y derrota propias.
- Guardia propia nueva: Wyvern Rapaz, Demonio Menor, Luciérnaga de Polen, Polilla Lunar, Sanguijuela Rúnica, Mímico de Bronce, Búho de Nieve, Ácaro de Hierro y Duende de Nube. Su derrota continúa provisional.
- Guardia propia nueva: Espectro Farol, Búfalo de Obsidiana, Tortuga de Nácar, Pez Linterna Abisal y Carnero de las Cumbres. Sus derrotas continúan provisionales.
- Guardia propia nueva: Cachorro de Escarcha, Chacal de Duna, Caballero de Cripta, Mosca de Polvo, Diablillo de Brasa, Necrófago de Enredadera, Cuervo de Tempestad, Murciélago de Marea y Oráculo de Polvo. Sus derrotas continúan provisionales.
- Guardia propia nueva: Aparición de Hielo, Gólem de Escarcha, Duende Coralino, Raya Celeste, Trasgo Cascarrojo, Víbora Estelar, Draco de Brasa, Farol de la Ciénaga y Escarabajo Sepulcral. Sus derrotas continúan provisionales.
- Guardia propia nueva: Cría del Vacío, Centinela de Reliquia, Estrangulador de Kelp, Fuego Espejo, Zorro Mecánico, Bestia de Cristal y Cangrejo de Cueva. Sus derrotas continúan provisionales.
- Guardia propia nueva: Reptador de Ceniza, Cometa de Almas, Draco de Arrecife, Cometa de Tormenta, Hidra de Junco, Halcón de Hierro, Caballero de la Peste, Mago Hueco y Pesadilla Errante. Sus derrotas continúan provisionales.
- Acechajuncos, Cría de Vermis Glacial y Escarabajo Solar: guardias pendientes de revisión; conservan sus imágenes provisionales.
- Seguimiento exacto de los 65 monstruos normales y los perfiles de jefe: `CATALOGO-DE-MONSTRUOS.md`.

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

Los 26 compañeros ya cuentan con sus tres posturas propias. La araña derrotada utiliza el volteo del dibujo original aceptado por el jugador. Primero se completarán las guardias de los monstruos y después sus derrotas.
