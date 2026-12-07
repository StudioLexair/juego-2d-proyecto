extends SceneTree

var fallos: Array[String] = []
func _initialize() -> void:
 call_deferred("_run")
func comprobar(ok: bool, texto: String) -> void:
 if not ok: fallos.append(texto)
func _run() -> void:
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 await process_frame
 await process_frame
 principal.mostrar_seleccion()
 await process_frame
 await process_frame
 var vista = principal.pantalla
 comprobar(vista.retratos.size() == 13, "No aparecen las 13 miniaturas")
 var nom := OS.get_environment("AURELION_CAPTURA")
 if not nom.is_empty(): root.get_texture().get_image().save_png(nom + "_seleccion.png")
 for i in range(13):
  vista._seleccionar(i)
  for pestana in ["atributos", "habilidad", "historia"]:
   vista._pestana(pestana)
   await process_frame
   comprobar(vista.tarjeta.get_global_rect().end.y <= vista.scroll.get_global_rect().position.y, "Ficha solapada: %d %s" % [i, pestana])
   comprobar(vista.escenario.get_global_rect().position.x >= 0 and vista.tarjeta.get_global_rect().end.x <= vista.size.x + 1, "Paneles fuera de pantalla")
  comprobar(vista.retratos[i].get_child_count() > 0, "Miniatura vacía")
  var id: String = root.get_node("Catalogo").heroes[i].id
  vista.elegir.pressed.emit()
  await process_frame
  var llegada = principal.pantalla
  comprobar(llegada.heroe.id == id, "Llegada a héroe equivocado")
  llegada._avanzar()
  comprobar(llegada.nombre.text == llegada.heroe.companions[0].name and llegada.imagen.texture != null, "Primer compañero: " + id)
  llegada.detalles = true
  llegada._refrescar()
  comprobar(not llegada.info.text.is_empty(), "Detalle de compañero: " + id)
  await process_frame
  await process_frame
  comprobar(llegada.escenario.get_global_rect().end.y <= llegada.size.y + 1, "Llegada fuera de pantalla: " + id)
  comprobar(llegada.tarjeta.get_global_rect().end.y <= llegada.size.y + 1, "Ficha de compañero desbordada: " + id)
  comprobar(llegada.encabezado.get_global_rect().end.y <= llegada.escenario.get_global_rect().position.y, "Encabezado solapado: " + id)
  if i == 0 and not nom.is_empty():
   await process_frame
   root.get_texture().get_image().save_png(nom + "_llegada.png")
  llegada._avanzar()
  comprobar(llegada.nombre.text == llegada.heroe.companions[1].name and llegada.imagen.texture != null, "Segundo compañero: " + id)
  llegada._avanzar()
  comprobar(llegada.paso == 3, "Fin de presentación: " + id)
  llegada._avanzar()
  await process_frame
  vista = principal.pantalla
  comprobar(vista.has_signal("elegido"), "No regresó a la selección")
 principal.mostrar_prologo()
 await process_frame
 var prologo = principal.pantalla
 comprobar(prologo.panel.get_global_rect().end.y <= prologo.size.y, "Prólogo fuera de pantalla")
 if not nom.is_empty():
  await process_frame
  root.get_texture().get_image().save_png(nom + "_prologo.png")
 if fallos.is_empty(): print("OK: flujo de 13 héroes y 26 compañeros; fichas y pantalla sin solapamientos.")
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
 quit(0 if fallos.is_empty() else 1)
