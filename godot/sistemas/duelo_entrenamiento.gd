class_name DueloEntrenamiento
extends RefCounted

# Subconjunto ejecutable de combat.ts para entrenamiento sin recompensas.
# Acciones, estados y habilidades en práctica aislada; no es la campaña completa.
var luchadores: Array = []
var cola: Array = []
var turno: int = -1
var ronda := 0
var resultado := ""
var mensaje := ""
var azar := RandomNumberGenerator.new()
var clases: Dictionary = {}
var habilidades: Dictionary = {}
var objetos: Dictionary = {}
var inventario: Dictionary = {}

static func crear() -> DueloEntrenamiento:
 return DueloEntrenamiento.new()

func iniciar(miembros: Array, valores: Dictionary, plantilla: Dictionary, semilla: int = -1, datos_clases: Dictionary = {}, datos_habilidades: Dictionary = {}, datos_objetos: Dictionary = {}, bolsa: Dictionary = {}) -> void:
 clases = datos_clases
 habilidades = datos_habilidades
 objetos = datos_objetos
 inventario = bolsa.duplicate(true)
 if semilla < 0: azar.randomize()
 else: azar.seed = semilla
 luchadores = []
 for m in miembros:
  var s: Dictionary = valores[m.id]
  luchadores.append({"id": m.id, "name": m.name, "team": "ally", "hp": int(s.hp), "maxHp": int(s.hp), "mp": int(s.mp), "maxMp": int(s.mp), "atk": int(s.atk), "def": int(s.def), "mag": int(s.mag), "spd": int(s.spd), "cls": m.cls, "habilidad": _habilidad_clase(m.cls), "divina": m.get("divineWeapon", {}).get("skillId", ""), "st": _estado()})
 var lv := 1
 luchadores.append({"id": "e0", "name": plantilla.name, "art": plantilla.art, "team": "enemy", "hp": roundi((26 + lv * 15) * float(plantilla.hp) * 1.15), "maxHp": roundi((26 + lv * 15) * float(plantilla.hp) * 1.15), "mp": 44, "maxMp": 44, "atk": roundi((7 + lv * 2.7) * float(plantilla.atk)), "def": roundi((4 + lv * 1.8) * float(plantilla.def)), "mag": roundi((6 + lv * 2.6) * float(plantilla.mag)), "spd": roundi((7 + lv * 0.55) * float(plantilla.spd)), "skills": plantilla.skills.duplicate(), "intel": plantilla.intel, "caution": plantilla.caution, "st": _estado()})
 cola = []
 ronda = 0
 turno = -1
 resultado = ""
 mensaje = "Comienza el entrenamiento. Sin premios ni cambios en la partida."
 siguiente()

func _estado() -> Dictionary:
 return {"guard": false, "stun": 0, "poison": 0, "atkUp": 0, "barrier": 0, "slow": 0, "dodge": false, "taunt": 0, "ward": 0}

func _habilidad_clase(clase: String) -> String:
 if not clases.has(clase): return ""
 for par in clases[clase].kit:
  if int(par[0]) == 1 and par[1] != "atk": return par[1]
 return ""

func _nueva_ronda() -> void:
 ronda += 1
 var orden: Array = []
 for i in range(luchadores.size()):
  if luchadores[i].hp > 0: orden.append({"indice": i, "velocidad": float(luchadores[i].spd) * (0.5 if luchadores[i].st.slow > 0 else 1.0) + azar.randf() * 4.0})
 orden.sort_custom(func(a, b): return a.velocidad > b.velocidad)
 cola.clear()
 for dato in orden: cola.append(dato.indice)

func siguiente() -> void:
 turno = -1
 for intento in range(50):
  if _terminado(): return
  if cola.is_empty(): _nueva_ronda()
  var indice: int = cola.pop_front()
  var f: Dictionary = luchadores[indice]
  if f.hp <= 0: continue
  f.st.guard = false
  for clave in ["barrier", "atkUp", "taunt", "slow", "ward"]:
   if f.st[clave] > 0: f.st[clave] -= 1
  f.mp = mini(f.maxMp, int(f.mp) + ceili(float(f.maxMp) * .04))
  if f.st.poison > 0:
   var veneno := maxi(1, roundi(float(f.maxHp) * .06))
   f.hp = maxi(0, int(f.hp) - veneno)
   f.st.poison -= 1
   mensaje += " %s sufre %d PS por veneno." % [f.name, veneno]
   if f.hp <= 0: continue
  if f.st.stun > 0:
   f.st.stun -= 1
   mensaje += " %s está aturdido y pierde el turno." % f.name
   continue
  turno = indice
  return

