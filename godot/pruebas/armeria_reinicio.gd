extends SceneTree
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Se requiere AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 call_deferred("probar")
func probar() -> void:
 var s = root.get_node("Sesion")
 if OS.get_environment("AURELION_ARMERIA_FASE") == "escribir":
  var ok: bool = s.iniciar("mei") and s.comprar_pieza("a_1").ok and s.cambiar_pieza("mei", "armor", "a_1").ok and s.comprar_suministro("pot_s").ok
  print("Escritura de compra y equipamiento: ", ok)
  quit(0 if ok else 1)
 else:
  var ok: bool = s.cargar() and s.heroe_id == "mei" and s.equipo_personajes.mei.armor == "a_1" and s.mochila_equipo.count("a_0") == 1 and s.inventario.pot_s == 6 and s.monedas == 750 - s.precio_pieza("a_1") - s.precio_suministro("pot_s")
  print("Restauración de equipamiento en proceso independiente: ", ok)
  DirAccess.remove_absolute("user://prueba_visita_test.json")
  quit(0 if ok else 1)
