extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var casos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_turnos.json"))
 var errores := 0
 if not casos is Array or casos.size() != 16:
  printerr("FALLO: referencias incompletas")
  quit(1)
  return
 for caso in casos:
  var b := DueloEntrenamiento.crear()
  b.luchadores = caso.antes.duplicate(true)
  b.cola = [0, 1, 2]
  b.ronda = 1
  b.siguiente()
  if b.turno < 0 or b.luchadores[b.turno].id != caso.actor:
   printerr("FALLO actor")
   errores += 1
  for i in range(3):
   var x: Dictionary = b.luchadores[i]
   var y: Dictionary = caso.despues[i]
   if x.hp != y.hp or x.mp != y.mp:
    printerr("FALLO vitales ", i)
    errores += 1
   for clave in y.st:
    if x.st[clave] != y.st[clave]:
     printerr("FALLO estado ", i, " ", clave)
     errores += 1
  var cola_ids: Array = []
  for indice in b.cola: cola_ids.append(b.luchadores[indice].id)
  if cola_ids != caso.cola:
   printerr("FALLO cola")
   errores += 1
 if errores == 0: print("OK: 16 turnos comparados con nextActor web: veneno, muerte, aturdimiento, duración y maná.")
 quit(0 if errores == 0 else 1)