func actuar(accion: String) -> bool:
 if resultado != "" or turno < 0 or not accion in ["atacar", "defender"]: return false
 var actor: Dictionary = luchadores[turno]
 if actor.team != "ally": return false
 if accion == "defender":
  actor.st.guard = true
  actor.mp = mini(actor.maxMp, int(actor.mp) + ceili(float(actor.maxMp) * .08))
  mensaje = actor.name + " adopta guardia."
 else:
  if habilidades.has("atk"): _ejecutar("atk", turno, luchadores.size() - 1)
  else:
   var objetivo: Dictionary = luchadores.back()
   var dano := _golpear(actor, objetivo)
   mensaje = "%s ataca: %s pierde %d PS%s." % [actor.name, objetivo.name, dano.valor, " (crítico)" if dano.critico else ""]
 siguiente()
 return true

func usar_habilidad(objetivo_indice: int) -> bool:
 if turno < 0: return false
 return _usar_habilidad(luchadores[turno].get("habilidad", ""), objetivo_indice)

func usar_divina(objetivo_indice: int = 0) -> bool:
 if turno < 0: return false
 return _usar_habilidad(luchadores[turno].get("divina", ""), objetivo_indice)

func _usar_habilidad(id: String, objetivo_indice: int) -> bool:
 if resultado != "" or turno < 0 or not habilidades.has(id): return false
 var actor: Dictionary = luchadores[turno]
 if actor.team != "ally": return false
 var habilidad: Dictionary = habilidades[id]
 if int(actor.mp) < int(habilidad.mp): return false
 if habilidad.target in ["ally", "deadAlly"]:
  if objetivo_indice < 0 or objetivo_indice >= luchadores.size(): return false
  var t: Dictionary = luchadores[objetivo_indice]
  if t.team != actor.team or (habilidad.target == "ally" and t.hp <= 0) or (habilidad.target == "deadAlly" and t.hp > 0): return false
 _ejecutar(id, turno, objetivo_indice)
 siguiente()
 return true

func usar_objeto(id: String, objetivo_indice: int) -> bool:
 if resultado != "" or turno < 0 or luchadores[turno].team != "ally": return false
 if not objetos.has(id) or int(inventario.get(id, 0)) <= 0: return false
 var item: Dictionary = objetos[id]
 if item.has("field"): return false
 if not item.get("bomb", false):
  if objetivo_indice < 0 or objetivo_indice >= luchadores.size(): return false
  var t: Dictionary = luchadores[objetivo_indice]
  if t.team != "ally" or (item.get("revive", false) and t.hp > 0) or (not item.get("revive", false) and t.hp <= 0): return false
 var actor: Dictionary = luchadores[turno]
 var r := AccionesCombate.objeto(luchadores, turno, item, objetivo_indice, inventario)
 var resumen := _resumen(r.sucesos)
 mensaje = "%s usa %s%s." % [actor.name, item.name, ": " + resumen if resumen != "" else ""]
 siguiente()
 return true

func huir() -> bool:
 if resultado != "" or turno < 0 or luchadores[turno].team != "ally": return false
 var actor: Dictionary = luchadores[turno]
 var promedio := 0.0
 var cantidad := 0
 for f in luchadores:
  if f.team == "enemy" and f.hp > 0:
   promedio += float(f.spd)
   cantidad += 1
 if cantidad == 0: return false
 promedio /= cantidad
 var probabilidad := clampf(.5 + (float(actor.spd) - promedio) * .03, .25, .9)
 if azar.randf() < probabilidad:
  resultado = "huida"
  mensaje = "El equipo escapa. Tu partida no cambia."
  turno = -1
 else:
  mensaje = "El equipo no consigue huir."
  siguiente()
 return true

func _ejecutar(id: String, actor_indice: int, objetivo_indice: int) -> void:
 var actor: Dictionary = luchadores[actor_indice]
 var habilidad: Dictionary = habilidades[id]
 var r := AccionesCombate.habilidad(luchadores, actor_indice, habilidad, objetivo_indice, azar.randf)
 var resumen := _resumen(r.sucesos)
 mensaje = "%s usa %s%s." % [actor.name, habilidad.name, ": " + resumen if resumen != "" else ""]

func _resumen(sucesos: Array) -> String:
 var partes: Array[String] = []
 for evento in sucesos:
  var t: Dictionary = luchadores[evento.objetivo]
  match evento.tipo:
   "dano": partes.append("%s −%d PS%s" % [t.name.split(" ")[0], evento.valor, " crítico" if evento.critico else ""])
   "curacion": partes.append("%s +%d PS" % [t.name.split(" ")[0], evento.valor])
   "absorcion": partes.append("%s absorbe %d PS" % [t.name.split(" ")[0], evento.valor])
   "mana": partes.append("%s +%d PM" % [t.name.split(" ")[0], evento.valor])
   "curado": partes.append(t.name.split(" ")[0] + " sin veneno")
   "esquiva": partes.append(t.name.split(" ")[0] + " esquiva")
   "efecto": partes.append("%s: %s" % [t.name.split(" ")[0], _nombre_efecto(evento.efecto)])
 return ", ".join(partes)

