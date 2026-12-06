# Auditoría y prompts maestros · formas de maná de los 13 héroes

**Estado:** documento de preparación, no sprites aprobados ni mecánicas implementadas. La vista previa actual es una maqueta de imágenes y efectos; sus errores no quedan corregidos por reproducirla. El usuario ya aprobó la dirección artística épica de Ren, no cada arma, pose o detalle de los trece.

## Aclaración del usuario

El usuario confirma que el libro mágico de Sora puede flotar: no es un error, y también pueden existir otros efectos mágicos flotantes cuando sean intencionales. La aparición de armas o miembros duplicados, o cambios involuntarios de diseño, sigue siendo un problema. El usuario valoró positivamente las propuestas mostradas; no implica que estén integradas o que la prueba de los 13 esté terminada.

## Método y límites

1. Inspeccionar en tamaño completo la guardia de maná y corregirla **antes** de usarla como referencia de identidad. El objetivo es un par de alas legibles y un arma coherente, no cambiar sin motivo el diseño aprobado. Los casos más urgentes son Noel, Aiden y Valeria; revisar también las demás guardias.
2. Con la guardia corregida, pedir el ataque como una edición de pose: **referencia 1 = guardia de maná, autoridad de identidad, equipo y armas**. En la primera tentativa usar una sola referencia. Si el resultado queda estático, se puede añadir el ataque normal del mismo héroe como **referencia 2, solo para silueta/gesto**; nunca tomar su ropa o arma normal como sustituto del equipo divino. Evitar referencias de otros héroes.
3. La generación solo propone una imagen; las instrucciones no garantizan anatomía o fidelidad perfectas. Si hay defectos, intentar una corrección local centrada en el elemento afectado, sin prometer que una máscara esté disponible en la herramienta actual. Rechazar si no se puede validar.
4. Comparar guardia y ataque lado a lado al 100 % y en el tamaño real. Comprobar identidad, rostro, ojos, equipamiento, simetría y unión de alas, aro, continuidad de arma y manos. Un objeto oculto **no es automáticamente** un fallo, pero tampoco se puede certificar su agarre si no se ve.
5. Solo después de aprobar la pareja, preparar RGBA WebP 512 × 512: extracción selectiva de fondo blanco, sin borrar partes blancas internas; comprobar contornos, huecos, márgenes, escala y punto de apoyo. No incorporar ningún borrador al juego hasta aprobarlo.
6. Animación: construir una revisión nueva que muestre normal → transformación → guardia de maná → ataque → regreso a guardia y permita pausa y avance por etapas. Efectos y fotogramas son tareas distintas: una interpolación entre dos imágenes no corrige sus errores y no es animación fotograma a fotograma. Probar carga, controles, dispositivos y todos los héroes antes de publicarla.

### Investigación aplicada

Una guía de edición con referencias recomienda describir concretamente sujeto, acción y composición, explicar el papel de cada referencia y separar qué cambia de qué permanece; también propone correcciones localizadas. La documentación de edición con máscara ilustra la utilidad de limitar cambios a una zona cuando la herramienta lo permite. Ninguna de estas técnicas garantiza resultados perfectos. Véanse las fuentes al final.

## Prompts para reparar guardias prioritarias

### Noel · alas
Referencia: `design_refs/formas_mana/noel.png`. La imagen contiene zonas oscuras a ambos lados, pero el usuario detecta que una ala falta o no se distingue; no dar por válido el resultado hasta que ambas se lean claramente.

```text
Edita exclusivamente la zona de las alas de Noel de la imagen de referencia. Haz visibles DOS alas completas de plumaje nocturno estrellado, una saliendo de cada lado de su espalda. El ala del lado izquierdo de la imagen debe poder distinguirse tan claramente como la derecha; mantén perspectiva coherente y deja la unión a la espalda legible. Conserva sin cambios el rostro, cabello negro, ojos violetas, aro lunar, armadura y postura. Conserva exactamente sus dos dagas distintas: una clara plateada y otra oscura con runas violetas, cada una en su mano original. Un personaje de cuerpo entero chibi anime 2D, vista elevada 3/4 hacia la derecha, fondo blanco, contorno oscuro; alas y armas completas dentro del cuadro, sin texto ni extremidades añadidas.
```

