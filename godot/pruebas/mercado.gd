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
 var sesion = root.get_node("Sesion")
 var ruta := "user://prueba_visita_test.json"
 var tmp := ruta + ".tmp"
 DirAccess.remove_absolute(tmp)
 DirAccess.remove_absolute(ruta)
 # Guardado antiguo v1: no se reescribe al cargar ni pierde el héroe.
 var anterior := '{"version":1,"heroe_id":"mei"}'
 var f := FileAccess.open(ruta, FileAccess.WRITE)
 f.store_string(anterior)
 f.close()
 verificar(sesion.cargar(), "No carga guardado anterior")
 verificar(sesion.heroe_id == "mei" and sesion.monedas == 750 and sesion.inventario.pot_s == 5, "Migración del guardado anterior")
 verificar(FileAccess.get_file_as_string(ruta) == anterior, "Cargar alteró el archivo anterior")
 var precio: int = sesion.precio_suministro("pot_s")
 var valor: Dictionary = sesion.comprar_suministro("pot_s")
 verificar(valor.ok and sesion.monedas == 750 - precio and sesion.inventario.pot_s == 6, "Compra no actualiza bolsa e inventario")
 sesion.heroe_id = ""
 sesion.monedas = 0
 sesion.inventario = {}
 verificar(sesion.cargar() and sesion.heroe_id == "mei" and sesion.monedas == 750 - precio and sesion.inventario.pot_s == 6, "Compra no persiste tras cargar")
 # Una transacción inválida, saldo insuficiente o error de escritura no cambia nada.
 var saldo: int = sesion.monedas
 var bolsa: Dictionary = sesion.inventario.duplicate(true)
 verificar(not sesion.comprar_suministro("pot_l").ok, "No debe venderse objeto de rango superior")
 verificar(not sesion.comprar_suministro("inexistente").ok, "Objeto inexistente")
 verificar(sesion.monedas == saldo and sesion.inventario == bolsa, "Compra inválida alteró valores")
 sesion.monedas = 0
 verificar(not sesion.comprar_suministro("pot_s").ok and sesion.monedas == 0 and sesion.inventario == bolsa, "Compra sin fondos")
 sesion.monedas = saldo
 var antes_archivo := FileAccess.get_file_as_string(ruta)
 verificar(DirAccess.make_dir_absolute(tmp) == OK, "No se pudo preparar fallo de archivo temporal")
 var compra_fallida: Dictionary = sesion.comprar_suministro("pot_s")
 verificar(not compra_fallida.ok and sesion.monedas == saldo and sesion.inventario == bolsa, "Fallo de guardado no revirtió la compra")
 verificar(FileAccess.get_file_as_string(ruta) == antes_archivo, "Fallo de guardado alteró el archivo original")
 DirAccess.remove_absolute(tmp)
 # Ninguna carga inválida cambia la sesión en memoria ni reescribe el fichero.
 for corrupto in [
  "{",
  '{"version":2,"heroe_id":"mei"}',
  '{"version":1,"heroe_id":"mei","economia":{"monedas":-1,"inventario":{}}}',
  '{"version":1,"heroe_id":"mei","economia":{"monedas":1.5,"inventario":{}}}',
  '{"version":1,"heroe_id":"mei","economia":{"monedas":5,"inventario":{"pot_s":-2}}}',
  '{"version":1,"heroe_id":"mei","economia":{"monedas":5,"inventario":{"fake":1}}}',
  '{"version":1,"heroe_id":"mei","economia":{"monedas":5,"inventario":null}}'
 ]:
  f = FileAccess.open(ruta, FileAccess.WRITE)
  f.store_string(corrupto)
  f.close()
  verificar(not sesion.cargar(), "Aceptó guardado inválido: " + corrupto)
  verificar(sesion.monedas == saldo and sesion.inventario == bolsa and sesion.heroe_id == "mei", "Carga inválida alteró sesión")
  verificar(FileAccess.get_file_as_string(ruta) == corrupto, "Carga inválida alteró el archivo")
 # Mismos precios que priceMod + Shop de la web bajo el estado fijo de prueba.
 var referencias = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_mercado.json"))
 verificar(referencias is Array and referencias.size() == 104, "Faltan referencias de precios web")
 if referencias is Array:
  for r in referencias:
   sesion.heroe_id = r.heroe
   verificar(sesion.precio_suministro(r.id) == int(r.precio), "Precio distinto de web: %s/%s" % [r.heroe, r.id])
 # Navegación y compra a través de controles reales de la escena.
 verificar(sesion.iniciar("noel"), "No inicia visita")
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(5): await process_frame
 p.mostrar_ciudad()
 for i in range(5): await process_frame
 var ciudad = p.pantalla
 await pulsar(ciudad.get_node("PanelDestino/VBox/Mercado"))
 for i in range(4): await process_frame
 var mercado = p.pantalla
 verificar(mercado.has_signal("volver") and mercado.lista.get_child_count() == 8, "No se abrió el mercado o faltan suministros")
 verificar(mercado.panel.get_global_rect().end.y <= mercado.size.y, "Panel fuera de pantalla")
 verificar(mercado.comprar.get_global_rect().end.y < mercado.panel.get_global_rect().end.y, "Botón comprar fuera del panel")
 verificar(mercado.lista.get_child(7).get_global_rect().end.y < mercado.panel.get_global_rect().end.y, "Suministros fuera del panel")
 await capturar("inicio")
 await pulsar(mercado.lista.get_child(2))
 verificar(mercado.seleccionado == "eth_s", "No se seleccionó éter")
 var precio_eter: int = sesion.precio_suministro("eth_s")
 var antes: int = sesion.monedas
 await pulsar(mercado.comprar)
 verificar(sesion.monedas == antes - precio_eter and sesion.inventario.eth_s == 3, "Compra en interfaz incorrecta")
 verificar(mercado.aviso.text.contains("Compra realizada"), "No hay confirmación")
 await capturar("compra")
 await pulsar(mercado.get_node("Barra/Volver"))
 verificar(p.pantalla == ciudad, "No vuelve a ciudad")
 verificar(sesion.cargar() and sesion.inventario.eth_s == 3, "No se mantuvo la compra al volver")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute(ruta)
 if fallos.is_empty(): print("OK: mercado navegable, ocho objetos, compra, saldo, persistencia, guardado anterior y fallos seguros.")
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
 var ruta := OS.get_environment("AURELION_MERCADO_CAPTURAS")
 if not ruta.is_empty():
  for i in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
