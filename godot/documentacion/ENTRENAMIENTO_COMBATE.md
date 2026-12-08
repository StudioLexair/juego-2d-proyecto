# Entrenamiento y motores de combate: avance parcial

En Ciudad → Entrenamiento el grupo elegido puede practicar contra **uno, dos o tres rivales** (limo, lobo y goblin). Los selectores superiores preparan una práctica a nivel 1, 3, 5, 10, 20 o 30; pulsa Reiniciar para aplicarlos. Los niveles son **simulados**, no el progreso de la partida. La práctica empieza con PS/PM máximos y una copia del inventario; no modifica vida, objetos, dinero, experiencia ni progreso guardados y no concede recompensas.

Cuando llega su turno, cada aliado puede atacar al rival elegido, defender, elegir una habilidad de su clase desbloqueada al nivel de la práctica, usar un consumible o intentar huir. El héroe dispone además de su habilidad divina. Los selectores permiten elegir un rival, un aliado vivo o, para reanimación, uno caído. El daño de área y las bombas alcanzan a todos los enemigos vivos. La victoria solo se produce cuando ya no quedan enemigos vivos. La IA utiliza las habilidades y características de los monstruos y aprende de los patrones de acciones del jugador como en la web. Los estados alterados se muestran y aplican durante los turnos.

Las habilidades del motor, el constructor de monstruos normales/jefes y la IA general están preparados para distintos datos y niveles. Las fórmulas de experiencia, avance del arma divina y botín están portadas, contrastadas y conectadas al encuentro persistente del bosque; **no se aplican en entrenamiento**. Ver `ENCUENTRO_PERSISTENTE.md`. La pose de ataque y reposo usa los sprites originales; los efectos específicos y la desintegración azul del enemigo siguen pendientes. La escena, los personajes y los controles están serializados y se pueden editar en Godot.

## Pendiente para terminar la migración

Conectar el combate a la exploración, las mazmorras y misiones; ampliar el guardado parcial de la visita a una partida completa; oleadas y resultados conectados al flujo original; encuentros auténticos de jefes y subjefes, música, efectos y animaciones definitivas. Los selectores y monstruos de entrenamiento no son una mazmorra ni una campaña. No dar por terminada la migración.

## Verificaciones

- `pruebas/ia_general.gd`: 1.056 decisiones y cuatro actualizaciones de patrones comparadas con `aiChoose`/`perform` web, incluyendo 66 habilidades, plantillas de monstruos, provocación, curaciones, apoyos y aprendizaje. Cobertura amplia pero no exhaustiva.
- `pruebas/combatientes.gd`: 520 construcciones de monstruos normales y jefes a varios niveles y 72 kits de clase contrastados con la web.
- `pruebas/combate_multiple.gd`: tres enemigos, elección de objetivos, daño de área, reanimación, patrones, 13 escuadrones, duelos completos, aislamiento e interfaz. El nivel y los rivales de las capturas son configuración de prueba.
- `pruebas/progresion_combate.gd`: 312 casos de `addExp` web para los 13 héroes, armas divinas, equipo, gremios y hasta nivel 99; 24 casos de las fórmulas de botín de `finishWave` con azar controlado. Estas reglas están conectadas al encuentro del bosque, no al entrenamiento.
- `pruebas/acciones_combate.gd`: 198 ejecuciones de las 66 habilidades contra `perform`, con tres escenarios por habilidad y tiradas controladas; `ia_limo.gd` comprueba 54 decisiones del limo; `turnos_combate.gd`, 16 casos de estados y turnos; `combate_ampliado.gd`, 20 casos de objetos y las 13 divinas.
- Las pruebas anteriores siguen comprobando daño, equipos, compras, guardado y navegación. Los archivos `generar_referencias_*.ts` generan los datos desde el código web, salvo el botín, cuyas fórmulas están reproducidas desde `finishWave`.

Las pruebas con `AURELION_PRUEBA_GUARDADO=1` se ejecutan secuencialmente para no compartir guardado. Se hicieron clics y capturas en 1280×720, 1280×920 y 1600×675; V-Sync genera un aviso del controlador gráfico virtual.
