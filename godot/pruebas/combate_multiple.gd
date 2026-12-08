extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  quit(2)
  return
 call_deferred("probar")
func comprobar(ok: bool, texto: String) -> void:
 if not ok: fallos.append(texto)
func probar() -> void:
 var c = root.get_node("Catalogo")
 var s = root.get_node("Sesion")
 for hero in c.heroes:
  s.iniciar(hero.id)
  var valores := {}
  var niveles := {}
  for m in s.miembros():
   valores[m.id] = s.atributos_nivel(m, 10)
   niveles[m.id] = 10
  var b := DueloEntrenamiento.crear()
  b.iniciar(s.miembros(), valores, c.monstruos[0], 17, c.clases, c.habilidades, c.objetos, {"bomb": 1}, [c.monstruos[1], c.monstruos[2]], niveles, 10)
  comprobar(b.luchadores.size() == 6 and b.luchadores[5].tpl == "goblin", "Creación de tres rivales")
  for i in range(3):
   var f: Dictionary = b.luchadores[i]
   for par in c.clases[f.cls].kit:
    comprobar(f.skills.has(par[1]) == (int(par[0]) <= 10), "Kit por nivel de %s / %s" % [f.cls, par[1]])
  # El golpe se dirige al rival seleccionado; invalidar no debe gastar turno.
  b.turno = 0
  b.cola = [1]
  var a: int = b.luchadores[3].hp
  var z: int = b.luchadores[5].hp
  comprobar(not b.actuar("atacar", 0) and b.turno == 0, "Aceptó aliado como rival")
  comprobar(b.actuar("atacar", 5) and b.luchadores[3].hp == a and b.luchadores[5].hp < z, "No atacó al rival elegido")
  comprobar(b.patrones.light > 0 and b.patrones.total > 0, "No registró patrón de ataque")
  # Revive de nivel 10 se puede dirigir únicamente a un aliado caído.
  for i in range(3):
   if b.luchadores[i].skills.has("revive"):
    b.turno = i
    b.cola = [(i + 1) % 3]
    b.luchadores[i].mp = 100
    b.luchadores[(i + 1) % 3].hp = 0
    comprobar(not b.usar_habilidad_id("revive", i), "Revivió aliado vivo")
    comprobar(b.usar_habilidad_id("revive", (i + 1) % 3) and b.luchadores[(i + 1) % 3].hp > 0, "No revivió aliado caído")
  # Una bomba reparte daño a los tres enemigos y no concluye si sobrevive uno.
  b.turno = 0
  b.cola = [1]
  for i in range(3, 6): b.luchadores[i].hp = 1 if i != 4 else 100
  comprobar(b.usar_objeto("bomb", 0), "Bomba rechazada")
  comprobar(b.luchadores[3].hp == 0 and b.luchadores[5].hp == 0 and b.luchadores[4].hp == 5 and b.resultado == "", "Bomba por nivel o final prematuro")
  b.turno = 0
  b.cola = [1]
  comprobar(b.actuar("atacar", 4) and b.resultado == "victoria", "Victoria no espera a todos los enemigos")
 # Cada escuadrón disputa combates completos contra tres rivales, sin premio.
 for hero in c.heroes:
  s.iniciar(hero.id)
  var valores := {}
  var niveles := {}
  for m in s.miembros():
   valores[m.id] = s.atributos_nivel(m, 5)
   niveles[m.id] = 5
  var partida_antes := JSON.stringify({"saldo": s.monedas, "inv": s.inventario, "vitales": s.vitales})
  var partida := DueloEntrenamiento.crear()
  partida.iniciar(s.miembros(), valores, c.monstruos[0], 100, c.clases, c.habilidades, c.objetos, s.inventario, [c.monstruos[1], c.monstruos[2]], niveles, 5)
  var pasos := 0
  while partida.resultado == "" and partida.turno >= 0 and pasos < 500:
   if partida.luchadores[partida.turno].team == "enemy": comprobar(partida.enemigo_actuar(), "IA no actuó")
   else: comprobar(partida.actuar("atacar"), "Aliado sin objetivo vivo")
   pasos += 1
  comprobar(partida.resultado in ["victoria", "derrota"] and pasos < 500, "No terminó combate de tres rivales: " + hero.id)
  comprobar(partida_antes == JSON.stringify({"saldo": s.monedas, "inv": s.inventario, "vitales": s.vitales}), "La práctica cambió la visita")
 # Interfaz serializada: configurar nivel y cantidad, elegir rival y habilidad desbloqueada.
 s.iniciar("ren")
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(10): await process_frame
 p.mostrar_entrenamiento()
 var pantalla = p.pantalla
 for i in range(12): await process_frame
 pantalla.nivel_ui.select(3) # nivel 10
 pantalla.cantidad_ui.select(2) # 3 rivales
 await pulsar(pantalla.get_node("Barra/Preparar/Reiniciar"))
 for i in range(20): await process_frame
 pantalla.secuencia += 1
 pantalla.ocupado = false
 pantalla.batalla.turno = 0
 pantalla.batalla.cola = [1]
 pantalla._refrescar()
 comprobar(pantalla.batalla.luchadores.size() == 6 and pantalla.batalla.luchadores[0].level == 10, "Configuración de práctica no aplicada")
 comprobar(pantalla.campo.get_child(4).visible and pantalla.campo.get_child(5).visible, "Rivales adicionales no visibles")
 var seleccionado := -1
 for i in range(pantalla.seleccionar_habilidad.item_count):
  if pantalla.seleccionar_habilidad.get_item_metadata(i) == "crescent": seleccionado = i
 comprobar(seleccionado >= 0, "Habilidad nivel 10 no disponible")
 pantalla.seleccionar_enemigo.select(2)
 pantalla.seleccionar_habilidad.select(seleccionado)
 pantalla.seleccionar_habilidad.item_selected.emit(seleccionado)
 await captura("tres_rivales")
 var antes0: int = pantalla.batalla.luchadores[3].hp
 var antes1: int = pantalla.batalla.luchadores[4].hp
 var antes2: int = pantalla.batalla.luchadores[5].hp
 # Crescent es de área: afecta a todos; sus tiradas pueden variar.
 await pulsar(pantalla.habilidad_btn)
 await create_timer(.45).timeout
 comprobar(pantalla.batalla.luchadores[3].hp < antes0 and pantalla.batalla.luchadores[4].hp < antes1 and pantalla.batalla.luchadores[5].hp < antes2, "Habilidad de área no afecta a todos")
 await captura("area")
 # Golpe individual por interfaz afecta solo al rival seleccionado.
 pantalla.secuencia += 1
 pantalla.ocupado = false
 pantalla.batalla.turno = 0
 pantalla.batalla.cola = [1]
 for i in range(3, 6): pantalla.batalla.luchadores[i].hp = pantalla.batalla.luchadores[i].maxHp
 pantalla.seleccionar_enemigo.select(1)
 pantalla._refrescar()
 var n0: int = pantalla.batalla.luchadores[3].hp
 var n1: int = pantalla.batalla.luchadores[4].hp
 var n2: int = pantalla.batalla.luchadores[5].hp
 await pulsar(pantalla.atacar)
 await create_timer(.45).timeout
 comprobar(pantalla.batalla.luchadores[3].hp == n0 and pantalla.batalla.luchadores[4].hp < n1 and pantalla.batalla.luchadores[5].hp == n2, "No se respetó la selección de rival")
 # El selector de reanimación habilita únicamente al aliado caído.
 pantalla.secuencia += 1
 pantalla.ocupado = false
 pantalla.batalla.turno = 2
 pantalla.batalla.cola = [1]
 pantalla.batalla.luchadores[1].hp = 0
 pantalla.batalla.luchadores[2].mp = pantalla.batalla.luchadores[2].maxMp
 pantalla._refrescar()
 var reanimacion := -1
 for i in range(pantalla.seleccionar_habilidad.item_count):
  if pantalla.seleccionar_habilidad.get_item_metadata(i) == "revive": reanimacion = i
 comprobar(reanimacion >= 0, "Falta revive en nivel 10")
 pantalla.seleccionar_habilidad.select(reanimacion)
 pantalla.seleccionar_habilidad.item_selected.emit(reanimacion)
 comprobar(not pantalla.objetivo.disabled and pantalla.objetivo.selected == 1 and pantalla.objetivo.is_item_disabled(0), "Selector de reanimación incorrecto")
 await pulsar(pantalla.habilidad_btn)
 await process_frame
 comprobar(pantalla.batalla.luchadores[1].hp > 0, "La interfaz no reanimó al aliado")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: tres rivales, kits de nivel, objetivos, área, revive, patrones y controles en 13 escuadrones.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
func captura(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_MULTIPLE_CAPTURAS")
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
