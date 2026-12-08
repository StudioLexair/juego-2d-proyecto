extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"): quit(2); return
 call_deferred("probar")
func comprobar(c: bool, msg: String) -> void:
 if not c: fallos.append(msg)
func normalizado(x: Variant) -> String:
 return JSON.stringify(JSON.parse_string(JSON.stringify(x)))
func probar() -> void:
 var s = root.get_node("Sesion")
 comprobar(s.iniciar("ren"), "Inicio")
 var r: Dictionary = s.iniciar_encuentro(123)
 comprobar(r.ok, "No se inició: " + r.get("mensaje", ""))
 if not r.ok:
  for f in fallos: printerr("FALLO: ", f)
  quit(1); return
 var b: DueloEntrenamiento = r.batalla
 comprobar(b.luchadores.size() == 6 and not s.encuentro_guardado.is_empty(), "No hay encuentro guardado")
 var foto := normalizado(s.encuentro_guardado)
 comprobar(s.cargar() and normalizado(s.encuentro_guardado) == foto, "No se restauró el turno")
 var repetido: Dictionary = s.iniciar_encuentro(999)
 comprobar(repetido.ok and normalizado(repetido.batalla.instantanea()) == foto, "Reanudar generó combate nuevo")
 # Rehidratar dos veces desde el mismo turno conserva la secuencia aleatoria.
 var otro: Dictionary = s.iniciar_encuentro(1)
 var b1: DueloEntrenamiento = repetido.batalla
 var b2: DueloEntrenamiento = otro.batalla
 if b1.luchadores[b1.turno].team == "ally":
  b1.actuar("atacar")
  b2.actuar("atacar")
 else:
  b1.enemigo_actuar()
  b2.enemigo_actuar()
 comprobar(normalizado(b1.instantanea()) == normalizado(b2.instantanea()), "El azar no se reanuda de forma reproducible")
 repetido = s.iniciar_encuentro(999)
 # Control de corrupción y protección frente a resultado duplicado.
 var erroneo: Dictionary = b.instantanea()
 erroneo.luchadores[0].hp = -1
 comprobar(not s.guardar_encuentro(erroneo) and normalizado(s.encuentro_guardado) == foto, "Aceptó instantánea inválida")
 comprobar(not s.resolver_encuentro().ok, "Recompensó antes de terminar")
 # Avanzar como jugador/IA guardando exactamente cada paso.
 b = repetido.batalla
 var pasos := 0
 while b.resultado == "" and b.turno >= 0 and pasos < 500:
  if b.luchadores[b.turno].team == "ally": b.actuar("atacar")
  else: b.enemigo_actuar()
  comprobar(s.guardar_encuentro(b.instantanea()), "No guardó turno %d" % pasos)
  pasos += 1
 comprobar(b.resultado in ["victoria", "derrota"], "Combate no terminó")
 var previo: int = s.monedas
 var resultado: Dictionary = s.resolver_encuentro()
 comprobar(resultado.ok and s.encuentro_guardado.is_empty(), "No se aplicó resultado")
 var al_terminar := normalizado({"saldo": s.monedas, "progreso": s.progreso, "vitales": s.vitales, "inv": s.inventario, "mats": s.materiales})
 comprobar(not s.resolver_encuentro().ok, "Se aplicó el resultado dos veces")
 comprobar(s.cargar() and normalizado({"saldo": s.monedas, "progreso": s.progreso, "vitales": s.vitales, "inv": s.inventario, "mats": s.materiales}) == al_terminar, "No se restauró el resultado final")
 if b.resultado == "victoria": comprobar(s.monedas > previo and s.progreso.ren.exp > 0, "Victoria sin XP/monedas")
 else: comprobar(s.monedas == previo - floori(previo * .1), "Penalización de derrota")
 # Los trece escuadrones pueden iniciar, guardar cada turno y resolver.
 var catalogo = root.get_node("Catalogo")
 for hero in catalogo.heroes:
  s.iniciar(hero.id)
  var partida: Dictionary = s.iniciar_encuentro(43)
  if not partida.ok:
   comprobar(false, "No creó encuentro de " + hero.id)
   continue
  var duelo: DueloEntrenamiento = partida.batalla
  var turnos := 0
  while duelo.resultado == "" and duelo.turno >= 0 and turnos < 400:
   if duelo.luchadores[duelo.turno].team == "ally": duelo.actuar("atacar")
   else: duelo.enemigo_actuar()
   if not s.guardar_encuentro(duelo.instantanea()):
    comprobar(false, "Fallo al guardar turno para " + hero.id)
    break
   turnos += 1
  comprobar(duelo.resultado in ["victoria", "derrota"] and turnos < 400, "No terminó encuentro de " + hero.id)
  comprobar(s.resolver_encuentro().ok and s.encuentro_guardado.is_empty(), "No aplicó resultado de " + hero.id)
  comprobar(s.cargar() and s.heroe_id == hero.id, "No restauró visita de " + hero.id)
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: encuentro persistente, restauración de turno, resultado atómico y rechazo de duplicados.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
