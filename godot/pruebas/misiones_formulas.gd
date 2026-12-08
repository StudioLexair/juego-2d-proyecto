extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var c = root.get_node("Catalogo")
 var casos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_misiones.json"))
 var fallos := 0
 for caso in casos:
  var gremios: Array = []
  for id in caso.joined:
   var g: Dictionary = c.gremio(id)
   if "valtheris" in g.branches or g.hq == "valtheris": gremios.append(id)
  var estado := {"n": 0}
  var azar := func() -> float:
   estado.n += 1
   return caso.roll
  var r := MisionesAurelia.generar(4, gremios, c.regiones[0].settlements, 1, azar, int(caso.rank))
  if r.quests.size() != caso.board.quests.size() or estado.n != caso.consumidas:
   printerr("FALLO tamaño/azar ", caso.heroe, " ", estado.n, " ", caso.consumidas)
   fallos += 1
   continue
  for i in range(r.quests.size()):
   for k in caso.board.quests[i]:
    if k == "id": continue
    if r.quests[i].get(k) != caso.board.quests[i][k]:
     printerr("FALLO ", caso.heroe, " ", caso.roll, " ", k, " ", r.quests[i].get(k), " vs ", caso.board.quests[i][k]); fallos += 1
 if fallos == 0: print("OK: %d tablones de Aurelia comparados con refreshBoard web; identificadores persistentes propios." % casos.size())
 quit(0 if fallos == 0 else 1)
