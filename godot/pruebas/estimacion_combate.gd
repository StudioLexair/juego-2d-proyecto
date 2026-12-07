extends SceneTree
func _initialize() -> void:
 var texto := FileAccess.get_file_as_string("res://pruebas/referencias_estimacion_combate.json")
 var datos = JSON.parse_string(texto)
 if not datos is Array or datos.size() != 192:
  printerr("FALLO: faltan los casos de referencia de la web")
  quit(1)
  return
 var errores := 0
 for caso in datos:
  var actual := EstimacionCombate.estimar(caso.actor, caso.target, caso.skill)
  if absf(actual - float(caso.esperado)) > 0.000001:
   printerr("FALLO: estimación %s vs %s" % [actual, caso.esperado])
   errores += 1
 if errores == 0: print("OK: 192 estimaciones físicas y mágicas comparadas con combat.ts, incluyendo estados y perforación.")
 quit(0 if errores == 0 else 1)
