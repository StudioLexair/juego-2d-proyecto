# Armería y equipo — migración parcial

Desde Mercado → Armería o Escuadrón → Gestionar equipo se accede a la escena editable `armeria.tscn`. La tienda vende las piezas de madera y hierro disponibles en la región inicial web: armaduras y amuletos, y únicamente los tipos de arma de los dos compañeros. Los precios siguen `priceMod` y la rebaja del gremio de artesanos, con los mismos parámetros económicos **fijos y provisionales** del mercado de suministros (estabilidad 70, índice 1, fama 5 y sin guerra). No se simula un mundo dinámico.

Las compras van a la mochila. En «Equipar escuadrón» se elige personaje y ranura; al equipar o quitar, la pieza anterior vuelve a la mochila. Los compañeros solo admiten armas compatibles con su clase y el arma divina del héroe está ligada a él y no se puede sustituir. Los atributos mostrados en armería y escuadrón se recalculan con la misma fórmula de clase, equipo, arma divina y gremios de la web. Las estadísticas se usan en el entrenamiento aislado contra un limo, pero el combate completo sigue pendiente.

## Guardado y compatibilidad

Se añade `equipamiento` al guardado de visita v1, sin sustituir ni borrar monedas y suministros. Si falta, como en las visitas anteriores, se inicializa sin reescribir el archivo: mochila vacía; armadura y amuleto de madera para el héroe y arma compatible y armadura de madera para cada compañero. Se validan los tres personajes, ranuras, tipos de arma e identificadores. Las compras y cambios se guardan antes de confirmar el estado en memoria; ante un error no se confirma la transacción. Como el guardado anterior, esto no garantiza durabilidad ante un corte eléctrico. Una nueva visita reinicia el progreso parcial.

## Verificación

`pruebas/armeria.gd` compara los surtidos y 102 precios con el código web para los 13 héroes y 234 valores de atributos de los 39 personajes equipados con piezas de hierro. Comprueba intercambios, compatibilidad, arma divina, fondos insuficientes, fallos de guardado, archivos inválidos y carga de guardados anteriores. `pruebas/armeria_reinicio.gd` comprueba persistencia entre dos procesos, con `AURELION_ARMERIA_FASE=escribir` y `leer`. Se exige `AURELION_PRUEBA_GUARDADO=1` y estas pruebas deben ejecutarse secuencialmente, pues comparten el archivo de pruebas. La interacción con clics y capturas se ha verificado en 1280×720, 1280×920 y 1600×675.

Pendientes: equipo de rangos superiores y otras regiones, venta de equipo o materiales, uso de antídotos, bombas y antorchas, mundo dinámico, combate, misiones y guardado completo.

> Nota posterior: la visita ahora se guarda como v2 y sigue leyendo v1. Consulta `ENCUENTRO_PERSISTENTE.md` antes de usar una versión antigua.
