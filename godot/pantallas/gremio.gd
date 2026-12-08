extends Control
signal volver
signal tablon
signal ascenso

@onready var barra: HBoxContainer = $Barra
@onready var contenido: HBoxContainer = $Contenido
@onready var imagen: Control = $Contenido/PanelContainer/VBoxContainer/Vitrina/TextureRect
@onready var caja: VBoxContainer = $Contenido/PanelContainer2/VBoxContainer
@onready var descripcion: Label = $Contenido/PanelContainer2/VBoxContainer/Scroll/Texto/Descripcion
@onready var detalles: Label = $Contenido/PanelContainer2/VBoxContainer/Scroll/Texto/Detalles
var cuadros_ajuste := 0
var tiempo_idle := 0.0
var pestana := "Resumen"
var datos: Dictionary = {}

func _ready() -> void:
 $Barra/Button.pressed.connect(func(): volver.emit())
 $Contenido/PanelContainer2/VBoxContainer/Tablon.pressed.connect(func(): tablon.emit())
 $Contenido/PanelContainer2/VBoxContainer/Ascenso.pressed.connect(func(): ascenso.emit())
 for nombre in ["Resumen", "Personas", "Sucursales"]:
  var boton: Button = caja.get_node("Pestanas/" + nombre)
  boton.pressed.connect(func(): _cambiar_pestana(nombre))
 resized.connect(_programar_ajuste)
 _programar_ajuste()

func activar() -> void:
 datos = Catalogo.gremio("aventureros")
 caja.get_node("Label2").text = datos.name
 _cambiar_pestana("Resumen")
 _programar_ajuste()

func _cambiar_pestana(nombre: String) -> void:
 if datos.is_empty(): return
 pestana = nombre
 for clave in ["Resumen", "Personas", "Sucursales"]:
  var boton: Button = caja.get_node("Pestanas/" + clave)
  if clave == pestana: boton.add_theme_stylebox_override("normal", preload("res://recursos/interfaz/botones_v2/interfaz_selected.tres"))
  else: boton.remove_theme_stylebox_override("normal")
 caja.get_node("Scroll").scroll_vertical = 0
 match pestana:
  "Resumen":
   descripcion.text = datos.desc
   detalles.text = "ACTIVIDADES\n" + datos.tasks + "\n\nNORMAS\n• " + "\n• ".join(datos.rules)
  "Personas":
   descripcion.text = "MIEMBROS CONOCIDOS"
   var lineas: Array[String] = []
   for persona in datos.members:
    lineas.append("%s  ·  %s\n%s" % [persona.name, persona.role, persona.trait])
   detalles.text = "\n\n".join(lineas)
  "Sucursales":
   descripcion.text = "SEDES Y SUCURSALES CONOCIDAS"
   var sedes: Array[String] = []
   for id in datos.branches:
    var nombre_region: String = str(id).capitalize()
    for region in Catalogo.regiones:
     if region.id == id:
      nombre_region = region.name
      break
    sedes.append("• " + nombre_region)
   detalles.text = "\n".join(sedes)

func _acomodar() -> void:
 if not is_instance_valid(contenido): return
 barra.position = Vector2(34, 22)
 barra.size = Vector2(size.x - 68, 48)
 contenido.position = Vector2(34, 90)
 contenido.size = Vector2(size.x - 68, size.y - 125)
 var lado := clampf(minf(contenido.size.x * 0.22, contenido.size.y * 0.48), 160.0, 255.0)
 $Contenido/PanelContainer/VBoxContainer/Vitrina.custom_minimum_size = Vector2.ONE * lado

func _programar_ajuste() -> void:
 cuadros_ajuste = 8

func _process(delta: float) -> void:
 if not is_visible_in_tree(): return
 if cuadros_ajuste > 0:
  _acomodar()
  cuadros_ajuste -= 1
 tiempo_idle += delta
 MovimientoIdle.aplicar(imagen, tiempo_idle, 0.5)
