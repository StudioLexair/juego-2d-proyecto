extends SceneTree
# Grabación opcional para revisar el reposo visual y las pantallas reales.
func _initialize() -> void: call_deferred("grabar")
func grabar() -> void:
 var destino := OS.get_environment("AURELION_CIUDAD_CUADROS")
 if destino.is_empty() or not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Faltan AURELION_CIUDAD_CUADROS y/o AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(5): await process_frame
 p.mostrar_llegada("noel")
 for i in range(5): await process_frame
 var vistas = ["llegada", "ciudad", "gremio"]
 var numero := 0
 for nombre in vistas:
  if nombre == "ciudad": p.iniciar_visita("noel")
  if nombre == "gremio": p.mostrar_gremio()
  for i in range(10): await process_frame
  var vista = p.pantalla
  vista.set_process(false)
  for i in range(24):
   vista._process(0.125)
   await RenderingServer.frame_post_draw
   root.get_texture().get_image().save_png(destino + "/%03d.png" % numero)
   numero += 1
   await process_frame
  vista.set_process(true)
 quit()
