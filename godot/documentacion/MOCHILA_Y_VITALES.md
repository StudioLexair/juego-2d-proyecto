# Mochila y vitales — migración parcial

Desde **Escuadrón → Mochila de suministros** se muestra el catálogo y las cantidades guardadas. Al elegir personaje pueden usarse fuera de combate pociones de PS, éteres de PM y raciones. Las raciones restauran el 30 % de los PS máximos de cada miembro vivo, redondeado y limitado al máximo. Las plumas de Fénix reviven con la mitad de PS máximos, pero todavía no existe una forma jugable de obtenerlas en esta visita; la regla de reanimación se prueba con datos de prueba. Los máximos tienen en cuenta equipo, clase y gremio; como en la web, equipar una pieza que aumenta el máximo no incrementa automáticamente los PS actuales.

**Diferencia deliberada respecto a `PartyTab.useItem` de la web:** no se consume un objeto cuando no tendría efecto (incluido el caso de PS o PM actuales iguales o superiores al máximo). En la web algunas acciones pueden consumirlo aun con la barra llena y, si un máximo bajó por cambio de equipo, una ración o poción puede reducir al máximo los PS que lo superen. Aquí no se reduce esa reserva y tampoco se gastan objetos sin recuperación. Los cambios de equipo no fuerzan por sí mismos los valores al máximo, igual que en la web.

El encuentro del bosque sí conserva las heridas y el consumo; las pociones pueden emplearse después en Mochila. Los antídotos y bombas funcionan dentro del combate; las antorchas siguen pendientes de las mazmorras. La visualización de otros objetos no significa que ya se puedan obtener.

## Guardado

El campo `vitales` se añade al archivo de visita v1; conserva PS/PM no negativos de los tres personajes. Un guardado anterior sin este campo se carga con los máximos calculados según su equipo y gremio, sin reescribirlo al abrirlo. Los valores pueden superar el máximo actual después de quitar equipo, igual que en la web. Un campo inválido se rechaza sin alterar la sesión ni el archivo. Para consumir, se guarda primero la nueva bolsa y los nuevos vitales juntos; ante error no se confirma ninguno. El reemplazo temporal no garantiza durabilidad ante cortes de energía. Las versiones anteriores de Godot no conocen este campo y pueden perderlo si vuelven a guardar la misma visita.

## Pruebas

`pruebas/mochila.gd` comprueba navegación, consumo desde controles, valores limitados al máximo, raciones, miembros caídos, éter, reanimación (con insumos y condiciones inyectados exclusivamente para probar), ausencia de efecto, validación, guardados previos y error al escribir. `pruebas/mochila_reinicio.gd` usa dos procesos con `AURELION_MOCHILA_FASE=escribir` y `leer`. Ejecutar con `AURELION_PRUEBA_GUARDADO=1`, secuencialmente con las demás pruebas que comparten ese archivo. Clics reales y capturas comprobados en 1280×720, 1280×920 y 1600×675. `mochila.tscn` contiene controles serializados editables.

> Nota posterior: la visita ahora se guarda como v2 y sigue leyendo v1. Consulta `ENCUENTRO_PERSISTENTE.md` antes de usar una versión antigua.
