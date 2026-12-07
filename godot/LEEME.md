# Aurelion: Las Trece Estrellas — Godot

Versión 0.2.0 de la migración, desarrollada y probada con **Godot 4.7.2 estable**. No sustituye todavía la versión web.

## Cómo abrirlo

1. Descarga Godot 4.7.2 desde https://godotengine.org/download/archive/4.7.2-stable/ y elige tu sistema operativo.
2. Descomprime este proyecto en una carpeta. En el gestor de proyectos de Godot pulsa «Importar» y selecciona `project.godot`.
3. Espera a que se importen todas las imágenes. Pulsa F6 para la escena abierta o F5 para ejecutar el proyecto completo.
4. La prueba permite recorrer el prólogo, explorar los 13 héroes y conocer sus dos compañeros. Al terminar la presentación informa de que la aventura aún no está lista; no inicia combate incompleto.
5. La versión intenta abrirse a pantalla completa al ejecutarse como ventana independiente. F11 alterna entre pantalla completa y ventana. En Godot, si aparece la barra del juego incrustado como en el editor, abre el menú de tres puntos de esa barra y desactiva «Incrustar juego en la próxima ejecución» («Embed Game on Next Play»); vuelve a pulsar F5. La ejecución incrustada no permite cambiar el modo de ventana. Si prefieres mantenerla incrustada, selecciona «Ajustar para llenar» («Stretch to Fit») en ese menú.

Godot se ejecutó en el entorno de desarrollo, pero el editor NO está incluido en este proyecto. Es una herramienta independiente.

## Organización

- `escenas/`: escena principal, menú, prólogo, selección y llegada. Son escenas Godot con sus nodos raíz; sus controles se construyen desde los scripts correspondientes.
- `pantallas/`: lógica y construcción de los nodos de cada pantalla.
- `sistemas/`: navegación, catálogo, estilos y primeras reglas migradas.
- `datos/`: exportación de los datos reales de la versión anterior, no lógica de juego terminada.
- `recursos/`: copia local de las imágenes utilizadas por la versión web; no necesita internet para mostrarlas.
- `documentacion/`: biblias y catálogos conservados como referencia del mundo.
- `pruebas/`: comprobaciones de datos, recursos, pantallas y equivalencia de algunas reglas. Las capturas se guardan en la carpeta de usuario de Godot.

## Qué se ha comprobado

Catálogo: 13 héroes, 26 compañeros, 65 monstruos normales, 24 regiones y 12 gremios; 25 textos del prólogo. Se comprueba la presencia de guardia, ataque y KO para héroes y compañeros, y guardia para los monstruos. Las animaciones y mecánicas NO quedan terminadas por comprobar la existencia de imágenes.

La selección permite elegir entre los 13 y alternar atributos, habilidad e historia. La llegada presenta a los compañeros de uno en uno, con información opcional. Las miniaturas son copias reescaladas del arte original, sin cambiar los diseños. La interfaz se adapta a la ventana. Se han portado atributos por clase, crecimiento de armas divinas, experiencia necesaria y prioridades de formación, comparados con datos de referencia del proyecto anterior. El prólogo todavía no incorpora música, efectos ni todas las transiciones originales.

## Pendiente de migración

Ciudad y diálogo adicional; guardado y migración de partidas web; mundo, gremios, mazmorras, economía, interfaz y combate completo. La forma de maná, las habilidades y su animación están pendientes: no confundir la información exportada con código jugable. El código TypeScript antiguo conserva referencias históricas a propuestas de habilidades que después fueron modificadas; no son la especificación visual definitiva.

Quedan por reparar y validar los recortes y las poses de maná previamente señalados para Noel, Aria, Yuki y Elena, la carga de Sora y otras, y los efectos móviles de Ren y Aiden. Conservar las versiones de Mei, Dante y Valeria que gustaron; integrar la barrera grande de Liam y el tamaño revisado. Los originales de maná respaldados permanecen en el repositorio principal, en `respaldo/formas-mana-originales/`; no están integrados todavía en este proyecto para evitar tratar recortes defectuosos como definitivos.

Los monstruos se desintegrarán en cuadros azules; los aliados tienen una caída diferente. Ninguna de estas animaciones se ha implementado aún aquí. Los 7 grandes jefes no tienen encuentros jugables finalizados.

## Ejecutar pruebas

Desde la carpeta del proyecto, tras la primera importación en el editor:

```sh
godot --headless --path . --script res://pruebas/verificacion.gd
```

`pruebas/disposicion.gd` y `pruebas/flujo_y_pantalla.gd` necesitan una sesión gráfica o pantalla virtual. Las pruebas no verifican ni sustituyen los sistemas pendientes.
