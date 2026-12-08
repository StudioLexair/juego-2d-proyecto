extends SceneTree
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func probar() -> void:
 var s = root.get_node("Sesion")
 var ruta := "user://misiones_reinicio_test.txt"
 if OS.get_environment("AURELION_MISION_FASE") == "escribir":
  var q: Dictionary = {}
  for semilla in range(30):
   s.iniciar("ren")
   var datos: Dictionary = s.obtener_tablon(semilla)
   for item in datos.quests:
    if item.battles == 2: q = item; break
   if not q.is_empty(): break
  if q.is_empty(): printerr("FALLO: tablón"); quit(1); return
  var inicio: Dictionary = s.aceptar_mision(q.id, 92)
  var e: Dictionary = inicio.batalla.instantanea()
  for i in range(3, e.luchadores.size()): e.luchadores[i].hp = 0
  e.turno = -1
  e.resultado = "victoria"
  if not s.guardar_encuentro(e) or not s.resolver_encuentro().get("continuar", false): printerr("FALLO: primera oleada"); quit(1); return
  var f := FileAccess.open(ruta, FileAccess.WRITE)
  f.store_string(normal({"encuentro": s.encuentro_guardado, "misiones": s.misiones, "saldo":s.monedas, "progreso":s.progreso}))
  f.close()
  print("OK: segunda oleada escrita para otro proceso.")
 else:
  var f := FileAccess.open(ruta, FileAccess.READ)
  if f == null: printerr("FALLO: falta referencia"); quit(1); return
  var esperado := f.get_as_text()
  f.close()
  if not s.cargar() or normal({"encuentro": s.encuentro_guardado, "misiones": s.misiones, "saldo":s.monedas, "progreso":s.progreso}) != esperado: printerr("FALLO: restauración"); quit(1); return
  var r: Dictionary = s.iniciar_encuentro(10)
  if not r.ok or r.batalla.luchadores.size() != 7 or s.misiones.activa.ola != 1: printerr("FALLO: reanudación"); quit(1); return
  var e: Dictionary = r.batalla.instantanea()
  for i in range(3, e.luchadores.size()): e.luchadores[i].hp = 0
  e.turno = -1
  e.resultado = "victoria"
  if not s.guardar_encuentro(e) or not s.resolver_encuentro().ok or s.resolver_encuentro().ok or not s.cargar() or not s.misiones.activa.is_empty(): printerr("FALLO: liquidación"); quit(1); return
  DirAccess.remove_absolute("user://prueba_visita_test.json")
  DirAccess.remove_absolute(ruta)
  print("OK: oleada y resultado reanudados en otro proceso sin duplicar.")
 quit(0)
