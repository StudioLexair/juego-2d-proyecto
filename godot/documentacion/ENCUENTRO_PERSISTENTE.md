# Encuentro del bosque y persistencia — integración parcial

Desde Ciudad → **Encuentro en el bosque** se inicia una única oleada de tres criaturas aleatorias del catálogo de bosque, con niveles iniciales derivados de `makeEnemies`/`buildWaves` de la web. El escuadrón usa sus PS/PM, equipo, inventario y niveles guardados; puede elegir habilidades desbloqueadas, objetivo, consumibles, guardia o huida. Los patrones de combate se guardan para la IA. Se utilizan los sprites existentes; todavía no hay los efectos de combate y de derrota definitivos.

La victoria concede la experiencia, dinero y posibles materiales calculados con las fórmulas de `finishWave`. La experiencia se reparte, puede subir niveles y evolucionar el arma divina, y queda reflejada en Escuadrón. Los materiales aparecen en el pie de Mochila. Al huir se conservan las heridas y consumibles gastados, sin premio. Al perder se aplica la pérdida del 10 % del dinero y se restaura el equipo, como en `defeatPenalty`; **pasan dos días locales, pero no se simula el mundo**. La posada de Ciudad cobra el precio calculado con el estado económico fijo de esta visita y restaura PS/PM, pero **avanza un día local sin simular el mundo**.

Este encuentro es un **punto de integración provisional**, no una misión auténtica del tablón ni la exploración del mapa. Solo contiene una oleada inicial de bosque; no sustituye al flujo completo web, ni a las mazmorras, jefes, subjefes, bestiario o economía dinámica. Es repetible y su dificultad no crece todavía con la región ni el rango. Ahora existe además un tablón inicial separado con misiones de una o dos oleadas: ver `MISIONES_AURELIA.md`. La práctica de Entrenamiento sigue siendo independiente y no altera la partida.

## Guardado, reinicio y compatibilidad

`user://visita_godot.json` utiliza ahora formato **v5 de visita Godot**, distinto del formato de la web. Se leen los guardados Godot v1, v2, v3 y v4 anteriores con sus monedas, inventario, equipo y vitales; los v1 sin progreso inicializan niveles y experiencia a 1/0, y conservan el progreso que ya exista; se escriben como v5 al guardar de nuevo. Las versiones antiguas de Godot pueden rechazar la visita v5; no abras ni inicies una partida nueva con una versión antigua sobre el mismo archivo si quieres conservar este progreso. No hay importación de partidas web.

El encuentro guarda una instantánea tras cada acción, con turno, cola, luchadores, estados, inventario, patrones y estado del generador aleatorio. **Guardar y salir** vuelve al menú; Continuar reanuda el encuentro. Si el programa se interrumpe entre acciones se recupera el último turno guardado. Al acabar, resultado, consumibles, vitales, dinero, experiencia, materiales y eliminación del encuentro se escriben juntos; una segunda resolución no vuelve a pagar. Si falla la escritura del turno se restaura la última instantánea y se bloquean las acciones hasta reintentar; si falla la resolución queda pendiente para reintento.

Se usa archivo temporal y reemplazo en la misma carpeta. Si falla el reemplazo no se confirma la operación en memoria; esto **no garantiza durabilidad física ante un corte eléctrico**, ni está diseñado para dos instancias escribiendo la misma partida simultáneamente. Guarda una copia de seguridad antes de cambiar de versión.

## Pruebas

- `encuentro_persistente.gd`: combate y guardado por turnos, comparación tras rehidratar, secuencia de azar reproducible, rechazo de instantánea dañada y 13 escuadrones.
- `encuentro_reinicio.gd`: dos procesos consecutivos escriben y reanudan una partida, completan el combate y verifican que el resultado no se paga dos veces.
- `resultados_encuentro.gd`: migración v1, victoria, derrota, huida, consumo durante el encuentro, posada, recuperación tras fallo simulado de reemplazo y premio único. Para cubrir los resultados se inyectan estados de combate en esta prueba.
- `encuentro_interfaz.gd`: clics desde Ciudad, combate, pausa, reanudación, resultado, posada y consulta de EXP. Capturas en 1280×720, 1280×920 y 1600×675; el controlador virtual avisa de V-Sync.
- Siguen vigentes las pruebas de IA, fórmulas de experiencia/botín, habilidades, estados, equipo y regresiones anteriores. Todas las que usan `AURELION_PRUEBA_GUARDADO=1` se ejecutan secuencialmente.

El encuentro se reutiliza también para exámenes de ascenso; ver `ASCENSOS.md`.
