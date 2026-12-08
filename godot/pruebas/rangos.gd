extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(v: bool, mensaje: String) -> void:
 if not v: fallos.append(mensaje)
func normal(x: Variant) -> String: return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func activar_requisitos(s, nivel: int = 4, rep: int = 60) -> void:
 s.progreso[s.heroe_id].level = nivel
 s.misiones.rep = rep
 comprobar(s._guardar_economia(s.monedas, s.inventario), "No pudo preparar requisitos")
func finalizar(s, resultado: String) -> Dictionary:
 var e: Dictionary = s.encuentro_guardado.duplicate(true)
 if resultado == "victoria": e.luchadores[3].hp = 0
 else:
  for i in range(3): e.luchadores[i].hp = 0
 e.resultado = resultado
 e.turno = -1
 comprobar(s.guardar_encuentro(e), "No guardó resultado " + resultado)
 return s.resolver_encuentro()
func probar() -> void:
 var s = root.get_node("Sesion")
 comprobar(s.iniciar("ren"), "No inició")
 var req: Dictionary = s.requisitos_ascenso()
 comprobar(not req.puede and req.nivel_requerido == 4 and req.rep_requerida == 60, "Requisitos iniciales")
 comprobar(not s.iniciar_examen().ok, "Inició examen sin requisitos")
 activar_requisitos(s, 3, 60)
 comprobar(not s.requisitos_ascenso().puede, "Aceptó nivel insuficiente")
 activar_requisitos(s, 4, 59)
 comprobar(not s.requisitos_ascenso().puede, "Aceptó reputación insuficiente")
 activar_requisitos(s)
 # Error al aceptar: el examen no se crea ni altera memoria.
 var ruta := ProjectSettings.globalize_path("user://prueba_visita_test.json")
 var copia := ruta + ".bloqueada_test"
 if FileAccess.file_exists(copia): DirAccess.remove_absolute(copia)
 comprobar(DirAccess.rename_absolute(ruta, copia) == OK and DirAccess.make_dir_absolute(ruta) == OK, "No bloqueó escritura")
 var estado_antes := normal({"misiones":s.misiones, "encuentro":s.encuentro_guardado,"contador":s.contador_encuentros})
 comprobar(not s.iniciar_examen(5).ok and estado_antes == normal({"misiones":s.misiones, "encuentro":s.encuentro_guardado,"contador":s.contador_encuentros}), "Aceptó examen sin persistir")
 DirAccess.remove_absolute(ruta)
 comprobar(DirAccess.rename_absolute(copia, ruta) == OK, "No restauró fichero")
 var r: Dictionary = s.iniciar_examen(5)
 comprobar(r.ok and r.batalla.luchadores.size() == 4 and r.batalla.luchadores[3].maxHp == 227 and not s.misiones.examen.is_empty(), "No preparó examinadora")
 var b: DueloEntrenamiento = r.batalla
 b.turno = 0
 comprobar(not b.huir(), "Permitió huida del examen")
 var huida: Dictionary = s.encuentro_guardado.duplicate(true)
 huida.resultado = "huida"
 huida.turno = -1
 comprobar(not s.guardar_encuentro(huida), "Persistió huida prohibida")
 comprobar(s.cargar() and not s.misiones.examen.is_empty(), "No cargó examen")
 r = s.iniciar_encuentro()
 comprobar(r.ok and r.batalla.sin_huida and r.batalla.luchadores[3].name == "Examinadora Brega", "Reanudación sin restricciones")
 # En derrota del examen la web cura sin pérdida de dinero ni días.
 var saldo: int = s.monedas
 var dia: int = s.misiones.dia
 r = finalizar(s, "derrota")
 comprobar(r.ok and s.monedas == saldo and s.misiones.dia == dia and s.misiones.rep == 60 and s.misiones.rango == 0 and s.misiones.examen.is_empty(), "Penalización incorrecta en examen")
 for m in s.miembros():
  var stats: Dictionary = s.atributos(m)
  comprobar(s.vitales[m.id].hp == stats.hp and s.vitales[m.id].mp == stats.mp, "No curó tras examen")
 r = s.iniciar_examen(14)
 comprobar(r.ok, "No pudo reintentar")
 var e: Dictionary = s.encuentro_guardado.duplicate(true)
 e.luchadores[3].hp = 0
 e.resultado = "victoria"
 e.turno = -1
 comprobar(s.guardar_encuentro(e), "No guardó victoria")
 comprobar(DirAccess.rename_absolute(ruta, copia) == OK and DirAccess.make_dir_absolute(ruta) == OK, "No bloqueó liquidación")
 estado_antes = normal({"misiones":s.misiones,"progreso":s.progreso,"encuentro":s.encuentro_guardado,"monedas":s.monedas})
 comprobar(not s.resolver_encuentro().ok and estado_antes == normal({"misiones":s.misiones,"progreso":s.progreso,"encuentro":s.encuentro_guardado,"monedas":s.monedas}), "Confirmó ascenso sin escritura")
 DirAccess.remove_absolute(ruta)
 comprobar(DirAccess.rename_absolute(copia, ruta) == OK, "No restauró liquidación")
 r = s.resolver_encuentro()
 comprobar(r.ok and s.misiones.rango == 1 and s.misiones.rep == 0 and s.monedas == saldo and s.misiones.dia == dia and s.misiones.examen.is_empty(), "Ascenso o premio incorrecto")
 comprobar(s.progreso.ren.level > 4 or s.progreso.ren.exp > 0, "Examen no concedió EXP")
 comprobar(not s.resolver_encuentro().ok and s.cargar() and s.misiones.rango == 1, "Duplicó ascenso o no persistió")
 req = s.requisitos_ascenso()
 comprobar(req.nivel_requerido == 9 and req.rep_requerida == 195, "Requisitos F→E incorrectos")
 # Al subir a F, el tablón de Aurelia puede generar tier 1 y sus enemigos usan ese tier.
 var q1: Dictionary = {}
 for semilla in range(100):
  s.misiones.tablon = {"day": 0, "quests": []}
  var ofertas: Dictionary = s.obtener_tablon(semilla)
  if not ofertas.ok: continue
  for q in ofertas.quests:
   if q.tier == 1: q1 = q; break
  if not q1.is_empty(): break
 comprobar(not q1.is_empty(), "No generó misión tier 1 tras ascenso")
 if not q1.is_empty():
  var mision: Dictionary = s.aceptar_mision(q1.id, 31)
  comprobar(mision.ok, "No aceptó misión tier 1")
  if mision.ok:
   for enemigo in mision.batalla.luchadores.slice(3):
    comprobar(enemigo.level >= 5 and enemigo.level <= 7, "Nivel de enemigo tier 1 incorrecto")
   var instantanea: Dictionary = mision.batalla.instantanea()
   instantanea.resultado = "huida"
   instantanea.turno = -1
   comprobar(s.guardar_encuentro(instantanea) and s.resolver_encuentro().ok, "No salió de prueba tier 1")
 # Todas las transiciones hasta EX y el tope máximo.
 s.iniciar("ren")
 for indice in range(11):
  activar_requisitos(s, RangosAurelion.nivel(indice), RangosAurelion.reputacion(indice))
  var examen: Dictionary = s.iniciar_examen(100 + indice)
  comprobar(examen.ok, "No inició examen de rango %d" % indice)
  if examen.ok:
   var aprobado: Dictionary = finalizar(s, "victoria")
   comprobar(aprobado.ok and s.misiones.rango == indice + 1 and s.misiones.rep == 0, "No ascendió desde rango %d" % indice)
 comprobar(s.requisitos_ascenso().maximo and not s.iniciar_examen().ok, "No respetó rango máximo EX")
 # v3 con misión activa debe conservarse como rango G.
 s.iniciar("ren")
 var board: Dictionary = s.obtener_tablon(1)
 comprobar(s.aceptar_mision(board.quests[0].id, 12).ok, "No preparó migración con misión")
 var f := FileAccess.open(ruta, FileAccess.READ)
 var datos: Dictionary = JSON.parse_string(f.get_as_text())
 f.close()
 datos.version = 3
 datos.combate.misiones.erase("rango")
 datos.combate.misiones.erase("examen")
 f = FileAccess.open(ruta, FileAccess.WRITE)
 f.store_string(JSON.stringify(datos))
 f.close()
 comprobar(s.cargar() and s.misiones.rango == 0 and s.misiones.examen.is_empty() and not s.misiones.activa.is_empty() and not s.encuentro_guardado.is_empty(), "No migró v3 con misión activa")
 datos.version = 4
 f = FileAccess.open(ruta, FileAccess.WRITE)
 f.store_string(JSON.stringify(datos))
 f.close()
 comprobar(not s.cargar(), "Aceptó v4 incompleto")
 DirAccess.remove_absolute(ruta)
 if fallos.is_empty(): print("OK: elegibilidad, examen, ausencia de huida, derrota, ascenso atómico y migración v3.")
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
 quit(0 if fallos.is_empty() else 1)
