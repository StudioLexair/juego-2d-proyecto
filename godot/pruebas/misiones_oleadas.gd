extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(ok: bool, s: String) -> void:
 if not ok: fallos.append(s)
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func iniciar_doble(s) -> Dictionary:
 for semilla in range(20):
  s.iniciar("ren")
  var r: Dictionary = s.obtener_tablon(semilla)
  if not r.ok: continue
  for q in r.quests:
   if q.battles == 2:
    var inicio: Dictionary = s.aceptar_mision(q.id, 90)
    if inicio.ok: return {"mision":q, "batalla":inicio.batalla}
 return {}
func vencer(s, b: DueloEntrenamiento) -> Dictionary:
 var e := b.instantanea()
 for i in range(3, e.luchadores.size()): e.luchadores[i].hp = 0
 e.turno = -1
 e.resultado = "victoria"
 comprobar(s.guardar_encuentro(e), "No guardó resultado inyectado")
 return s.resolver_encuentro()
func probar() -> void:
 var s = root.get_node("Sesion")
 s.iniciar("ren")
 var r: Dictionary = s.obtener_tablon(23)
 comprobar(r.ok and r.quests.size() >= 4, "No generó tablón")
 var board := normal(s.misiones.tablon)
 comprobar(s.cargar() and normal(s.misiones.tablon) == board, "Tablón no persistente")
 comprobar(normal(s.obtener_tablon(5).quests) == normal(s.misiones.tablon.quests), "Regeneró tablón vigente")
 # No se inicia una misión si no se puede guardar la aceptación.
 var m0: Dictionary = r.quests[0]
 var ruta_aceptar := ProjectSettings.globalize_path("user://prueba_visita_test.json")
 var copia_aceptar := ruta_aceptar + ".bloqueada_test"
 if FileAccess.file_exists(copia_aceptar): DirAccess.remove_absolute(copia_aceptar)
 comprobar(DirAccess.rename_absolute(ruta_aceptar, copia_aceptar) == OK and DirAccess.make_dir_absolute(ruta_aceptar) == OK, "No bloqueó aceptación")
 var antes_aceptar := normal({"encuentro":s.encuentro_guardado,"misiones":s.misiones,"contador":s.contador_encuentros})
 comprobar(not s.aceptar_mision(m0.id, 11).ok and antes_aceptar == normal({"encuentro":s.encuentro_guardado,"misiones":s.misiones,"contador":s.contador_encuentros}), "Aceptó misión sin guardar")
 DirAccess.remove_absolute(ruta_aceptar)
 comprobar(DirAccess.rename_absolute(copia_aceptar, ruta_aceptar) == OK, "No restauró aceptación")
 var preparado := iniciar_doble(s)
 comprobar(not preparado.is_empty(), "No encontró misión de dos oleadas")
 if preparado.is_empty():
  for f in fallos: printerr("FALLO: ", f)
  quit(1); return
 var q: Dictionary = preparado.mision
 var b: DueloEntrenamiento = preparado.batalla
 var previo: int = s.monedas
 var inicio_dia: int = s.misiones.dia
 var n: int = s.misiones.tablon.quests.size()
 comprobar(b.luchadores.size() == 6 and s.misiones.activa.ola == 0, "Primera oleada incorrecta")
 var anterior := b.instantanea()
 anterior.inventario.pot_s = 4
 for i in range(3, anterior.luchadores.size()): anterior.luchadores[i].hp = 0
 anterior.turno = -1
 anterior.resultado = "victoria"
 comprobar(s.guardar_encuentro(anterior), "No guardó primera victoria")
 var etapa: Dictionary = s.resolver_encuentro()
 comprobar(etapa.ok and etapa.continuar and s.misiones.activa.ola == 1 and s.encuentro_guardado.luchadores.size() == 7, "No pasó a la segunda oleada")
 comprobar(s.monedas > previo and s.inventario.pot_s == 4 and s.misiones.dia == inicio_dia, "Botín o consumibles de primera oleada")
 comprobar(not s.guardar_encuentro(anterior), "Permitió volver a pagar una oleada anterior")
 var snapshot := normal(s.encuentro_guardado)
 comprobar(s.cargar() and normal(s.encuentro_guardado) == snapshot and s.misiones.activa.ola == 1, "No restauró segunda oleada")
 var reinicio: Dictionary = s.iniciar_encuentro(9)
 comprobar(reinicio.ok and reinicio.batalla.luchadores.size() == 7, "Reanudación de segunda oleada")
 var saldo_antes_final: int = s.monedas
 var fama: int = s.misiones.fama
 etapa = vencer(s, reinicio.batalla)
 var premio := roundi(int(q.copper) * (1.0 + fama * .002))
 comprobar(etapa.ok and not etapa.continuar and s.encuentro_guardado.is_empty() and s.misiones.activa.is_empty(), "No finalizó misión")
 comprobar(s.monedas >= saldo_antes_final + premio and s.misiones.rep == q.rep and s.misiones.unidos[q.guild] == q.rep and s.misiones.fama == fama + 4, "Recompensa de misión")
 comprobar(s.misiones.dia == inicio_dia + 1 and s.misiones.tablon.quests.size() == n - 1 and s._buscar_mision(s.misiones, q.id).is_empty(), "Día o retirada del tablón")
 comprobar(not s.resolver_encuentro().ok and s.cargar() and s.misiones.activa.is_empty(), "Repitió premio o no persistió misión")
 # Perder en la segunda conserva el premio de la primera y deja el encargo.
 preparado = iniciar_doble(s)
 q = preparado.mision
 etapa = vencer(s, preparado.batalla)
 comprobar(etapa.ok and etapa.continuar, "No inició segunda etapa de derrota")
 var antes_derrota: int = s.monedas
 var e: Dictionary = etapa.batalla.instantanea()
 for i in range(3): e.luchadores[i].hp = 0
 e.turno = -1
 e.resultado = "derrota"
 comprobar(s.guardar_encuentro(e), "No guardó derrota")
 etapa = s.resolver_encuentro()
 comprobar(etapa.ok and s.misiones.activa.is_empty() and not s._buscar_mision(s.misiones, q.id).is_empty() and s.monedas == antes_derrota - floori(antes_derrota * .1) and s.misiones.dia == 6, "Derrota de misión o recompensas previas")
 # Huida deja la misión sin completar.
 preparado = iniciar_doble(s)
 q = preparado.mision
 e = preparado.batalla.instantanea()
 e.turno = -1
 e.resultado = "huida"
 comprobar(s.guardar_encuentro(e) and s.resolver_encuentro().ok and not s._buscar_mision(s.misiones, q.id).is_empty() and s.misiones.dia == 4, "Huida consume misión")
 # Misión de una sola oleada.
 var unica: Dictionary = {}
 for semilla in range(20):
  s.iniciar("ren")
  for item in s.obtener_tablon(semilla).quests:
   if item.battles == 1: unica = item; break
  if not unica.is_empty(): break
 var r_unica: Dictionary = s.aceptar_mision(unica.id, 41)
 var fin_unica: Dictionary = vencer(s, r_unica.batalla)
 comprobar(fin_unica.ok and not fin_unica.continuar and s.misiones.activa.is_empty() and s.misiones.dia == 5, "Misión de una oleada")
 # Fallo en liquidación entre oleadas: ni progreso ni premios se confirman.
 preparado = iniciar_doble(s)
 e = preparado.batalla.instantanea()
 for i in range(3, e.luchadores.size()): e.luchadores[i].hp = 0
 e.turno = -1
 e.resultado = "victoria"
 comprobar(s.guardar_encuentro(e), "No guardó victoria para fallo")
 var ruta := ProjectSettings.globalize_path("user://prueba_visita_test.json")
 var copia := ruta + ".bloqueada_test"
 if FileAccess.file_exists(copia): DirAccess.remove_absolute(copia)
 comprobar(DirAccess.rename_absolute(ruta, copia) == OK and DirAccess.make_dir_absolute(ruta) == OK, "No bloqueó guardado")
 var estado_antes := normal({"monedas":s.monedas,"progreso":s.progreso,"encuentro":s.encuentro_guardado,"misiones":s.misiones})
 comprobar(not s.resolver_encuentro().ok and estado_antes == normal({"monedas":s.monedas,"progreso":s.progreso,"encuentro":s.encuentro_guardado,"misiones":s.misiones}), "Pagó oleada sin guardar")
 DirAccess.remove_absolute(ruta)
 comprobar(DirAccess.rename_absolute(copia, ruta) == OK, "No restauró fichero")
 comprobar(s.resolver_encuentro().get("continuar", false) and s.misiones.activa.ola == 1, "No reintentó oleada")
 # Renovación tras cinco días: la posada avanza día local.
 s.iniciar("ren")
 s.obtener_tablon(1)
 var primero := normal(s.misiones.tablon)
 for i in range(5): comprobar(s.descansar_posada().ok, "No pudo descansar")
 comprobar(s.misiones.dia == 9 and s.obtener_tablon(2).ok and normal(s.misiones.tablon) != primero and s.misiones.tablon.day == 9, "No renovó tablón")
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: misiones, dos oleadas, cuatro rivales, guardado, premios únicos, derrota, huida y renovación.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
