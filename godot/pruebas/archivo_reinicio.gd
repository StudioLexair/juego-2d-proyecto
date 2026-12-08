extends SceneTree
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func probar() -> void:
 var s = root.get_node("Sesion")
 var ruta := "user://archivo_reinicio_test.txt"
 if OS.get_environment("AURELION_ARCHIVO_FASE") == "escribir":
  s.iniciar("ren")
  var r: Dictionary = s.iniciar_encuentro(90)
  var e: Dictionary = r.batalla.instantanea()
  for i in range(3, e.luchadores.size()): e.luchadores[i].hp = 0
  e.resultado = "victoria"
  e.turno = -1
  if not s.guardar_encuentro(e) or not s.resolver_encuentro().ok or not s.reclamar_logro("k1").ok: printerr("FALLO: preparar archivo"); quit(1); return
  var f := FileAccess.open(ruta, FileAccess.WRITE)
  f.store_string(normal({"archivo":s.archivo,"materiales":s.materiales,"monedas":s.monedas}))
  f.close()
  print("OK: archivo escrito en un proceso.")
 else:
  var f := FileAccess.open(ruta, FileAccess.READ)
  if f == null: printerr("FALLO: falta referencia"); quit(1); return
  var esperado := f.get_as_text()
  f.close()
  if not s.cargar() or normal({"archivo":s.archivo,"materiales":s.materiales,"monedas":s.monedas}) != esperado or s.reclamar_logro("k1").ok: printerr("FALLO: restauración o premio duplicado"); quit(1); return
  var dinero: int = s.monedas
  var valor: int = s.valor_venta_materiales()
  if valor > 0 and (not s.vender_materiales().ok or s.monedas != dinero + valor or not s.cargar() or not s.materiales.is_empty()): printerr("FALLO: venta"); quit(1); return
  DirAccess.remove_absolute("user://prueba_visita_test.json")
  DirAccess.remove_absolute(ruta)
  print("OK: archivo restaurado en otro proceso, premio único y venta.")
 quit(0)
