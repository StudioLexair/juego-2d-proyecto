extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var c = root.get_node("Catalogo")
 var casos: Array = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_rangos.json"))
 var errores := 0
 var goblin: Dictionary = {}
 for m in c.monstruos:
  if m.id == "goblin": goblin = m
 for i in range(casos.size()):
  var r: Dictionary = casos[i]
  if r.id != RangosAurelion.IDS[i] or r.name != RangosAurelion.NOMBRES[i] or r.rep != RangosAurelion.reputacion(i) or r.nivel != RangosAurelion.nivel(i):
   printerr("FALLO: rango ", i); errores += 1
  if i < 11:
   var f := RangosAurelion.examinadora(goblin, int(r.nivel))
   for k in ["id", "tpl", "name", "team", "level", "maxHp", "hp", "maxMp", "mp", "atk", "def", "mag", "spd", "skills", "boss", "cls", "intel", "caution", "learn", "scale", "drop", "st"]:
    if JSON.stringify(JSON.parse_string(JSON.stringify(f.get(k)))) != JSON.stringify(r.fighter.get(k)):
     printerr("FALLO examinadora rango ", i, " campo ", k, " ", f.get(k), " vs ", r.fighter.get(k)); errores += 1
 if errores == 0: print("OK: 12 rangos y 11 examinadoras comparados con core.ts/actions.ts web; sprite provisional excluido.")
 quit(0 if errores == 0 else 1)
