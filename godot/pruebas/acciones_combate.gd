extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var cat = root.get_node("Catalogo")
 var casos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_acciones.json"))
 if not casos is Array or casos.size() != 198:
  printerr("FALLO: faltan referencias de las 66 habilidades")
  quit(1)
  return
 var errores := 0
 for caso in casos:
  var f: Array = caso.antes.duplicate(true)
  var estado := {"n": 0}
  var tirada := func() -> float:
   var n: int = estado.n
   estado.n += 1
   return float(caso.tiradas[n]) if n < caso.tiradas.size() else .5
  AccionesCombate.habilidad(f, 0, cat.habilidades[caso.skill], int(caso.indice), tirada)
  for i in range(f.size()):
   var esperado: Dictionary = caso.despues[i]
   var iguales := true
   for k in esperado.st:
    if f[i].st[k] != esperado.st[k]: iguales = false
   if f[i].hp != esperado.hp or f[i].mp != esperado.mp or not iguales:
    printerr("FALLO: %s miembro %d esperado %s real %s" % [caso.skill, i, str(esperado), str({"hp":f[i].hp,"mp":f[i].mp,"st":f[i].st})])
    errores += 1
  if estado.n != int(caso.consumidas):
   printerr("FALLO: %s azar: %d vs %d" % [caso.skill, estado.n, caso.consumidas])
   errores += 1
 if errores == 0: print("OK: 198 ejecuciones de las 66 habilidades contra perform de la web, incluidos objetivos, efectos y tiradas.")
 quit(0 if errores == 0 else 1)
