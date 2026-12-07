extends Control
signal volver
signal entrar(id: String)

var heroe: Dictionary = {}
var paso := 0
var detalles := false
var tiempo_idle := 0.0
@onready var encabezado: HBoxContainer = $Encabezado
@onready var escenario: PanelContainer = $Escenario
@onready var tarjeta: PanelContainer = $Tarjeta
@onready var imagen = $Escenario/VBoxContainer/Vitrina/Imagen
@onready var marca: Label = $Escenario/VBoxContainer/Marca
@onready var etiqueta: Label = $Tarjeta/VBoxContainer/Etiqueta
@onready var nombre: Label = $Tarjeta/VBoxContainer/Nombre
@onready var linea: Label = $Tarjeta/VBoxContainer/Linea
@onready var info: Label = $Tarjeta/VBoxContainer/Info
@onready var ver_mas: Button = $Tarjeta/VBoxContainer/VerMas
@onready var anterior: Button = $Tarjeta/VBoxContainer/HBoxContainer/Anterior
@onready var siguiente: Button = $Tarjeta/VBoxContainer/HBoxContainer/Siguiente

func _ready() -> void:
 $Encabezado/Button.pressed.connect(func(): volver.emit())
 ver_mas.pressed.connect(func(): detalles = not detalles; _refrescar())
 anterior.pressed.connect(func(): paso = maxi(0, paso - 1); detalles = false; _refrescar())
 siguiente.pressed.connect(_avanzar)
 resized.connect(_acomodar)
 call_deferred("_acomodar")

func presentar(id: String) -> void:
 paso = 0
 detalles = false
 heroe = Catalogo.heroe(id)
 if heroe.is_empty():
  volver.emit()
  return
 _refrescar()

func _acomodar() -> void:
 if not is_instance_valid(tarjeta): return
 var m := 34.0
 encabezado.position = Vector2(m, 22)
 encabezado.size = Vector2(size.x - 2 * m, 48)
 var ancho := (size.x - 3 * m) / 2.0
 var alto := maxf(470.0, size.y - 140.0)
 escenario.position = Vector2(m, 90)
 escenario.size = Vector2(ancho, alto)
 tarjeta.position = Vector2(2 * m + ancho, 90)
 tarjeta.size = Vector2(ancho, alto)

func _avanzar() -> void:
 if paso >= 3:
  entrar.emit(heroe.id)
  return
 paso += 1
 detalles = false
 _refrescar()

func _refrescar() -> void:
 if heroe.is_empty(): return
 var con_companero := paso == 1 or paso == 2
 imagen.visible = true
 marca.visible = true
 marca.text = "TU COMPAÑERO" if con_companero else "TU HÉROE"
 if not con_companero: imagen.texture = load("res://recursos/sprites/%s_idle.webp" % heroe.id)
 ver_mas.visible = con_companero
 info.text = ""
 anterior.disabled = paso == 0
 siguiente.text = "Entrar en la ciudad" if paso == 3 else "Continuar →"
 if paso == 0:
  etiqueta.text = "NARRADOR   ·   1 / 3"
  nombre.text = "El comienzo de tu viaje"
  linea.text = "En el Gran Salón, %s encuentra a quienes caminarán a su lado. Dos nuevos aliados están a punto de presentarse." % heroe.name
 elif con_companero:
  var c: Dictionary = heroe.companions[paso - 1]
  etiqueta.text = "TU COMPAÑERO   ·   %d / 3" % [paso + 1]
  nombre.text = c.name
  linea.text = c.quote
  imagen.texture = load("res://recursos/sprites/%s_idle.webp" % c.id)
  ver_mas.text = "− Ocultar información" if detalles else "+ Conocer más"
  if detalles: info.text = "%s · %d años · %s\n\n%s" % [c.trinityRole, int(c.age), c.roleTitle, c.bio]
 else:
  etiqueta.text = "MIGRACIÓN EN CURSO"
  nombre.text = "Un nuevo comienzo"
  linea.text = "Ya has conocido a tus compañeros. Ahora puedes visitar la ciudad y consultar a tu escuadrón."
  info.text = "Vista de prueba: las misiones y el combate aún se están trasladando a Godot."

 call_deferred("_acomodar")

func _process(delta: float) -> void:
 if not is_visible_in_tree() or not imagen.visible: return
 tiempo_idle += delta
 MovimientoIdle.aplicar(imagen, tiempo_idle)
