# Aurelion: Las Trece Estrellas — Godot

**Candidata en desarrollo 0.4.0 de la migración**, desarrollada y probada con Godot 4.7.2 estable. Es una prueba parcial y no sustituye todavía el juego web.

## Cómo abrirla

1. Descomprime el ZIP en una carpeta nueva. En el gestor de proyectos de Godot pulsa «Importar» y selecciona `project.godot`.
2. Espera a que se importen las imágenes y pulsa F5 para ejecutar el proyecto.
3. Recorre el prólogo o ve directamente a elegir uno de los 13 héroes. Conoce a sus compañeros y continúa hasta la ciudad de prueba.
4. En la ciudad puedes consultar el escuadrón, comprar suministros y equipo, y visitar el Gremio de Aventureros. Hay entrenamiento, un encuentro persistente en el bosque, misiones iniciales desde el tablón exámenes de ascenso en el gremio, archivo de criaturas y venta de botín; el combate y la campaña completos aún no están disponibles.
5. La versión intenta abrirse a pantalla completa al ejecutarse como ventana independiente. F11 alterna entre pantalla completa y ventana. En Godot, si aparece la barra del juego incrustado, abre el menú de tres puntos de esa barra y desactiva «Incrustar juego en la próxima ejecución» («Embed Game on Next Play»); vuelve a pulsar F5. La ejecución incrustada no permite cambiar el modo de ventana. Si prefieres mantenerla incrustada, selecciona «Ajustar para llenar» («Stretch to Fit») en ese menú.

El editor Godot NO está incluido en este proyecto: es una herramienta independiente.

## Candidata de interfaz por capas

- Escena de personaje reutilizable para jugador, NPC, enemigo y jefe; filtrado específico para reducir sprites en la interfaz. Consulta `documentacion/PERSONAJES_Y_FILTROS.md`.

- Botones gráficos generados con cinco estados en las pantallas, filtros revisados y MSAA 2D desactivado en Compatibility. Consulta `documentacion/TEXTURAS_Y_BOTONES.md`.

- La convocatoria añade círculo giratorio, flecha flotante, respiración suave de los 13 sprites, panel ornamental independiente y atlas reutilizable de 12 iconos. Ver `documentacion/ICONOS_Y_CONVOCATORIA_ANIMADA.md`.

- El salón y la calle de Aurelia son fondos independientes, sin paneles de interfaz incrustados. Los estilos, los personajes, las sombras y el círculo se colocan como nodos o recursos separados y editables.
- El salón muestra un héroe centrado cada vez. Las flechas gráficas y las teclas izquierda/derecha recorren los 13; una guía divina provisional los presenta. El panel lateral cambia sin recargar. Los efectos pixel-art se muestran en un espacio separado junto al personaje.
- El prólogo muestra marcos de diálogo y rostros a partir de sprites disponibles. Llegada y ciudad presentan personajes más pequeños con reposo por transformación; la ciudad los distribuye en profundidad. El gremio incluye consultas de datos del catálogo. Ver `documentacion/CIUDAD_Y_GREMIO.md`.
- Esta es una candidata, no la versión final: falta una revisión completa de las advertencias en el editor gráfico. `documentacion/INTERFAZ_POR_CAPAS.md` explica los recursos y sus límites.

## Primera pieza de combate portada

La estimación determinista de daño se comparó con 192 casos de la versión web y ahora alimenta un entrenamiento jugable limitado. El combate completo sigue pendiente. Ver `documentacion/ENTRENAMIENTO_COMBATE.md`.

## Mejoras incorporadas en v0.3.3

- Pantalla de carga que muestra el progreso real de la carga en segundo plano de la escena principal.
- Menú renovado, con botones dibujados desde una hoja de sprites con estados y foco de teclado.
- Cinzel para títulos y Alegreya Sans para interfaz; fuentes incluidas localmente con sus licencias. Consulta `documentacion/FUENTES_Y_PRESENTACION.md`.

## Correcciones anteriores

- Se retiraron los fondos blancos atrapados entre los mechones de Fiora, en guardia y ataque, conservando el lazo y la armadura.
- Se portaron y contrastaron fórmulas de economía con la versión web; una parte se usa en la tienda de suministros y armería.
- Las pantallas y la escena principal tienen sus nodos serializados y visibles en el árbol del editor.
- Revisión de 90 poses de compañeros y líderes y restauración de recortes y proporciones detectados (esto no garantiza ausencia de errores visuales), incluidas las guardias de Roland, Theo, Fiora y Puck. Los sprites de la web no se han modificado.
- Es una corrección de la prueba existente, no una versión completa: el combate y la campaña completos siguen pendientes.

## Lo que puedes probar

