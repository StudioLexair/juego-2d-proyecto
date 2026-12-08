extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var catalogo = root.get_node("Catalogo")
 var datos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_ia_limo.json"))
 if not datos is Array or datos.size() != 54:
  printerr("FALLO: referencias de IA incompletas")
  quit(1)
  return
 var errores := 0
 for caso in datos:
  var state := {"n": 0}
  var roll := func() -> float:
   state.n += 1
   return caso.roll
  var r := DueloEntrenamiento.decidir_ia_limo(caso.fighters, 3, catalogo.habilidades, roll)
  if r.kind != caso.kind or r.skill != caso.skill or r.target != int(caso.target) or state.n != int(caso.consumidas):
   printerr("FALLO: IA esperaba %s / %s / %s con %d tiradas y recibió %s con %d" % [caso.kind, caso.skill, caso.target, caso.consumidas, r, state.n])
   errores += 1
 if errores == 0: print("OK: 54 decisiones de IA del limo contrastadas con aiChoose de la web.")
 quit(0 if errores == 0 else 1)
