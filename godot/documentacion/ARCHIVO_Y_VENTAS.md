# Archivo y ventas — integración parcial

## Bestiario y logros

En Ciudad → **Archivo** se consulta el bestiario de las 65 criaturas normales, con filtros por bioma. Las criaturas no registradas aparecen como siluetas; al ganar una oleada se registra el número de enemigos por plantilla. La ficha conocida muestra biomas, multiplicadores, habilidades y botín. Como en `finishWave` de la web, el recuento se hace al ganar la oleada, no al derrotar individualmente a un enemigo en una batalla que después se pierde. El examen de ascenso usa la plantilla de goblin en la web y también la registra aquí.

La pestaña Logros contiene las 21 definiciones de `Codex.tsx`, sus umbrales y premios. Se puede reclamar una vez cada logro desbloqueado; el premio y la marca de reclamación se guardan juntos. Ya cuentan las victorias por oleada, contratos completados, nivel, rango, criaturas registradas y gremios iniciales. Los logros que dependen de mazmorras, cofres, pasos, duelos o de unirse a otros gremios no pueden completarse todavía; se indican como pendientes. No se incluyen fichas de jefes de mazmorra ni sus encuentros.

## Vender

- En el Mercado, **Vender todos los materiales** pide confirmación y vende el lote completo. Como en la web, suma los valores de `MONSTERS` (5 Cu si el material no aparece), aplica el modificador de venta y multiplica por 0,6 antes de redondear. El mundo económico es provisional: se usan estabilidad 70, mercado 1, fama 5 y sin guerra; el gremio de comerciantes sí modifica el precio. La fama local todavía no cambia los precios.
- En Armería → Equipar escuadrón, **Vender equipo sobrante** pide confirmación y vende las piezas de la mochila, no las equipadas ni el arma divina. El valor es el total de precios base por 0,35, redondeado al final, como en la web.
- Cada venta se guarda con la moneda y retirada de objetos en una sola operación. Si falla la escritura no se confirma ni se pierde el lote. No se puede vender o reclamar durante un encuentro.

## Compatibilidad y límites

La visita Godot usa el formato **v5**, que lee v1/v2/v3/v4. Los guardados anteriores conservan su dinero, niveles, rango, misiones y encuentros, pero **no registraban las victorias ni los logros reclamados: no se puede reconstruir ese historial**, por lo que el archivo comienza vacío tras actualizar. Los avances basados en rango o nivel existentes sí se calculan con esos valores conservados. Las versiones antiguas pueden rechazar v5 y sobrescribir el progreso si se inicia una nueva partida. No hay importación de guardados web. El archivo temporal y reemplazo no garantizan durabilidad física ante apagones ni escrituras simultáneas.

## Verificación

- `archivo_formulas.gd`: 21 logros y 63 avances contrastados con `Codex.tsx`; ocho casos de venta de materiales comparados con `priceMod` y valores web. Para equipo se reproduce la expresión de venta de `TabsCity.tsx` con precios web.
- `archivo.gd`: recuentos de una y dos oleadas, contratos, migración v4 incluso con combate en curso, fallo simulado de escritura, venta y reclamación sin duplicados. Inyecta victorias para aislar resultados.
- `archivo_reinicio.gd`: dos procesos verifican registro, recompensa única y venta persistente.
- `archivo_interfaz.gd`: navegación, selección, reclamación y ventas con confirmación. Las pantallas y botones se pulsan en ventana gráfica; el botón de confirmación del diálogo se activa por señal en la prueba. Capturas en 1280×720, 1280×920 y 1600×675.
- Las pruebas con guardado requieren `AURELION_PRUEBA_GUARDADO=1` y deben ejecutarse secuencialmente.
