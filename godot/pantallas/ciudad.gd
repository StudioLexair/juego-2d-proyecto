extends Control
signal salir
signal equipo
signal gremio

@onready var barra: HBoxContainer = $Barra
@onready var escenario: Control = $Escenario
@onready var destinos: PanelContainer = $PanelDestino
@onready var pie: PanelContainer = $Pie

func _ready() -> void:
 $Barra/Menu.pressed.connect(func(): salir.emit())
 $PanelDestino/VBox/Gremio.pressed.connect(func(): gremio.emit())
 $PanelDestino/VBox/Equipo.pressed.connect(func(): equipo.emit())
 resized.connect(_acomodar)
 call_deferred("_acomodar")

func activar() -> void:
 var heroe: Dictionary = Sesion.elegido()
 if heroe.is_empty(): return
 var miembros = Sesion.miembros()
 for i in range(3):
  var figura: Control = escenario.get_child(i)
  var miembro: Dictionary = miembros[i]
  figura.get_node("Sprite").texture = load("res://recursos/sprites/%s_idle.webp" % miembro.id)
  figura.get_node("Nombre").text = miembro.name.split(" ")[0]
 var aviso := "%s y sus compañeros llegan al Reino Central. Visita de prueba: aún no hay misiones ni combate." % heroe.name
 if not Sesion.error_guardado.is_empty(): aviso += "\n" + Sesion.error_guardado
 $Pie/Texto.text = aviso
 call_deferred("_acomodar")

func _acomodar() -> void:
 if not is_instance_valid(escenario): return
 var w := size.x
 var h := size.y
 var margen := 24.0
 var ancho_panel := clampf(w * 0.28, 320, 370)
 barra.position = Vector2(margen, 18)
 barra.size = Vector2(w - 2 * margen, 44)
 destinos.position = Vector2(w - ancho_panel - margen, 82)
 destinos.size = Vector2(ancho_panel, h - 106)
 escenario.position = Vector2(margen, 82)
 escenario.size = Vector2(w - ancho_panel - 3 * margen, h - 176)
 var tam := minf(escenario.size.x * 0.31, escenario.size.y * 0.67)
 var suelo := escenario.size.y * 0.89
 for i in range(3):
  var figura: Control = escenario.get_child(i)
  figura.size = Vector2(tam, tam + 25)
  figura.position = Vector2(escenario.size.x * (0.25 + i * 0.25) - tam * 0.5, suelo - tam)
  var sprite: TextureRect = figura.get_node("Sprite")
  sprite.position = Vector2.ZERO
  sprite.size = Vector2(tam, tam)
  var sombra: TextureRect = figura.get_node("Sombra")
  sombra.position = Vector2(tam * 0.17, tam * 0.91)
  sombra.size = Vector2(tam * 0.66, tam * 0.12)
  var nombre: Label = figura.get_node("Nombre")
  nombre.position = Vector2(0, tam + 1)
  nombre.size = Vector2(tam, 24)
 pie.position = Vector2(margen, h - 80)
 pie.size = Vector2(escenario.size.x, 56)