func _nombre_efecto(id: String) -> String:
 return {"stun": "aturdido", "poison": "veneno", "slow": "lentitud", "atkUp": "ataque aumentado", "barrier": "barrera", "shield": "barrera", "guard": "barrera", "taunt": "provoca", "dodge": "evasión", "ward": "contramagia"}.get(id, id)

func enemigo_actuar() -> bool:
 if resultado != "" or turno < 0 or luchadores[turno].team != "enemy": return false
 var actor: Dictionary = luchadores[turno]
 # El limo usa la puntuación de aiChoose para sus dos habilidades y guardia.
 var decision := decidir_ia_limo(luchadores, turno, habilidades, azar.randf)
 if decision.kind == "defend":
  actor.st.guard = true
  actor.mp = mini(int(actor.maxMp), int(actor.mp) + ceili(float(actor.maxMp) * .08))
  mensaje = actor.name + " adopta guardia."
 else:
  _ejecutar(decision.skill, turno, decision.target)
 siguiente()
 return true

static func decidir_ia_limo(fighters: Array, idx: int, skills: Dictionary, random: Callable) -> Dictionary:
 var a: Dictionary = fighters[idx]
 var foes: Array = []
 var taunter := -1
 for i in range(fighters.size()):
  if fighters[i].team != a.team and fighters[i].hp > 0:
   foes.append(i)
   if taunter < 0 and fighters[i].st.taunt > 0: taunter = i
 var mejor := {"score": -999.0, "kind": "defend", "target": -1, "skill": ""}
 var hp_pct := float(a.hp) / float(a.maxHp)
 var ruido := (1.0 - float(a.intel)) * 6.0
 for sid in a.skills:
  var sk: Dictionary = skills[sid]
  if int(sk.mp) > int(a.mp): continue
  for i in foes:
   var t: Dictionary = fighters[i]
   if taunter >= 0 and i != taunter and float(random.call()) < .8: continue
   var estimado := EstimacionCombate.estimar(a, t, sk)
   var sc := 10.0 * minf(estimado / float(t.hp), 1.2) + (6.0 if estimado >= float(t.hp) else 0.0) + (1.0 - float(t.hp) / float(t.maxHp)) * 3.0 * float(a.intel)
   if t.get("cls", "") in ["healer", "mage"]: sc += 1.8 * float(a.intel)
   if sk.get("effect", "") == "stun" and not t.st.stun: sc += 3.0
   if sk.get("effect", "") == "poison" and not t.st.poison and float(t.hp) > estimado * 2.0: sc += 2.5
   if sk.get("effect", "") == "pierce" and float(t.def) > float(a.atk) * .5: sc += 2.0
   if hp_pct < .3: sc -= float(a.caution) * 5.0
   sc = sc - float(sk.mp) * .04 + float(random.call()) * ruido
   if sc > mejor.score: mejor = {"score": sc, "kind": "skill", "skill": sid, "target": i}
 var defensa := 1.0 + (float(a.caution) * 9.0 + float(a.intel) * 2.0 if hp_pct < .35 else 0.0) + float(random.call()) * ruido
 if defensa > mejor.score: mejor = {"score": defensa, "kind": "defend", "target": -1, "skill": ""}
 return mejor

func _golpear(actor: Dictionary, objetivo: Dictionary) -> Dictionary:
 var dato := resolver_dano(actor, objetivo, azar.randf(), azar.randf())
 objetivo.hp = maxi(0, int(objetivo.hp) - dato.valor)
 return dato

# Los dos números son Math.random() para variación y crítico en perform().
static func resolver_dano(actor: Dictionary, objetivo: Dictionary, variacion: float, tirada_critica: float) -> Dictionary:
 return resolver_dano_habilidad(actor, objetivo, {"kind": "phys", "power": 1.0}, variacion, tirada_critica)

static func resolver_dano_habilidad(actor: Dictionary, objetivo: Dictionary, habilidad: Dictionary, variacion: float, tirada_critica: float) -> Dictionary:
 var estimado := EstimacionCombate.estimar(actor, objetivo, habilidad)
 var dano := estimado * (0.9 + variacion * 0.2)
 var critico: bool = tirada_critica < 0.08 + (float(actor.spd) - float(objetivo.spd)) * .004
 if critico: dano *= 1.5
 return {"valor": maxi(1, roundi(dano)), "critico": critico}

static func resolver_curacion(actor: Dictionary, objetivo: Dictionary, habilidad: Dictionary, variacion: float) -> int:
 return mini(roundi(float(habilidad.power) * (float(actor.mag) + 8.0) * (0.95 + variacion * .10)), int(objetivo.maxHp) - int(objetivo.hp))

func _terminado() -> bool:
 var vivos := 0
 for f in luchadores:
  if f.team == "ally" and f.hp > 0: vivos += 1
 if vivos == 0:
  resultado = "derrota"
  mensaje = "Entrenamiento terminado: derrota. Tu partida no cambia."
 elif luchadores.back().hp <= 0:
  resultado = "victoria"
  mensaje = "Entrenamiento terminado: victoria. Sin premios ni cambios en la partida."
 return resultado != ""
