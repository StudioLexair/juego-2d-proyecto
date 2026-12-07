# Iconos y convocatoria animada

## Recursos independientes

La imagen `recursos/interfaz/rediseño/iconos_atlas.png` es una hoja RGBA con fondo transparente, **4 columnas por 3 filas**, celdas de **128 × 128 píxeles**. Los recursos `icono_*.tres` son AtlasTexture que recortan cada celda sin duplicar la imagen; se pueden reutilizar en otras escenas editables.

| Fila | Columna 1 | Columna 2 | Columna 3 | Columna 4 |
|---|---|---|---|---|
| 1 | Salud / HP | Maná / MP | Ataque | Defensa |
| 2 | Magia | Velocidad | Experiencia | Habilidad |
| 3 | Historia | Arma divina | Oro | Equipo / grupo |

La ficha de la convocatoria utiliza los seis primeros iconos en sus filas de atributos. Los otros están disponibles para nuevas pantallas; su existencia no significa que haya sistemas jugables nuevos. El arma divina reutiliza y recolorea el icono de espada; el oro y el equipo son dibujos vectoriales preparados aparte. Los demás iconos y el marco proceden de recursos gráficos generados para esta interfaz.

`panel_convocatoria.png` es una imagen de marco autónoma; `panel_convocatoria.tres` aplica márgenes para conservar sus esquinas mientras se adapta. No está integrado en el fondo del salón ni altera la guía u otras pantallas.

## Animación en Godot

Los 13 nodos `Escenario/HeroeXX` están serializados. Cada uno conserva su textura original y posee por separado `Circulo/Giro`, `Sprite`, `Flecha` y `Zona`. Solo el elegido muestra la flecha y el círculo. `Giro` rota dentro de un nodo aplanado verticalmente para simular el giro sobre el suelo; la flecha oscila y los personajes respiran suavemente mediante escala con pivote en los pies. No son nuevos fotogramas de animación ni se han modificado los sprites fuente.

Las pruebas `seleccion_animada.gd` verifican el giro, la oscilación, la escala, el indicador único, las 78 estadísticas de selección, las pestañas y las texturas de los iconos. También se prueban clics, flujo y disposición en varias proporciones. La revisión automatizada de autowrap no certifica todas las advertencias posibles del editor.
