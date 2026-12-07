extends Control
signal volver

var actual := 0
var barra: HBoxContainer
var cuadros_ajuste := 0
var contenido: HBoxContainer
var visual: PanelContainer
var tarjeta: PanelContainer
var imagen: TextureRect
var nombre: Label
var subtitulo: Label
var estadisticas: Label
var equipo_label: Label
var botonera: HBoxContainer
var botones: Array[Button] = []

func _ready() -> void:
 EstiloAurelion.fondo(self, "res://recursos/town.jpg", 0.73)
 barra = HBoxContainer.new()
 add_child(barra)
 var atras := EstiloAurelion.boton("← Ciudad", Vector2(150, 48))
 atras.pressed.connect(func(): volver.emit())
 barra.add_child(atras)
 var title := EstiloAurelion.texto("✦  TU ESCUADRÓN  ✦", 23, Color("f3d28c"), true)
 title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 barra.add_child(title)
 var space := Control.new()
 space.custom_minimum_size = Vector2(150, 48)
 barra.add_child(space)
 contenido = HBoxContainer.new()
 contenido.add_theme_constant_override("separation", 20)
 add_child(contenido)
 visual = _panel()
 contenido.add_child(visual)
 var left := VBoxContainer.new()
 left.add_theme_constant_override("separation", 6)
 visual.add_child(left)
 left.add_child(EstiloAurelion.texto("COMPAÑEROS DE VIAJE", 15, Color("d4b679"), true))
 imagen = EstiloAurelion.imagen("res://recursos/sprites/ren_idle.webp", Vector2(320, 300))
 imagen.size_flags_vertical = Control.SIZE_EXPAND_FILL
 left.add_child(imagen)
 botonera = HBoxContainer.new()
 botonera.add_theme_constant_override("separation", 6)
 left.add_child(botonera)
 for i in range(Sesion.miembros().size()):
  var miembro: Dictionary = Sesion.miembros()[i]
  var b := EstiloAurelion.boton(miembro.name.split(" ")[0], Vector2(120, 44))
  b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
  var eleccion := i
  b.pressed.connect(func(): _elegir(eleccion))
  botones.append(b)
  botonera.add_child(b)
 tarjeta = _panel()
 contenido.add_child(tarjeta)
 var right := VBoxContainer.new()
 right.add_theme_constant_override("separation", 14)
 tarjeta.add_child(right)
 right.add_child(EstiloAurelion.texto("MIEMBRO SELECCIONADO", 15, Color("d4b679")))
 nombre = EstiloAurelion.texto("", 30, Color("fff1d0"))
 right.add_child(nombre)
 subtitulo = EstiloAurelion.texto("", 17, Color("bdcede"))
 right.add_child(subtitulo)
 estadisticas = EstiloAurelion.texto("", 20)
 right.add_child(estadisticas)
 equipo_label = EstiloAurelion.texto("", 17, Color("e6d5ac"))
 equipo_label.size_flags_vertical = Control.SIZE_EXPAND_FILL
 right.add_child(equipo_label)
 right.add_child(EstiloAurelion.texto("Atributos iniciales según la clase, el equipo y el gremio patrocinador. El equipo y los objetos aún no se pueden modificar.", 14, Color("aebed0")))
 resized.connect(_programar_ajuste)
 _programar_ajuste()
 _refrescar()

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

func _elegir(i: int) -> void:
 actual = i
 _refrescar()

func _refrescar() -> void:
 var miembro: Dictionary = Sesion.miembros()[actual]
 var clase: Dictionary = Catalogo.clases[miembro.cls]
 var stats: Dictionary = Sesion.atributos(miembro)
 var h: Dictionary = Sesion.elegido()
 imagen.texture = load("res://recursos/sprites/%s_idle.webp" % miembro.id)
 nombre.text = miembro.name
 subtitulo.text = "%s · Nivel 1\n%s" % [clase.name, miembro.get("roleTitle", h.title if miembro.id == h.id else "")]
 estadisticas.text = "SALUD  %d    MANÁ  %d\n\nATAQUE  %d    DEFENSA  %d\nMAGIA  %d       VELOCIDAD  %d" % [stats.hp, stats.mp, stats.atk, stats.def, stats.mag, stats.spd]
 if miembro.id == h.id:
  equipo_label.text = "ARMA DIVINA\n%s\n\nArmadura de Madera · Amuleto de Madera" % h.divineWeapon.name
 else:
  var armamento: Dictionary = Catalogo.equipo["w_%s_0" % clase.weapon]
  equipo_label.text = "EQUIPO INICIAL\n%s\nArmadura de Madera" % armamento.name
 for i in range(botones.size()):
  botones[i].add_theme_stylebox_override("normal", EstiloAurelion.caja(Color("263c52") if i == actual else Color("132139"), Color("f1d38f") if i == actual else Color("846f4d")))
 call_deferred("_acomodar")

func _programar_ajuste() -> void:
 cuadros_ajuste = 8
 set_process(true)

func _process(_delta: float) -> void:
 if cuadros_ajuste > 0:
  _acomodar()
  cuadros_ajuste -= 1
 else:
  set_process(false)
