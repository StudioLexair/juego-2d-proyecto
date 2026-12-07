# Primera pieza de combate: estimación de daño

`res://sistemas/estimacion_combate.gd` porta la función determinista `estDamage` de `src/game/combat.ts`. La versión web se ejecutó para generar 192 casos de referencia en `pruebas/referencias_estimacion_combate.json`: daño físico y mágico, perforación, bonificación de ataque, guardia, barrera y contramagia en diversas combinaciones. `pruebas/estimacion_combate.gd` compara el resultado numérico con una tolerancia de 0,000001.

Esta pieza **no está conectada a ningún combate jugable**. No implementa turnos, IA, selección de objetivos, variación aleatoria, críticos, reducción de vida, curación, objetos, efectos de estado, recompensas ni presentación visual de combate. Se porta sin cambiar las reglas de la web y es una base para continuar la migración, no un sistema terminado.
