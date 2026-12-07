# Personajes reutilizables y nitidez

## Por qué se veían suaves o se perdían detalles

Los héroes originales usan archivos WebP de 512 × 512 píxeles, con zonas transparentes. En la convocatoria se reducen a una caja de alrededor de 160 × 160 en una ventana 1280 × 720. Ningún filtro puede conservar los 512 píxeles originales en menos espacio: se debe elegir qué detalle sacrificar. El filtro **Linear** mezcla píxeles y suaviza el resultado. **Nearest** toma el píxel más cercano: conserva los bordes más definidos, pero puede producir escalones, dientes de sierra o parpadeos al reducir y mover imágenes. Un zoom muy alto del editor tampoco muestra más detalle real.

En la versión anterior se aplicó Linear también a algunos personajes; eso no era lo que se deseaba para este estilo. Esta revisión deja el predeterminado global en Linear para la interfaz, pero establece **Nearest** en los nodos `Sprite2D` y `AnimatedSprite2D` de la escena base, que ahora se usa en selección, miniatura de ficha, llegada, ciudad, escuadrón y presentación de Odalys en gremio. No se alteran ni reescalan los archivos originales. Los rostros narrativos, que son retratos de diálogo, siguen siendo imágenes de interfaz independientes.

En Godot 4, para cambiarlo: selecciona `Sprite2D` o `AnimatedSprite2D` → **CanvasItem → Texture → Filter → Nearest**. La opción de proyecto se encuentra en **Proyecto → Configuración del proyecto → Rendering → Textures → Canvas Textures → Default Texture Filter**; no se recomienda cambiarla globalmente aquí porque también afecta otros elementos. Las enumeraciones numéricas de proyecto y nodo son distintas.

## Escenas

- `escenas/personajes/personaje_base.tscn`: raíz `CharacterBody2D` con `Sprite2D`, `AnimatedSprite2D`, `CollisionShape2D`, `PuntoEfectos` y `PuntoSuelo`, todos serializados y editables. En el inspector de la raíz se eligen categoría, textura y `SpriteFrames`. El cuerpo base incluye Ren solo como ejemplo.
- `jugador.tscn`, `npc.tscn`, `enemigo.tscn` y `jefe.tscn`: variantes instanciadas de la misma base con una categoría y textura de ejemplo. Son plantillas: **no incluyen movimiento, IA, ataques ni combate**. La categoría es descriptiva; no cambia las reglas del juego.
- `personaje_vista.tscn`: adaptador `Control` que instancia esa misma base para poder ubicarla y dimensionarla dentro de una interfaz. En el inspector se cambia `Texture`; mantiene la proporción y tiene filtro Nearest en el personaje. La colisión está desactivada en estas vistas. Las trece instancias de la convocatoria tienen su propia textura asignada en la escena, por lo que el recurso puede verse y cambiarse en el editor; al ejecutar se vuelve a cargar a partir de los datos del catálogo.
- Para ver los nodos interiores de una instancia: clic derecho en ella en el árbol → **Hijos editables**. Para reutilizarla en una interfaz instancia `personaje_vista.tscn`; para el mundo físico instancia la base o una plantilla y configura la lógica correspondiente.

## Animaciones y colisiones

`AnimatedSprite2D` contiene un recurso `SpriteFrames` preparado, pero **no se han inventado fotogramas**: el proyecto solo tiene poses sueltas en estos casos. Asigna un recurso `SpriteFrames` con una animación llamada `default` en el inspector de la raíz y activa `Usar Animaciones`; si no hay fotogramas válidos se muestra el `Sprite2D` estático. Si editas un recurso compartido y quieres que solo cambie un personaje, usa **Hacer único** antes de editarlo. En la vista de interfaz las opciones también se exponen en la raíz `PersonajeVista`.

La cápsula es únicamente un punto de partida, no una hitbox definitiva de los 39 personajes o todos los monstruos. Por seguridad está deshabilitada y con capas/máscara cero. Antes de usarla en el juego ajusta su tamaño y posición para cada personaje, define sus capas/máscara y llama a `configurar_colision(true, capas, mascara)`; no se han añadido colisiones falsas a las pantallas. El método cambia `disabled` de forma diferida. Para desactivarla usa `configurar_colision(false)`.

La respiración de los 13 héroes sigue siendo una transformación suave, no una animación de fotogramas. La selección conserva flecha, círculo, hover, zonas invisibles, botones y navegación. El tamaño de la ventana y la relación de aspecto pueden cambiar la escala efectiva, por lo que Nearest no garantiza píxeles enteros perfectos en todas las resoluciones. Si se desea conservar más detalle en personajes pequeños, habría que aumentar su tamaño visible o preparar sprites específicos de menor resolución, revisados uno por uno, sin cambiar diseños aprobados.

## Pruebas y límites

`pruebas/personajes_reutilizables.gd` comprueba cuatro plantillas, filtro, cambio a SpriteFrames con un fotograma de prueba, activación/desactivación de colisión y detección contra una pared, además de las 13 texturas y tamaños serializados en selección. El flujo completo se ejecutó en tres resoluciones y se realizó una importación limpia en Godot 4.7.2. Son pruebas automatizadas y capturas del juego; no certifican el aspecto en todas las GPU ni todas las advertencias del editor gráfico.

Referencia oficial: [CanvasItem: filtro de texturas](https://docs.godotengine.org/en/stable/classes/class_canvasitem.html), [animación de sprites 2D](https://docs.godotengine.org/en/stable/tutorials/2d/2d_sprite_animation.html), [CharacterBody2D](https://docs.godotengine.org/en/stable/tutorials/physics/using_character_body_2d.html).
