# Entrenamiento de combate: avance parcial

En Ciudad → Entrenamiento el grupo elegido se enfrenta a **un limo de nivel 1** con los atributos actuales del equipo y los sprites originales. Es una práctica independiente: empieza con PS/PM máximos y una copia del inventario; no modifica vida, objetos, dinero ni progreso guardados y no concede experiencia ni recompensas.

Al llegar su turno, cada aliado puede atacar, defender, utilizar la habilidad inicial de su clase, usar un consumible o intentar huir. El héroe dispone además de la habilidad de su arma divina; su botón se desactiva cuando no tiene PM suficientes. Se selecciona el destinatario para curaciones y objetos; una pluma solo puede dirigirse a un aliado caído. Consumir un objeto gasta únicamente la copia de práctica. La bomba afecta a todos los enemigos, pero en este modo hay solo uno. El limo usa sus habilidades originales y una IA contrastada para sus dos ataques y guardia. Se muestran los estados activos; veneno, aturdimiento y vencimiento de estados se aplican al comienzo de turno. Los controles y la escena están serializados y son editables.

El motor `acciones_combate.gd` ejecuta daño físico y mágico, curación, reanimación, robo de vida, esquiva y efectos con objetivos individuales o múltiples. Su ejecución aislada se contrastó con las 66 habilidades existentes en los datos web. **Esto no significa que todas estén disponibles en juego**: el entrenamiento solo ofrece las habilidades iniciales y la divina del héroe, y tiene un único enemigo. La IA implementada es la del limo, no la IA general ni el aprendizaje de patrones. En este modo no hay adquisición jugable de todos los objetos de prueba. Los sprites de ataque y reposo son los originales; la desintegración azul del enemigo y los efectos específicos de las habilidades no están terminados.

## Lo que falta para terminar la migración

Combate de campaña conectado a exploración, varios enemigos y selección de objetivos; habilidades de clase según nivel; IA general y adaptativa para el resto de enemigos; estados y recursos persistentes fuera del entrenamiento; oleadas, huida y resultados conectados a la partida; experiencia, botín, niveles, mazmorras, misiones y encuentros de jefes; música, efectos y animaciones definitivas. La presencia de reglas probadas en el motor aislado no convierte estas partes en jugables. El entrenamiento no sustituye al combate completo.

## Verificaciones

- `pruebas/acciones_combate.gd`: 198 ejecuciones de las 66 habilidades contra `perform` web, con tres escenarios por habilidad, objetivos múltiples, estados y secuencias de azar controladas. No cubre todas las combinaciones o fronteras posibles.
- `pruebas/ia_limo.gd`: 54 decisiones contrastadas con `aiChoose` web para las habilidades del limo, con distintos PS, PM, provocación y tiradas. No valida la IA general.
- `pruebas/turnos_combate.gd`: 16 casos contra `nextActor` web: duración de estados, veneno, muerte, aturdimiento, recuperación y cola.
- `pruebas/combate_ampliado.gd`: 20 comparaciones de objetos con `perform` web, 13 habilidades divinas, aislamiento del inventario y controles de la escena. Capturas con PS y vida enemiga inyectados para probar los casos.
- `pruebas/habilidades_iniciales.gd` y `pruebas/entrenamiento.gd`: referencias anteriores, controles, clases, 13 escuadrones y navegación.

Los archivos `generar_referencias_*.ts` generan los datos desde la versión web. Las pruebas con `AURELION_PRUEBA_GUARDADO=1` se ejecutan secuencialmente para no compartir guardado. Clics y capturas comprobados en 1280×720, 1280×920 y 1600×675; V-Sync genera un aviso del controlador gráfico virtual.
