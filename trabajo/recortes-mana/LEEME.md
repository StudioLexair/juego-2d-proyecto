# Recortes de maná en preparación

Se conservan los originales, sin sustituirlos, en `respaldo/formas-mana-originales`. Allí también se identifica qué versión se usó de cada héroe; Noel y Aiden corresponden a las versiones aceptadas por el jugador.

- `pendientes`: 26 primeros recortes automáticos de los 13 héroes (guardia y ataque). **Son borradores, no están terminados ni aprobados**. Es necesario revisar huecos internos, aros, alas, armas y efectos uno por uno; pueden conservar fondos blancos o perder zonas claras.
- `revision-ren`: segunda prueba con las poses de Ren y una escena de prueba autocontenida. Se limpiaron a mano huecos localizados y se conservó una transición de transparencia para los brillos. Debe seguir revisándose en distintos fondos y tamaños: no se garantiza que esté perfecta.
- Las herramientas están en `herramientas/recortar_mana_provisional.py` y `herramientas/recortar_ren.py`. Ninguna puede distinguir con certeza todas las partes blancas de un dibujo de su fondo sin revisión individual. Los archivos originales no se modifican.

Las poses y el VFX son una prueba visual; no están integrados en combate. El escenario secuencial de los trece no se debe crear hasta que el usuario lo ordene. Las habilidades y cargas necesitan definición y acuerdo antes de implementarse.
