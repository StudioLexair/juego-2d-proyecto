# Tipografía y presentación de Aurelion

## Selección tipográfica

- **Cinzel**, de The Cinzel Project Authors / Natanael Gama: títulos, nombres de marca y pequeños encabezados. Sus proporciones inspiradas en inscripciones clásicas encajan con la fantasía del juego. Sus minúsculas se dibujan como versalitas, por lo que no se utiliza para párrafos. Archivo local `recursos/fonts/Cinzel-Variable.ttf`.
- **Alegreya Sans**, de The Alegreya Sans Project Authors / Juan Pablo del Peral: textos generales, controles y botones. Es una sans humanista con lectura más clara para textos de interfaz; se usan Regular y Bold. Archivos locales `AlegreyaSans-Regular.ttf` y `AlegreyaSans-Bold.ttf`.
- Los tres archivos incluyen los caracteres necesarios para español, incluidas tildes, ñ y signos de apertura. No hay conexión a Internet en ejecución.
- Las dos familias se distribuyen bajo SIL Open Font License 1.1. Se incluyen los textos completos de licencia en `recursos/fonts/LICENCIA-CINZEL-VARIABLE.txt` y `LICENCIA-ALEGREYA-SANS.txt`. Los archivos antiguos de Cinzel y Nunito se conservan con sus propias licencias.

Fuentes: [Cinzel, Google Fonts](https://github.com/google/fonts/tree/main/ofl/cinzel); [Alegreya Sans, Google Fonts](https://github.com/google/fonts/tree/main/ofl/alegreyasans); [licencia Cinzel](https://github.com/google/fonts/blob/main/ofl/cinzel/OFL.txt); [licencia Alegreya Sans](https://github.com/google/fonts/blob/main/ofl/alegreyasans/OFL.txt). La elección de Cinzel para títulos en vez de párrafos sigue la recomendación de uso tipográfico de [FontAlternatives](https://fontalternatives.com/fonts/cinzel/).

## Hoja de botones

`recursos/interfaz/botones_atlas.png` es una sola imagen RGBA de 600 × 640 píxeles, con cuatro sprites de 600 × 160 apilados verticalmente: normal, resaltado, pulsado y deshabilitado. La base gráfica fue generada con IA para esta interfaz; los estados se derivaron y limpiaron para adaptarlos al menú. El texto se dibuja por separado, para poder traducirlo y editarlo en Godot. `escenas/menu.tscn` utiliza regiones AtlasTexture y estilos escalables; el foco de teclado tiene un borde propio. Los botones del menú usan el atlas; el resto de pantallas aún conserva sus estilos anteriores.

## Pantalla de carga

`escenas/carga.tscn` es la escena de arranque. `pantallas/carga.gd` solicita la escena principal con `ResourceLoader.load_threaded_request`, consulta el progreso del recurso con `load_threaded_get_status` y cambia de escena una vez que termina. Si falla, informa del error y ofrece reintentar. La barra refleja esa carga, no el tiempo de una animación ficticia. Los autoloads se inicializan antes de que pueda mostrarse la escena de carga y la posterior entrada de nodos puede requerir trabajo adicional; la barra no pretende medir esas fases. Referencia: [documentación oficial de Godot, carga en segundo plano](https://docs.godotengine.org/en/stable/tutorials/io/background_loading.html).
