extends Control
signal salir
signal equipo
signal gremio

@onready var barra: HBoxContainer = $Barra
var cuadros_ajuste := 0
@onready var tarjetas: HBoxContainer = $Tarjetas

func _ready() -> void:
 $Barra/Button.pressed.connect(func(): salir.emit())
 $Tarjetas/PanelContainer2/VBoxContainer/Button.pressed.connect(func(): gremio.emit())
 $Tarjetas/PanelContainer2/VBoxContainer/Button2.pressed.connect(func(): equipo.emit())
 resized.connect(_programar_ajuste)
 _programar_ajuste()

func activar() -> void:
 var h: Dictionary = Sesion.elegido()
 if h.is_empty(): return
 var caja = $Tarjetas/PanelContainer/VBoxContainer
 caja.get_node("Label3").text = "%s y sus compañeros llegan al Reino Central tras la Gran Convocatoria." % h.name
 var grupo = caja.get_node("HBoxContainer")
 var miembros = Sesion.miembros()
 for i in range(3):
  var m: Dictionary = miembros[i]
  var columna = grupo.get_child(i)
  columna.get_node("TextureRect").texture = load("res://recursos/retratos/%s.webp" % m.id)
  columna.get_node("Label").text = m.name.split(" ")[0]
 var estado := "La ciudad es una visita de prueba; aún no hay combate ni misiones."
 if not Sesion.error_guardado.is_empty(): estado += "\n" + Sesion.error_guardado
 caja.get_node("Label4").text = estado
 _programar_ajuste()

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
