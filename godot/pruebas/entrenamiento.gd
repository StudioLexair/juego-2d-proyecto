extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Se requiere AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 call_deferred("probar")
func verificar(condicion: bool, mensaje: String) -> void:
 if not condicion: fallos.append(mensaje)
func probar() -> void:
 var refs = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_entrenamiento.json"))
 verificar(refs is Dictionary and refs.casos.size() == 144, "Referencias de daño incompletas")
 for caso in refs.casos:
  var r := DueloEntrenamiento.resolver_dano(caso.actor, caso.target, caso.rolls[0], caso.rolls[1])
  verificar(r.valor == int(caso.valor) and r.critico == caso.critico, "Daño o crítico distinto de web")
 var s = root.get_node("Sesion")
 var catalogo = root.get_node("Catalogo")
 var limo: Dictionary = catalogo.monstruos[0]
 for h in catalogo.heroes:
  verificar(s.iniciar(h.id), "No inicia visita " + h.id)
  var valores := {}
  for m in s.miembros(): valores[m.id] = s.atributos(m)
  var antes := JSON.stringify({"saldo":s.monedas,"inv":s.inventario,"equipo":s.equipo_personajes,"vitales":s.vitales})
  var b := DueloEntrenamiento.new()
  b.iniciar(s.miembros(), valores, limo, 21, catalogo.clases, catalogo.habilidades)
  for k in refs.slime: verificar(b.luchadores.back()[k] == refs.slime[k], "Atributo de limo distinto de web " + k)
  var pasos := 0
  while b.resultado == "" and pasos < 300:
   if b.luchadores[b.turno].team == "ally": verificar(b.actuar("atacar"), "No pudo atacar")
   else: verificar(b.enemigo_actuar(), "El enemigo no actuó")
   pasos += 1
  verificar(b.resultado in ["victoria", "derrota"] and pasos < 300, "Combate no terminó: " + h.id)
  verificar(JSON.stringify({"saldo":s.monedas,"inv":s.inventario,"equipo":s.equipo_personajes,"vitales":s.vitales}) == antes, "Entrenamiento modificó partida")
 # Cobertura controlada de guardia, recuperación y secuencia; no es experiencia de combate completa.
 s.iniciar("mei")
 var datos := {}
 for m in s.miembros(): datos[m.id] = s.atributos(m)
 var b := DueloEntrenamiento.new()
 b.iniciar(s.miembros(), datos, limo, 1, catalogo.clases, catalogo.habilidades)
 b.turno = 0
 b.cola = [1]
 b.luchadores[0].mp = 0
 verificar(b.actuar("defender") and b.luchadores[0].st.guard and b.luchadores[0].mp == ceili(b.luchadores[0].maxMp * .08), "La defensa no aplicó guardia y recuperación")
 b.cola = [0]
 b.siguiente()
 verificar(not b.luchadores[0].st.guard and b.luchadores[0].mp == ceili(b.luchadores[0].maxMp * .08) + ceili(b.luchadores[0].maxMp * .04), "La guardia no termina o regeneración de turno")
 # Navegación y acciones mediante los controles reales.
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(6): await process_frame
 p.mostrar_ciudad()
 for i in range(8): await process_frame
 await pulsar(p.get_node("Ciudad/PanelDestino/VBox/Entrenamiento"))
 for i in range(15): await process_frame
 var pantalla = p.pantalla
 verificar(pantalla == p.get_node("Entrenamiento"), "No se abrió entrenamiento")
 var limite := 0
 while pantalla.ocupado and limite < 30:
  await create_timer(.1).timeout
  limite += 1
 verificar(not pantalla.atacar.disabled, "Turno de aliado no interactivo")
 verificar(pantalla.acciones.get_global_rect().end.y <= pantalla.size.y + 1, "Panel de acciones fuera de pantalla")
 await capturar("turno")
 var vida: int = pantalla.batalla.luchadores.back().hp
 await pulsar(pantalla.atacar)
 await create_timer(.65).timeout
 verificar(pantalla.batalla.luchadores.back().hp < vida, "Ataque gráfico no causó daño")
 await capturar("ataque")
 var clics := 0
 while pantalla.batalla.resultado == "" and clics < 80:
  if not pantalla.atacar.disabled:
   await pulsar(pantalla.atacar)
   clics += 1
  await create_timer(.12).timeout
 verificar(pantalla.batalla.resultado in ["victoria", "derrota"], "La interfaz no completó un duelo")
 await capturar("resultado")
 await pulsar(pantalla.get_node("Barra/Volver"))
 verificar(p.pantalla == p.get_node("Ciudad"), "No vuelve a ciudad")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: entrenamiento parcial, 144 daños web, limo, 13 escuadrones y navegación.")
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
 quit(0 if fallos.is_empty() else 1)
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
func capturar(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_ENTRENAMIENTO_CAPTURAS")
 if not ruta.is_empty():
  for i in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
