# Interfaz por capas · revisión de Godot

La imagen de referencia se interpreta como una composición de varios elementos, no como una plantilla plana para los fondos. Los recursos son independientes:

- `recursos/interfaz/rediseño/salon_limpio.webp`: escenario arquitectónico completo, sin recuadro lateral ni interfaz. Se reutiliza en la convocatoria, la llegada y el último acto del prólogo.
- `recursos/interfaz/rediseño/aurelia_calle.webp`: entorno de la ciudad sin paneles ni personajes; también se usa en la pantalla del escuadrón.
- `panel_azul.tres`, `escenario_velo.tres` y `boton_*.tres`: estilos reutilizables, independientes de los fondos, que se pueden editar en Godot.
- `circulo.png`, `sombra.png`, `guia_divina_raw.png` y `panel_base.png`: imágenes separadas de efectos, guía y marco narrativo. Los sprites de los personajes son los recursos originales; no se han sustituido.
- `recursos/retratos/rostros/`: derivados recortados de recursos existentes para diálogos. Los originales se conservan.

En la escena de selección, `Escenario` contiene 13 nodos editables, cada uno con su sprite original, círculo y zona de interacción invisible. La ficha lateral es otro nodo que se actualiza sin cargar otra pantalla. El resplandor responde al puntero/foco y el círculo de selección pulsa; la guía se muestra antes de elegir. La guía se presenta de forma provisional, sin adjudicarle el nombre de una deidad canónica.

En la ciudad, el escenario, los tres personajes, sus sombras y la interfaz son elementos separados. Es una visita de prueba, no una ciudad con desplazamiento, tiendas, misiones ni combate implementados. El gremio y el escuadrón son las dos visitas disponibles.

Las escenas están serializadas con sus hijos editables. Las pruebas `convocatoria_rediseño.gd`, `flujo_y_pantalla.gd` y `advertencias_nodos.gd` comprueban respectivamente selección/diálogos, flujo y la causa concreta de advertencia por etiquetas con autowrap. La última prueba no certifica que no existan otras advertencias del editor; es necesaria una revisión adicional en el editor gráfico.
