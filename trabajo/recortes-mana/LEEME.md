# Recortes de maná en preparación

Se conservan los originales, sin sustituirlos, en `respaldo/formas-mana-originales`. Allí también se identifica qué versión se usó de cada héroe; Noel y Aiden corresponden a las versiones aceptadas por el jugador.

- `pendientes`: 26 primeros recortes automáticos de los 13 héroes (guardia y ataque). **Son borradores, no están terminados ni aprobados**. Es necesario revisar huecos internos, aros, alas, armas y efectos uno por uno; pueden conservar fondos blancos o perder zonas claras.
- `revision-ren`: segunda prueba con las poses de Ren y una escena de prueba autocontenida. Se limpiaron a mano huecos localizados y se conservó una transición de transparencia para los brillos. Debe seguir revisándose en distintos fondos y tamaños: no se garantiza que esté perfecta.
- Las herramientas están en `herramientas/recortar_mana_provisional.py` y `herramientas/recortar_ren.py`. Ninguna puede distinguir con certeza todas las partes blancas de un dibujo de su fondo sin revisión individual. Los archivos originales no se modifican.

Las poses y el VFX son una prueba visual; no están integrados en combate. El escenario secuencial de los trece no se debe crear hasta que el usuario lo ordene. Las habilidades y cargas necesitan definición y acuerdo antes de implementarse.

## Primera tanda de revisión

Se revisaron los huecos evidentes y bordes de **Liam, Kaelen, Dante, Sora y Aiden**, guardia y ataque (10 imágenes), por medio de una selección localizada y comprobaciones visuales en fondos oscuros y claros. Los resultados RGBA a 1024 están en `lote-01/`; sus copias WebP de 512 × 512 están en `lote-01/webp512/`. Son propuestas de recorte para revisión, no imágenes aprobadas por el usuario ni integradas en el juego. No se modificó el diseño de Aiden ni su arma; su fuente original aprobada sigue en el respaldo. Las partes luminosas y los efectos se han procurado conservar, pero la transparencia puede requerir retoques según el fondo.

Ren se revisó anteriormente en `revision-ren/`. Permanecen por revisar individualmente las dos poses de Noel, Aria, Yuki, Elena, Chloe, Mei y Valeria: **14 imágenes de siete héroes**. `pendientes/` conserva los borradores iniciales, incluidos los que ya tienen una revisión posterior, por seguridad.

## Segunda y tercera tandas

Se han preparado y revisado en fondos contrastantes las dos poses de Noel, Aria, Yuki, Elena y Chloe en `lote-02` (10 imágenes), y las dos de Mei y Valeria en `lote-03` (4 imágenes). El listado anterior de siete héroes pendientes describía la situación antes de estas dos tandas y queda actualizado.

Con Ren, hay una propuesta revisada de guardia y ataque para los **13 héroes**. La primera tanda la vio y aceptó el usuario; la segunda y la tercera quedan pendientes de su revisión. Ninguna se ha incorporado al combate. Los originales aprobados siguen intactos en el respaldo. Las transparencias y luces podrían necesitar ajustes cuando se prueben sobre escenarios reales.
