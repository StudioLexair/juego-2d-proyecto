extends SceneTree
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Se requiere AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 call_deferred("probar")
func probar() -> void:
 var sesion = root.get_node("Sesion")
 if OS.get_environment("AURELION_MERCADO_FASE") == "escribir":
  var bien: bool = sesion.iniciar("mei") and sesion.comprar_suministro("eth_s").ok
  print("Escritura de visita y compra: ", bien)
  quit(0 if bien else 1)
 else:
  var bien: bool = sesion.cargar() and sesion.heroe_id == "mei" and sesion.inventario.eth_s == 3 and sesion.monedas == 750 - sesion.precio_suministro("eth_s")
  print("Restauración en proceso independiente: ", bien)
  DirAccess.remove_absolute("user://prueba_visita_test.json")
  quit(0 if bien else 1)
