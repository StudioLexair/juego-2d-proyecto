extends SceneTree
var errores: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(c: bool, msg: String) -> void:
 if not c: errores.append(msg)
func probar() -> void:
 var s = root.get_node("Sesion")
 s.iniciar("ren")
 # Crear una victoria controlada antes de entrar al archivo.
 var r: Dictionary = s.iniciar_encuentro(50)
 var e: Dictionary = r.batalla.instantanea()
 var criatura: String = e.luchadores[3].tpl
 for i in range(3, e.luchadores.size()): e.luchadores[i].hp = 0
 e.resultado = "victoria"
 e.turno = -1
 comprobar(s.guardar_encuentro(e) and s.resolver_encuentro().ok, "No preparó registro")
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(12): await process_frame
 p.mostrar_ciudad()
 for i in range(5): await process_frame
 await pulsar(p.get_node("Ciudad/Barra/Archivo"))
 var a = p.pantalla
 comprobar(a == p.get_node("Archivo") and a.lista.item_count == 65, "No abrió bestiario")
 await captura("bestiario_desconocido")
 var indice := -1
 for i in range(a.lista.item_count):
  if a.lista.get_item_metadata(i) == criatura: indice = i; break
 comprobar(indice >= 0, "No encontró criatura")
 if indice >= 0:
  a.lista.select(indice)
  a.lista.ensure_current_is_visible()
  for i in range(3): await process_frame
  await seleccionar_item(a.lista, indice)
  comprobar(a.seleccionado == criatura and a.detalle.get_node("Texto").text.contains("Derrotados"), "No muestra criatura registrada")
 await captura("bestiario_conocido")
 await pulsar(a.get_node("Panel/Contenido/Cabecera/Logros"))
 comprobar(a.lista.item_count == 21 and not a.detalle.get_node("Reclamar").disabled, "No presenta logro desbloqueado")
 await captura("logro_disponible")
 var saldo: int = s.monedas
 await pulsar(a.detalle.get_node("Reclamar"))
 comprobar(s.monedas == saldo + 100 and "k1" in s.archivo.reclamados and a.detalle.get_node("Reclamar").disabled, "No reclamó logro único")
 await pulsar(a.get_node("Barra/Volver"))
 comprobar(p.pantalla == p.get_node("Ciudad"), "No volvió a ciudad")
 # Materiales se venden con confirmación.
 s.materiales = {"Gel viscoso": 2, "Oreja de goblin": 1}
 comprobar(s._guardar_economia(s.monedas, s.inventario), "No guardó materiales")
 await pulsar(p.get_node("Ciudad/PanelDestino/VBox/Mercado"))
 var mercado = p.pantalla
 comprobar(mercado == p.get_node("Mercado") and not mercado.get_node("Panel/VBox/Venta/Vender").disabled, "Venta materiales inaccesible")
 await captura("venta_materiales")
 saldo = s.monedas
 var valor: int = s.valor_venta_materiales()
 await pulsar(mercado.get_node("Panel/VBox/Venta/Vender"))
 comprobar(mercado.get_node("ConfirmarVenta").visible and s.monedas == saldo, "Venta sin confirmación")
 if DisplayServer.get_name() == "headless":
  mercado.get_node("ConfirmarVenta").confirmed.emit()
  mercado.get_node("ConfirmarVenta").hide()
 else:
  mercado.get_node("ConfirmarVenta").get_ok_button().pressed.emit()
  await process_frame
 await process_frame
 comprobar(s.materiales.is_empty() and s.monedas == saldo + valor, "No vendió materiales")
 # Vender únicamente piezas guardadas.
 var disponibles: Array = s.piezas_en_venta()
 s.mochila_equipo = [disponibles[0], disponibles[1]]
 comprobar(s._guardar_economia(s.monedas, s.inventario), "No guardó equipo")
 await pulsar(mercado.get_node("Barra/Armeria"))
 var armeria = p.pantalla
 if armeria != p.get_node("Armeria"):
  printerr("FALLO: No abrió armería tras confirmar venta")
  quit(1)
  return
 armeria.cambiar_modo("equipo")
 await process_frame
 var venta: Button = armeria.get_node("Panel/VBox/EquipoVista/VenderSobrante")
 comprobar(not venta.disabled, "Venta equipo inaccesible")
 await captura("venta_equipo")
 saldo = s.monedas
 valor = s.valor_venta_equipo()
 await pulsar(venta)
 comprobar(armeria.get_node("ConfirmarVenta").visible and s.monedas == saldo, "Venta de equipo sin confirmación")
 if DisplayServer.get_name() == "headless":
  armeria.get_node("ConfirmarVenta").confirmed.emit()
  armeria.get_node("ConfirmarVenta").hide()
 else:
  armeria.get_node("ConfirmarVenta").get_ok_button().pressed.emit()
  await process_frame
 await process_frame
 comprobar(s.mochila_equipo.is_empty() and s.monedas == saldo + valor, "No vendió equipo")
 comprobar(s.cargar() and "k1" in s.archivo.reclamados, "Logro no sobrevivió a las ventas")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if errores.is_empty(): print("OK: archivo, bestiario, logro y ventas confirmadas desde interfaz.")
 else:
  for error in errores: printerr("FALLO: ", error)
 quit(0 if errores.is_empty() else 1)
func captura(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_ARCHIVO_CAPTURAS")
 if not ruta.is_empty():
  for i in range(5): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
func click(punto: Vector2) -> void:
 var pos: Vector2 = root.get_final_transform() * punto
 var mov := InputEventMouseMotion.new()
 mov.position = pos
 mov.global_position = pos
 Input.parse_input_event(mov)
 for apretado in [true, false]:
  var ev := InputEventMouseButton.new()
  ev.position = pos
  ev.global_position = pos
  ev.button_index = MOUSE_BUTTON_LEFT
  ev.pressed = apretado
  Input.parse_input_event(ev)
 await process_frame
func pulsar(boton: Button) -> void:
 if DisplayServer.get_name() == "headless": boton.pressed.emit()
 else: await click(boton.get_global_rect().get_center())
 await process_frame
func seleccionar_item(lista: ItemList, indice: int) -> void:
 if DisplayServer.get_name() == "headless": lista.item_selected.emit(indice)
 else: await click(lista.global_position + lista.get_item_rect(indice).get_center())
 await process_frame
