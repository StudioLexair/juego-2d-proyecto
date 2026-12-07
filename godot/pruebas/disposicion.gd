extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 call_deferred("probar")
func probar() -> void:
 var catalogo = root.get_node("Catalogo")
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for j in range(3): await process_frame
 p.mostrar_seleccion()
 for j in range(3): await process_frame
 var v = p.pantalla
 if not v.get_node("Guia").visible: fallos.append("La guía no aparece antes de elegir")
 var ruta := OS.get_environment("AURELION_CAPTURA_GUIA")
 if not ruta.is_empty():
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta)
 v.get_node("Guia/Dialogo/VBox/Continuar").pressed.emit()
 if v.get_node("Guia").visible: fallos.append("La guía no se cierra")
 if not ruta.is_empty():
  for j in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta.get_basename() + "_seleccion.png")
 for i in range(13):
  var fig: Control = v.retratos[i]
  var zona: Button = fig.get_node("Zona")
  if DisplayServer.get_name() == "headless":
   zona.pressed.emit() # El backend sin ventana no procesa clics de puntero.
  else:
   # Eventos reales de puntero, no solo la señal: detecta bloqueos por otros controles.
   var punto: Vector2 = zona.get_global_rect().get_center()
   var movimiento := InputEventMouseMotion.new()
   movimiento.position = punto
   movimiento.global_position = punto
   Input.parse_input_event(movimiento)
   var clic := InputEventMouseButton.new()
   clic.position = punto
   clic.global_position = punto
   clic.button_index = MOUSE_BUTTON_LEFT
   clic.pressed = true
   Input.parse_input_event(clic)
   var soltar := InputEventMouseButton.new()
   soltar.position = punto
   soltar.global_position = punto
   soltar.button_index = MOUSE_BUTTON_LEFT
   soltar.pressed = false
   Input.parse_input_event(soltar)
   await process_frame
  if v.indice != i: fallos.append("Zona equivocada %d" % i)
  if not fig.get_node("Circulo").visible: fallos.append("Falta círculo %d" % i)
  if fig.get_node("Sprite").texture == null: fallos.append("Falta sprite %d" % i)
  for j in range(13):
   if j != i and v.retratos[j].get_node("Circulo").visible: fallos.append("Círculo duplicado")
  for tab in ["atributos", "habilidad", "historia"]:
   v._pestana(tab)
   await process_frame
   if v.detalle.text.is_empty(): fallos.append("Ficha vacía")
   if v.tarjeta.get_global_rect().end.x > v.size.x + 1 or v.tarjeta.get_global_rect().end.y > v.size.y + 1: fallos.append("Ficha fuera de pantalla")
 p.mostrar_prologo()
 await process_frame
 v = p.pantalla
 for i in range(catalogo.prologo.size()):
  v.indice = i
  v._refrescar()
  for j in range(2): await process_frame
  if v.texto.get_global_rect().end.y > v.panel.get_global_rect().end.y - 35: fallos.append("Texto del prólogo desbordado %d" % i)
  var es_heroe := false
  for h in catalogo.heroes:
   if h.name == catalogo.prologo[i].speaker: es_heroe = true
  if catalogo.prologo[i].speaker in ["Gran Maestra Odalys Verhart", "Archimaga Ysolde Varn"]: es_heroe = true
  if es_heroe != v.get_node("Rostro").visible: fallos.append("Rostro incorrecto %d" % i)
  if i == 3 and not ruta.is_empty():
   await RenderingServer.frame_post_draw
   root.get_texture().get_image().save_png(ruta.get_basename() + "_dialogo.png")
 if fallos.is_empty(): print("OK: guía, 13 zonas y círculos, 39 fichas y 25 diálogos.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
