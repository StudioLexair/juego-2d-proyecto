extends SceneTree
var fallos: Array[String] = []
var cantidad := 0
var zonas := 0
func _initialize() -> void:
 call_deferred("probar")
func recorrer(n: Node) -> void:
 if n is Button:
  var b := n as Button
  var zona := b.name == "Zona" and "/Escenario/Heroe" in str(b.get_path())
  if zona:
   zonas += 1
   for estado in ["normal", "hover", "pressed", "disabled", "focus"]:
    if not b.get_theme_stylebox(estado) is StyleBoxEmpty: fallos.append("Zona visible: " + str(b.get_path()))
  else:
   cantidad += 1
   if b.flat: fallos.append("Botón plano: " + str(b.get_path()))
   for estado in ["normal", "hover", "pressed", "disabled", "focus"]:
    var caja := b.get_theme_stylebox(estado)
    if not caja is StyleBoxTexture or caja.texture == null: fallos.append("Falta gráfico %s: %s" % [estado, b.get_path()])
    elif caja.texture.resource_path.find("botones_v2/") < 0: fallos.append("Textura inesperada %s: %s" % [estado, b.get_path()])
 for hijo in n.get_children(): recorrer(hijo)
func probar() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Se requiere AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 var sesion = root.get_node("Sesion")
 sesion.iniciar("mei")
 var carga = load("res://escenas/carga.tscn").instantiate()
 carga.set_script(null)
 root.add_child(carga)
 await process_frame
 recorrer(carga)
 carga.queue_free()
 await process_frame
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 for i in range(4): await process_frame
 recorrer(principal.pantalla)
 principal.mostrar_prologo()
 for i in range(3): await process_frame
 recorrer(principal.pantalla)
 principal.mostrar_seleccion()
 for i in range(3): await process_frame
 recorrer(principal.pantalla)
 principal.pantalla._seleccionar(0)
 principal.pantalla.elegir.pressed.emit()
 for i in range(3): await process_frame
 recorrer(principal.pantalla)
 principal.pantalla._avanzar()
 principal.pantalla._avanzar()
 principal.pantalla._avanzar()
 principal.pantalla._avanzar()
 for i in range(4): await process_frame
 recorrer(principal.pantalla)
 principal.pantalla.equipo.emit()
 for i in range(4): await process_frame
 recorrer(principal.pantalla)
 principal.pantalla._elegir(1)
 recorrer(principal.pantalla)
 principal.pantalla.volver.emit()
 for i in range(3): await process_frame
 principal.pantalla.gremio.emit()
 for i in range(3): await process_frame
 recorrer(principal.pantalla)
 if zonas != 13: fallos.append("Se esperaban 13 zonas invisibles; hay %d" % zonas)
 if cantidad < 27: fallos.append("Faltan botones comprobados: %d" % cantidad)
 principal.queue_free()
 await process_frame
 if fallos.is_empty(): print("OK: %d verificaciones de botones gráficos, cinco estados y %d zonas invisibles." % [cantidad, zonas])
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
