extends SceneTree

func _initialize() -> void:
 call_deferred("_probar")

func _probar() -> void:
 if ProjectSettings.get_setting("application/run/main_scene") != "res://escenas/carga.tscn":
  printerr("FALLO: la pantalla de carga no es la escena de arranque")
  quit(1)
  return
 var carga = load("res://escenas/carga.tscn").instantiate()
 root.add_child(carga)
 current_scene = carga
 await process_frame
 if carga.ruta != "res://escenas/principal.tscn":
  printerr("FALLO: destino incorrecto")
  quit(1)
  return
 var captura := OS.get_environment("AURELION_CAPTURA_CARGA")
 if not captura.is_empty():
  await RenderingServer.frame_post_draw
  if is_instance_valid(carga): root.get_texture().get_image().save_png(captura)
 var limite := Time.get_ticks_msec() + 30000
 while Time.get_ticks_msec() < limite:
  await process_frame
  if current_scene != null and current_scene.name == "Principal":
   if not current_scene.get_node("Menu").visible:
    printerr("FALLO: el menú no se mostró")
    quit(1)
    return
   print("OK: pantalla de carga real y transición a menú principal.")
   quit(0)
   return
  if is_instance_valid(carga) and carga.reintentar.visible:
   printerr("FALLO: " + carga.estado.text)
   quit(1)
   return
 printerr("FALLO: tiempo de carga agotado")
 quit(1)
