# Mercado de suministros — migración parcial

Desde ciudad → Mercado se pueden elegir y comprar las ocho mercancías disponibles al inicio en la tienda web: pociones menor y normal, éteres menor y normal, antídoto, antorcha, ración y bomba arcana. La descripción y el precio provienen de los datos y fórmulas de la web. Se inicia con 750 de cobre y el inventario original (5 pociones menores, 2 éteres menores, 2 antorchas y 2 raciones); se aplican los gremios de aventureros y del patrocinador inicial.

El mundo dinámico todavía no se ha migrado. Para precios se usan **estabilidad 70, índice de mercado 1, fama 5 y ausencia de guerra**, fijos y provisionales, no el estado aleatorio ni la evolución del mundo web. Se comparan 104 precios (13 héroes × 8 suministros) con el código web en las mismas condiciones. La compra y gestión del equipo inicial se describen en `ARMERIA_Y_EQUIPO.md`. Las pociones, éteres y raciones se pueden consumir fuera de combate; ver `MOCHILA_Y_VITALES.md`. Rangos posteriores, venta, exploración y combate no están implementados.

## Guardado parcial

`user://visita_godot.json` v1 contiene héroe y, si existe, el campo adicional `economia` con monedas e inventario, `equipamiento` con mochila y piezas equipadas, y `vitales` con PS/PM actuales. Los guardados sin `equipamiento` reciben el equipo inicial. Los archivos v1 antiguos que solo tienen héroe se cargan con el inventario y saldo iniciales; no se escriben hasta una compra o nueva visita. Un archivo inválido se rechaza sin mutar la sesión en memoria ni reescribirlo. Se valida que los identificadores sean conocidos y las cantidades enteras, no negativas y acotadas.

Al comprar se escribe un temporal contiguo, se vacía y cierra y se intenta reemplazar el anterior; si falla la escritura o el reemplazo no se confirma la compra ni se descuentan monedas. Esto no garantiza persistencia física ante corte eléctrico y el reemplazo puede fallar según plataforma, permisos o bloqueo del archivo. Una visita nueva reinicia el saldo y el inventario y reemplaza la visita anterior. No es un guardado completo ni importa el guardado web.

## Prueba

Tras importar el proyecto, ejecutar secuencialmente con `AURELION_PRUEBA_GUARDADO=1 godot --headless --path godot --script res://pruebas/mercado.gd`. Usa un archivo de prueba independiente del guardado real, pero compartido con otras pruebas: no ejecutarlas simultáneamente. También se ha comprobado con clics reales y capturas en 1280×720, 1280×920 y 1600×675. La prueba `mercado_reinicio.gd` también verifica una compra en dos procesos independientes (fases `AURELION_MERCADO_FASE=escribir` y `leer`, siempre con `AURELION_PRUEBA_GUARDADO=1`). La escena `mercado.tscn` contiene los controles serializados y editables.

> Nota posterior: la visita ahora se guarda como v2 y sigue leyendo v1. Consulta `ENCUENTRO_PERSISTENTE.md` antes de usar una versión antigua.