- Menú, prólogo de 25 textos y selección de los 13 héroes.
- Presentación de los dos compañeros correspondientes al héroe elegido, uno a uno y con datos opcionales.
- Visita de prueba de la ciudad de Aurelia, consulta de los tres miembros del escuadrón y visita al Gremio de Aventureros.
- Atributos iniciales de los 39 personajes, calculados a partir de la clase, el arma divina o inicial, la armadura, el amuleto del héroe y los efectos del gremio patrocinador. Se han comparado con el código de la versión web.
- «Continuar visita» recuerda el héroe, las monedas, los suministros, la mochila de equipo, las piezas equipadas y los PS/PM actuales en este dispositivo. No es una partida completa ni importa el guardado del navegador. Elegir otro héroe y entrar en la ciudad reinicia y reemplaza esta visita de prueba.
- Mercado: ocho suministros iniciales, compra y guardado persistente. La tienda usa las fórmulas web con condiciones económicas fijas de prueba; se pueden usar determinados suministros fuera de combate. Ver `documentacion/MERCADO_SUMINISTROS.md`.
- Entrenamiento: práctica aislada configurable de uno a tres rivales, con habilidades de clase por nivel simulado, divinas, objetos copiados, estados, huida e IA general; no otorga premios ni modifica la visita. Ver `documentacion/ENTRENAMIENTO_COMBATE.md`.
- Encuentro inicial: un combate con tres enemigos, progreso y consecuencias guardadas; posada parcial. No es una misión ni una mazmorra. Ver `documentacion/ENCUENTRO_PERSISTENTE.md`.
- Mochila: pociones, éteres y raciones restauran PS/PM fuera de combate; las plumas reviven si se consiguen en el futuro. Los objetos sin efecto no se gastan. El entrenamiento no altera estos valores guardados. Ver `documentacion/MOCHILA_Y_VITALES.md`.
- Armería: compra de equipo inicial de madera y hierro, y gestión de armas compatibles, armaduras y amuletos para los tres miembros. Se recalculan los atributos y se conserva la mochila. El arma divina permanece ligada al héroe. Ver `documentacion/ARMERIA_Y_EQUIPO.md`.

Los personajes de selección utilizan los sprites originales sin cambiar sus diseños. La interfaz se ha probado en varias proporciones de pantalla. El prólogo no incorpora aún música, efectos ni todas las transiciones originales.

## Organización

- `escenas/`: escenas de Godot para carga, menú, prólogo, selección, llegada, ciudad, escuadrón, gremio, mercado, armería, mochila y entrenamiento. Sus controles y jerarquías están serializados en las escenas para editarlos en Godot.
- `pantallas/`: lógica de cada pantalla y referencias a sus nodos serializados.
- `sistemas/`: navegación, catálogo, sesión de prueba, estilos y reglas portadas.
- `datos/`: datos extraídos de la versión anterior; son información, no mecánicas de juego ya integradas.
- `recursos/`: imágenes locales, sin descarga al ejecutar.
- `documentacion/`: biblias y catálogos del mundo.
- `pruebas/`: validaciones de datos, reglas, flujo, guardado de prueba y disposición.

## Pendiente de migración

Exploración jugable, objetos y estados conectados a campaña, objetos de mazmorra, posada completa con avance del mundo, misiones fuera de Aurelia; guardado completo e importación de partidas web; mundo y economía dinámicos, mazmorras y combate completo. La forma de maná y las animaciones definitivas siguen pendientes; las habilidades por nivel y divinas están conectadas al entrenamiento y al encuentro inicial, no al resto de la campaña: la presencia de sus datos o recursos no implica mecánicas jugables. La versión web conserva referencias históricas a propuestas de habilidades que después se modificaron; no son la especificación visual definitiva.

Quedan por reparar y validar los recortes y las poses de maná de Noel, Aria, Yuki y Elena; la carga de Sora y otras; y los efectos móviles de Ren y Aiden. Conservar las versiones de Mei, Dante y Valeria que gustaron; integrar la barrera grande de Liam y el tamaño revisado. Los originales de maná respaldados permanecen en el repositorio principal, en `respaldo/formas-mana-originales/`; no están integrados todavía aquí para no tratar recortes defectuosos como definitivos.

Los monstruos deben desintegrarse en cuadros azules y los aliados tener una caída diferente; esas animaciones aún no se han implementado en Godot. Los siete grandes jefes no tienen encuentros jugables finalizados. Monstruos normales: 65/65 guardias, faltan 0; esto no significa que ya tengan combate completo.

## Pruebas

Después de la primera importación en el editor, desde la carpeta del proyecto:

```sh
godot --headless --path . --script res://pruebas/verificacion.gd
godot --headless --path . --script res://pruebas/economia.gd
godot --headless --path . --script res://pruebas/transparencia_fiora.gd
godot --headless --path . --script res://pruebas/carga_real.gd
```

Para las pruebas que escriben una elección ficticia, activa la variable `AURELION_PRUEBA_GUARDADO=1`; así se utiliza un archivo de prueba separado. `guardado.gd`, `mercado.gd`, `armeria.gd`, `mochila.gd`, `entrenamiento.gd` y `flujo_y_pantalla.gd` se niegan a ejecutarse sin esa protección. Ejecuta las pruebas que usan ese guardado **secuencialmente**, nunca en paralelo. El flujo visual requiere una sesión gráfica o pantalla virtual. Las pruebas no sustituyen los sistemas pendientes.

**Compatibilidad del guardado:** las visitas v1 a v4 se leen y se actualizan a v5 al guardar; una versión antigua puede no continuar v5 y una partida nueva antigua podría sobrescribirla. Ver `documentacion/ENCUENTRO_PERSISTENTE.md`.

## Tablón inicial y oleadas

El gremio da acceso al tablón de Aurelia y a misiones persistentes de una o dos oleadas. Son un subconjunto del juego: el mundo dinámico, los rumores y las mejoras de conocimiento no están implementados. Ver `documentacion/MISIONES_AURELIA.md`.

## Ascensos

El gremio muestra los requisitos de rango y permite realizar un examen persistente contra una examinadora de aspecto provisional. Solo hay misiones en Aurelia: el resto del mundo aún no está conectado. Ver `documentacion/ASCENSOS.md`.

## Archivo y ventas

La ciudad da acceso al bestiario y a logros reclamables. En mercado y armería puedes vender materiales y equipo sobrante. El historial de victorias anterior a v5 no se puede recuperar; las métricas de sistemas todavía pendientes no avanzan. Ver `documentacion/ARCHIVO_Y_VENTAS.md`.
