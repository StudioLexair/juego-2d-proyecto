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
 var temporal := ruta + ".tmp"
 DirAccess.remove_absolute(temporal)
 DirAccess.remove_absolute(ruta)
 # La referencia ejecuta priceMod y memberStats de la web para 13 equipos.
 var refs = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_armeria.json"))
 verificar(refs is Array and refs.size() == 13, "Faltan referencias web")
 var comparaciones_precios := 0
 for ref in refs:
  s.heroe_id = ref.heroe
  var disponibles: Array = s.piezas_en_venta()
  verificar(disponibles.size() == ref.precios.size() and disponibles.size() <= 8, "Surtido distinto para " + ref.heroe)
  for r in ref.precios:
   comparaciones_precios += 1
   verificar(disponibles.has(r.id) and s.precio_pieza(r.id) == int(r.precio), "Precio o surtido web " + ref.heroe + "/" + r.id)
  for m in ref.miembros: s.equipo_personajes[m.id] = m.equip
  for miembro in s.miembros():
   var esperado: Dictionary = {}
   for m in ref.miembros:
    if m.id == miembro.id: esperado = m.stats
   var stats: Dictionary = s.atributos(miembro)
   for clave in ["hp", "mp", "atk", "def", "mag", "spd"]:
    verificar(int(stats[clave]) == int(esperado[clave]), "Atributos distintos web %s/%s/%s" % [ref.heroe, miembro.id, clave])
 verificar(comparaciones_precios == 102, "Número inesperado de referencias de precios")
 # El guardado anterior con economía conserva suministros y adquiere equipo inicial.
 var antiguo := '{"version":1,"heroe_id":"mei","economia":{"monedas":432,"inventario":{"pot_s":9}}}'
 var f := FileAccess.open(ruta, FileAccess.WRITE)
 f.store_string(antiguo)
 f.close()
 verificar(s.cargar(), "No carga guardado previo")
 verificar(s.monedas == 432 and s.inventario.pot_s == 9 and s.equipo_personajes.mei.armor == "a_0" and s.mochila_equipo.is_empty(), "Migración de equipo inicial")
 verificar(FileAccess.get_file_as_string(ruta) == antiguo, "Reescritura inesperada al cargar")
 verificar(s.iniciar("mei"), "No inicia visita")
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 for i in range(5): await process_frame
 principal.mostrar_ciudad()
 for i in range(8): await process_frame
 await pulsar(principal.get_node("Ciudad/PanelDestino/VBox/Mercado"))
 for i in range(8): await process_frame
 await pulsar(principal.get_node("Mercado/Barra/Armeria"))
 for i in range(8): await process_frame
 var vista = principal.pantalla
 verificar(vista == principal.get_node("Armeria") and vista.modo == "comprar", "Acceso mercado → armería")
 verificar(vista.panel.get_global_rect().end.y <= vista.size.y, "Panel fuera de pantalla")
 verificar(vista.lista.get_child(7).get_global_rect().end.y < vista.panel.get_global_rect().end.y, "Opciones de tienda fuera del panel")
 var disponibles: Array = s.piezas_en_venta()
 var indice := disponibles.find("a_1")
 verificar(indice >= 0, "Falta armadura de hierro")
 await pulsar(vista.lista.get_child(indice))
 var coste: int = s.precio_pieza("a_1")
 await capturar("armeria")
 await pulsar(vista.boton_comprar)
 verificar(s.monedas == 750 - coste and s.mochila_equipo.count("a_1") == 1, "Compra y saldo")
 await pulsar(vista.get_node("Panel/VBox/Pestanas/Equipo"))
 for i in range(8): await process_frame
 verificar(vista.equipar_btn.get_global_rect().end.y < vista.panel.get_global_rect().end.y, "Acciones de equipo fuera del panel")
 var base: Dictionary = s.atributos(s.miembros()[0])
 verificar(not vista.equipar_btn.disabled, "Armadura comprada no disponible para equipar")
 await pulsar(vista.equipar_btn)
 verificar(s.equipo_personajes.mei.armor == "a_1" and s.mochila_equipo.count("a_0") == 1 and not s.mochila_equipo.has("a_1"), "Intercambio no conservó piezas")
 var despues: Dictionary = s.atributos(s.miembros()[0])
 verificar(despues.def > base.def and despues.hp > base.hp, "Atributos no reflejan equipo")
 await capturar("equipo")
 verificar(s.cargar() and s.equipo_personajes.mei.armor == "a_1" and s.mochila_equipo.count("a_0") == 1, "El equipo no persiste")
 verificar(s.comprar_suministro("pot_s").ok and s.cargar() and s.equipo_personajes.mei.armor == "a_1" and s.inventario.pot_s == 6, "Compra de suministros pierde equipo")
 var antes: Dictionary = s.equipo_personajes.duplicate(true)
 var mochila: Array = s.mochila_equipo.duplicate()
 var saldo: int = s.monedas
 verificar(not s.cambiar_pieza("mei", "weapon", "w_blade_0").ok, "Aceptó reemplazar arma divina")
 verificar(not s.cambiar_pieza("mei", "armor", "a_1").ok, "Aceptó pieza que no está en mochila")
 verificar(not s.cambiar_pieza("mei", "charm", "a_0").ok, "Aceptó pieza en ranura incorrecta")
 verificar(not s.comprar_pieza("a_2").ok, "Aceptó mercancía de rango superior")
 verificar(s.equipo_personajes == antes and s.mochila_equipo == mochila and s.monedas == saldo, "Petición inválida alteró estado")
 var anterior := FileAccess.get_file_as_string(ruta)
 verificar(DirAccess.make_dir_absolute(temporal) == OK, "No se pudo forzar error")
 verificar(not s.cambiar_pieza("mei", "armor", "a_0").ok, "Aceptó cambio con error de guardado")
 verificar(not s.comprar_pieza("a_0").ok, "Aceptó compra con error de guardado")
 verificar(s.equipo_personajes == antes and s.mochila_equipo == mochila and s.monedas == saldo and FileAccess.get_file_as_string(ruta) == anterior, "Fallo de guardado alteró estado")
 DirAccess.remove_absolute(temporal)
 # No aceptar un arma incorrecta ni ligada al héroe incluso en un fichero con el resto válido.
 var copia: Dictionary = JSON.parse_string(anterior)
 copia.equipamiento.personajes.mei.weapon = "w_blade_0"
 f = FileAccess.open(ruta, FileAccess.WRITE)
 f.store_string(JSON.stringify(copia))
 f.close()
 verificar(not s.cargar() and s.equipo_personajes == antes, "Guardado permite reemplazar arma divina")
 copia = JSON.parse_string(anterior)
 var companero: String = s.miembros()[1].id
 copia.equipamiento.personajes[companero].weapon = "w_dagger_0"
 f = FileAccess.open(ruta, FileAccess.WRITE)
 f.store_string(JSON.stringify(copia))
 f.close()
 verificar(not s.cargar() and s.equipo_personajes == antes, "Guardado permite arma incompatible")
 # Verificar rechazos de archivos malformados sin mutación.
 for corrupto in [
  '{"version":1,"heroe_id":"mei","equipamiento":{"mochila":["falso"],"personajes":{}}}',
  '{"version":1,"heroe_id":"mei","equipamiento":{"mochila":[],"personajes":{"mei":{"weapon":"w_blade_0"}}}}',
  '{"version":1,"heroe_id":"mei","equipamiento":null}'
 ]:
  f = FileAccess.open(ruta, FileAccess.WRITE)
  f.store_string(corrupto)
  f.close()
  verificar(not s.cargar() and s.equipo_personajes == antes and s.mochila_equipo == mochila, "Carga inválida no rechazada")
 verificar(s.iniciar("mei"), "Reinicio")
 var fiora: String = s.miembros()[1].id
 var puck: String = s.miembros()[2].id
 verificar(s.comprar_pieza("w_blade_1").ok, "No se pudo comprar espada")
 verificar(not s.cambiar_pieza(puck, "weapon", "w_blade_1").ok, "Un pícaro equipó una espada")
 verificar(s.cambiar_pieza(fiora, "weapon", "w_blade_1").ok, "Fiora no equipó espada compatible")
 verificar(s.equipo_personajes[fiora].weapon == "w_blade_1" and s.mochila_equipo.count("w_blade_0") == 1, "Intercambio de arma no conservó la anterior")
 verificar(s.cambiar_pieza(fiora, "weapon").ok and not s.equipo_personajes[fiora].has("weapon") and s.mochila_equipo.count("w_blade_1") == 1, "Quitar arma no la devuelve a mochila")
 verificar(not s.cambiar_pieza(fiora, "weapon").ok, "Quitar ranura vacía no debe duplicar")
 verificar(s.cambiar_pieza(fiora, "weapon", "w_blade_0").ok, "No se pudo restaurar arma inicial")
 verificar(s.cargar() and s.equipo_personajes[fiora].weapon == "w_blade_0" and s.mochila_equipo.count("w_blade_1") == 1, "Estado de compañero no persistió")
 s.monedas = 0
 var antes_sin_fondos: Array = s.mochila_equipo.duplicate()
 verificar(not s.comprar_pieza("a_0").ok and s.mochila_equipo == antes_sin_fondos and s.monedas == 0, "Compra sin fondos")
 verificar(s.iniciar("mei"), "Reinicio de interfaz")
 principal.mostrar_escuadron()
 for i in range(8): await process_frame
 await pulsar(principal.get_node("Escuadron/Contenido/Tarjeta/VBoxContainer/Gestionar"))
 verificar(principal.pantalla == vista and vista.modo == "equipo", "Acceso desde escuadrón")
 await pulsar(vista.get_node("Barra/Volver"))
 verificar(principal.pantalla == principal.get_node("Escuadron"), "Volver a escuadrón")
 for i in range(8): await process_frame
 await capturar("escuadron")
 principal.queue_free()
 await process_frame
 DirAccess.remove_absolute(ruta)
 if fallos.is_empty(): print("OK: armería, equipamiento, referencias web para 13 héroes, guardados y errores de escritura.")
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
 var ruta := OS.get_environment("AURELION_ARMERIA_CAPTURAS")
 if not ruta.is_empty():
  for i in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
