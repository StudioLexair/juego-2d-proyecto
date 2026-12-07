extends SceneTree
func _initialize() -> void:
 call_deferred("_run")
func _run() -> void:
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 await process_frame
 principal.mostrar_seleccion()
 await process_frame
 var vista = principal.pantalla
 var panels = []
 var scroll: ScrollContainer
 for child in vista.get_children():
  if child is PanelContainer: panels.append(child)
  if child is ScrollContainer: scroll = child
 var errores := 0
 for i in range(13):
  vista._seleccionar(i)
  for pestana in ["atributos", "habilidad", "historia"]:
   vista._pestana(pestana)
   await process_frame
   await process_frame
   if panels[1].get_global_rect().end.y > scroll.get_global_rect().position.y:
    print("SOLAPAMIENTO: ", i, " ", pestana, " ", panels[1].get_global_rect().end.y)
    errores += 1
 principal.mostrar_prologo()
 await process_frame
 vista = principal.pantalla
 for i in range(root.get_node("Catalogo").prologo.size()):
  vista.indice = i
  vista._refrescar()
  await process_frame
  if vista.texto.get_global_rect().end.y > vista.panel.get_global_rect().end.y - 45:
   print("TEXTO EXCESIVO: ", i, " ", vista.texto.get_global_rect().end.y)
   errores += 1
 print("Disposiciones revisadas: 39 fichas y 25 diálogos; errores: ", errores)
 quit(1 if errores else 0)
