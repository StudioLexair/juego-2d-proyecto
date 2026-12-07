extends Control
signal volver

var barra: HBoxContainer
var cuadros_ajuste := 0
var contenido: HBoxContainer

func _ready() -> void:
 EstiloAurelion.fondo(self, "res://recursos/guild.jpg", 0.65)
 barra = HBoxContainer.new()
 add_child(barra)
 var atras := EstiloAurelion.boton("← Ciudad", Vector2(150, 48))
 atras.pressed.connect(func(): volver.emit())
 barra.add_child(atras)
 var title := EstiloAurelion.texto("✦  GREMIO DE AVENTUREROS  ✦", 23, Color("f3d28c"), true)
 title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 barra.add_child(title)
 var espacio := Control.new()
 espacio.custom_minimum_size = Vector2(150, 48)
 barra.add_child(espacio)
 contenido = HBoxContainer.new()
 contenido.add_theme_constant_override("separation", 20)
 add_child(contenido)
 var izquierda := _panel()
 contenido.add_child(izquierda)
 var personaje := VBoxContainer.new()
 izquierda.add_child(personaje)
 personaje.add_child(EstiloAurelion.texto("GRAN MAESTRA", 15, Color("d4b679"), true))
 var imagen := EstiloAurelion.imagen("res://recursos/sprites/npc_odalys_idle.webp", Vector2(300, 300))
 imagen.size_flags_vertical = Control.SIZE_EXPAND_FILL
 personaje.add_child(imagen)
 personaje.add_child(EstiloAurelion.texto("Odalys Verhart", 24, Color("fff1d0"), true))
 var derecha := _panel()
 contenido.add_child(derecha)
 var caja := VBoxContainer.new()
 caja.add_theme_constant_override("separation", 14)
 derecha.add_child(caja)
 var datos: Dictionary = Catalogo.gremio("aventureros")
 caja.add_child(EstiloAurelion.texto("BIENVENIDO AL GREMIO", 15, Color("d4b679")))
 caja.add_child(EstiloAurelion.texto(datos.name, 28, Color("fff1d0")))
 caja.add_child(EstiloAurelion.texto(datos.desc, 18))
 caja.add_child(EstiloAurelion.texto("ACTIVIDADES\n" + datos.tasks, 17, Color("e8d6aa")))
 caja.add_child(EstiloAurelion.texto("NORMAS\n• " + "\n• ".join(datos.rules), 16, Color("cbd8e5")))
 var relleno := Control.new()
 relleno.size_flags_vertical = Control.SIZE_EXPAND_FILL
 caja.add_child(relleno)
 caja.add_child(EstiloAurelion.texto("El tablón de misiones y los ascensos están en desarrollo.", 14, Color("b8c7d8")))
 resized.connect(_programar_ajuste)
 _programar_ajuste()

func _panel() -> PanelContainer:
 var p := PanelContainer.new()
 p.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 p.add_theme_stylebox_override("panel", EstiloAurelion.caja(Color(0.035, 0.055, 0.105, 0.94), Color("b69a61")))
 return p

func _acomodar() -> void:
 if not is_instance_valid(contenido): return
 barra.position = Vector2(34, 22)
 barra.size = Vector2(size.x - 68, 48)
 contenido.position = Vector2(34, 90)
 contenido.size = Vector2(size.x - 68, size.y - 125)

func _programar_ajuste() -> void:
 cuadros_ajuste = 8
 set_process(true)

func _process(_delta: float) -> void:
 if cuadros_ajuste > 0:
  _acomodar()
  cuadros_ajuste -= 1
 else:
  set_process(false)