### Aiden · arco
Referencia: `design_refs/formas_mana/aiden.png`.

```text
Edita únicamente el arco de Aiden de la imagen. Conserva su diseño divino verde, oro y gema esmeralda, pero hazlo físicamente legible: un solo arco recurvado con una empuñadura central agarrada por una mano, dos palas conectadas a esa empuñadura y una sola cuerda entre las dos puntas. Retira cualquier segunda forma de arco o pieza suelta superpuesta. Mantén sin cambios rostro, cabello, armadura, aro, dos alas y guardia. Un personaje completo chibi anime 2D, vista elevada 3/4 derecha, fondo blanco, contorno oscuro, sin texto ni extremidades extra.
```

### Valeria · guadaña
Referencia: `design_refs/formas_mana/valeria.png`. Mantener la estética aprobada; aclarar si la parte superior es hoja o adorno y dejar una sola hoja cortante inequívoca.

```text
Edita únicamente la cabeza de la guadaña de Valeria para que Némesis tenga una sola hoja curva carmesí, con una montura de oro y una gema rubí, conectada a la misma asta que sostiene su mano. Elimina cualquier segunda hoja cortante que nazca de la montura; los adornos dorados deben leerse como ornamentación y no como otro filo. Mantén intactos rostro, cabello, armadura, ojos, aro, dos alas, colores y pose. Personaje completo chibi anime 2D, 3/4 derecha, fondo blanco, contorno oscuro; arma y alas completas, sin texto ni miembros extra.
```

## Auditoría y prompt de ataque de cada héroe

En cada bloque: referencia 1 = la guardia de maná identificada abajo **después de corregirla si corresponde**; referencia 2 opcional = pose normal del mismo héroe, solo para orientar el movimiento. Cada prompt es independiente y copiable.

### Ren Takahashi · ATAQUE A REHACER

- **Guardia:** `design_refs/ren_forma_mana/ren_helios_mana_v2.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/ren_v2.png`.
- **Hallazgo:** El ataque es casi la misma guardia con una estela: no muestra un golpe claro. El agarre de la segunda mano no se distingue bien.
- **Referencia opcional de postura:** `src/assets/sprites/ren_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Ren Takahashi. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello azul oscuro, ojos dorados, peto solar marfil y oro, faldones azules, fajín rojo largo, aro solar y dos alas doradas. Mantén el mismo armamento, sin rediseños ni duplicados: una única Helios gigantesca: hoja ancha plateada y dorada con runas, sol en la guarda y empuñadura continua.

ACCIÓN: Da una zancada hacia la derecha y ejecuta un corte visible con Helios. Las dos manos se cierran sobre el mismo mango y la hoja se proyecta hacia la derecha; pies apoyados de forma coherente.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Liam Vance · ATAQUE A REHACER

- **Guardia:** `design_refs/formas_mana/liam.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/liam_v4.png`.
- **Hallazgo:** La versión elegida conserva una espada y un escudo, pero el ataque parece una guardia con polvo; la variante anterior añadía una segunda espada. Comprobar sujeción por detrás del escudo.
- **Referencia opcional de postura:** `src/assets/sprites/liam_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Liam Vance. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello naranja, armadura azul hielo y plata con oro, gran aro estelar y dos alas de hielo azules. Mantén el mismo armamento, sin rediseños ni duplicados: un escudo Aegis Astral con gema azul central y motivos estelares más una única espada secundaria plateada.

ACCIÓN: Da un paso firme a la derecha con el escudo adelantado; el antebrazo que lo sostiene llega a su reverso y la otra mano empuña la única espada. Expresa la carga mediante la postura, no con polvo.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Kaelen Moreau · ATAQUE A REHACER

