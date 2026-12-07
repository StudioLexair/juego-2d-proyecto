extends SceneTree
# Comprueba la causa concreta reportada por el editor; no equivale a inspeccionar
# todas las advertencias posibles de Godot, cuya lista no está expuesta aquí.
var fallos: Array[String] = []
var revisados := 0
func _initialize() -> void:
 call_deferred("revisar")
func revisar() -> void:
 for escena in ["carga", "principal", "menu", "prologo", "seleccion", "llegada", "ciudad", "escuadron", "gremio"]:
  var packed: PackedScene = load("res://escenas/%s.tscn" % escena)
  var instancia = packed.instantiate()
  visitar(instancia, escena)
  instancia.free()
 if fallos.is_empty(): print("OK: %d nodos inspeccionados; Labels con ajuste automático tienen ancho mínimo positivo." % revisados)
 else:
  for fallo in fallos: printerr(fallo)
 quit(0 if fallos.is_empty() else 1)
func visitar(n: Node, escena: String) -> void:
 revisados += 1
 if n is Label and n.autowrap_mode != TextServer.AUTOWRAP_OFF and n.custom_minimum_size.x <= 0:
  fallos.append("%s %s: autowrap sin ancho mínimo" % [escena, n.get_path() if n.is_inside_tree() else n.name])
 for h in n.get_children(): visitar(h, escena)
