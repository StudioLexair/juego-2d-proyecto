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
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(10): await process_frame
 p.mostrar_gremio()
 await process_frame
 await pulsar(p.get_node("Gremio/Contenido/PanelContainer2/VBoxContainer/Ascenso"))
 var vista = p.pantalla
 comprobar(vista == p.get_node("Ascenso") and vista.detalle.get_node("Iniciar").disabled, "No muestra examen bloqueado")
 await captura("requisitos")
 # Preparar escenario de prueba favorable para que el combate se juegue realmente.
 for m in s.miembros():
  s.progreso[m.id].level = 20
  var st: Dictionary = s.atributos(m)
  s.vitales[m.id] = {"hp": st.hp, "mp": st.mp}
 s.misiones.rep = 60
 comprobar(s._guardar_economia(s.monedas, s.inventario), "No preparó partida")
 vista.activar()
 await process_frame
 comprobar(not vista.detalle.get_node("Iniciar").disabled, "No habilita examen")
 await captura("examen_disponible")
 await pulsar(vista.detalle.get_node("Iniciar"))
 for i in range(12): await process_frame
 var e = p.pantalla
 comprobar(e == p.get_node("Encuentro") and e.batalla.sin_huida and e.huir_btn.disabled, "Examen no iniciado o huida disponible")
 comprobar(e.get_node("Barra/Encabezado").text.contains("ASCENSO A F"), "Título incorrecto")
 await captura("combate_examen")
 await pulsar(e.get_node("Barra/Volver"))
 comprobar(p.pantalla == p.get_node("Menu"), "No pausó examen")
 p.continuar_visita()
 for i in range(8): await process_frame
 e = p.pantalla
 comprobar(e == p.get_node("Encuentro") and e.batalla.sin_huida, "No reanudó examen")
 var intentos := 0
 while e.batalla.resultado == "" and intentos < 500:
  if not e.atacar.disabled: await pulsar(e.atacar)
  await create_timer(.1).timeout
  intentos += 1
 comprobar(e.batalla.resultado == "victoria" and s.misiones.rango == 1 and s.misiones.rep == 0 and s.encuentro_guardado.is_empty(), "No completó combate real y ascenso")
 await captura("examen_aprobado")
 await pulsar(e.get_node("Barra/Volver"))
 p.mostrar_gremio()
 await process_frame
 await pulsar(p.get_node("Gremio/Contenido/PanelContainer2/VBoxContainer/Ascenso"))
 comprobar(p.pantalla.detalle.get_node("Rango").text.contains("F  →  E"), "No muestra el rango siguiente")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: ascenso desde gremio, examen real, pausa, reanudación y rango F.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
func captura(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_RANGOS_CAPTURAS")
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
