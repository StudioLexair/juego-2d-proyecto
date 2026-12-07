extends Control
signal volver

@onready var barra: HBoxContainer = $Barra
var cuadros_ajuste := 0
@onready var contenido: HBoxContainer = $Contenido

func _ready() -> void:
 $Barra/Button.pressed.connect(func(): volver.emit())
 resized.connect(_programar_ajuste)
 _programar_ajuste()

func activar() -> void:
 var caja = $Contenido/PanelContainer2/VBoxContainer
 var datos: Dictionary = Catalogo.gremio("aventureros")
 caja.get_node("Label2").text = datos.name
 caja.get_node("Label3").text = datos.desc
 caja.get_node("Label4").text = "ACTIVIDADES\n" + datos.tasks
 caja.get_node("Label5").text = "NORMAS\n• " + "\n• ".join(datos.rules)
 _programar_ajuste()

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
