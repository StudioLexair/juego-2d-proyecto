extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Se requiere AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 call_deferred("probar")
func verificar(condicion: bool, texto: String) -> void:
 if not condicion: fallos.append(texto)
func probar() -> void:
 var s = root.get_node("Sesion")
 var ruta := "user://prueba_visita_test.json"
 var tmp := ruta + ".tmp"
 DirAccess.remove_absolute(tmp)
 DirAccess.remove_absolute(ruta)
 var catalogo = root.get_node("Catalogo")
 for h in catalogo.heroes:
  verificar(s.iniciar(h.id), "No inicia héroe " + h.id)
  for m in s.miembros():
   var inicial: Dictionary = s.atributos(m)
   verificar(s.vitales[m.id].hp == inicial.hp and s.vitales[m.id].mp == inicial.mp, "Vitales iniciales incorrectos " + m.id)
 verificar(s.iniciar("mei"), "No inicia visita")
 var grupo: Array = s.miembros()
 for m in grupo:
  var st: Dictionary = s.atributos(m)
  verificar(s.vitales[m.id].hp == st.hp and s.vitales[m.id].mp == st.mp, "Vitales iniciales no son máximos")
 # Equipo con bonificación de PS aumenta el máximo sin restaurar la salud actual (web).
 var hp: int = s.vitales.mei.hp
 verificar(s.comprar_pieza("a_1").ok and s.cambiar_pieza("mei", "armor", "a_1").ok, "No se pudo preparar equipamiento")
 verificar(s.vitales.mei.hp == hp and s.atributos(grupo[0]).hp > hp, "Equipo alteró salud actual")
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 for i in range(5): await process_frame
 principal.mostrar_escuadron()
 for i in range(8): await process_frame
 await pulsar(principal.get_node("Escuadron/Contenido/Tarjeta/VBoxContainer/Mochila"))
 for i in range(8): await process_frame
 var vista = principal.pantalla
 verificar(vista == principal.get_node("Mochila"), "No se abrió la mochila")
 verificar(vista.panel.get_global_rect().end.y <= vista.size.y and vista.lista.get_child(11).get_global_rect().end.y <= vista.panel.get_global_rect().end.y, "Controles fuera del panel")
 verificar(vista.salud.text.contains(str(hp)), "No muestra PS actuales")
 await capturar("mochila")
 await pulsar(vista.usar)
 var maximo: int = s.atributos(grupo[0]).hp
 verificar(s.vitales.mei.hp == maximo and s.inventario.pot_s == 4, "Uso real de poción no recuperó y descontó")
 await capturar("pocion")
 await pulsar(vista.usar)
 verificar(s.inventario.pot_s == 4 and vista.aviso.text.contains("no tendría efecto"), "Poción sin efecto se consumió")
 verificar(s.cargar() and s.vitales.mei.hp == maximo and s.inventario.pot_s == 4 and s.equipo_personajes.mei.armor == "a_1", "No persiste salud, equipo y consumo")
 verificar(s.comprar_suministro("eth_s").ok and s.cargar() and s.vitales.mei.hp == maximo, "Compra de suministro borró vitales")
 verificar(s.cambiar_pieza("mei", "armor", "a_0").ok and s.cargar() and s.vitales.mei.hp == maximo, "Cambiar equipo borró o limitó vitales")
 verificar(s.cambiar_pieza("mei", "armor", "a_1").ok, "No restaura armadura")
 await pulsar(vista.get_node("Barra/Volver"))
 verificar(principal.pantalla == principal.get_node("Escuadron"), "No vuelve al escuadrón")
 for i in range(8): await process_frame
 var escuadron = principal.pantalla
 var boton_mochila: Button = escuadron.get_node("Contenido/Tarjeta/VBoxContainer/Mochila")
 verificar(boton_mochila.get_global_rect().end.y < escuadron.size.y, "Botón mochila fuera de pantalla")
 await capturar("escuadron")
 # Los valores alterados a continuación son condiciones de prueba, no daño jugable.
 s.vitales.mei.hp = 1
 s.vitales.mei.mp = 1
 var segundo: String = grupo[1].id
 var tercero: String = grupo[2].id
 s.vitales[segundo].hp = 1
 s.vitales[tercero].hp = 0
 var max_mei: int = s.atributos(grupo[0]).hp
 var max_segundo: int = s.atributos(grupo[1]).hp
 verificar(s.usar_suministro("ration", "mei").ok, "Ración")
 verificar(s.vitales.mei.hp == mini(max_mei, 1 + roundi(max_mei * .3)) and s.vitales[segundo].hp == mini(max_segundo, 1 + roundi(max_segundo * .3)) and s.vitales[tercero].hp == 0 and s.inventario.ration == 1, "Ración no respeta grupo/caídos")
 verificar(s.usar_suministro("eth_s", "mei").ok and s.vitales.mei.mp == mini(s.atributos(grupo[0]).mp, 31) and s.inventario.eth_s == 2, "Éter no respeta PM y cantidad")
 verificar(not s.usar_suministro("pot_s", tercero).ok, "Poción curó caído")
 # La pluma no está disponible en la tienda inicial; se inyecta solo para probar la regla.
 s.inventario.rev = 1
 verificar(s.usar_suministro("rev", tercero).ok and s.vitales[tercero].hp == roundi(s.atributos(grupo[2]).hp / 2.0) and s.inventario.rev == 0, "Reanimación")
 var antes: Dictionary = s.vitales.duplicate(true)
 var bolsa: Dictionary = s.inventario.duplicate(true)
 var fichero := FileAccess.get_file_as_string(ruta)
 verificar(DirAccess.make_dir_absolute(tmp) == OK, "No se pudo forzar error de guardado")
 verificar(not s.usar_suministro("pot_s", "mei").ok, "Consumo aceptado con error de guardado")
 verificar(s.vitales == antes and s.inventario == bolsa and FileAccess.get_file_as_string(ruta) == fichero, "Error de guardado cambió vitales o inventario")
 DirAccess.remove_absolute(tmp)
 verificar(not s.usar_suministro("torch", "mei").ok and not s.usar_suministro("bomb", "mei").ok, "Uso no disponible aceptado")
 # Guardado previo con equipo debe recuperar a los máximos actuales sin reescribir.
 var viejo = JSON.parse_string(fichero)
 viejo.erase("vitales")
 var texto := JSON.stringify(viejo)
 var f := FileAccess.open(ruta, FileAccess.WRITE)
 f.store_string(texto)
 f.close()
 verificar(s.cargar() and s.equipo_personajes.mei.armor == "a_1" and s.vitales.mei.hp == s.atributos(grupo[0]).hp, "Migración del guardado previo")
 verificar(FileAccess.get_file_as_string(ruta) == texto, "Carga antigua reescribió archivo")
 var estado: Dictionary = s.vitales.duplicate(true)
 for valor in [-1, 1.5, null, "5", 1000001]:
  var roto: Dictionary = viejo.duplicate(true)
  roto.vitales = estado.duplicate(true)
  roto.vitales.mei.hp = valor
  f = FileAccess.open(ruta, FileAccess.WRITE)
  f.store_string(JSON.stringify(roto))
  f.close()
  verificar(not s.cargar() and s.vitales == estado, "Acepta vitales inválidos")
 principal.queue_free()
 await process_frame
 DirAccess.remove_absolute(ruta)
 if fallos.is_empty(): print("OK: mochila, curación, ración, reanimación, compatibilidad y transacciones seguras.")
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
 var ruta := OS.get_environment("AURELION_MOCHILA_CAPTURAS")
 if not ruta.is_empty():
  for i in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
