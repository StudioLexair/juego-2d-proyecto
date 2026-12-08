extends SceneTree
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func probar() -> void:
 var s = root.get_node("Sesion")
 var ruta := "user://rangos_reinicio_test.txt"
 if OS.get_environment("AURELION_RANGOS_FASE") == "escribir":
  s.iniciar("ren")
  s.progreso.ren.level = 4
  s.misiones.rep = 60
  if not s._guardar_economia(s.monedas, s.inventario): printerr("FALLO: preparación"); quit(1); return
  var r: Dictionary = s.iniciar_examen(12)
  if not r.ok: printerr("FALLO: inicio"); quit(1); return
  var f := FileAccess.open(ruta, FileAccess.WRITE)
  f.store_string(normal({"encuentro":s.encuentro_guardado,"misiones":s.misiones,"progreso":s.progreso}))
  f.close()
  print("OK: examen escrito en proceso separado.")
 else:
  var f := FileAccess.open(ruta, FileAccess.READ)
  if f == null: printerr("FALLO: referencia"); quit(1); return
  var esperado := f.get_as_text()
  f.close()
  if not s.cargar() or normal({"encuentro":s.encuentro_guardado,"misiones":s.misiones,"progreso":s.progreso}) != esperado: printerr("FALLO: recuperar estado"); quit(1); return
  var r: Dictionary = s.iniciar_encuentro()
  if not r.ok or not r.batalla.sin_huida: printerr("FALLO: restricción huida"); quit(1); return
  var e: Dictionary = r.batalla.instantanea()
  e.luchadores[3].hp = 0
  e.resultado = "victoria"
  e.turno = -1
  if not s.guardar_encuentro(e) or not s.resolver_encuentro().ok or s.resolver_encuentro().ok or not s.cargar() or s.misiones.rango != 1: printerr("FALLO: ascenso persistente"); quit(1); return
  DirAccess.remove_absolute("user://prueba_visita_test.json")
  DirAccess.remove_absolute(ruta)
  print("OK: examen reanudado en otro proceso y ascenso único.")
 quit(0)
