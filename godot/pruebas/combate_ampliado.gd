extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  quit(2)
  return
 call_deferred("probar")
func verificar(ok: bool, texto: String) -> void:
 if not ok: fallos.append(texto)
func probar() -> void:
 var c = root.get_node("Catalogo")
 var s = root.get_node("Sesion")
 var casos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_objetos.json"))
 verificar(casos is Array and casos.size() == 20, "No están los 20 casos de objetos")
 for caso in casos:
  var f: Array = caso.antes.duplicate(true)
  var bolsa := {caso.id: 2}
  AccionesCombate.objeto(f, 0, c.objetos[caso.id], 1, bolsa, int(caso.nivel))
  verificar(bolsa[caso.id] == caso.inv, "Consumo de objeto: " + caso.id)
  for i in range(f.size()):
   var real: Dictionary = f[i]
   var esperado: Dictionary = caso.despues[i]
   verificar(real.hp == esperado.hp and real.get("mp") == esperado.mp and real.st.poison == esperado.poison, "Objeto %s y objetivo %d" % [caso.id, i])
 # Cada héroe lleva su habilidad divina, que descuenta maná y pasa el turno.
 for heroe in c.heroes:
  s.iniciar(heroe.id)
  var atributos := {}
  for m in s.miembros(): atributos[m.id] = s.atributos(m)
  var b := DueloEntrenamiento.crear()
  b.iniciar(s.miembros(), atributos, c.monstruos[0], 12, c.clases, c.habilidades, c.objetos, {"pot_s": 2, "rev": 1, "anti": 1, "bomb": 1})
  verificar(b.luchadores[0].divina == heroe.divineWeapon.skillId, "Habilidad divina ausente de " + heroe.id)
  b.turno = 0
  b.cola = [1]
  b.luchadores[0].mp = 100
  b.luchadores[3].hp = 1000
  b.luchadores[3].maxHp = 1000
  var coste: int = c.habilidades[heroe.divineWeapon.skillId].mp
  verificar(b.usar_divina() and b.luchadores[0].mp == 100 - coste and b.turno == 1, "No se ejecutó divina de " + heroe.id)
  b.turno = 0
  b.cola = [1]
  b.luchadores[1].hp = 1
  var inventario_original: Dictionary = s.inventario.duplicate(true)
  verificar(b.usar_objeto("pot_s", 1) and b.luchadores[1].hp > 1 and b.inventario.pot_s == 1 and s.inventario == inventario_original, "Poción o aislamiento " + heroe.id)
  b.turno = 0
  b.cola = [1]
  b.luchadores[1].hp = 0
  verificar(b.usar_objeto("rev", 1) and b.luchadores[1].hp > 0 and b.inventario.rev == 0, "Pluma " + heroe.id)
  b.turno = 0
  b.cola = [1]
  b.luchadores[1].st.poison = 2
  verificar(b.usar_objeto("anti", 1) and b.luchadores[1].st.poison == 0, "Antídoto " + heroe.id)
  b.turno = 0
  b.cola = [1]
  var hp: int = b.luchadores[3].hp
  verificar(b.usar_objeto("bomb", 3) and b.luchadores[3].hp == hp - 32, "Bomba " + heroe.id)
  b.turno = 0
  var antes := JSON.stringify(b.luchadores)
  verificar(not b.usar_objeto("torch", 1) and not b.usar_objeto("bomb", 1) and JSON.stringify(b.luchadores) == antes, "Objeto inexistente o agotado aceptado")
 # Prueba de clic real a los nuevos controles en la escena serializada.
 s.iniciar("ren")
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(10): await process_frame
 p.mostrar_entrenamiento()
 var pantalla = p.pantalla
 for i in range(20): await process_frame
 pantalla.secuencia += 1
 pantalla.ocupado = false
 pantalla.batalla.turno = 0
 pantalla.batalla.cola = [1]
 var mana_real: int = pantalla.batalla.luchadores[0].mp
 pantalla.batalla.luchadores[3].hp = 1000
 pantalla.batalla.luchadores[3].maxHp = 1000
 pantalla.batalla.inventario = {"pot_s": 2}
 pantalla._refrescar()
 verificar(not pantalla.divina_btn.disabled and pantalla.divina_btn.text.contains("PM"), "Control de divina no disponible")
 await captura("divina_antes")
 await pulsar(pantalla.divina_btn)
 await create_timer(.5).timeout
 verificar(pantalla.batalla.luchadores[0].mp == mana_real - int(c.habilidades.div_helios.mp), "Clic de divina no consume PM")
 pantalla.secuencia += 1
 pantalla.ocupado = false
 pantalla.batalla.turno = 0
 pantalla.batalla.cola = [1]
 pantalla.batalla.luchadores[1].hp = 1
 pantalla.item_objetivo.select(1)
 pantalla._refrescar()
 verificar(not pantalla.item_usar.disabled, "Control de objeto no disponible")
 await captura("objeto_antes")
 await pulsar(pantalla.item_usar)
 await process_frame
 verificar(pantalla.batalla.luchadores[1].hp > 1 and pantalla.batalla.inventario.pot_s == 1, "Clic de objeto no funciona")
 await captura("objeto_despues")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: 20 casos de objetos web, 13 habilidades divinas, aislamiento e interfaz.")
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
 quit(0 if fallos.is_empty() else 1)
func captura(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_COMBATE_CAPTURAS")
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