- **Guardia:** `design_refs/formas_mana/kaelen.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/kaelen_v4.png`.
- **Hallazgo:** La lanza permanece casi diagonal en guardia; el extremo inferior cambia de forma entre poses.
- **Referencia opcional de postura:** `src/assets/sprites/kaelen_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Kaelen Moreau. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello azul grisáceo, armadura azul petróleo y plata dorada, aro con motivos del horizonte y dos alas turquesas. Mantén el mismo armamento, sin rediseños ni duplicados: una Longinus de asta larga continua, remate inferior y gran punta única con gema turquesa en la montura alada.

ACCIÓN: Con una rodilla adelantada a la derecha y el cuerpo inclinado, impulsa Longinus con ambas manos separadas sobre la misma asta continua. La punta mira al adversario y toda la lanza queda en cuadro.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Dante Bellini · ATAQUE RECHAZADO

- **Guardia:** `design_refs/formas_mana/dante.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/dante_v5.png`.
- **Hallazgo:** El ataque cambia notablemente la transformación aprobada: reduce y rediseña la armadura y los dos grandes guanteletes; recupera la pose de boxeo pero no es el mismo equipo.
- **Referencia opcional de postura:** `src/assets/sprites/dante_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Dante Bellini. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello rojo con energía, ojos encendidos, peto y hombreras pesadas rojo, negro y oro, aro de forja y dos alas ígneas. Mantén el mismo armamento, sin rediseños ni duplicados: dos guanteletes Ignis enormes de metal oscuro y bordes dorados, con gemas ámbar en los dorsos y placas rúnicas articuladas.

ACCIÓN: Desde una zancada de boxeo, extiende un puño hacia la derecha y retrae el otro junto al pecho; cada brazo termina en uno de los mismos dos guanteletes gigantes de guardia.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Sora Hoshino · LIBRO FLOTANTE ACEPTADO

- **Guardia:** `design_refs/formas_mana/sora.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/sora_v2.png`.
- **Hallazgo:** El usuario confirma que el grimorio mágico puede flotar; comprobar continuidad de alas, ropa y detalles, sin exigir que se sujete.
- **Referencia opcional de postura:** `src/assets/sprites/sora_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Sora Hoshino. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello índigo, sombrero de mago, armadura de erudito marfil azul y oro, aro de astrolabio y dos alas estrelladas. Mantén el mismo armamento, sin rediseños ni duplicados: un único Codex Aeterna: grimorio índigo y oro abierto con motivo central astral, que puede flotar intencionalmente.

ACCIÓN: El grimorio abierto flota intencionalmente junto a Sora mientras él extiende una palma hacia la derecha; la expresión cambia a concentración.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; el libro flota por magia de manera intencional, sin manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Noel Richter · GUARDIA Y ATAQUE RECHAZADOS

- **Guardia:** `design_refs/formas_mana/noel.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/noel_v2.png`.
- **Hallazgo:** El usuario identifica que falta o no se aprecia una de las alas en guardia; hay que hacer visibles las dos. En ataque las armas cambian: la guardia muestra una hoja clara y otra oscura y el ataque las reemplaza por otras dos de diseño distinto.
- **Referencia opcional de postura:** `src/assets/sprites/noel_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Noel Richter. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello negro, ojos violeta luminosos, armadura oscura plata y oro con runas violetas, aro con fases lunares y dos alas estrelladas completas. Mantén el mismo armamento, sin rediseños ni duplicados: Nyx y Erebus son dos dagas diferentes: una hoja clara plateada con gema violeta y otra hoja oscura con runas violetas; copia la forma y guarda de cada una desde la guardia corregida.

ACCIÓN: En una zancada baja hacia la derecha, Noel adelanta una daga y retrae la otra. Cada una conserva su color, silueta, guarda y gema de la guardia corregida, y cada mango está claramente en una mano.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Aiden Cross · GUARDIA Y ATAQUE A REVISAR

