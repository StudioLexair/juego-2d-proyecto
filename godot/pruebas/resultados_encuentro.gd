extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(ok: bool, texto: String) -> void:
 if not ok: fallos.append(texto)
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func resultado_forzado(s, tipo: String) -> Dictionary:
 var r: Dictionary = s.iniciar_encuentro(123)
 if not r.ok: return {}
 var e: Dictionary = r.batalla.instantanea()
 e.inventario.pot_s = 4
 e.patrones.total = 6
 e.patrones.heavy = 3
 e.luchadores[0].hp = 1
 e.luchadores[1].hp = 0
 e.luchadores[2].hp = 1
 e.turno = -1
 e.resultado = tipo
 if tipo == "victoria":
  for i in range(3, 6): e.luchadores[i].hp = 0
 if tipo == "derrota":
  for i in range(3): e.luchadores[i].hp = 0
 return e
func probar() -> void:
 var s = root.get_node("Sesion")
 # Migración de guardado original v1 sin extensiones.
 var file := FileAccess.open("user://prueba_visita_test.json", FileAccess.WRITE)
 file.store_string('{"version":1,"heroe_id":"ren"}')
 file.close()
 comprobar(s.cargar() and s.progreso.ren.level == 1 and s.progreso.ren.exp == 0 and s.materiales.is_empty() and s.encuentro_guardado.is_empty(), "No migró guardado v1")
 var incompleto := FileAccess.open("user://prueba_visita_test.json", FileAccess.WRITE)
 incompleto.store_string('{"version":2,"heroe_id":"ren"}')
 incompleto.close()
 comprobar(not s.cargar(), "Aceptó v2 incompleto")
 # Un v2 real sin misiones debe conservar su progreso; v3 incompleto no.
 comprobar(s.iniciar("ren"), "No inició visita para migración v2")
 var ruta_migracion := "user://prueba_visita_test.json"
 var previo := FileAccess.open(ruta_migracion, FileAccess.READ)
 var datos: Dictionary = JSON.parse_string(previo.get_as_text())
 previo.close()
 datos.version = 2
 datos.combate.erase("misiones")
 var salida := FileAccess.open(ruta_migracion, FileAccess.WRITE)
 salida.store_string(JSON.stringify(datos))
 salida.close()
 comprobar(s.cargar() and s.misiones.dia == 4 and s.misiones.fama == 5, "No migró v2 a estado inicial de misiones")
 datos.version = 3
 salida = FileAccess.open(ruta_migracion, FileAccess.WRITE)
 salida.store_string(JSON.stringify(datos))
 salida.close()
 comprobar(not s.cargar(), "Aceptó v3 sin misiones")
 comprobar(s.iniciar("ren"), "No inició visita")
 var e := resultado_forzado(s, "victoria")
 comprobar(not e.is_empty() and s.guardar_encuentro(e), "Victoria inyectada no guardada")
 var antes: int = s.monedas
 var respuesta: Dictionary = s.resolver_encuentro()
 comprobar(respuesta.ok and s.monedas > antes and s.inventario.pot_s == 4, "Premios o consumible de victoria")
 comprobar(s.progreso.ren.level > 1 and s.vitales.ren.hp > 1 and s.vitales.comp_01_caelum.hp > 0, "EXP, curación de nivel o reanimación de compañeros")
 comprobar(s.patrones_combate.total == 6 and s.encuentro_guardado.is_empty(), "Patrones no guardados")
 var estado := normal({"dinero":s.monedas,"progreso":s.progreso,"vitales":s.vitales,"materiales":s.materiales,"patrones":s.patrones_combate})
 comprobar(not s.guardar_encuentro(e), "Aceptó un resultado antiguo tras liquidarlo")
 comprobar(not s.resolver_encuentro().ok and s.cargar() and normal({"dinero":s.monedas,"progreso":s.progreso,"vitales":s.vitales,"materiales":s.materiales,"patrones":s.patrones_combate}) == estado, "Premio duplicado o datos perdidos")
 var siguiente: Dictionary = s.iniciar_encuentro(321)
 comprobar(siguiente.ok and siguiente.batalla.luchadores[0].level == s.progreso.ren.level, "No llevó el nivel real al siguiente encuentro")
 comprobar(siguiente.ok and siguiente.batalla.luchadores[1].skills.has("taunt") and siguiente.batalla.luchadores[2].skills.has("shield"), "No desbloqueó habilidades tras el ascenso")
 comprobar(not s.guardar_encuentro(e), "Aceptó una instantánea de otro encuentro")
 # Derrota: resta 10%, recupera PS/PM, conserva consumos y no da XP.
 s.iniciar("ren")
 e = resultado_forzado(s, "derrota")
 comprobar(s.guardar_encuentro(e), "Derrota no guardada")
 respuesta = s.resolver_encuentro()
 comprobar(respuesta.ok and s.monedas == 675 and s.inventario.pot_s == 4 and s.progreso.ren.level == 1 and s.progreso.ren.exp == 0, "Penalización de derrota")
 for m in s.miembros():
  var maximo: Dictionary = s.atributos(m)
  comprobar(s.vitales[m.id].hp == maximo.hp and s.vitales[m.id].mp == maximo.mp, "No curó derrota")
 # Huida: no hay botín, ni sanción; heridas y objetos persisten.
 s.iniciar("ren")
 e = resultado_forzado(s, "huida")
 comprobar(s.guardar_encuentro(e), "Huida no guardada")
 respuesta = s.resolver_encuentro()
 comprobar(respuesta.ok and s.monedas == 750 and s.vitales.ren.hp == 1 and s.vitales.comp_01_caelum.hp == 0 and s.inventario.pot_s == 4 and s.progreso.ren.exp == 0, "Huida no conserva estado")
 # Posada: precio/curación persistente y falta de fondos no altera datos.
 var precio: int = s.precio_descanso()
 comprobar(s.descansar_posada().ok and s.monedas == 750 - precio and s.vitales.comp_01_caelum.hp > 0, "Descanso no aplicado")
 comprobar(s.cargar() and s.monedas == 750 - precio and s.vitales.comp_01_caelum.hp > 0, "Descanso no persistió")
 s.monedas = 0
 var foto := normal(s.vitales)
 comprobar(not s.descansar_posada().ok and s.monedas == 0 and normal(s.vitales) == foto, "Posada sin fondos")
 # Objeto consumido sobrevive al cierre aun antes del resultado final.
 s.iniciar("mei")
 var activo: Dictionary = s.iniciar_encuentro(123)
 var b: DueloEntrenamiento = activo.batalla
 b.turno = 0
 b.cola = [1, 2, 3, 4, 5]
 b.luchadores[1].hp = 1
 comprobar(s.guardar_encuentro(b.instantanea()), "No guardó turno preparado")
 comprobar(b.usar_objeto("pot_s", 1) and s.guardar_encuentro(b.instantanea()), "No guardó consumo en turno")
 comprobar(s.cargar() and s.encuentro_guardado.inventario.pot_s == 4, "Se perdió el objeto consumido al cerrar")
 var restaurada: Dictionary = s.iniciar_encuentro(999)
 comprobar(restaurada.ok and restaurada.batalla.inventario.pot_s == 4 and restaurada.batalla.luchadores[1].hp > 1, "No reanudó consumo y curación")
 # Simulación de error de reemplazo: no confirmar resultados ni duplicar premio.
 s.iniciar("ren")
 e = resultado_forzado(s, "victoria")
 comprobar(s.guardar_encuentro(e), "No preparó resultado")
 var ruta := ProjectSettings.globalize_path("user://prueba_visita_test.json")
 var copia := ruta + ".bloqueada_test"
 if FileAccess.file_exists(copia): DirAccess.remove_absolute(copia)
 comprobar(DirAccess.rename_absolute(ruta, copia) == OK and DirAccess.make_dir_absolute(ruta) == OK, "No pudo preparar fallo de escritura")
 var estado_antes := normal({"monedas":s.monedas,"progreso":s.progreso,"encuentro":s.encuentro_guardado})
 comprobar(not s.resolver_encuentro().ok and normal({"monedas":s.monedas,"progreso":s.progreso,"encuentro":s.encuentro_guardado}) == estado_antes, "Confirmó resultado sin guardado")
 DirAccess.remove_absolute(ruta)
 comprobar(DirAccess.rename_absolute(copia, ruta) == OK, "No restauró guardado de prueba")
 comprobar(s.resolver_encuentro().ok and not s.resolver_encuentro().ok, "No reintentó resultado exactamente una vez")
 DirAccess.remove_absolute(ruta)
 if fallos.is_empty(): print("OK: migración v1, victoria, derrota, huida, posada, fallo de escritura y recompensa única.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
