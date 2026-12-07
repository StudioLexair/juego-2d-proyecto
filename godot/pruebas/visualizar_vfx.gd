extends SceneTree
# Grabación opcional para revisar todos los efectos en la escena real.
func _initialize() -> void:
 call_deferred("grabar")
func grabar() -> void:
 var destino := OS.get_environment("AURELION_VFX_CUADROS")
 if destino.is_empty():
  printerr("Falta AURELION_VFX_CUADROS")
  quit(2)
  return
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 for i in range(5): await process_frame
 principal.mostrar_seleccion()
 for i in range(5): await process_frame
 var vista = principal.pantalla
 vista._cerrar_guia()
 for i in range(13):
  vista._seleccionar(i)
  var efecto = vista.retratos[i].get_node("Efecto")
  efecto.set_process(false)
  for j in range(8):
   efecto._process(0.125)
   vista._process(0.125)
   await RenderingServer.frame_post_draw
   root.get_texture().get_image().save_png(destino + "/%03d.png" % (i * 8 + j))
   await process_frame
  efecto.set_process(true)
 quit()
