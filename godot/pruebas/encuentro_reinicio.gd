extends SceneTree
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func probar() -> void:
 var s = root.get_node("Sesion")
 var ruta := "user://encuentro_reinicio_test.txt"
 if OS.get_environment("AURELION_ENCUENTRO_FASE") == "escribir":
  var r: Dictionary = {}
  if s.iniciar("mei"): r = s.iniciar_encuentro(456)
  if not r.get("ok", false): printerr("FALLO: creación"); quit(1); return
  var b: DueloEntrenamiento = r.batalla
  if b.luchadores[b.turno].team == "ally": b.actuar("atacar")
  else: b.enemigo_actuar()
  if not s.guardar_encuentro(b.instantanea()): printerr("FALLO: guardar turno"); quit(1); return
  var f := FileAccess.open(ruta, FileAccess.WRITE)
  f.store_string(normal(s.encuentro_guardado))
  f.close()
  print("OK: turno de encuentro escrito en proceso separado.")
  quit(0)
 else:
  var f := FileAccess.open(ruta, FileAccess.READ)
  if f == null: printerr("FALLO: no hay referencia"); quit(1); return
  var esperado := f.get_as_text()
  f.close()
  if not s.cargar() or normal(s.encuentro_guardado) != esperado: printerr("FALLO: no restauró encuentro exacto"); quit(1); return
  var r: Dictionary = s.iniciar_encuentro(999)
  if not r.ok or normal(r.batalla.instantanea()) != esperado: printerr("FALLO: no reanudó el encuentro"); quit(1); return
  var b: DueloEntrenamiento = r.batalla
  var pasos := 0
  while b.resultado == "" and pasos < 500:
   if b.luchadores[b.turno].team == "ally": b.actuar("atacar")
   else: b.enemigo_actuar()
   if not s.guardar_encuentro(b.instantanea()): printerr("FALLO: guardar turno"); quit(1); return
   pasos += 1
  if not b.resultado in ["victoria", "derrota"] or not s.resolver_encuentro().ok or s.resolver_encuentro().ok: printerr("FALLO: resolver"); quit(1); return
  if not s.cargar() or not s.encuentro_guardado.is_empty(): printerr("FALLO: resultado final"); quit(1); return
  DirAccess.remove_absolute("user://prueba_visita_test.json")
  DirAccess.remove_absolute(ruta)
  print("OK: reanudación y resultado en segundo proceso, sin repetir recompensa.")
  quit(0)
