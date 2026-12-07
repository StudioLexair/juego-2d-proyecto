extends Control

const MENU = preload("res://escenas/menu.tscn")
const PROLOGO = preload("res://escenas/prologo.tscn")
const SELECCION = preload("res://escenas/seleccion.tscn")
const LLEGADA = preload("res://escenas/llegada.tscn")
const CIUDAD = preload("res://escenas/ciudad.tscn")
const ESCUADRON = preload("res://escenas/escuadron.tscn")
const GREMIO = preload("res://escenas/gremio.tscn")
var pantalla: Control

func _ready() -> void:
 if not Engine.is_embedded_in_editor() and DisplayServer.get_name() != "headless" and not OS.has_environment("AURELION_PRUEBA_VENTANA"):
  get_window().mode = Window.MODE_FULLSCREEN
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
 p.connect("continuar", continuar_visita)

func mostrar_prologo() -> void:
 var p := _cambiar(PROLOGO)
 p.connect("terminado", mostrar_seleccion)
 p.connect("volver", mostrar_menu)

func mostrar_seleccion() -> void:
 var p := _cambiar(SELECCION)
 p.connect("volver", mostrar_menu)
 p.connect("historia", mostrar_prologo)
 p.connect("elegido", mostrar_llegada)

func mostrar_llegada(id: String) -> void:
 var p := _cambiar(LLEGADA)
 p.connect("volver", mostrar_seleccion)
 p.connect("entrar", iniciar_visita)
 p.call("presentar", id)

func _unhandled_input(event: InputEvent) -> void:
 if event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_F11:
  if not Engine.is_embedded_in_editor():
   var ventana := get_window()
   ventana.mode = Window.MODE_WINDOWED if ventana.mode in [Window.MODE_FULLSCREEN, Window.MODE_EXCLUSIVE_FULLSCREEN] else Window.MODE_FULLSCREEN
  get_viewport().set_input_as_handled()

func iniciar_visita(id: String) -> void:
 if Sesion.iniciar(id): mostrar_ciudad()

func continuar_visita() -> void:
 if Sesion.cargar(): mostrar_ciudad()

func mostrar_ciudad() -> void:
 if Sesion.elegido().is_empty():
  mostrar_seleccion()
  return
 var p := _cambiar(CIUDAD)
 p.connect("salir", mostrar_menu)
 p.connect("equipo", mostrar_escuadron)
 p.connect("gremio", mostrar_gremio)

func mostrar_escuadron() -> void:
 var p := _cambiar(ESCUADRON)
 p.connect("volver", mostrar_ciudad)

func mostrar_gremio() -> void:
 var p := _cambiar(GREMIO)
 p.connect("volver", mostrar_ciudad)
