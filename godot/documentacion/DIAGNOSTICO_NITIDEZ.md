# Diagnóstico de nitidez de personajes

## Medición

En la captura que motivó la revisión, la barra del juego embebido indica 1280 × 720 y escala 1,0×. En una prueba gráfica equivalente el motor informó ventana 1280 × 720, viewport visible 1280 × 720 y caja de héroe 159,3 × 159,3 para una textura de 512 × 512. No hay `Camera2D` ni `SubViewport` que reduzca la convocatoria. El proyecto usa `canvas_items` y dibuja directamente a la resolución de la ventana; cambiar a modo `viewport` de baja resolución no añadiría detalle.

## Causas y corrección

1. **Reducción fuerte.** `Nearest` sin mipmaps, aplicado en la revisión anterior, muestreaba menos píxeles del original e introducía aliasing en estas ilustraciones de líneas finas. Se compararon capturas reales con Nearest, Linear, Nearest + mipmaps, Linear + mipmaps y ajuste de muestreo. La pantalla usa ahora Linear + mipmaps, con un sesgo local de −0,65 en `nitidez_reduccion.gdshader` para conservar algo más de detalle a cambio de algo de aliasing. El shader solo se aplica a las vistas de personajes; puede desactivarse o cambiarse el filtro desde el inspector de `PersonajeVista`.
2. **Brillo del foco y hover.** La multiplicación anterior `Color(1.35, 1.35, 1.48)` recortaba canales claros, especialmente en el vestido y cabello de Aria. Se sustituyó por un matiz leve, sin valores mayores que 1; al salir se recupera el color original.
3. **Tamaño en la convocatoria.** La caja aumentó de ~159 a ~181 píxeles en 1280 × 720, y las filas se recolocaron, sin cambiar las ilustraciones ni colocar personajes en tarjetas. Las siluetas/armas pueden acercarse entre sí. Las zonas invisibles, el círculo, la flecha, la respiración y las fichas siguen presentes.

Se generaron mipmaps durante la importación para 133 texturas individuales `*_idle.webp` y 39 retratos; sus archivos originales **no fueron modificados**. No se activaron en atlas ni fondos. Los mipmaps añaden aproximadamente un 33 % de memoria a cada textura que se carga con ellos. Para poses de animación nuevas debe activarse también **Import → Mipmaps → Generate** cuando se necesiten vistas reducidas. No convertir los atlas indiscriminadamente, porque puede haber mezcla entre celdas.

El material usa `texture(TEXTURE, UV, -0.65)` en Compatibility; se probó visualmente en OpenGL/Mesa. Es independiente del ajuste global de sesgo de mipmaps, cuya compatibilidad puede variar entre renderizadores. No requiere MSAA 2D, que no funciona con GL Compatibility. Para pixel art real, Nearest puede ser preferible, y en `PersonajeVista` es seleccionable. Al elegirlo, la optimización con shader deja de aplicarse.

## Verificación y límites

Pruebas gráficas de la convocatoria con clics reales sobre las 13 zonas y pruebas de flujo en 1280 × 720, 1280 × 920 y 1600 × 675; importación limpia y prueba de mipmaps en las 13 texturas. El sistema preserva los archivos fuente y el árbol editable. La prueba se hizo en un renderizador virtual Mesa; el aspecto y rendimiento pueden variar en otros equipos. El detalle al 100 % sigue limitado por los píxeles físicos disponibles: un sprite con 181 píxeles de alto no podrá mostrar toda la información de un original de 512 píxeles. Para ver aún más detalle, debe ocupar más pantalla o abrirse una vista ampliada.

Referencias: [resoluciones y canvas_items](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html), [importación y mipmaps](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html), [filtros CanvasItem](https://docs.godotengine.org/en/stable/classes/class_canvasitem.html).
