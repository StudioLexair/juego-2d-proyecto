extends SceneTree

var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Activa AURELION_PRUEBA_GUARDADO para no modificar tu visita guardada.")
  quit(2)
  return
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
 comprobar(vista.retratos.size() == 13, "No aparecen los 13 héroes")
 var nom := OS.get_environment("AURELION_CAPTURA")
 if not nom.is_empty():
  vista.get_node("Guia").hide()
  await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(nom + "_seleccion.png")
 for i in range(13):
  vista._seleccionar(i)
  vista.get_node("Guia").hide()
  for pestana in ["atributos", "habilidad", "historia"]:
   vista._pestana(pestana)
   await process_frame
   comprobar(vista.escenario.get_global_rect().end.x <= vista.tarjeta.get_global_rect().position.x, "Ficha solapada: %d %s" % [i, pestana])
   comprobar(vista.escenario.get_global_rect().position.x >= 0 and vista.tarjeta.get_global_rect().end.x <= vista.size.x + 1, "Paneles fuera de pantalla")
  comprobar(vista.retratos[i].get_child_count() > 0, "Héroe vacío")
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
  var ciudad = principal.pantalla
  for espera in range(10): await process_frame
  var sesion = root.get_node("Sesion")
  comprobar(ciudad.has_signal("equipo") and sesion.heroe_id == id, "No entró a la ciudad: " + id)
  await process_frame
  comprobar(ciudad.destinos.get_global_rect().end.y <= ciudad.size.y + 1, "Ciudad fuera de pantalla: " + id)
  comprobar(ciudad.barra.get_global_rect().end.y <= ciudad.destinos.get_global_rect().position.y, "Cabecera de ciudad solapada: " + id)
  if i == 0 and not nom.is_empty(): root.get_texture().get_image().save_png(nom + "_ciudad.png")
  ciudad.equipo.emit()
  await process_frame
  await process_frame
  var escuadron = principal.pantalla
  comprobar(escuadron.botones.size() == 3, "Escuadrón incompleto: " + id)
  for k in range(3):
   escuadron._elegir(k)
   await process_frame
   comprobar(escuadron.nombre.text == sesion.miembros()[k].name, "Selección incorrecta de miembro")
   comprobar(escuadron.imagen.texture != null, "Sprite de miembro ausente")
   comprobar(escuadron.contenido.get_global_rect().end.y <= escuadron.size.y + 1, "Escuadrón fuera de pantalla")
  if i == 0 and not nom.is_empty(): root.get_texture().get_image().save_png(nom + "_escuadron.png")
  escuadron.volver.emit()
  await process_frame
  ciudad = principal.pantalla
  ciudad.gremio.emit()
  await process_frame
  await process_frame
  var gremio = principal.pantalla
  for espera in range(10): await process_frame
  comprobar(gremio.has_signal("volver"), "No se abrió el gremio")
  comprobar(gremio.contenido.get_global_rect().end.y <= gremio.size.y + 1, "Gremio fuera de pantalla")
  comprobar(gremio.barra.get_global_rect().end.y <= gremio.contenido.get_global_rect().position.y, "Cabecera de gremio solapada")
  if i == 0 and not nom.is_empty(): root.get_texture().get_image().save_png(nom + "_gremio.png")
  gremio.volver.emit()
  await process_frame
  ciudad = principal.pantalla
  ciudad.salir.emit()
  await process_frame
  var menu = principal.pantalla
  comprobar(menu.has_signal("continuar"), "No volvió al menú")
  sesion.heroe_id = ""
  comprobar(menu.continuar_btn != null, "Falta el botón de continuar")
  menu.continuar_btn.pressed.emit()
  await process_frame
  comprobar(sesion.heroe_id == id and principal.pantalla.has_signal("equipo"), "No restauró la visita: " + id)
  principal.mostrar_seleccion()
  await process_frame
  vista = principal.pantalla
  comprobar(vista.has_signal("elegido"), "No regresó a la selección")
 var sesion = root.get_node("Sesion")
 if OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  DirAccess.remove_absolute(ProjectSettings.globalize_path("user://prueba_visita_test.json"))
 sesion.heroe_id = ""
 principal.mostrar_prologo()
 await process_frame
 var prologo = principal.pantalla
 comprobar(prologo.panel.get_global_rect().end.y <= prologo.size.y, "Prólogo fuera de pantalla")
 if not nom.is_empty():
  await process_frame
  root.get_texture().get_image().save_png(nom + "_prologo.png")
 if fallos.is_empty(): print("OK: flujo de 13 héroes, 26 compañeros, ciudad, gremio, equipo y guardado de visita; sin solapamientos.")
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
 quit(0 if fallos.is_empty() else 1)
