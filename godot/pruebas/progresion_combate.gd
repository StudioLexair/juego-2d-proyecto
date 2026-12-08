extends SceneTree
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  quit(2)
  return
 call_deferred("probar")
func probar() -> void:
 var s = root.get_node("Sesion")
 var datos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_progresion.json"))
 var fallos := 0
 var actual := ""
 var miembros_def := {}
 for caso in datos.experiencia:
  if actual != caso.heroe:
   actual = caso.heroe
   s.iniciar(actual)
   miembros_def.clear()
   for m in s.miembros(): miembros_def[m.id] = m
  var miembros: Array = caso.antes.duplicate(true)
  var maximos := func(m: Dictionary, nivel: int) -> Dictionary: return s.atributos_nivel(miembros_def[m.id], nivel)
  var mensajes := ProgresionCombate.otorgar_experiencia(miembros, int(caso.cantidad), maximos)
  if mensajes != caso.msgs:
   printerr("FALLO mensajes ", caso.heroe, " ", caso.cantidad, " ", mensajes, " vs ", caso.msgs)
   fallos += 1
  for i in range(miembros.size()):
   for k in ["level", "exp", "hp"]:
    if miembros[i][k] != caso.despues[i][k]:
     printerr("FALLO progreso ", caso.heroe, " ", caso.cantidad, " ", i, " ", k, " ", miembros[i][k], " vs ", caso.despues[i][k])
     fallos += 1
 for caso in datos.botines:
  var estado := {"n": 0}
  var azar := func() -> float:
   estado.n += 1
   return caso.roll
  var botin := ProgresionCombate.botin(caso.enemigos, caso.hunter, caso.noMoney, azar)
  if botin.experiencia != caso.experiencia or botin.dinero != caso.dinero or botin.materiales != caso.materiales or estado.n != caso.consumidas:
   printerr("FALLO botín ", botin, " vs ", caso)
   fallos += 1
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos == 0: print("OK: %d casos de addExp y %d botines, armas divinas y niveles hasta 99." % [datos.experiencia.size(), datos.botines.size()])
 quit(0 if fallos == 0 else 1)
