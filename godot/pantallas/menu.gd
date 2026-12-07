extends Control
signal historia
signal seleccion
signal continuar
var continuar_btn: Button

func _ready() -> void:
 EstiloAurelion.fondo(self, "res://recursos/title.jpg", 0.61)
 var columna := VBoxContainer.new()
 columna.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
 columna.offset_left = -320
 columna.offset_right = 320
 columna.offset_top = -290
 columna.offset_bottom = 300
 columna.alignment = BoxContainer.ALIGNMENT_CENTER
 columna.add_theme_constant_override("separation", 16)
 add_child(columna)
 var logo := EstiloAurelion.imagen("res://recursos/logo.webp", Vector2(110, 110))
 columna.add_child(logo)
 columna.add_child(EstiloAurelion.texto("✦ XIII ESTRELLAS ✦", 17, Color("e6c684"), true))
 columna.add_child(EstiloAurelion.texto("AURELION", 64, Color("f3d496"), true))
 columna.add_child(EstiloAurelion.texto("Las Trece Estrellas", 25, Color("f8edda"), true))
 var linea := EstiloAurelion.texto("La historia de trece amigos entre dos mundos.", 17, Color("bac8d8"), true)
 columna.add_child(linea)
 if Sesion.cargar():
  continuar_btn = EstiloAurelion.boton("Continuar visita", Vector2(270, 46))
  continuar_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
  continuar_btn.pressed.connect(func(): continuar.emit())
  columna.add_child(continuar_btn)
 var historia_btn := EstiloAurelion.boton("Comenzar la historia", Vector2(270, 50))
 historia_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
 historia_btn.pressed.connect(func(): historia.emit())
 columna.add_child(historia_btn)
 var elegir := EstiloAurelion.boton("Ver los héroes", Vector2(270, 46))
 elegir.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
 elegir.pressed.connect(func(): seleccion.emit())
 columna.add_child(elegir)
 columna.add_child(EstiloAurelion.texto("VERSIÓN DE PRUEBA EN GODOT · MIGRACIÓN EN CURSO", 12, Color("a9b5c5"), true))
