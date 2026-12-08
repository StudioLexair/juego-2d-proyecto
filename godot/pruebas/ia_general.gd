extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var c = root.get_node("Catalogo")
 var casos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_ia_general.json"))
 var fallos := 0
 var patrones := {"heavy": 2.0, "magic": 3.0, "ranged": 4.0, "light": 5.0, "defend": 6.0, "item": 7.0, "total": 27.0}
 for caso in casos:
  if caso.get("tipo", "") == "patrones":
   var a: Dictionary = caso.accion
   var categoria: String = c.habilidades[a.skill].cat if a.kind == "skill" else a.kind
   IACombate.registrar(patrones, categoria)
   for k in patrones:
    if not is_equal_approx(patrones[k], caso.patterns[k]):
     printerr("FALLO patrones ", k, " ", patrones[k], " vs ", caso.patterns[k]); fallos += 1
   continue
  var e := {"n": 0}
  var azar := func() -> float:
   var n: int = e.n
   e.n += 1
   return float(caso.rolls[n % caso.rolls.size()])
  var r := IACombate.elegir(caso.fighters, 3, c.habilidades, caso.patterns, azar)
  if r.kind != caso.kind or r.skill != caso.skill or r.target != caso.target or r.note != caso.note or e.n != caso.consumidas:
   printerr("FALLO IA ", caso.fighters[3].skills, " esperaba ", caso.kind, "/", caso.skill, "/", caso.target, "/", caso.note, "/", caso.consumidas, " real ", r, "/", e.n)
   fallos += 1
 if fallos == 0: print("OK: %d decisiones generales y 4 patrones contrastados con aiChoose y perform web." % (casos.size() - 4))
 quit(0 if fallos == 0 else 1)
