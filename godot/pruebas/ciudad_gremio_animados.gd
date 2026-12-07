extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Se requiere AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(5): await process_frame
 p.mostrar_llegada("noel")
 for i in range(5): await process_frame
 var llegada = p.pantalla
 if not llegada.imagen.visible or llegada.imagen.texture.resource_path != "res://recursos/sprites/noel_idle.webp": fallos.append("Falta el héroe en la presentación")
 var escala_llegada: Vector2 = llegada.imagen.scale
 llegada._process(0.4)
 if llegada.imagen.scale.is_equal_approx(escala_llegada): fallos.append("La llegada no respira")
 await guardar("llegada")
 llegada._avanzar()
 var primero: Dictionary = llegada.heroe.companions[0]
 if not llegada.imagen.visible or not llegada.imagen.texture.resource_path.ends_with(primero.id + "_idle.webp"): fallos.append("No aparece primer compañero")
 await guardar("companero")
 llegada._avanzar()
 var segundo: Dictionary = llegada.heroe.companions[1]
 if not llegada.imagen.texture.resource_path.ends_with(segundo.id + "_idle.webp"): fallos.append("No aparece segundo compañero")
 p.iniciar_visita("noel")
 for i in range(8): await process_frame
 var ciudad = p.pantalla
 var suelos: Array[float] = []
 for i in range(3):
  var figura: Control = ciudad.escenario.get_child(i)
  var sprite: Control = figura.get_node("Sprite")
  suelos.append(figura.position.y + sprite.size.y)
  if sprite.size.x > minf(ciudad.escenario.size.x * 0.23, ciudad.escenario.size.y * 0.40) + 0.1: fallos.append("Sprite demasiado grande %d" % i)
  if figura.get_global_rect().end.y > ciudad.pie.get_global_rect().position.y: fallos.append("Nombre o sprite pisan pie %d" % i)
  if figura.get_global_rect().end.x > ciudad.destinos.get_global_rect().position.x: fallos.append("Sprite invade destinos %d" % i)
 var antes: Vector2 = ciudad.escenario.get_child(0).get_node("Sprite").scale
 ciudad._process(0.42)
 if ciudad.escenario.get_child(0).get_node("Sprite").scale.is_equal_approx(antes): fallos.append("La ciudad no respira")
 if absf(suelos[0] - suelos[1]) < 15.0 or absf(suelos[1] - suelos[2]) < 15.0: fallos.append("Los tres forman una fila")
 await guardar("ciudad")
 ciudad.gremio.emit()
 for i in range(10): await process_frame
 var g = p.pantalla
 var estado: Vector2 = g.imagen.scale
 g._process(0.39)
 if g.imagen.scale.is_equal_approx(estado): fallos.append("Odalys no respira")
 if g.imagen.size.x > 256 or g.imagen.texture == null: fallos.append("Tamaño o textura de Odalys incorrectos")
 if g.descripcion.text != root.get_node("Catalogo").gremio("aventureros").desc: fallos.append("Descripción gremio incorrecta")
 await guardar("gremio")
 await pulsar(g.caja.get_node("Pestanas/Personas"))
 if not g.detalles.text.contains("Odalys Verhart") or not g.detalles.text.contains("Brega"): fallos.append("Personas del catálogo ausentes")
 await guardar("personas")
 await pulsar(g.caja.get_node("Pestanas/Sucursales"))
 if not g.detalles.text.contains("Valtheris"): fallos.append("Sucursales del catálogo ausentes")
 await guardar("sucursales")
 await pulsar(g.caja.get_node("Pestanas/Resumen"))
 if g.descripcion.text != root.get_node("Catalogo").gremio("aventureros").desc: fallos.append("No se restaura resumen")
 if fallos.is_empty(): print("OK: presentación, reposo por transformación, ciudad en profundidad y tres pestañas de datos del gremio.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
func guardar(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_MEJORA_CAPTURAS")
 if not ruta.is_empty():
  for i in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")

func pulsar(boton: Button) -> void:
 if DisplayServer.get_name() == "headless":
  boton.pressed.emit()
 else:
  var punto: Vector2 = root.get_final_transform() * boton.get_global_rect().get_center()
  var mover := InputEventMouseMotion.new()
  mover.position = punto
  mover.global_position = punto
  Input.parse_input_event(mover)
  var abajo := InputEventMouseButton.new()
  abajo.position = punto
  abajo.global_position = punto
  abajo.button_index = MOUSE_BUTTON_LEFT
  abajo.pressed = true
  Input.parse_input_event(abajo)
  var arriba := InputEventMouseButton.new()
  arriba.position = punto
  arriba.global_position = punto
  arriba.button_index = MOUSE_BUTTON_LEFT
  arriba.pressed = false
  Input.parse_input_event(arriba)
 await process_frame
