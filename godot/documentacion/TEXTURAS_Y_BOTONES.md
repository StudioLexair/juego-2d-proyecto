# Texturas, botones y antialiasing

## Ajustes de esta candidata

- Se conserva GL Compatibility, apropiado para este proyecto 2D y para una gama amplia de dispositivos. MSAA 2D y 3D están desactivados en `project.godot`. El 2D no está soportado en Compatibility; el 3D no mejora una interfaz 2D. MSAA tampoco suaviza detalles dentro de una textura ni los bordes que están en su transparencia.
- El filtro predeterminado de texturas de CanvasItem es lineal (`textures/canvas_textures/default_texture_filter=1`, enum de ajustes del proyecto). El círculo, flechas e iconos usan lineal; los personajes ahora usan `Nearest` de forma explícita en `Sprite2D` y `AnimatedSprite2D`, para conservar bordes más definidos. No se han modificado los sprites originales. El enum de `CanvasItem.texture_filter` es distinto: `2` significa lineal ahí.
- Los botones nuevos son imágenes PNG independientes con transparencia, importadas como Texture2D sin pérdida, con `fix_alpha_border` y sin mipmaps. No se han activado mipmaps indiscriminadamente: consumen memoria, pueden difuminar y en atlas pueden mezclar celdas. Conviene probarlos individualmente si un sprite se reduce mucho y presenta parpadeo.
- Los recursos `botones_v2/interfaz.png` y `menu.png` proceden de dos imágenes generadas, recortadas y adaptadas; no son botones dibujados por código. Cada uno usa `StyleBoxTexture` con nueve cortes y estados normal, hover, pulsado, deshabilitado y foco; sus bordes son independientes del centro estirable. El estado seleccionado del escuadrón también es un estilo con textura. Las 13 zonas de selección de héroes permanecen invisibles deliberadamente.
- Las escenas conservan nodos editables. Cada pantalla usa el tema compartido; el menú tiene un tratamiento ornamental propio. Los estilos de foco superponen solo los bordes de la textura, para no ocultar el estado del botón.
- Se conserva `canvas_items` y aspecto `expand`: así no se deforma la relación de aspecto, aunque las interfaces deben adaptarse a la zona extra disponible. Es posible que resoluciones extremas necesiten más ajustes.

## Verlo en el editor

1. Guarda los archivos abiertos, sobre todo si la pestaña tiene `(*)`. Cierra Godot antes de sincronizar para que no reescriba cambios antiguos al guardar. El actualizador respalda archivos locales registrados que cambien; guarda también una copia independiente de trabajo importante.
2. Abre el proyecto actualizado y espera a que termine de importar. En **Proyecto → Configuración del proyecto → Rendering → Anti Aliasing → Quality**, comprueba que **MSAA 2D** y **MSAA 3D** están en **Disabled**. Si el editor tenía ajustes sin guardar, esos cambios locales pueden seguir visibles hasta recargar el proyecto o corregirlos manualmente.
3. En **Rendering → Textures → Canvas Textures**, comprueba que el filtro predeterminado es **Linear**. En un CanvasItem individual se puede usar **Texture → Filter** para una excepción. Los personajes ya fuerzan Nearest en su escena base; se mantiene Linear en fondos, botones y textos. Nearest también puede crear bordes escalonados y no recupera detalle perdido al reducir.
4. Revisa la textura a tamaño de juego (100 % y distintas resoluciones), no solo con un zoom de editor del 611,6 %. Ampliar mucho cualquier imagen raster mostrará o interpolará píxeles: el filtrado no inventa detalle real. Para una imagen nítida a tamaños mayores hace falta una fuente suficientemente grande.
5. Para un PNG nuevo: añadirlo al proyecto, esperar importación, verificar **Import → Compress → Mode: Lossless**, `Fix Alpha Border`, transparencia y resolución nativa; definir el filtrado en el nodo o en el ajuste global. Para botones de tamaños diversos usa `StyleBoxTexture` y revisa sus márgenes de nueve cortes a escala real.

## Verificación y límites

`pruebas/botones_graficos.gd` comprueba los cinco estilos de los botones recorridos y las 13 zonas invisibles; el flujo recorre 13 héroes, 26 compañeros y las pantallas de ciudad, escuadrón y gremio. Se verificaron 1280×720, 1280×920 y 1600×675 con renderizado gráfico. Una importación limpia y pruebas headless también se ejecutaron. No es una prueba exhaustiva de todas las GPU, resoluciones ni de todas las advertencias del editor; algunos WebP y artes originales tienen su resolución y compresión propias, que este cambio no puede recuperar ni mejorar mágicamente.

Fuentes: [antialiasing 2D](https://docs.godotengine.org/en/stable/tutorials/2d/2d_antialiasing.html), [importación de imágenes](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html), [StyleBoxTexture](https://docs.godotengine.org/en/stable/classes/class_styleboxtexture.html), [resoluciones múltiples](https://docs.godotengine.org/en/stable/tutorials/rendering/multiple_resolutions.html).
