extends Control
signal salir
signal equipo
signal gremio
signal mercado
signal entrenamiento
signal encuentro
signal archivo

var tiempo_idle := 0.0

@onready var barra: HBoxContainer = $Barra
@onready var escenario: Control = $Escenario
@onready var destinos: PanelContainer = $PanelDestino
@onready var pie: PanelContainer = $Pie

func _ready() -> void:
 $Barra/Menu.pressed.connect(func(): salir.emit())
 $Barra/Archivo.pressed.connect(func(): archivo.emit())
 $PanelDestino/VBox/Gremio.pressed.connect(func(): gremio.emit())
 $PanelDestino/VBox/Equipo.pressed.connect(func(): equipo.emit())
 $PanelDestino/VBox/Mercado.pressed.connect(func(): mercado.emit())
 $PanelDestino/VBox/Entrenamiento.pressed.connect(func(): entrenamiento.emit())
 $PanelDestino/VBox/Encuentro.pressed.connect(func(): encuentro.emit())
 $PanelDestino/VBox/Posada.pressed.connect(_descansar)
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
 $PanelDestino/VBox/Posada.text = "✦  Posada · %s" % EconomiaAurelion.dinero(Sesion.precio_descanso())
 var aviso := "%s y sus compañeros llegan al Reino Central. Encuentros, misiones y ascensos disponibles." % heroe.name
 if not Sesion.error_guardado.is_empty(): aviso += "\n" + Sesion.error_guardado
 $Pie/Texto.text = aviso
 call_deferred("_acomodar")

func _descansar() -> void:
 var resultado := Sesion.descansar_posada()
 $Pie/Texto.text = resultado.mensaje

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
 # Formación en profundidad, sin fila: personaje principal delante y
 # compañeros a diferentes distancias. No altera sus imágenes originales.
 var base := minf(escenario.size.x * 0.225, escenario.size.y * 0.39)
 var centros := [0.31, 0.54, 0.77]
 var suelos := [0.97, 0.76, 0.90]
 var tamanos := [1.0, 0.78, 0.88]
 for i in range(3):
  var figura: Control = escenario.get_child(i)
  var tam: float = base * float(tamanos[i])
  figura.size = Vector2(tam, tam + 24)
  figura.position = Vector2(escenario.size.x * centros[i] - tam * 0.5, escenario.size.y * suelos[i] - tam)
  var sprite: Control = figura.get_node("Sprite")
  sprite.position = Vector2.ZERO
  sprite.size = Vector2(tam, tam)
  sprite.pivot_offset = Vector2(tam * 0.5, tam * 0.96)
  var sombra: TextureRect = figura.get_node("Sombra")
  sombra.position = Vector2(tam * 0.17, tam * 0.91)
  sombra.size = Vector2(tam * 0.66, tam * 0.12)
  var nombre: Label = figura.get_node("Nombre")
  nombre.position = Vector2(0, tam + 1)
  nombre.size = Vector2(tam, 22)
 pie.position = Vector2(margen, h - 80)
 pie.size = Vector2(escenario.size.x, 56)

func _process(delta: float) -> void:
 if not is_visible_in_tree(): return
 tiempo_idle += delta
 for i in range(3):
  var vista: Control = escenario.get_child(i).get_node("Sprite")
  MovimientoIdle.aplicar(vista, tiempo_idle, i * 1.6)
