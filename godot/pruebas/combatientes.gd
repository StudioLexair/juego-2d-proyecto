extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var c = root.get_node("Catalogo")
 var datos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_combatientes.json"))
 var monstruos := {}
 for m in c.monstruos: monstruos[m.id] = m
 var fallos := 0
 for caso in datos.monstruos:
  var real := Combatientes.monstruo(monstruos[caso.id], int(caso.level), 0, caso.boss)
  for k in caso.f:
   if k == "st":
    for estado in caso.f.st:
     if real.st[estado] != caso.f.st[estado]: fallos += 1
   elif k == "skills":
    if real.skills != caso.f.skills: fallos += 1
   elif real.get(k) != caso.f[k]:
    printerr("FALLO monstruo %s nivel %d jefe %s campo %s: %s / %s" % [caso.id, caso.level, caso.boss, k, real.get(k), caso.f[k]])
    fallos += 1
 for caso in datos.clases:
  if Combatientes.habilidades_clase(c.clases[caso.cls], int(caso.level)) != caso.skills:
   printerr("FALLO clase ", caso.cls, " nivel ", caso.level)
   fallos += 1
 if fallos == 0: print("OK: %d monstruos normales/jefes y %d kits por nivel comparados con la web." % [datos.monstruos.size(), datos.clases.size()])
 quit(0 if fallos == 0 else 1)
