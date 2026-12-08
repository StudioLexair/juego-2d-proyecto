# Ascensos del gremio — integración parcial

En Ciudad → Gremio → **Examen de ascenso** se muestra el rango actual, el siguiente y los requisitos del héroe. Los doce rangos, de G a EX, y las fórmulas de nivel (`4 + rango × 5`) y reputación (`redondear(60 × (rango + 1)^1,7)`) proceden de la web. Para G → F se requieren nivel 4 y 60 de reputación. La reputación procede de las misiones completadas y se reinicia a cero al aprobar; la reputación por gremio se conserva.

Cuando se cumplen ambos requisitos se puede combatir contra la examinadora Brega. Sus estadísticas, habilidades y bonificaciones están construidas como `examinerFighter` en `actions.ts`. **El sprite utilizado es provisional** (se reutiliza un personaje existente), no el aspecto procedural de la web. El escenario utiliza la imagen del gremio. No se puede huir; sí guardar y salir para continuar más tarde.

La victoria otorga la experiencia y posible material de la examinadora, pero no dinero, igual que `finishWave` con `noMoney`. A continuación se asciende y se reinicia la reputación, todo en una única escritura. En caso de derrota el equipo se recupera, sin perder monedas ni pasar días, y puede repetir el examen. Los consumibles usados permanecen gastados. No se repite la recompensa o el ascenso al reanudar un resultado ya resuelto.

Tras llegar a F, los tablones nuevos de Aurelia pueden contener también encargos de dificultad 1, con su recompensa y enemigos acordes al tier de la web. Los tablones ya generados no se fuerzan a renovar por el ascenso, igual que en la web. **Solo está disponible Aurelia**: alcanzar rangos altos no incorpora todavía viajes, territorios, mazmorras, eventos ni otras fuentes de misiones.

## Compatibilidad y seguridad

El formato de visita Godot es **v5**. Los guardados v1/v2/v3 inicializan el rango a G; v4 conserva su rango. Se conservan encuentros y misiones anteriores y se escribe v5 al guardar. El historial de victorias que no se había registrado no se puede recuperar; ver `ARCHIVO_Y_VENTAS.md`. Las versiones anteriores pueden rechazar v5 y sobrescribir el progreso al iniciar una partida nueva. No hay importación desde la web. El reemplazo por archivo temporal no garantiza durabilidad física ante un apagón ni concurrencia entre dos instancias.

## Pruebas

- `rangos_formulas.gd` compara los 12 rangos y 11 examinadoras con referencias generadas directamente desde `core.ts` y `actions.ts`; se excluye el aspecto provisional.
- `misiones_formulas.gd` compara 273 tablones con `refreshBoard`, incluidas tiradas alrededor del umbral de tier 1 y varios rangos.
- `rangos.gd` cubre requisitos, huida, derrota, victoria, EXP, fallo de escritura antes y después del examen, premio único, los once ascensos hasta EX, misión tier 1 y migración de una misión v3 activa. Inyecta resultados para aislar esos casos.
- `rangos_reinicio.gd` escribe un examen y lo reanuda en otro proceso; comprueba la restricción de huida y el ascenso único.
- `rangos_interfaz.gd` usa clics reales en tres resoluciones, pausa y reanuda el examen y gana un combate sin inyectar el resultado. Para esa prueba se prepara un escuadrón de nivel 20 y 60 de reputación; no se prueba en ella la adquisición natural de los requisitos.
- Las pruebas que escriben una visita usan `AURELION_PRUEBA_GUARDADO=1` y deben ejecutarse secuencialmente.
