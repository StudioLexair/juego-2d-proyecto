# Ciudad, llegada y gremio

- En la presentación del viaje se muestra el héroe elegido; los dos compañeros aparecen por separado. La imagen y la sombra son nodos independientes. Los datos y los pasos de presentación se conservan.
- En Aurelia, los tres integrantes ocupan posiciones y tamaños diferentes para sugerir profundidad, con el héroe más cerca. Las sombras y los nombres siguen siendo nodos editables. No es movimiento por la ciudad ni exploración jugable.
- La animación de reposo en llegada, ciudad y Odalys se hace con una transformación de escala suave desde los pies (`sistemas/personajes/movimiento_idle.gd`); usa las imágenes originales, no son fotogramas dibujados de caminar ni nuevas animaciones de combate.
- En el gremio, Odalys y su sombra están separados del fondo. El panel ornamental usa el recurso de interfaz existente; las pestañas muestran información, personas y sucursales del catálogo de gremios. Desplazamiento vertical disponible para texto largo. Misiones y ascensos no están implementados en esta pantalla.
- La escena de gremio tiene nodos serializados para editar; las vistas no crean nodos dinámicamente. El filtro de los sprites es el mismo que se aprobó para las imágenes reducidas.

`pruebas/ciudad_gremio_animados.gd` verifica la disposición, animación por transformación, presentación y datos. Las pruebas gráficas ejercen los botones reales en tres tamaños. No son garantía de ausencia de toda advertencia del editor.
