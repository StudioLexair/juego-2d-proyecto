extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("La prueba necesita AURELION_PRUEBA_GUARDADO para proteger el archivo real.")
  quit(2)
  return
 call_deferred("_probar")
func comprobar(condicion: bool, texto: String) -> void:
 if not condicion: fallos.append(texto)
func _guardar_texto(texto: String) -> void:
 var archivo := FileAccess.open("user://prueba_visita_test.json", FileAccess.WRITE)
 archivo.store_string(texto)
 archivo.close()
func _probar() -> void:
 var sesion = root.get_node("Sesion")
 var ruta := ProjectSettings.globalize_path("user://prueba_visita_test.json")
 if FileAccess.file_exists(ruta): DirAccess.remove_absolute(ruta)
 comprobar(not sesion.cargar(), "Un archivo ausente no debe cargarse")
 comprobar(not sesion.iniciar("id_inexistente"), "No debe aceptarse un héroe inexistente")
 comprobar(not FileAccess.file_exists(ruta), "Una elección inválida no debe guardar")
 comprobar(sesion.iniciar("mei"), "No se guardó el héroe")
 comprobar(sesion.error_guardado.is_empty(), "Error al escribir: " + sesion.error_guardado)
 sesion.heroe_id = ""
 comprobar(sesion.cargar() and sesion.heroe_id == "mei", "No se restauró la elección")
 _guardar_texto("{esto no es JSON")
 comprobar(not sesion.cargar(), "Debe rechazarse JSON dañado")
 _guardar_texto('{"version":99,"heroe_id":"mei"}')
 comprobar(not sesion.cargar(), "Debe rechazarse una versión desconocida")
 _guardar_texto('{"version":1,"heroe_id":"falso"}')
 comprobar(not sesion.cargar(), "Debe rechazarse un héroe no registrado")
 DirAccess.remove_absolute(ruta)
 if fallos.is_empty(): print("OK: guardado de elección, restauración y rechazo de datos dañados.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
