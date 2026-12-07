extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Activa AURELION_PRUEBA_GUARDADO para proteger tu visita.")
  quit(2)
  return
 call_deferred("_probar")
func _probar() -> void:
 var sesion = root.get_node("Sesion")
 sesion.iniciar("mei")
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 for i in range(5): await process_frame
 var menu = principal.get_node("Menu")
 var botones = [menu.get_node("Columna/Continuar"), menu.get_node("Columna/Historia"), menu.get_node("Columna/Seleccion")]
 for boton in botones:
  if not boton.visible: fallos.append("Botón oculto: " + boton.name)
  var r: Rect2 = boton.get_global_rect()
  if r.position.x < 0 or r.position.y < 0 or r.end.x > menu.size.x or r.end.y > menu.size.y:
   fallos.append("Botón fuera de pantalla: " + boton.name)
  if boton.get_theme_stylebox("normal") is not StyleBoxTexture: fallos.append("Falta sprite en " + boton.name)
  if boton.get_theme_stylebox("hover") is not StyleBoxTexture: fallos.append("Falta estado hover en " + boton.name)
  if boton.get_theme_stylebox("focus") is StyleBoxEmpty: fallos.append("Falta señal de foco en " + boton.name)
 for i in range(2):
  if botones[i].get_global_rect().end.y > botones[i + 1].get_global_rect().position.y: fallos.append("Botones solapados")
 var captura := OS.get_environment("AURELION_CAPTURA_MENU")
 if not captura.is_empty():
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(captura)
 DirAccess.remove_absolute(ProjectSettings.globalize_path("user://prueba_visita_test.json"))
 if fallos.is_empty(): print("OK: menú, botones en atlas, foco y disposición con visita guardada.")
 else:
  for f in fallos: printerr("FALLO: ",f)
 quit(0 if fallos.is_empty() else 1)
