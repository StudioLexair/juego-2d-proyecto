extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(c: bool, msg: String) -> void:
 if not c: fallos.append(msg)
func probar() -> void:
 var s = root.get_node("Sesion")
 s.iniciar("ren")
 for semilla in range(50):
  s.iniciar("ren")
  var datos: Dictionary = s.obtener_tablon(semilla)
  if datos.quests.any(func(q): return q.battles == 2): break
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(10): await process_frame
 p.mostrar_gremio()
 await process_frame
 await pulsar(p.get_node("Gremio/Contenido/PanelContainer2/VBoxContainer/Tablon"))
 comprobar(p.pantalla == p.get_node("Tablon"), "No abrió tablón")
 var t = p.pantalla
 await captura("tablon")
 var n := -1
 for i in range(t.quests.size()):
  if t.quests[i].battles == 2: n = i; break
 comprobar(n >= 0, "No hay misión doble")
 if n < 0: quit(1); return
 await pulsar(t.lista.get_child(n))
 comprobar(t.elegido == n and t.detalle.get_node("Nombre").text == t.quests[n].title, "No seleccionó misión")
 await pulsar(t.detalle.get_node("Aceptar"))
 for i in range(10): await process_frame
 var e = p.pantalla
 comprobar(e == p.get_node("Encuentro") and s.misiones.activa.ola == 0, "No inició misión desde tablón")
 await captura("oleada_1")
 # Simular final de primera oleada guardado y reabrir, como tras un cierre.
 e.secuencia += 1
 var foto: Dictionary = s.encuentro_guardado.duplicate(true)
 for i in range(3, foto.luchadores.size()): foto.luchadores[i].hp = 0
 foto.turno = -1
 foto.resultado = "victoria"
 comprobar(s.guardar_encuentro(foto), "No guardó victoria")
 p.mostrar_menu()
 p.continuar_visita()
 for i in range(15): await process_frame
 e = p.pantalla
 comprobar(s.misiones.activa.ola == 1 and e.batalla.luchadores.size() == 7, "No reanudó a cuatro rivales")
 comprobar(e.seleccionar_enemigo.item_count == 4 and e.campo.get_child(6).visible, "No muestra ni permite elegir cuarto rival")
 comprobar(e.get_node("Barra/Encabezado").text.contains("2/2"), "No muestra número de oleada")
 await captura("oleada_2")
 # Pausar y volver debe conservar la segunda oleada, sin liquidarla automáticamente.
 await pulsar(e.get_node("Barra/Volver"))
 comprobar(p.pantalla == p.get_node("Menu"), "No pausó segunda oleada")
 p.continuar_visita()
 for i in range(10): await process_frame
 comprobar(p.pantalla == p.get_node("Encuentro") and s.misiones.activa.ola == 1 and not s.encuentro_guardado.is_empty(), "No retomó segunda oleada")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: tablón, aceptación, transición visual, cuatro rivales y pausa de oleada.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
func captura(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_MISION_CAPTURAS")
 if not ruta.is_empty():
  for i in range(8): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
func pulsar(boton: Button) -> void:
 if DisplayServer.get_name() == "headless": boton.pressed.emit()
 else:
  var punto: Vector2 = root.get_final_transform() * boton.get_global_rect().get_center()
  var mov := InputEventMouseMotion.new()
  mov.position = punto
  mov.global_position = punto
  Input.parse_input_event(mov)
  for apretado in [true, false]:
   var ev := InputEventMouseButton.new()
   ev.position = punto
   ev.global_position = punto
   ev.button_index = MOUSE_BUTTON_LEFT
   ev.pressed = apretado
   Input.parse_input_event(ev)
 await process_frame
