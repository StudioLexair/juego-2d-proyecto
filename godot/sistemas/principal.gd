extends Control

const MENU = preload("res://escenas/menu.tscn")
const PROLOGO = preload("res://escenas/prologo.tscn")
const SELECCION = preload("res://escenas/seleccion.tscn")
var pantalla: Control

func _ready() -> void:
 if not Catalogo.errores.is_empty():
  var aviso := Label.new()
  aviso.text = "No se puede abrir la prueba: faltan recursos.\n" + "\n".join(Catalogo.errores)
  aviso.position = Vector2(40, 40)
  aviso.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
  aviso.size = Vector2(1200, 650)
  add_child(aviso)
  return
 mostrar_menu()

func _cambiar(escena: PackedScene) -> Control:
 if is_instance_valid(pantalla):
  remove_child(pantalla)
  pantalla.queue_free()
 pantalla = escena.instantiate()
 add_child(pantalla)
 pantalla.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 return pantalla

func mostrar_menu() -> void:
 var p := _cambiar(MENU)
 p.connect("historia", mostrar_prologo)
 p.connect("seleccion", mostrar_seleccion)

func mostrar_prologo() -> void:
 var p := _cambiar(PROLOGO)
 p.connect("terminado", mostrar_seleccion)
 p.connect("volver", mostrar_menu)

func mostrar_seleccion() -> void:
 var p := _cambiar(SELECCION)
 p.connect("volver", mostrar_menu)
 p.connect("historia", mostrar_prologo)
