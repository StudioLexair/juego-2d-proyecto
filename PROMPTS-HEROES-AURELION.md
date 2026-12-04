# AURELION — Guía Investigada de Ingeniería de Prompts y Prompts Maestros de los Héroes (3 Poses)

> **Propósito de este documento:** Establecer una metodología **a prueba de fallos** basada en las guías técnicas de edición consistente de personajes en **Gemini / Nano Banana (2025–2026)** y dejar redactados los **prompts exactos (`IDLE`, `ATTACK`, `KO`)** de los **9 héroes restantes** (además de las plantillas corregidas y verificadas en **Liam, Aria y Yuki**), **sin generar iconos de habilidad**.

---

## PARTE 1 — ¿Por qué fallaron antes los sprites de Liam y cómo lo resuelve la investigación?

### Los 4 errores raíz detectados al analizar píxel por píxel
1. **Contaminación cruzada por meter una segunda imagen de otro personaje (`liam_ko`):**
   - Al pasar `ren_ko_1024.png` junto con `liam_idle_1024.png`, el modelo mezcló el oro de la espada solar de Ren en las armas de Liam, cambiando el borde plateado del escudo por un marco grueso dorado con crucetas y alterando la guarda de la espada.
   - **Solución investigada (Regla de Fuente Única de Identidad):** Para generar `ATTACK` y `KO`, pasar **únicamente `images: [hero_idle_1024.png]`** del propio personaje. Si en algún caso puntual hace falta una segunda imagen solo para desbloquear una postura de piernas, se debe declarar al inicio una cláusula estricta de separación de roles (*«Image 1 es la ÚNICA fuente de identidad, ropa y armas; NO copiar ningún arma, metal ni color de Image 2»*).
2. **Falta de asignación biomecánica explícita Mano Derecha vs Mano Izquierda (`liam_attack`):**
   - Al pedir solo *«atacando con espada y escudo»*, el modelo pasó la espada a la mano izquierda, dejó el puño derecho vacío en la cintura y pegó el escudo **flotando en el pecho sin ningún brazo sujetándolo**.
   - **Solución investigada (Cadena Articular Explícita):** En todo prompt se debe escribir por separado qué hace el **`BRAZO Y MANO DERECHA DEL PERSONAJE`** y qué hace el **`BRAZO Y MANO IZQUIERDA DEL PERSONAJE`**, especificando también el lado del espectador (*viewer's left / viewer's right*) y prohibiendo manos libres vacías cuando hay un escudo o arma a dos manos.
3. **Falta de «Candado de Geometría y Materiales del Arma» (`Prop Invariant Lock`):**
   - Cuando un arma pasa de la mano al suelo (`KO`), el modelo tiende a redibujarla de memoria si no se le recuerdan sus materiales exactos y lo que **NO** tiene.
   - **Solución investigada (Arquitectura de 4 Cláusulas):**
     1. **`[1. ANCLAJE DEL SUJETO]`** — Referencia canónica única (`Image 1`).
     2. **`[2. CAMBIO BIOMECÁNICO DE POSTURA]`** — Piernas, inclinación del torso, **Brazo/Mano Derecha**, **Brazo/Mano Izquierda** y expresión.
     3. **`[3. CANDADO ESTRICTO DE INVARIANTES]`** — Rostro, pelo, proporción Chibi `2.5 cabezas`, ropa exacta (p. ej. *«SIN capa»* si no lleva capa) y **descripción geométrica + cromática exacta del arma** (incluyendo negativos explícitos como *«borde de acero PLATEADO, NO borde dorado»*).
     4. **`[4. GUARDARRAÍLES DE ESTILO Y RECORTE]`** — Contorno exterior oscuro cerrado, fondo blanco puro `#FFFFFF`, **cero sombras de suelo, cero estelas/auras difusas, exactamente 2 brazos, 2 manos de 5 dedos y 2 piernas**.
4. ** Postura `IDLE` demasiado parecida a `ATTACK` (`yuki_attack`):**
   - Si la pose `IDLE` ya está lanzando una estocada hacia delante, al pedir `ATTACK` el modelo apenas mueve el cuerpo o deforma la punta de la hoja para fingir movimiento.
   - **Solución investigada (Separación de Silueta `Guardia Calma` vs `Extensión Máxima`):**
     - En **`IDLE`**, el arma debe estar en **guardia reposada / al hombro / vertical / arco sin tensar**.
     - En **`ATTACK`**, el cuerpo da una **zancada profunda hacia la derecha** y el arma pasa a **extensión ofensiva completa** (estocada horizontal, arco tensado al máximo, tajo barrido, puñetazo recto).

---

## PARTE 2 — Protocolo Obligatorio de Auditoría Visual antes de Aprobar Cualquier Imagen

Antes de recortar cualquier PNG a `.webp`, revisar a tamaño completo (`1024×1024`) estos **6 puntos obligatorios**:
1. **Conteo de extremidades:** ¿Tiene exactamente 2 brazos, 2 manos (5 dedos naturales) y 2 piernas/botas?
2. **Sujeción física real:** ¿Cada arma o escudo está físicamente agarrado por una mano o correa de antebrazo? *(Cero escudos o libros flotando sin soporte).*
3. **Consistencia lateral de manos:** Si en `IDLE` lleva la espada en la derecha y el escudo en la izquierda, ¿mantiene exactamente las mismas manos en `ATTACK`?
4. **Fidelidad 1:1 del arma:** ¿Coinciden el color del borde, la guarda, las gemas, el grosor y el tamaño del arma entre `IDLE`, `ATTACK` y `KO`?
5. **Fidelidad 1:1 del vestuario:** ¿Apareció una capa, hombrera o adorno que no existía en `IDLE`? Si apareció, regenerar.
6. **Diferencia real `IDLE` vs `ATTACK`:** ¿Cambia claramente la silueta de piernas, torso y brazos entre `IDLE` y `ATTACK`?

