# Primera pieza de combate: estimación de daño

`res://sistemas/estimacion_combate.gd` porta la función determinista `estDamage` de `src/game/combat.ts`. La versión web se ejecutó para generar 192 casos de referencia en `pruebas/referencias_estimacion_combate.json`: daño físico y mágico, perforación, bonificación de ataque, guardia, barrera y contramagia en diversas combinaciones. `pruebas/estimacion_combate.gd` compara el resultado numérico con una tolerancia de 0,000001.

Esta fórmula alimenta un **entrenamiento jugable limitado**, descrito en `ENTRENAMIENTO_COMBATE.md`: turno, ataque básico, variación, crítico, guardia y reducción de vida. No incluye habilidades, IA completa, selección de objetivos, curación, objetos, efectos de estado ni recompensas. El combate completo sigue pendiente.
