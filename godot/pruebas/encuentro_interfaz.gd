extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(c: bool, msg: String) -> void:
 if not c: fallos.append(msg)
func normalizado(x: Variant) -> String:
 return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func probar() -> void:
 var s = root.get_node("Sesion")
 s.iniciar("ren")
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(12): await process_frame
 p.mostrar_ciudad()
 for i in range(15): await process_frame
 await captura("ciudad")
 await pulsar(p.get_node("Ciudad/PanelDestino/VBox/Encuentro"))
 for i in range(12): await process_frame
 var pantalla = p.pantalla
 comprobar(pantalla == p.get_node("Encuentro") and pantalla.encuentro_real, "No se abrió encuentro")
 var espera := 0
 while pantalla.ocupado and espera < 100:
  await create_timer(.1).timeout
  espera += 1
 comprobar(not s.encuentro_guardado.is_empty(), "No se guardó el encuentro")
 comprobar(pantalla.batalla.luchadores.size() == 6, "No hay tres rivales")
 await captura("combate")
 if not pantalla.atacar.disabled:
  await pulsar(pantalla.atacar)
  await create_timer(.5).timeout
  comprobar(not s.encuentro_guardado.is_empty(), "Turno no guardado")
 # Dejar guardar y reanudar: la interfaz y el estado de RNG deben coincidir.
 espera = 0
 while pantalla.ocupado and espera < 100:
  await create_timer(.1).timeout
  espera += 1
 var foto := normalizado(s.encuentro_guardado)
 await pulsar(pantalla.get_node("Barra/Volver"))
 comprobar(p.pantalla == p.get_node("Menu"), "No se pausó al menú")
 p.continuar_visita()
 await process_frame
 comprobar(p.pantalla == p.get_node("Encuentro") and normalizado(s.encuentro_guardado) == foto, "No se reanudó el encuentro")
 pantalla = p.pantalla
 espera = 0
 while pantalla.batalla.resultado == "" and espera < 500:
  if not pantalla.atacar.disabled: await pulsar(pantalla.atacar)
  await create_timer(.1).timeout
  espera += 1
 comprobar(pantalla.batalla.resultado in ["victoria", "derrota"], "No terminó el combate en la interfaz")
 comprobar(s.encuentro_guardado.is_empty(), "El resultado no se confirmó")
 await captura("resultado")
 var saldo: int = s.monedas
 var prog := normalizado(s.progreso)
 await pulsar(pantalla.get_node("Barra/Volver"))
 comprobar(p.pantalla == p.get_node("Ciudad"), "No volvió a ciudad")
 comprobar(s.cargar() and s.monedas == saldo and normalizado(s.progreso) == prog, "Resultado no persistente")
 var descanso: int = s.precio_descanso()
 await pulsar(p.get_node("Ciudad/PanelDestino/VBox/Posada"))
 comprobar(s.monedas == saldo - descanso, "No se cobró descanso mediante interfaz")
 for m in s.miembros():
  var maximo: Dictionary = s.atributos(m)
  comprobar(s.vitales[m.id].hp == maximo.hp and s.vitales[m.id].mp == maximo.mp, "Posada gráfica no restaura")
 await captura("posada")
 p.mostrar_escuadron()
 await process_frame
 comprobar(p.pantalla.subtitulo.text.contains("EXP"), "Progreso no visible en escuadrón")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: entrada desde ciudad, combate, pausa, reanudación, resultado y progresión en interfaz.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
func captura(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_ENCUENTRO_CAPTURAS")
 if not ruta.is_empty():
  for i in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
func pulsar(boton: Button) -> void:
 if DisplayServer.get_name() == "headless": boton.pressed.emit()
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
