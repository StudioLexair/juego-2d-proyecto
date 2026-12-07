extends Control

# La barra informa del progreso real de carga de la escena y sus dependencias.
# La inicialización de los autoloads y la preparación del editor suceden antes.
const DESTINO := "res://escenas/principal.tscn"
var ruta := DESTINO
var en_curso := false
@onready var progreso: ProgressBar = $Contenido/Progreso
@onready var estado: Label = $Contenido/Estado
@onready var reintentar: Button = $Contenido/Reintentar

func _ready() -> void:
 if not Engine.is_embedded_in_editor() and DisplayServer.get_name() != "headless" and not OS.has_environment("AURELION_PRUEBA_VENTANA"):
  get_window().mode = Window.MODE_FULLSCREEN
 reintentar.pressed.connect(func(): iniciar_carga(DESTINO))
 # Permitir al motor mostrar primero la pantalla, sin temporizadores falsos.
 await get_tree().process_frame
 iniciar_carga(DESTINO)

func iniciar_carga(destino: String) -> void:
 ruta = destino
 progreso.value = 0
 estado.text = "Preparando el mundo…  0 %"
 reintentar.visible = false
 var error := ResourceLoader.load_threaded_request(ruta, "PackedScene", false, ResourceLoader.CACHE_MODE_REUSE)
 if error != OK:
  _fallo("No se pudo iniciar la carga (error %s)." % error)
  return
 en_curso = true

func _process(_delta: float) -> void:
 if not en_curso: return
 var avance: Array = []
 var resultado := ResourceLoader.load_threaded_get_status(ruta, avance)
 if not avance.is_empty():
  progreso.value = clampf(float(avance[0]) * 100.0, 0.0, 100.0)
  estado.text = "Preparando el mundo…  %d %%" % int(progreso.value)
 match resultado:
  ResourceLoader.THREAD_LOAD_IN_PROGRESS:
   pass
  ResourceLoader.THREAD_LOAD_LOADED:
   en_curso = false
   var escena := ResourceLoader.load_threaded_get(ruta) as PackedScene
   if escena == null:
    _fallo("No se pudo abrir la escena principal.")
    return
   progreso.value = 100
   estado.text = "Mundo preparado."
   var error := get_tree().change_scene_to_packed(escena)
   if error != OK: _fallo("No se pudo entrar al menú (error %s)." % error)
  ResourceLoader.THREAD_LOAD_FAILED, ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
   _fallo("No se pudo cargar el juego. Comprueba los archivos e inténtalo de nuevo.")

func _fallo(mensaje: String) -> void:
 en_curso = false
 estado.text = mensaje
 reintentar.visible = true
