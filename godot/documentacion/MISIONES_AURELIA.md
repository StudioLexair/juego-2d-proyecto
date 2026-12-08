# Misiones de Aurelia — integración parcial

Desde Ciudad → Gremio → **Ver tablón** se muestran encargos de Valtheris de los gremios iniciales a los que pertenece el héroe. Selecciona un encargo y pulsa «Aceptar misión». La misión empieza inmediatamente. Al abrir el tablón se genera y guarda si es necesario; las ofertas se filtran por caducidad y el tablón se renueva tras cinco días o si está vacío.

Desde rango F, los nuevos tablones también pueden incluir encargos de tier 1. Cada misión tiene una o dos oleadas de bosque: tres enemigos en la primera y cuatro en la segunda. Los niveles y tamaños siguen la estructura inicial de `buildWaves` de la web. En cada victoria se calculan botín y experiencia, conservando la vida, los objetos y el progreso para la siguiente oleada. Al completar la última, se paga dinero ajustado por fama, reputación y reputación del gremio; cambia la fama, se retira la misión y avanza un día local. La huida deja el encargo sin completar; la derrota conserva lo obtenido en oleadas anteriores, aplica la pérdida del 10 %, cura y avanza dos días locales. La posada avanza un día local. El campo `exp` del encargo se genera como en la web, pero no se paga por separado, igual que el flujo `doQuest` de la web: la EXP procede de los enemigos.

## Guardado y recuperación

La aceptación, cada turno y cada liquidación se guardan antes de confirmar en memoria. La liquidación intermedia guarda en una sola operación las recompensas y la siguiente oleada. «Guardar y salir» vuelve al menú; «Continuar» restaura la misión y el turno. Si falla una escritura no se confirma la operación; el botón de reintento permite resolver de nuevo. Ver limitaciones del archivo temporal en `ENCUENTRO_PERSISTENTE.md`.

El formato de visita Godot es **v5** y lee v1/v2/v3/v4, inicializando la información que no existía. El historial anterior de victorias no se puede reconstruir; ver `ARCHIVO_Y_VENTAS.md`. No importa partidas web. Versiones antiguas pueden rechazar v5 y una partida nueva en ellas puede sobrescribir el guardado; haz copia antes de cambiar de versión.

## Límites

Es solo el tablón inicial de Aurelia: no hay viaje, exploración ni mazmorras. No existe aún simulación del mundo: el día, la fama y la reputación aquí son locales. La fama no modifica todavía los precios del mercado y la posada no simula sucesos. Los efectos de misión que prometen conocimiento del mapa o rumores no se aplican y se indican como no disponibles en la interfaz; tampoco se generan encargos a partir de sucesos del mundo. Los encuentros de misión no equivalen a todo el combate web. Los enemigos se eligen al aceptar, para poder reanudar exactamente las oleadas; la semilla y los ID no son los de JavaScript.

## Verificación

- `misiones_formulas.gd`: 273 tablones de 13 héroes, tres rangos y siete tiradas comparados con referencias generadas por `refreshBoard` web, excepto identificadores propios.
- `misiones_oleadas.gd`: una y dos oleadas, premios, pérdida, huida, renovación, reanudación y fallos de escritura en aceptación y liquidación; se inyectan victorias y derrotas para aislar los casos.
- `misiones_reinicio.gd`: escritura de segunda oleada y reanudación en otro proceso, con liquidación una sola vez.
- `misiones_interfaz.gd`: navegación, selección, aceptación, transición, cuarto rival y pausa, con clics y capturas en tres resoluciones. La victoria de la primera oleada se inyecta para probar la transición, no es una partida de punta a punta.
- Estas pruebas utilizan el archivo de prueba mediante `AURELION_PRUEBA_GUARDADO=1` y deben ejecutarse secuencialmente.

Los exámenes de ascenso del gremio están descritos en `ASCENSOS.md`.
