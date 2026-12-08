# Entrenamiento de combate: avance parcial

En Ciudad → Entrenamiento el grupo elegido se enfrenta a un limo de nivel 1, usando los atributos actuales del equipo y los sprites originales. Es una **práctica independiente**: empieza siempre con PS/PM máximos y no cambia vida, inventario, dinero ni progreso de la visita; no otorga experiencia ni recompensas. Un jugador controla los tres aliados y puede atacar o defender cuando llegue su turno. El enemigo elige un aliado vivo al azar y realiza únicamente un mordisco básico. Se puede volver a la ciudad incluso durante la práctica.

El motor de este modo porta del código web la fórmula de estadísticas del limo normal, orden de ronda por velocidad más azar, daño físico básico con variación y críticos, reducción de daño por guardia, caducidad de guardia al inicio del siguiente turno y regeneración de PM. La pose de ataque utiliza el sprite original y el reposo usa transformaciones, no fotogramas nuevos. El limo desaparece al ser derrotado; todavía no se ha implementado la desintegración azul prevista.

**No es el combate completo:** faltan habilidades de clase y divinas, IA adaptativa y las demás habilidades del enemigo, selección entre varios objetivos, objetos en batalla, estados, huida, oleadas, progreso y recompensas, música y efectos. Tampoco se han migrado la exploración, mazmorras, misiones, mundo dinámico ni los siete jefes como encuentros. Por tanto, no dar por terminada la migración.

## Pruebas

`pruebas/entrenamiento.gd` compara 144 ataques/críticos con `perform` de la web usando las mismas tiradas y verifica la creación de limo contra `monsterFighter`. Ejecuta duelos completos con los 13 escuadrones, comprueba guardia, recuperación y que no se muta el estado de la partida; además navega por la escena y termina una práctica con controles. `generar_referencias_entrenamiento.ts` permite regenerar los casos desde la web. La escena y los controles están serializados para editarlos. Clics y capturas comprobados en 1280×720, 1280×920 y 1600×675. Las pruebas con `AURELION_PRUEBA_GUARDADO=1` se ejecutan secuencialmente para no compartir guardado en paralelo.
