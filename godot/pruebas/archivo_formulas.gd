extends SceneTree
func _initialize() -> void: call_deferred("probar")
func probar() -> void:
 var s = root.get_node("Sesion")
 var referencia: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_archivo.json"))
 var errores := 0
 for i in range(referencia.logros.size()):
  var web: Dictionary = referencia.logros[i]
  var local: Dictionary = ArchivoAurelion.LOGROS[i]
  for k in ["id", "nombre", "desc", "meta", "premio"]:
   if web[k] != local[k]: printerr("FALLO logro ", i, " ", k); errores += 1
  for j in range(referencia.situaciones.size()):
   var situacion: Dictionary = referencia.situaciones[j]
   var arch := ArchivoAurelion.inicial()
   arch.stats = situacion.stats
   arch.bestiario = situacion.bestiary
   var n := ArchivoAurelion.avance(local, arch, int(situacion.rankIdx), int(situacion.party[0].level), situacion.joined.size())
   if n != web.avances[j]: printerr("FALLO avance ", local.id, " ", j); errores += 1
 for venta in referencia.ventas:
  # Solo memoria: no se escribe la visita real.
  s.heroe_id = "mei" if venta.comerciante else "ren"
  s.materiales = {}
  for nombre in venta.mats: s.materiales[nombre] = int(s.materiales.get(nombre, 0)) + 1
  var n: int = s.valor_venta_materiales()
  if n != venta.valor: printerr("FALLO venta materiales ", venta, " vs ", n); errores += 1
 var mochila: Array = []
 for e in referencia.equipo: mochila.append(e.id)
 s.mochila_equipo = mochila
 if s.valor_venta_equipo() != int(referencia.valorEquipo): printerr("FALLO venta equipo"); errores += 1
 if errores == 0: print("OK: 21 logros y 63 avances comparados con Codex.tsx, ocho ventas con priceMod web y venta de equipo.")
 quit(0 if errores == 0 else 1)