- **Guardia:** `design_refs/formas_mana/aiden.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/aiden_v4.png`.
- **Hallazgo:** El arco de guardia tiene partes superpuestas de lectura dudosa; el ataque simplifica y cambia su diseño. Fijar primero un único arco funcional y usarlo en ambas poses.
- **Referencia opcional de postura:** `src/assets/sprites/aiden_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Aiden Cross. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello verde, armadura verde y oro rúnica, aro de viento y dos alas verdes. Mantén el mismo armamento, sin rediseños ni duplicados: un único arco Céfiro con empuñadura central, dos palas, una cuerda continua y gema esmeralda; conservar la ornamentación de la guardia corregida.

ACCIÓN: Sostiene el centro del arco con la mano adelantada y tensa la única cuerda con la otra junto al rostro; una única flecha descansa sobre el arco y apunta a la derecha.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Aria Lindholm · ATAQUE A REHACER

- **Guardia:** `design_refs/formas_mana/aria.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/aria_v2.png`.
- **Hallazgo:** La figura de ataque es casi idéntica a la guardia; cambia principalmente el efecto luminoso.
- **Referencia opcional de postura:** `src/assets/sprites/aria_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Aria Lindholm. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: rostro humano, cabello rubio, armadura marfil, azul y oro con runas, aro de aurora y dos alas doradas. Mantén el mismo armamento, sin rediseños ni duplicados: un solo cetro Lumina con gran estrella dorada, idéntico en ambas poses.

ACCIÓN: Da un paso a la derecha mientras sostiene el cetro por su mango con una mano y extiende la otra palma en un gesto de sanación; la estrella permanece en el extremo del mismo cetro.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Yuki Shinohara · ATAQUE RECHAZADO

- **Guardia:** `design_refs/formas_mana/yuki.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/yuki_v6.png`.
- **Hallazgo:** El ataque modifica la forma de la hoja, los ojos y el aro; añade además un aro horizontal sobre la cabeza. La posición de la segunda mano en la katana es dudosa.
- **Referencia opcional de postura:** `src/assets/sprites/yuki_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Yuki Shinohara. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello blanco recogido, ojos y energía helada, armadura azul plata y oro, aro de escarcha trasero y dos alas cristalinas. Mantén el mismo armamento, sin rediseños ni duplicados: una sola katana Murakumo, con la forma, guarda y acabados de la guardia de maná; empuñadura continua.

ACCIÓN: Avanza hacia la derecha en zancada baja y corta con ambas manos cerradas sobre la empuñadura de la única katana. Mantén el aro original detrás de la cabeza y visibles las dos alas.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Elena Kovács · REVISIÓN PENDIENTE

- **Guardia:** `design_refs/formas_mana/elena.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/elena_v2.png`.
- **Hallazgo:** La acción se lee mejor, pero la estrella del báculo cambia de proporción y los extremos deben comprobarse frente a guardia.
- **Referencia opcional de postura:** `src/assets/sprites/elena_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Elena Kovács. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello largo violeta, armadura violeta y oro, aro astral y dos alas estrelladas. Mantén el mismo armamento, sin rediseños ni duplicados: un solo báculo Ouroboros, con asta completa y aro dorado que encierra la misma gema estelar azul de la guardia.

ACCIÓN: Da un paso a la derecha, sostiene el asta con una mano y extiende la otra palma; el aro con gema es parte del extremo del báculo, no flota aparte.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Chloe Dubois · ATAQUE A REHACER

- **Guardia:** `design_refs/formas_mana/chloe.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/chloe_v2.png`.
- **Hallazgo:** La postura sigue casi igual a guardia; desaparecen ojos y energía turquesa, y debe verificarse la conexión de ambas cadenas a sus manos.
- **Referencia opcional de postura:** `src/assets/sprites/chloe_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Chloe Dubois. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: coletas rosas, ojos y energía turquesa, armadura rosa perla y oro, aro y dos alas nacaradas. Mantén el mismo armamento, sin rediseños ni duplicados: dos cadenas Andrómeda de eslabones rosa oro con sus dos remates estelares; cada cadena está unida a su propia mano.

ACCIÓN: Da un paso ligero hacia la derecha y proyecta una cadena hacia delante mientras sostiene la otra. Cada cadena tiene una trayectoria continua desde su mano hasta su remate, sin eslabones sueltos.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Mei Lin · ATAQUE RECHAZADO

- **Guardia:** `design_refs/formas_mana/mei.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/mei_v2.png`.
- **Hallazgo:** La lira se reduce y cambia de diseño; también desaparecen el brillo verde de los ojos y la energía del cabello.
- **Referencia opcional de postura:** `src/assets/sprites/mei_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Mei Lin. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: dos moños trenzados oscuros, ojos jade luminosos y energía, armadura verde jade y oro, aro y dos alas doradas verdes. Mantén el mismo armamento, sin rediseños ni duplicados: una única lira Orfeo grande, verde y oro, con alas blancas en el marco, cuerdas tensas y gema verde en la base, igual que en guardia.

