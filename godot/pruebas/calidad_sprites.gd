extends SceneTree
var errores: Array[String] = []
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 for n in range(4): await process_frame
 principal.mostrar_seleccion()
 for n in range(4): await process_frame
 var seleccion = principal.pantalla
 seleccion._cerrar_guia()
 for i in range(13):
  var vista = seleccion.retratos[i].get_node("Sprite")
  var nodo: Sprite2D = vista.get_node("PersonajeBase/Sprite2D")
  if nodo.texture_filter != CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS: errores.append("Filtro incorrecto %d" % i)
  if nodo.material == null: errores.append("Material de reducción ausente %d" % i)
  if nodo.texture == null or not nodo.texture.get_image().has_mipmaps(): errores.append("Sin mipmaps %d" % i)
  seleccion._iluminar(i, true)
  if vista.modulate.r > 1.0 or vista.modulate.g > 1.0 or vista.modulate.b > 1.0: errores.append("Brillo recortado %d" % i)
  seleccion._iluminar(i, false)
  if vista.modulate != Color.WHITE: errores.append("Color original no recuperado %d" % i)
 seleccion._seleccionar(7)
 seleccion._iluminar(7, true)
 var captura := OS.get_environment("AURELION_CAPTURA_CALIDAD")
 if not captura.is_empty():
  for n in range(5): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(captura)
  print("Ventana %s, viewport %s, caja %s, imagen original %s" % [root.size, root.get_visible_rect().size, seleccion.retratos[7].get_node("Sprite").size, seleccion.retratos[7].get_node("Sprite").texture.get_size()])
 principal.queue_free()
 await process_frame
 if errores.is_empty(): print("OK: 13 originales con mipmaps, filtrado de reducción, hover sin saturar y color recuperable.")
 else:
  for error in errores: printerr("FALLO: ", error)
 quit(0 if errores.is_empty() else 1)
