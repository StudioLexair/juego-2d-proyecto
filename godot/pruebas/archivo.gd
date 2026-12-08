extends SceneTree
var errores: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(ok: bool, mensaje: String) -> void:
 if not ok: errores.append(mensaje)
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func bloquear() -> void:
 var ruta := ProjectSettings.globalize_path("user://prueba_visita_test.json")
 var copia := ruta + ".bloqueada_test"
 if FileAccess.file_exists(copia): DirAccess.remove_absolute(copia)
 comprobar(DirAccess.rename_absolute(ruta, copia) == OK and DirAccess.make_dir_absolute(ruta) == OK, "No pudo bloquear escritura")
func desbloquear() -> void:
 var ruta := ProjectSettings.globalize_path("user://prueba_visita_test.json")
 DirAccess.remove_absolute(ruta)
 comprobar(DirAccess.rename_absolute(ruta + ".bloqueada_test", ruta) == OK, "No restauró escritura")
func marcar_victoria(s, b: DueloEntrenamiento) -> void:
 var e := b.instantanea()
 for i in range(3, e.luchadores.size()): e.luchadores[i].hp = 0
 e.resultado = "victoria"
 e.turno = -1
 comprobar(s.guardar_encuentro(e), "No guardó victoria")
func probar() -> void:
 var s = root.get_node("Sesion")
 s.iniciar("ren")
 comprobar(s.archivo.bestiario.is_empty() and s.archivo.stats.kills == 0 and s.archivo.stats.quests == 0, "Archivo inicial")
 comprobar(not s.reclamar_logro("k1").ok, "Reclamó sin cumplir")
 var inicio: Dictionary = s.iniciar_encuentro(50)
 comprobar(not s.vender_materiales().ok and not s.vender_equipo().ok and not s.reclamar_logro("k1").ok, "Operó durante encuentro")
 var enemigos: Array = inicio.batalla.luchadores.slice(3)
 marcar_victoria(s, inicio.batalla)
 var antes := normal({"archivo":s.archivo,"encuentro":s.encuentro_guardado,"monedas":s.monedas})
 bloquear()
 comprobar(not s.resolver_encuentro().ok and antes == normal({"archivo":s.archivo,"encuentro":s.encuentro_guardado,"monedas":s.monedas}), "Registró sin guardar")
 desbloquear()
 comprobar(s.resolver_encuentro().ok and s.archivo.stats.kills == 3, "No registró primera oleada")
 for m in enemigos: comprobar(s.archivo.bestiario.get(m.tpl, 0) == enemigos.filter(func(x): return x.tpl == m.tpl).size(), "Conteo incorrecto de " + m.tpl)
 var foto := normal(s.archivo)
 comprobar(not s.resolver_encuentro().ok and s.cargar() and normal(s.archivo) == foto, "Repitió o no guardó registro")
 var saldo: int = s.monedas
 bloquear()
 comprobar(not s.reclamar_logro("k1").ok and s.monedas == saldo and not "k1" in s.archivo.reclamados, "Reclamó sin guardar")
 desbloquear()
 comprobar(s.reclamar_logro("k1").ok and s.monedas == saldo + 100 and not s.reclamar_logro("k1").ok, "Premio de logro no único")
 comprobar(s.cargar() and "k1" in s.archivo.reclamados and s.monedas == saldo + 100, "Logro no persistente")
 # Ni derrota ni huida registran al enemigo.
 for resultado in ["derrota", "huida"]:
  s.iniciar("ren")
  var inicio_sin_victoria: Dictionary = s.iniciar_encuentro(77)
  var e: Dictionary = inicio_sin_victoria.batalla.instantanea()
  e.resultado = resultado
  e.turno = -1
  if resultado == "derrota":
   for i in range(3): e.luchadores[i].hp = 0
  comprobar(s.guardar_encuentro(e) and s.resolver_encuentro().ok and s.archivo.stats.kills == 0 and s.archivo.bestiario.is_empty(), "Registró enemigo en " + resultado)
 # Conteo por oleada, contrato solo al final.
 s.iniciar("ren")
 var q: Dictionary = {}
 for semilla in range(20):
  s.iniciar("ren")
  for item in s.obtener_tablon(semilla).quests:
   if item.battles == 2: q = item; break
  if not q.is_empty(): break
 inicio = s.aceptar_mision(q.id, 9)
 marcar_victoria(s, inicio.batalla)
 var etapa: Dictionary = s.resolver_encuentro()
 comprobar(etapa.ok and etapa.continuar and s.archivo.stats.kills == 3 and s.archivo.stats.quests == 0, "Conteo intermedio")
 marcar_victoria(s, etapa.batalla)
 comprobar(s.resolver_encuentro().ok and s.archivo.stats.kills == 7 and s.archivo.stats.quests == 1, "Conteo final")
 # Venta de materiales atómica.
 s.materiales = {"Gel viscoso": 2, "Oreja de goblin": 1}
 comprobar(s._guardar_economia(s.monedas, s.inventario), "No preparó venta")
 var valor: int = s.valor_venta_materiales()
 saldo = s.monedas
 var materiales := normal(s.materiales)
 bloquear()
 comprobar(not s.vender_materiales().ok and s.monedas == saldo and normal(s.materiales) == materiales, "Vendió sin guardar")
 desbloquear()
 comprobar(s.vender_materiales().ok and s.monedas == saldo + valor and s.materiales.is_empty() and not s.vender_materiales().ok, "Venta materiales incorrecta")
 comprobar(s.cargar() and s.materiales.is_empty() and s.monedas == saldo + valor, "No persistió venta")
 # Venta de mochila no modifica equipo puesto ni arma divina.
 var opciones: Array = s.piezas_en_venta()
 s.mochila_equipo = [opciones[0], opciones[1], opciones[0]]
 comprobar(s._guardar_economia(s.monedas, s.inventario), "No preparó equipo")
 var equipo := normal(s.equipo_personajes)
 var mochila := normal(s.mochila_equipo)
 valor = s.valor_venta_equipo()
 saldo = s.monedas
 bloquear()
 comprobar(not s.vender_equipo().ok and s.monedas == saldo and normal(s.mochila_equipo) == mochila, "Vendió equipo sin guardar")
 desbloquear()
 comprobar(s.vender_equipo().ok and s.mochila_equipo.is_empty() and normal(s.equipo_personajes) == equipo and s.monedas == saldo + valor, "Venta equipo incorrecta")
 comprobar(not s.vender_equipo().ok and s.cargar() and s.mochila_equipo.is_empty(), "Reventa de equipo")
 # v4 sin el nuevo archivo: se conservan rango y progreso, pero no se inventa historial.
 var ruta := "user://prueba_visita_test.json"
 var f := FileAccess.open(ruta, FileAccess.READ)
 var datos: Dictionary = JSON.parse_string(f.get_as_text())
 f.close()
 var previo := normal({"progreso": s.progreso, "misiones": s.misiones, "monedas": s.monedas})
 datos.version = 4
 datos.combate.erase("archivo")
 f = FileAccess.open(ruta, FileAccess.WRITE); f.store_string(JSON.stringify(datos)); f.close()
 comprobar(s.cargar() and s.archivo.bestiario.is_empty() and s.archivo.stats.kills == 0 and previo == normal({"progreso": s.progreso, "misiones": s.misiones, "monedas": s.monedas}), "Migración v4")
 # Una partida v4 con encuentro activo también se puede reanudar.
 s.iniciar("mei")
 var encuentro_viejo: Dictionary = s.iniciar_encuentro(7)
 comprobar(encuentro_viejo.ok, "No preparó encuentro v4")
 var previo_encuentro := normal(s.encuentro_guardado)
 f = FileAccess.open(ruta, FileAccess.READ)
 datos = JSON.parse_string(f.get_as_text())
 f.close()
 datos.version = 4
 datos.combate.erase("archivo")
 f = FileAccess.open(ruta, FileAccess.WRITE); f.store_string(JSON.stringify(datos)); f.close()
 comprobar(s.cargar() and normal(s.encuentro_guardado) == previo_encuentro and s.archivo.stats.kills == 0, "No migró encuentro v4 activo")
 var restaurado: Dictionary = s.iniciar_encuentro()
 if restaurado.ok:
  marcar_victoria(s, restaurado.batalla)
  comprobar(s.resolver_encuentro().ok and s.archivo.stats.kills == 3, "No registró encuentro v4 reanudado")
 else: comprobar(false, "No reanudó encuentro v4")
 datos.version = 5
 f = FileAccess.open(ruta, FileAccess.WRITE); f.store_string(JSON.stringify(datos)); f.close()
 comprobar(not s.cargar(), "Aceptó v5 incompleto")
 datos.combate.archivo = ArchivoAurelion.inicial()
 datos.combate.archivo.reclamados = ["k1", "k1"]
 f = FileAccess.open(ruta, FileAccess.WRITE); f.store_string(JSON.stringify(datos)); f.close()
 comprobar(not s.cargar(), "Aceptó logros duplicados")
 datos.combate.archivo.reclamados = []
 datos.combate.archivo.bestiario = {"no-existe": 1}
 f = FileAccess.open(ruta, FileAccess.WRITE); f.store_string(JSON.stringify(datos)); f.close()
 comprobar(not s.cargar(), "Aceptó criatura inválida")
 DirAccess.remove_absolute(ruta)
 if errores.is_empty(): print("OK: bestiario, logros, dos oleadas, ventas atómicas, fallos y migración v4.")
 else:
  for error in errores: printerr("FALLO: ", error)
 quit(0 if errores.is_empty() else 1)
