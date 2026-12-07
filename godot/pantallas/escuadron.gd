extends Control
signal volver

var actual := 0
@onready var barra: HBoxContainer = $Barra
var cuadros_ajuste := 0
@onready var contenido: HBoxContainer = $Contenido
@onready var visual: PanelContainer = $Contenido/Visual
@onready var tarjeta: PanelContainer = $Contenido/Tarjeta
@onready var imagen: TextureRect = $Contenido/Visual/VBoxContainer/Imagen
@onready var nombre: Label = $Contenido/Tarjeta/VBoxContainer/Nombre
@onready var subtitulo: Label = $Contenido/Tarjeta/VBoxContainer/Subtitulo
@onready var estadisticas: Label = $Contenido/Tarjeta/VBoxContainer/Estadisticas
@onready var equipo_label: Label = $Contenido/Tarjeta/VBoxContainer/EquipoLabel
@onready var botonera: HBoxContainer = $Contenido/Visual/VBoxContainer/Botonera
var botones: Array[Button] = []

func _ready() -> void:
 $Barra/Button.pressed.connect(func(): volver.emit())
 for i in range(botonera.get_child_count()):
  var b: Button = botonera.get_child(i)
  var eleccion := i
  b.pressed.connect(func(): _elegir(eleccion))
  botones.append(b)
 resized.connect(_programar_ajuste)
 _programar_ajuste()

func activar() -> void:
 if Sesion.elegido().is_empty(): return
 actual = 0
 var miembros = Sesion.miembros()
 for i in range(botones.size()): botones[i].text = miembros[i].name.split(" ")[0]
 _refrescar()
 _programar_ajuste()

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
  if i == actual:
   botones[i].add_theme_stylebox_override("normal", preload("res://recursos/interfaz/botones_v2/interfaz_selected.tres"))
  else:
   botones[i].remove_theme_stylebox_override("normal")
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