---

## PARTE 3 — Prompts Maestros de los 9 Héroes Restantes (`offer_options: false`)

> **Flujo exacto por cada héroe:**
> 1. Ejecutar el prompt **`IDLE`** (`images` vacío o solo `design_refs/norm/ren_idle_1024.png` indicando que es **únicamente referencia de escala Chibi 2.5 cabezas y cámara 3/4**, sin copiar nada de su diseño).
> 2. Normalizar el `IDLE` aprobado a lienzo cuadrado blanco `1024×1024` con `800 px` de altura del personaje (`design_refs/norm/<id>_idle_1024.png`).
> 3. Ejecutar **`ATTACK`** pasando **SOLO `images: ["design_refs/norm/<id>_idle_1024.png"]`**.
> 4. Ejecutar **`KO`** pasando **SOLO `images: ["design_refs/norm/<id>_idle_1024.png"]`**.

---

### HÉROE 5 — Kaelen Moreau (`kaelen`) · *Longinus, Lanza del Horizonte*

#### 5A. `kaelen_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a calm, tactical 22-year-old male spearman on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down).
- Character stands facing 3/4 diagonally toward the right (viewer sees 3/4 of his face and chest while his body and boots angle toward the right).
- Stylized 2.5-head-tall anime chibi proportions with compact well-proportioned arms, clean 5-finger hands, and armored boots.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Neat layered slate-blue-grey hair (#3d4c63), sharp intelligent seafoam-teal eyes (#48d0b0), calm composed expression, fair warm skin.
- Outfit: Tailored deep teal-slate explorer officer coat (#234a52) with pale mint-silver trim (#d8f6ee), light silver shoulder pauldrons and forearm bracers, short travel cape draped over his back-left shoulder, dark fitted trousers, and silver-trimmed leather boots.
- Weapon (Longinus, Divine Spear): Long sleek silver-platinum polearm shaft with a pointed silver butt-spike, a sculpted winged silver cross-guard set with a faceted glowing aquamarine-teal diamond crystal at the collar, and a straight double-edged silver spearhead.

POSE & BIOMECHANICS (CALM READY GUARD):
- Stance: Balanced upright tactical stance, feet shoulder-width apart angled 3/4 right.
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Grips the mid-shaft of the silver spear, holding the spear diagonally upright across his side (butt-spike near his right boot, spearhead pointing high up-left/upward in a calm sentry guard, NOT thrusting yet).
- CHARACTER'S LEFT ARM & HAND (viewer's right / farside arm): Rests naturally on his belt buckle at his waist with clean 5-finger glove.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO lightning aura, NO background elements, NO text. Full character and full spear tip/butt completely inside frame with generous white margin.
```

#### 5B. `kaelen_attack` (`images: ["design_refs/norm/kaelen_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY his pose and expression from the upright sentry stance into an explosive two-handed horizontal spear thrust toward the right.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Wide low forward lunge toward the right — front left leg bent deeply forward-right, back right leg extended straight behind pushing off, torso leaning sharply forward-right, short cape flaring backward, focused battle shout expression looking right.
- BOTH ARMS & HANDS (TWO-HANDED SPEAR THRUST):
  - CHARACTER'S RIGHT HAND (viewer's left): Grips the rear third of the silver spear shaft near his right hip, driving it forward.
  - CHARACTER'S LEFT HAND (viewer's right): Extended forward gripping the front-middle section of the silver spear shaft, guiding the spearhead straight horizontally/diagonally toward the right at chest height. Both arms show clear shoulder-elbow-wrist-finger connections.

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical face, slate-blue-grey hair, seafoam-teal eyes, and 2.5-head chibi proportions from Image 1.
- EXACT OUTFIT FROM IMAGE 1: Deep teal-slate officer coat with pale mint-silver trim, silver shoulder/forearm plates, short travel cape, dark trousers, and silver-trimmed boots.
- EXACT SPEAR FROM IMAGE 1: Straight silver-platinum shaft with pointed silver butt-spike, sculpted winged silver cross-guard framing the faceted aquamarine-teal diamond crystal, and straight double-edged silver spearhead of the exact same size and proportions.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO lightning bolts, NO slash trails, NO ground shadow, NO extra limbs. Full character and full spear from butt to tip visible inside frame.
```

#### 5C. `kaelen_ko` (`images: ["design_refs/norm/kaelen_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY his pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on his side across the lower-center of the canvas — head on the viewer's left, torso in the center, boots extending toward the viewer's right. Eyes gently closed in exhaustion.
- Arms & Hands: Exactly two arms resting naturally in front of his chest against the invisible floor with clean 5-finger gloved hands.
- Weapon on the ground: His silver spear lies flat and straight in 3/4 perspective along the invisible floor right beside him, completely inside the frame.

STRICT PRESERVATION LOCK (DO NOT ALTER WEAPON OR OUTFIT):
- Keep 100% identical slate-blue-grey hair, 2.5-head chibi proportions, deep teal-slate officer coat with mint-silver trim, silver shoulder/forearm plates, and short cape spread beneath him from Image 1.
- EXACT SPEAR FROM IMAGE 1 (CRITICAL): Straight silver-platinum shaft, pointed silver butt-spike, sculpted winged silver cross-guard with the single faceted aquamarine-teal diamond crystal, and unadorned double-edged silver spearhead (NO gold trim, NO trident prongs).

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```

---

### HÉROE 6 — Dante Bellini (`dante`) · *Ignis, Guanteletes del Titán*

#### 6A. `dante_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a fiery, energetic 19-year-old male brawler vanguard on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down).
- Character stands facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions with sturdy athletic build.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Spiky crimson-red hair (#9e2a22) held back by a dark-red & gold forehead headband, bright blazing amber-orange eyes (#ff8828), warm tanned skin (#e6b68a), bold confident grin.
- Outfit: Sleeveless crimson-and-charcoal forge battle vest/chestplate (#7a2420) trimmed in burnished bronze-gold (#ffc868), heavy leather champion belt, dark armored combat trousers, and heavy iron-and-bronze greaves/boots. NO cape, NO sword, NO shield.
- Weapon (Ignis, Twin Titan Gauntlets): Matched pair of oversized articulated dark-obsidiana-iron and burnished bronze-gold mechanical combat gauntlets worn on BOTH forearms and fists, each featuring heavy bronze knuckle plates and a single faceted glowing amber-orange diamond crystal embedded on the back of each handplate.

POSE & BIOMECHANICS (CALM BOXER GUARD):
- Stance: Grounded martial-arts brawler stance with knees slightly bent, angled 3/4 toward the right.
- CHARACTER'S LEFT ARM & GAUNTLET (viewer's right / lead arm): Raised at chest height in front-right guard, elbow bent, oversized dark-iron & bronze gauntlet clenched in a clean 5-finger armored fist.
- CHARACTER'S RIGHT ARM & GAUNTLET (viewer's left / rear arm): Cocked close beside his chin/ribcage in rear guard, matching oversized dark-iron & bronze gauntlet clenched in a clean fist showing the glowing amber-orange crystal on the backplate.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO flames, NO smoke clouds, NO ground shadow, NO weapons other than his two worn gauntlets. Full character centered with generous white margin.
```

#### 6B. `dante_attack` (`images: ["design_refs/norm/dante_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY his pose and expression from the upright boxer guard into an explosive forward haymaker punch toward the right.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Deep explosive forward lunge toward the right — front left knee bent deeply forward-right, back right leg driving off the ground behind, shoulders torqued into the punch, fierce battle roar expression looking right.
- CHARACTER'S RIGHT ARM & GAUNTLET (viewer's left shoulder thrusting across to viewer's right): Fully extended horizontally forward-right delivering a massive straight titan punch toward the enemy, showing the exact dark-iron & bronze-gold gauntlet clenched in a solid fist.
- CHARACTER'S LEFT ARM & GAUNTLET: Pulled tight back beside his left hip/ribs for counterbalance, wearing the matching identical titan gauntlet.

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical spiky crimson hair, headband, amber-orange eyes, tanned skin, 2.5-head chibi proportions, sleeveless crimson-gold forge chestplate, and iron-bronze boots from Image 1.
- EXACT TWIN GAUNTLETS FROM IMAGE 1: Both forearms and fists wear the exact matched articulated dark-iron and burnished bronze-gold titan gauntlets with bronze knuckle guards and faceted amber-orange backplate crystals. NO fireballs, NO flame trails, NO added weapons.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO fire aura, NO motion blur, NO ground shadow, NO extra limbs. Full character inside frame with white margin.
```

#### 6C. `dante_ko` (`images: ["design_refs/norm/dante_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY his pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on his side/back across the lower-center of the canvas — spiky crimson head on the viewer's left, torso in the center, iron-bronze boots toward the viewer's right. Eyes gently closed in exhaustion.
- Both Arms & Gauntlets: Both arms rest limply against the invisible ground beside his torso, still wearing BOTH matched oversized dark-iron & bronze-gold titan gauntlets (relaxed armored fingers, exact amber-orange backplate crystals visible).

STRICT PRESERVATION LOCK:
- Keep 100% identical spiky crimson hair with headband, 2.5-head chibi proportions, sleeveless crimson-gold chestplate, dark trousers, iron-bronze boots, and the EXACT twin dark-iron & bronze-gold gauntlets from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO fire, NO extra limbs.
```

---

### HÉROE 7 — Sora Hoshino (`sora`) · *Codex Aeterna (Grimorio Divino)*

#### 7A. `sora_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a curious, gentle 18-year-old male astral mage on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down), facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Soft messy indigo-blue hair (#4f62d8), bright warm starlight-gold eyes (#ffd23a), gentle thoughtful smile, fair skin.
- Hat & Outfit: Classic pointed midnight-indigo astral mage hat (#2e2a6e) with a wide curved brim and a golden crescent-star buckle on the band; layered midnight-indigo scholar mage robe trimmed with pale gold constellation embroidery (#ffe89e), cream inner tunic, brown leather satchel strap, and cuffed indigo-gold boots.
- Weapon (Codex Aeterna, Divine Grimoire — PHYSICALLY HELD, NOT FLOATING): Thick royal-indigo leather-bound spellbook reinforced with sculpted golden corner brackets, a central golden astrolabe ring framing a sapphire-blue star gem on the cover, and crisp cream-edged pages.

POSE & BIOMECHANICS (CALM READING READY POSE — ZERO FLOATING BOOK):
- Stance: Calm balanced mage stance facing 3/4 right.
- CHARACTER'S LEFT ARM & HAND (viewer's right / farside arm): Physically cradles the open royal-indigo & gold grimoire against his front-left waist/chest from underneath (fingers clearly supporting the spine/cover — book is HELD in his left hand, NOT floating in midair).
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Bent near his chest with two fingers poised just above the open cream pages as if tracing a constellation formula (clean 5-finger hand).

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO floating magic circles, NO glowing star clouds, NO ground shadow, NO staff. Full character including hat tip and boots inside frame with white margin.
```

#### 7B. `sora_attack` (`images: ["design_refs/norm/sora_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY his pose and expression into a dynamic forward spellcasting gesture toward the right.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Active forward-right casting step — front left foot planted forward-right with knee bent, back right foot braced behind, indigo robe hems sweeping backward, focused determined expression looking right.
- CHARACTER'S LEFT ARM & HAND: Holds the open royal-indigo & gold grimoire steady beside his chest/hip (physically gripped in his left hand, NOT floating).
- CHARACTER'S RIGHT ARM & HAND: Fully extended horizontally forward-right across his body with open 5-finger palm aimed directly toward the right as he unleashes an incantation.

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical indigo-blue hair, starlight-gold eyes, pointed midnight-indigo mage hat with golden crescent-star buckle, 2.5-head chibi proportions, and constellation-trimmed midnight-indigo & gold mage robe from Image 1.
- EXACT GRIMOIRE FROM IMAGE 1: Thick royal-indigo leather cover with golden corner brackets, central golden astrolabe emblem with sapphire gem, and cream pages of the exact same size.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO glowing energy beams, NO magic circles, NO ground shadow, NO extra limbs. Full character inside frame with white margin.
```

#### 7C. `sora_ko` (`images: ["design_refs/norm/sora_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY his pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on his side across the lower-center of the canvas — indigo-haired head on the viewer's left, midnight-indigo robe torso in the center, boots toward the viewer's right. Eyes gently closed.
- Hat & Grimoire on the ground: His pointed midnight-indigo mage hat (with exact gold crescent-star buckle) rests beside his head, and his closed royal-indigo grimoire (showing the exact golden corner brackets and central golden astrolabe with sapphire gem) lies flat on the invisible floor beside his two relaxed 5-finger hands.

STRICT PRESERVATION LOCK:
- Keep 100% identical indigo hair, 2.5-head chibi proportions, midnight-indigo & pale-gold constellation mage robe, pointed hat, and exact royal-indigo & gold astrolabe grimoire from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```

---

### HÉROE 8 — Noel Richter (`noel`) · *Nyx & Erebus (Dagas Gemelas Divinas)*

#### 8A. `noel_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a sharp, cool 21-year-old male shadow-rogue on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down), facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair:Tousled jet-black hair with subtle dark-violet highlights (#24222e) partially framing one eye, striking amethyst-violet eyes (#c05aff), wry confident smirk, light warm skin.
- Outfit: Sleek fitted dark-plum & charcoal rogue longcoat (#26203a) with silver-lavender trim (#b88cff), short asymmetrical dark scarf-cape with silver clasp, fingerless dark leather assassin gloves, fitted dark trousers, and buckled stealth boots.
- Weapon (Nyx & Erebus, Matched Twin Daggers): Two identical curved fantasy daggers — each dagger has a black-wrapped grip, a sculpted silver crescent-moon crossguard set with a small violet amethyst crystal, and a sharp curved two-tone blade (dark obsidian spine with a gleaming lunar-silver cutting edge).

POSE & BIOMECHANICS (COOL CROUCHED DUAL-DAGGER GUARD):
- Stance: Agile low rogue crouch angled 3/4 right, knees bent, weight balanced on the balls of his feet.
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Bent beside his side holding the FIRST twin dagger in a reverse backhand grip (blade pointing backward along his forearm).
- CHARACTER'S LEFT ARM & HAND (viewer's right / lead arm): Held forward at waist height gripping the SECOND identical twin dagger in a forward grip pointing diagonally right. Clean 5-finger gloved grips on both hilts.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO purple smoke, NO shadow mist, NO ground shadow. Full character centered with white margin.
```

#### 8B. `noel_attack` (`images: ["design_refs/norm/noel_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY his pose and expression into an explosive forward-right twin-dagger cross-slash lunge.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Lightning-fast forward dash toward the right — front left leg lunging deeply forward-right, back right leg kicked up off the ground behind in mid-sprint, torso leaning sharply forward-right, scarf-cape and coat tails whipping backward, fierce focused expression looking right.
- BOTH ARMS & HANDS (TWIN X-SLASH EXTENSION):
  - CHARACTER'S RIGHT ARM & HAND: Sweeping forward-right across chest height gripping the first curved obsidian-silver dagger in forward grip.
  - CHARACTER'S LEFT ARM & HAND: Extending forward-right slightly lower gripping the second identical curved obsidian-silver dagger, forming a dynamic twin-blade strike aimed right.

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical tousled black-violet hair, amethyst-violet eyes, 2.5-head chibi proportions, dark-plum & charcoal rogue coat with lavender-silver trim, short scarf-cape, and stealth boots from Image 1.
- EXACT TWIN DAGGERS FROM IMAGE 1: Both hands hold the exact matched curved daggers with black grips, silver crescent-moon guards with small amethyst gems, and two-tone dark-obsidian & lunar-silver blades of identical size.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO purple slash trails, NO smoke, NO ground shadow, NO extra limbs. Full character and both dagger tips inside frame.
```

#### 8C. `noel_ko` (`images: ["design_refs/norm/noel_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY his pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on his side across the lower-center of the canvas — head on the viewer's left, dark rogue coat torso in the center, boots toward the viewer's right. Eyes gently closed.
- Arms & Twin Daggers on the ground: Two arms resting naturally in front of his chest with clean 5-finger fingerless gloves; BOTH identical twin daggers (exact silver crescent guards with violet gems and curved obsidian-silver blades) lie flat on the invisible floor right beside him.

STRICT PRESERVATION LOCK:
- Keep 100% identical tousled black hair, 2.5-head chibi proportions, dark-plum & charcoal rogue coat with silver-lavender trim, scarf-cape, and the EXACT two matched twin daggers from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```

---

### HÉROE 9 — Aiden Cross (`aiden`) · *Céfiro, Arco de las Mil Leguas*

#### 9A. `aiden_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a calm, sharp-eyed 20-year-old male sylvan archer on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down), facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Neat short forest-green hair (#4a7c58) with swept bangs, piercing emerald-green eyes (#4fe07a), calm steady expression, warm fair skin.
- Outfit: Elven-crafted forest-green leather ranger tunic (#28583c) with pale gold leaf-pattern trim (#e8f4b8), asymmetrical hunter shoulder guard and green woodland cloak, brown leather quiver with silver-fletched arrows strapped behind his back shoulder, leather bracers, dark trousers, and ranger boots.
- Weapon (Zephyr, Divine Longbow): Graceful recurved longbow crafted of pale silver-ash wood with sculpted golden wing-tips on both limbs, a faceted emerald diamond crystal set into the center grip riser, and a crisp taut silver bowstring.

POSE & BIOMECHANICS (CALM LOWERED BOW READY STANCE — NOT DRAWN YET):
- Stance: Relaxed alert ranger stance facing 3/4 right, feet shoulder-width apart.
- CHARACTER'S LEFT ARM & HAND (viewer's right / lead arm): Holds the center grip of the recurved longbow lowered diagonally at his front-right side (bowstring relaxed and straight, NOT drawn).
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Holds a single silver-fletched wooden arrow lightly at waist height beside his hip (clean 5-finger gloved hand).

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO glowing wind swirls, NO floating arrows, NO ground shadow. Full character and full bow limbs inside frame with white margin.
```

#### 9B. `aiden_attack` (`images: ["design_refs/norm/aiden_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY his pose and expression from the relaxed lowered stance into a full-draw archery aiming shot toward the right.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, aiming diagonally right):
- Stance: Braced wide archer firing stance — front left leg planted forward-right, back right leg anchored behind, green cloak fluttering back, one eye narrowed in laser-focused aim toward the right.
- CHARACTER'S LEFT ARM & HAND (lead bow arm): Extended straight forward-right at shoulder height, gripping the emerald-set center riser of the recurved longbow held vertically.
- CHARACTER'S RIGHT ARM & HAND (draw hand): Pulled all the way back beside his right cheek with elbow raised, fingers drawing the taut silver bowstring and nocked silver-fletched arrow to full tension, arrow shaft resting cleanly across the bow riser pointing right.

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical short forest-green hair, emerald eyes, 2.5-head chibi proportions, forest-green & pale-gold ranger leather tunic, back quiver, cloak, and boots from Image 1.
- EXACT LONGBOW FROM IMAGE 1: Pale silver-ash wood recurved limbs with sculpted golden wing-tips and central faceted emerald crystal at the riser. Solid wooden/silver arrow (NO glowing neon energy arrow).

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO wind aura, NO motion trails, NO ground shadow, NO extra limbs. Full character and full bow tips inside frame.
```

#### 9C. `aiden_ko` (`images: ["design_refs/norm/aiden_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY his pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on his side across the lower-center of the canvas — head on the viewer's left, green ranger tunic torso in the center, boots toward the viewer's right. Eyes gently closed.
- Arms & Longbow on the ground: Two arms resting naturally in front of his chest with clean 5-finger hands; his exact recurved silver-ash & golden-winged longbow (with central emerald crystal and relaxed string) lies flat on the invisible floor right beside him.

STRICT PRESERVATION LOCK:
- Keep 100% identical forest-green hair, 2.5-head chibi proportions, forest-green & pale-gold ranger tunic, green cloak, quiver, and exact recurved longbow from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```

---

### HÉROE 10 — Elena Kovács (`elena`) · *Ouroboros, Báculo Estelar*

#### 10A. `elena_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a poised, brilliant 22-year-old female astral archmage on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down), facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Long sleek royal-violet hair (#6c48c8) worn down with neat side-swept bangs, luminous magenta-violet eyes (#e066ff), serene intelligent smile, fair porcelain skin, delicate thin golden star-circlet resting on her brow.
- Outfit: Regal Qadreshi astral archmage gown/tunic in deep twilight-purple (#3d2674) with ornate burnished-gold geometric sun-and-star trim (#ffd97d), fitted gold-trimmed sleeves, silk waist sash, cream-violet inner skirt over fitted leggings, and gold-trimmed heeled boots. NO cape.
- Weapon (Ouroboros, Divine Astral Staff): Tall slender burnished-gold staff shaft with a pointed gold base tip, crowned at the top by a circular golden Ouroboros infinity-ring ornament enclosing a single faceted royal-sapphire star crystal suspended in the center of the gold ring.

POSE & BIOMECHANICS (SERENE VERTICAL STAFF POSE):
- Stance: Graceful poised upright stance facing 3/4 right.
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Grips the golden staff vertically planted beside her right side (base tip near her right boot, golden Ouroboros ring head above shoulder height).
- CHARACTER'S LEFT ARM & HAND (viewer's right / farside arm): Bent gracefully across her front waist/chest with relaxed 5-finger hand.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO glowing purple mist, NO magic rings on the floor, NO ground shadow. Full character and full staff head/base inside frame with white margin.
```

#### 10B. `elena_attack` (`images: ["design_refs/norm/elena_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY her pose and expression from the upright vertical-staff stance into a dynamic forward spellcasting staff thrust toward the right.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Dynamic forward-right casting lunge — front left leg stepping forward-right with knee bent, back right leg braced behind, long violet hair and gown hems flowing backward, fierce commanding expression looking right.
- BOTH ARMS & HANDS:
  - CHARACTER'S LEFT ARM & HAND: Extended forward-right gripping the upper-middle section of the golden staff shaft, leveling the circular golden Ouroboros ring head horizontally/diagonally toward the right at the enemy.
  - CHARACTER'S RIGHT ARM & HAND: Gripping the lower rear section of the golden staff shaft near her waist to brace the two-handed arcane channel (clean 5-finger hands on both grips).

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN OR ADD CAPE):
- Keep 100% identical long royal-violet hair, thin gold brow circlet, magenta-violet eyes, 2.5-head chibi proportions, and deep twilight-purple & burnished-gold Qadreshi gown/tunic (STRICTLY NO CAPE) from Image 1.
- EXACT STAFF FROM IMAGE 1: Slender burnished-gold shaft with pointed gold base and the exact circular golden Ouroboros ring enclosing the single faceted royal-sapphire star crystal of identical size.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO purple lightning clouds, NO glow halo, NO ground shadow, NO extra limbs. Full character and full staff inside frame.
```

#### 10C. `elena_ko` (`images: ["design_refs/norm/elena_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY her pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on her side across the lower-center of the canvas — violet-haired head (with thin gold circlet intact) on the viewer's left, twilight-purple & gold gown torso in the center, boots toward the viewer's right. Eyes gently closed.
- Arms & Staff on the ground: Two arms resting gracefully near her chest with clean 5-finger hands; her exact golden Ouroboros staff (slender gold shaft + circular gold ring framing the royal-sapphire crystal) lies flat on the invisible floor right beside her.

STRICT PRESERVATION LOCK:
- Keep 100% identical royal-violet hair, gold brow circlet, 2.5-head chibi proportions, twilight-purple & burnished-gold gown, and exact golden Ouroboros staff from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```

---

### HÉROE 11 — Chloe Dubois (`chloe`) · *Andrómeda, Cadenas de Luz*

#### 11A. `chloe_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a joyful, acrobatic 19-year-old female chain-dancer rogue on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down), facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Bouncy bright rose-pink hair (#ff74a6) styled in twin high side-ponytails tied with white-and-magenta ribbons, sparkling sky-cyan eyes (#38c8f0), lively radiant smile, warm fair skin.
- Outfit: Stylish maritime-acrobat plum-magenta corseted short coat (#8a2f64) withpearl-white ruffles and gold buttons (#ffe8f4), short pleated skirmisher skirt over fitted dark shorts, thigh-high cuffed boots with rose-gold buckles, and fingerless white-and-plum gloves. NO cape.
- Weapon (Andromeda, Sculpted Rose-Gold Chain-Blades — SOLID CRISP METAL LINKS, NOT BLURRY LIGHT): Pair of ornate rose-gold baton hilts (one held in each hand) connected to crisp, solid, dark-ink-outlined rose-gold oval chain links ending in a sharp faceted rose-quartz 4-point star pendulum blade.

POSE & BIOMECHANICS (PLAYFUL ACROBATIC READY POSE):
- Stance: Light-footed dancer stance facing 3/4 right, weight on back right leg with front left boot poised forward.
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Raised cheerfully beside her shoulder gripping the first rose-gold baton hilt.
- CHARACTER'S LEFT ARM & HAND (viewer's right / lead arm): Held forward at hip level gripping the second rose-gold baton hilt, with a neat crisp U-curve of solid rose-gold chain links hanging cleanly between her hands and the pointed rose-quartz star blade dangling cleanly beside her knee.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines on every single chain link. Pure solid flat #FFFFFF white background. NO blurry pink neon glow, NO ground shadow. Full character and full chain inside frame with white margin.
```

#### 11B. `chloe_attack` (`images: ["design_refs/norm/chloe_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY her pose and expression into an agile forward-right chain-whip strike.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Dynamic acrobatic forward lunge toward the right — front left knee bent forward-right, back right foot pushing off behind, twin pink ponytails flaring backward, spirited winking/smiling battle expression looking right.
- CHARACTER'S LEFT ARM & HAND: Braced near her waist gripping the rear rose-gold baton hilt.
- CHARACTER'S RIGHT ARM & HAND: Extended straight forward-right whipping the second rose-gold baton hilt so a taut diagonal line of crisp dark-ink-outlined rose-gold chain links launches the pointed rose-quartz 4-point star pendulum blade horizontally toward the right (completely inside the canvas margin).

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical rose-pink twin ponytails with ribbons, sky-cyan eyes, 2.5-head chibi proportions, plum-magenta & pearl-white acrobat coat, skirt/shorts, and buckled boots from Image 1.
- EXACT CHAIN WEAPON FROM IMAGE 1: Ornate rose-gold baton hilts, solid crisp dark-outlined rose-gold metal links, and sharp faceted rose-quartz 4-point star blade (NO glowing pink laser ribbons).

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO neon blur, NO ground shadow, NO extra limbs. Full character and full star-chain tip inside frame.
```

#### 11C. `chloe_ko` (`images: ["design_refs/norm/chloe_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY her pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on her side across the lower-center of the canvas — twin pink-ponytail head on the viewer's left, plum-magenta & white coat torso in the center, buckled boots toward the viewer's right. Eyes gently closed.
- Arms & Chain Weapon on the ground: Two arms resting naturally near her chest with clean 5-finger gloved hands; her rose-gold baton hilts, neatly coiled solid rose-gold chain links, and faceted rose-quartz 4-point star blade rest flat on the invisible floor right beside her.

STRICT PRESERVATION LOCK:
- Keep 100% identical rose-pink twin ponytails, 2.5-head chibi proportions, plum-magenta & pearl-white outfit, and exact rose-gold chain & star blade from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```

---

### HÉROE 12 — Mei Lin (`mei`) · *Orfeo, Lira del Viento Eterno*

#### 12A. `mei_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a sweet, serene 18-year-old female bard-cleric healer on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down), facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Soft dark forest-ebony hair (#2b3a34) styled in neat braided side-buns adorned with cream-and-jade silk ribbons, warm emerald-jade eyes (#48c878), gentle caring smile, fair porcelain skin.
- Outfit: Graceful fae-sanctuary cleric tunic dress in jade-green (#388e6c) and warm cream-ivory (#fff2c2) with delicate gold botanical embroidery, wide cream sleeves with jade cuffs, fluttering jade waist ribbon, and cream-and-gold laced ankle boots. NO cape.
- Weapon (Orfeo, Divine Harmonic Lyre): Compact handheld classical fantasy lyre/harp with a sculpted warm-gold & pale-celadon jade swan-wing frame, a faceted emerald-jade crystal at the bottom soundbox, and 6 crisp dark-outlined golden strings stretched vertically across the open frame.

POSE & BIOMECHANICS (GENTLE CRADLED LYRE POSE):
- Stance: Calm, poised healer stance facing 3/4 right, feet neatly angled right.
- CHARACTER'S LEFT ARM & HAND (viewer's right / farside arm): Cradles the bottom soundbox of the jade-and-gold lyre securely against her front-left chest/shoulder.
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Bent gently across her chest with delicate 5 fingers resting lightly against the golden strings of the lyre.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO floating musical notes, NO green glow clouds, NO ground shadow. Full character centered with white margin.
```

#### 12B. `mei_attack` (`images: ["design_refs/norm/mei_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY her pose and expression into an active forward harmonic chord-plucking cast toward the right.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Graceful forward step toward the right — front left foot planted forward-right with knee bent, back right foot poised behind, cream sleeves and jade ribbons fluttering backward, earnest determined singing/casting expression looking right.
- CHARACTER'S LEFT ARM & HAND: Extended forward-right holding the jade-and-gold lyre upright out in front of her toward the right so the lyre faces 3/4 toward camera/enemy.
- CHARACTER'S RIGHT ARM & HAND: Swept outward-upward in a dramatic follow-through gesture after strumming across the golden strings (clean 5-finger hand, graceful wrist).

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical dark forest-ebony braided side-buns with cream-jade ribbons, emerald-jade eyes, 2.5-head chibi proportions, and jade-green & cream-ivory cleric tunic dress (NO cape) from Image 1.
- EXACT LYRE FROM IMAGE 1: Compact sculpted warm-gold & pale-jade swan-wing frame, emerald-jade base crystal, and 6 crisp golden strings of the exact same size.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO floating music notes, NO glowing wind rings, NO ground shadow, NO extra limbs. Full character and full lyre inside frame.
```

#### 12C. `mei_ko` (`images: ["design_refs/norm/mei_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY her pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on her side across the lower-center of the canvas — braided dark-ebony head on the viewer's left, jade-and-cream tunic dress in the center, boots toward the viewer's right. Eyes peacefully closed.
- Arms & Lyre on the ground: Two arms resting gently together near her chest with clean 5-finger hands; her exact compact gold-and-jade swan-wing lyre (with emerald base gem and 6 strings) lies flat and intact on the invisible floor right beside her.

STRICT PRESERVATION LOCK:
- Keep 100% identical braided side-buns with ribbons, 2.5-head chibi proportions, jade-green & cream-ivory cleric outfit, and exact gold-and-jade lyre from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```

---

### HÉROE 13 — Valeria Solís (`valeria`) · *Némesis, Guadaña Carmesí*

#### 13A. `valeria_idle` (Texto a Imagen — `offer_options: false`)
```text
Single standalone full-body 2D anime chibi fantasy JRPG battle sprite of a fearless, charismatic 21-year-old female noble scythe-wielder on a square 1024x1024 canvas.

CAMERA & PROPORTIONS:
- Elevated 3/4 isometric turn-based JRPG battle camera (~25 degrees top-down), facing 3/4 diagonally toward the right.
- Stylized 2.5-head-tall anime chibi proportions.

IDENTITY, OUTFIT & WEAPON (CANONICAL DESIGN):
- Face & Hair: Long flowing deep-crimson hair (#b8293d) swept back from her forehead, fierce golden-amber eyes (#ffd23a), warm sun-kissed tan skin (#ecc29e), bold fearless smile.
- Outfit: Aristocratic burgundy-crimson & black armored battle coat (#5c1a2e) with ornate burnished-gold trim and epaulets (#ffd88a), silver-gold armored gauntlets and knee-high cavalier greaves/boots, and a flowing crimson half-cape draped from her shoulders.
- Weapon (Nemesis, Divine Crimson War Scythe): Long dark-burgundy & burnished-gold polearm shaft with a pointed gold butt-cap, a sculpted golden wing-collar set with a faceted ruby-red crystal at the head joint, and a single sweeping curved dark-steel war-scythe blade with a glowing crimson bevel along its sharp inner edge.

POSE & BIOMECHANICS (CONFIDENT SHOULDER-REST GUARD):
- Stance: Confident wide vanguard stance facing 3/4 right.
- CHARACTER'S RIGHT ARM & HAND (viewer's left / foreground arm): Grips the burgundy-gold scythe shaft resting it across her right shoulder so the long curved crimson-edged scythe blade arcs cleanly behind/above her upper-left side (NOT swinging forward yet).
- CHARACTER'S LEFT ARM & HAND (viewer's right / farside arm): Planted proudly on her left hip with a clean 5-finger armored gauntlet.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO dark blood mist, NO red slash trails, NO ground shadow. Full character and entire scythe blade/shaft completely inside frame with generous white margin.
```

#### 13B. `valeria_attack` (`images: ["design_refs/norm/valeria_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG battle sprite on a square canvas, changing ONLY her pose and expression from the shoulder-rest stance into a fierce two-handed horizontal war-scythe reaping swing toward the right.

POSE & BIOMECHANICS (elevated 3/4 isometric camera ~25 degrees top-down, facing diagonally right):
- Stance: Wide aggressive forward-right lunge — front left leg bent deeply forward-right, back right leg braced wide behind, torso twisting forcefully toward the right, crimson hair and cape whipping backward, fierce battle cry expression looking right.
- BOTH ARMS & HANDS (TWO-HANDED SCYTHE SWING):
  - CHARACTER'S RIGHT HAND: Grips the rear section of the burgundy-gold shaft near her waist.
  - CHARACTER'S LEFT HAND: Extended forward gripping the middle section of the burgundy-gold shaft, sweeping the giant curved crimson-edged scythe head horizontally forward-right across the right side of the frame (full curved blade completely inside the canvas).

STRICT PRESERVATION LOCK (DO NOT ALTER DESIGN):
- Keep 100% identical long deep-crimson hair, golden-amber eyes, sun-kissed tan skin, 2.5-head chibi proportions, burgundy-crimson & gold battle coat, crimson cape, and armored boots from Image 1.
- EXACT WAR SCYTHE FROM IMAGE 1: Long burgundy-gold shaft with gold butt-cap, sculpted golden wing-collar with ruby crystal, and single curved dark-steel scythe blade with crimson inner bevel of the exact same size and geometry.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO red energy waves, NO motion blur, NO ground shadow, NO extra limbs. Full character and full scythe blade inside frame.
```

#### 13C. `valeria_ko` (`images: ["design_refs/norm/valeria_idle_1024.png"]`)
```text
Using ONLY the exact character in Image 1 as the strict canonical reference, generate a single full-body 2D anime chibi JRPG defeated/KO battle sprite on a square canvas, changing ONLY her pose and expression to lying unconscious horizontally on the ground.

POSE & BIOMECHANICS (same elevated 3/4 isometric camera ~25 degrees top-down):
- Body orientation: Lying horizontally on her side across the lower-center of the canvas — crimson-haired head on the viewer's left, burgundy-gold coat torso in the center over her spread crimson cape, armored boots toward the viewer's right. Eyes gently closed.
- Arms & War Scythe on the ground: Two armored arms resting naturally in front of her chest with clean 5-finger gauntlets; her exact burgundy-gold war scythe (with golden ruby wing-collar and curved crimson-edged dark-steel blade) lies flat along the invisible floor right beside her, completely inside the frame.

STRICT PRESERVATION LOCK:
- Keep 100% identical deep-crimson hair, tan skin, 2.5-head chibi proportions, burgundy-crimson & gold battle coat, crimson cape, and exact Nemesis war scythe from Image 1.

STYLE & GUARDRAILS: Crisp 2D anime cel-shading with closed dark ink outer outlines. Pure solid flat #FFFFFF white background. NO ground shadow, NO blood, NO extra limbs.
```