ACCIÓN: Sujeta la base de la misma lira con una mano y toca las cuerdas con la otra, cambiando la postura de brazos sin sustituir ni encoger el instrumento.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

### Valeria Solís · GUARDIA Y ATAQUE A REVISAR

- **Guardia:** `design_refs/formas_mana/valeria.png`.
- **Ataque actual en la maqueta:** `design_refs/ataques_mana/valeria_v3.png`.
- **Hallazgo:** La guardia dibuja una forma que parece tener dos filos grandes; en el ataque se cambió la cabeza de la guadaña. Hay que fijar una sola hoja coherente antes de producir ambas poses.
- **Referencia opcional de postura:** `src/assets/sprites/valeria_attack.webp`.

```text
Crea una sola pose de ataque en forma de maná para Valeria Solís. La referencia 1 es la guardia de maná del MISMO personaje y manda sobre todo el diseño; la referencia 2, si se proporciona, sirve únicamente para orientar la postura, nunca para cambiar el equipo. Mantén exactamente estos rasgos de la referencia 1: cabello carmesí, ojos encendidos, armadura roja negra y oro con runas, aro rubí y dos alas de cristal rojo. Mantén el mismo armamento, sin rediseños ni duplicados: una única guadaña Némesis con asta continua, gema rubí en la montura y una sola hoja curva carmesí; la geometría exacta se fija en la guardia corregida.

ACCIÓN: En una zancada a la derecha hace un barrido con ambas manos sobre la misma asta; la única hoja curva y la gema conservan la forma y colores de la guardia corregida.

El personaje sigue siendo humano y conserva las dos alas, el aro, la armadura, los colores, el rostro y la luz de sus ojos de la referencia 1. Deben verse exactamente dos brazos y dos piernas anatómicamente conectados; cada mano sujeta o apoya el objeto que le corresponde, sin armas flotantes ni manos añadidas. Un solo personaje de cuerpo entero, vista elevada 3/4 hacia la derecha, proporciones chibi anime japonés para JRPG 2D, cel shading nítido, contorno oscuro cerrado, fondo blanco puro. Deja todo el cuerpo, las alas y el arma dentro del cuadro con margen. Sin textos ni letras flotantes; efectos discretos que no tapen manos o armas.
```

## Lista de aceptación antes de publicar

- [ ] Dos alas legibles en guardia y ataque, sin que una se pierda tras el cuerpo o el arma; conservación de material y colores.
- [ ] Dos brazos y dos piernas conectados; manos plausibles y puntos de agarre visibles. Si una mano queda tapada, revisión adicional; no inventar dedos.
- [ ] Misma cantidad de armas y mismo diseño esencial entre poses: silueta, filos, guardas, gemas, colores y runas; sin armas involuntariamente desconectadas. El grimorio de Sora puede flotar por magia.
- [ ] Misma armadura de maná, pelo, ojos, aura y aro; expresión y postura pueden cambiar, pero no el personaje ni la transformación.
- [ ] La acción se lee sin depender de rayos o estelas. El rol de sanadores y magos puede representarse con un gesto de habilidad, no necesariamente un golpe físico.
- [ ] En la animación, las piezas no desaparecen ni se intercambian en la transición; no se muestran cuadros rotos; controlar escala, posición y cargas antes de iniciar.
- [ ] El usuario revisa la comparación y la animación; solo después se convierten e integran los archivos aprobados. Sin suposición de aprobación.

## Fuentes consultadas

1. Google Cloud, *Ultimate prompting guide for Nano Banana*: https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana — estructura de prompts con referencias, instrucciones explícitas y edición localizada.
2. Google Cloud, *Edit image content using a mask*: https://docs.cloud.google.com/vertex-ai/generative-ai/docs/samples/generativeaionvertexai-imagen-edit-image-mask — ejemplo de edición localizada mediante máscara en una herramienta que la admite. No implica que la herramienta disponible aquí ofrezca máscaras.
