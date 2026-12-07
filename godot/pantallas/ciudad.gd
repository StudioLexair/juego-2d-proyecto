extends Control
signal salir
signal equipo
signal gremio

var barra: HBoxContainer
var cuadros_ajuste := 0
var tarjetas: HBoxContainer

func _ready() -> void:
 EstiloAurelion.fondo(self, "res://recursos/town.jpg", 0.58)
 barra = HBoxContainer.new()
 add_child(barra)
 var salir_btn := EstiloAurelion.boton("← Menú", Vector2(140, 48))
 salir_btn.pressed.connect(func(): salir.emit())
 barra.add_child(salir_btn)
 var title := EstiloAurelion.texto("✦  AURELIA · REINO CENTRAL  ✦", 22, Color("f3d28c"), true)
 title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 barra.add_child(title)
 var version := EstiloAurelion.texto("VISITA DE PRUEBA", 13, Color("d5c2a1"), true)
 version.custom_minimum_size = Vector2(150, 40)
 barra.add_child(version)
 tarjetas = HBoxContainer.new()
 tarjetas.add_theme_constant_override("separation", 20)
 add_child(tarjetas)
 var izquierda := _panel()
 tarjetas.add_child(izquierda)
 var info := VBoxContainer.new()
 info.add_theme_constant_override("separation", 13)
 izquierda.add_child(info)
 info.add_child(EstiloAurelion.texto("LA CIUDAD DE AURELIA", 15, Color("d4b679")))
 info.add_child(EstiloAurelion.texto("Bienvenido a Valtheris", 31, Color("fff1d0")))
 var h: Dictionary = Sesion.elegido()
 info.add_child(EstiloAurelion.texto("%s y sus compañeros llegan al Reino Central tras la Gran Convocatoria." % h.name, 19, Color("dee6ef")))
 var grupo := HBoxContainer.new()
 grupo.alignment = BoxContainer.ALIGNMENT_CENTER
 grupo.size_flags_vertical = Control.SIZE_EXPAND_FILL
 info.add_child(grupo)
 for m in Sesion.miembros():
  var columna := VBoxContainer.new()
  columna.size_flags_horizontal = Control.SIZE_EXPAND_FILL
  grupo.add_child(columna)
  var imagen := EstiloAurelion.imagen("res://recursos/retratos/%s.webp" % m.id, Vector2(120, 215))
  imagen.size_flags_vertical = Control.SIZE_EXPAND_FILL
  columna.add_child(imagen)
  columna.add_child(EstiloAurelion.texto(m.name.split(" ")[0], 14, Color("e8cf9a"), true))
 var estado := "La ciudad es una visita de prueba; aún no hay combate ni misiones."
 if not Sesion.error_guardado.is_empty(): estado += "\n" + Sesion.error_guardado
 info.add_child(EstiloAurelion.texto(estado, 15, Color("aebed0")))
 var derecha := _panel()
 tarjetas.add_child(derecha)
 var opciones := VBoxContainer.new()
 opciones.add_theme_constant_override("separation", 12)
 derecha.add_child(opciones)
 opciones.add_child(EstiloAurelion.texto("¿QUÉ QUIERES VISITAR?", 15, Color("d4b679")))
 opciones.add_child(EstiloAurelion.texto("Tu aventura empieza aquí", 28, Color("fff1d0")))
 opciones.add_child(EstiloAurelion.texto("Explora las primeras escenas que ya se han trasladado a Godot.", 17, Color("c3cfdf")))
 var boton_gremio := EstiloAurelion.boton("Gremio de Aventureros  →", Vector2(280, 64))
 boton_gremio.pressed.connect(func(): gremio.emit())
 opciones.add_child(boton_gremio)
 opciones.add_child(EstiloAurelion.texto("Conoce a su gran maestra y consulta el gremio.", 15, Color("b8c7d8")))
 var boton_equipo := EstiloAurelion.boton("Mi escuadrón  →", Vector2(280, 64))
 boton_equipo.pressed.connect(func(): equipo.emit())
 opciones.add_child(boton_equipo)
 opciones.add_child(EstiloAurelion.texto("Consulta a tus aliados, su equipo inicial y sus atributos.", 15, Color("b8c7d8")))
 var separador := Control.new()
 separador.size_flags_vertical = Control.SIZE_EXPAND_FILL
 opciones.add_child(separador)
 opciones.add_child(EstiloAurelion.texto("Mercado, posada, misiones y exploración: en desarrollo.", 15, Color("d2be99")))
 resized.connect(_programar_ajuste)
 _programar_ajuste()

func _panel() -> PanelContainer:
 var panel := PanelContainer.new()
 panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 panel.add_theme_stylebox_override("panel", EstiloAurelion.caja(Color(0.035, 0.055, 0.105, 0.94), Color("b69a61")))
 return panel

func _acomodar() -> void:
 if not is_instance_valid(tarjetas): return
 barra.position = Vector2(34, 22)
 barra.size = Vector2(size.x - 68, 48)
 tarjetas.position = Vector2(34, 90)
 tarjetas.size = Vector2(size.x - 68, size.y - 125)

func _programar_ajuste() -> void:
 cuadros_ajuste = 8
 set_process(true)

func _process(_delta: float) -> void:
 if cuadros_ajuste > 0:
  _acomodar()
  cuadros_ajuste -= 1
 else:
  set_process(false)
