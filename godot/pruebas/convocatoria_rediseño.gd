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
 var anterior: TextureButton = v.escenario.get_node("Anterior")
 var siguiente: TextureButton = v.escenario.get_node("Siguiente")
 if anterior.texture_normal == null or siguiente.texture_normal == null: fallos.append("Faltan flechas gráficas")
 await pulsar(anterior)
 if v.indice != 12: fallos.append("Anterior no salta del primero al último")
 await pulsar(siguiente)
 if v.indice != 0: fallos.append("Siguiente no salta del último al primero")
 for i in range(13):
  if i > 0: await pulsar(siguiente)
  var fig: Control = v.retratos[i]
  if v.indice != i: fallos.append("Flecha no seleccionó al héroe %d" % i)
  if v.titulo.text != catalogo.heroes[i].name: fallos.append("Ficha incorrecta %d" % i)
  if v.escenario.get_node("Contador").text != "%02d / 13" % (i + 1): fallos.append("Contador incorrecto %d" % i)
  if not fig.get_node("Circulo").visible: fallos.append("Falta círculo %d" % i)
  if fig.get_node("Sprite").texture == null: fallos.append("Falta sprite %d" % i)
  var efecto: Sprite2D = fig.get_node("Efecto")
  var dimensiones := efecto.texture.get_size() / Vector2(efecto.hframes, efecto.vframes) * efecto.scale
  var sprite: Control = fig.get_node("Sprite")
  if efecto.position.x - dimensiones.x * 0.5 < sprite.position.x + sprite.size.x:
   fallos.append("Efecto invade el sprite %d" % i)
  var limite_derecho := fig.position.x + efecto.position.x + dimensiones.x * 0.5
  if limite_derecho > siguiente.position.x: fallos.append("Efecto invade flecha derecha %d: %s > %s; escena %s fig %s efecto %s dim %s" % [i, limite_derecho, siguiente.position.x, v.escenario.size, fig.position, efecto.position, dimensiones])
  if fig.get_global_rect().get_center().x < v.escenario.get_global_rect().get_center().x - 1 or fig.get_global_rect().get_center().x > v.escenario.get_global_rect().get_center().x + 1: fallos.append("Héroe descentrado %d" % i)
  for j in range(13):
   if v.retratos[j].visible != (j == i): fallos.append("Debe verse solamente el héroe seleccionado %d/%d" % [i,j])
  for tab in ["atributos", "habilidad", "historia"]:
   v._pestana(tab)
   await process_frame
   if v.detalle.text.is_empty(): fallos.append("Ficha vacía")
   if v.tarjeta.get_global_rect().end.x > v.size.x + 1 or v.tarjeta.get_global_rect().end.y > v.size.y + 1: fallos.append("Ficha fuera de pantalla")
 # Teclado con foco en el héroe; conservar también la navegación del panel.
 v.retratos[v.indice].get_node("Zona").grab_focus()
 var derecha := InputEventKey.new()
 derecha.keycode = KEY_RIGHT
 derecha.pressed = true
 Input.parse_input_event(derecha)
 await process_frame
 if v.indice != 0: fallos.append("Flecha derecha de teclado no avanza")
 var izquierda := InputEventKey.new()
 izquierda.keycode = KEY_LEFT
 izquierda.pressed = true
 Input.parse_input_event(izquierda)
 await process_frame
 if v.indice != 12: fallos.append("Flecha izquierda de teclado no retrocede")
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
 if fallos.is_empty(): print("OK: guía, carrusel con clic y teclado, 13 héroes, 39 fichas y 25 diálogos.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)

func pulsar(boton: TextureButton) -> void:
 if DisplayServer.get_name() == "headless":
  boton.pressed.emit()
 else:
  var punto: Vector2 = root.get_final_transform() * boton.get_global_rect().get_center()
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
