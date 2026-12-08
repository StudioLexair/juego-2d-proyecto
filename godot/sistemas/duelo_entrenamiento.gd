class_name DueloEntrenamiento
extends RefCounted

# Subconjunto ejecutable de combat.ts para entrenamiento sin recompensas.
# Ataque, guardia y habilidades iniciales de clase; no es el combate completo.
var luchadores: Array = []
var cola: Array = []
var turno: int = -1
var ronda := 0
var resultado := ""
var mensaje := ""
var azar := RandomNumberGenerator.new()
var clases: Dictionary = {}
var habilidades: Dictionary = {}

static func crear() -> DueloEntrenamiento:
 return DueloEntrenamiento.new()

func iniciar(miembros: Array, valores: Dictionary, plantilla: Dictionary, semilla: int = -1, datos_clases: Dictionary = {}, datos_habilidades: Dictionary = {}) -> void:
 clases = datos_clases
 habilidades = datos_habilidades
 if semilla < 0: azar.randomize()
 else: azar.seed = semilla
 luchadores = []
 for m in miembros:
  var s: Dictionary = valores[m.id]
  luchadores.append({"id": m.id, "name": m.name, "team": "ally", "hp": int(s.hp), "maxHp": int(s.hp), "mp": int(s.mp), "maxMp": int(s.mp), "atk": int(s.atk), "def": int(s.def), "mag": int(s.mag), "spd": int(s.spd), "cls": m.cls, "habilidad": _habilidad_clase(m.cls), "st": _estado()})
 var lv := 1
 luchadores.append({"id": "e0", "name": plantilla.name, "art": plantilla.art, "team": "enemy", "hp": roundi((26 + lv * 15) * float(plantilla.hp) * 1.15), "maxHp": roundi((26 + lv * 15) * float(plantilla.hp) * 1.15), "mp": 44, "maxMp": 44, "atk": roundi((7 + lv * 2.7) * float(plantilla.atk)), "def": roundi((4 + lv * 1.8) * float(plantilla.def)), "mag": roundi((6 + lv * 2.6) * float(plantilla.mag)), "spd": roundi((7 + lv * 0.55) * float(plantilla.spd)), "st": _estado()})
 cola = []
 ronda = 0
 turno = -1
 resultado = ""
 mensaje = "Comienza el entrenamiento. Sin premios ni cambios en la partida."
 siguiente()

func _estado() -> Dictionary:
 return {"guard": false, "atkUp": 0, "barrier": 0, "ward": 0, "stun": 0}

func _habilidad_clase(clase: String) -> String:
 if not clases.has(clase): return ""
 for par in clases[clase].kit:
  if int(par[0]) == 1 and par[1] != "atk": return par[1]
 return ""

func _nueva_ronda() -> void:
 ronda += 1
 var orden: Array = []
 for i in range(luchadores.size()):
  if luchadores[i].hp > 0: orden.append({"indice": i, "velocidad": float(luchadores[i].spd) + azar.randf() * 4.0})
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
  f.mp = mini(f.maxMp, int(f.mp) + ceili(float(f.maxMp) * .04))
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
  var objetivo: Dictionary = luchadores.back()
  var dano := _golpear(actor, objetivo)
  mensaje = "%s ataca: %s pierde %d PS%s." % [actor.name, objetivo.name, dano.valor, " (crítico)" if dano.critico else ""]
 siguiente()
 return true

func usar_habilidad(objetivo_indice: int) -> bool:
 if resultado != "" or turno < 0: return false
 var actor: Dictionary = luchadores[turno]
 if actor.team != "ally" or not habilidades.has(actor.habilidad): return false
 var habilidad: Dictionary = habilidades[actor.habilidad]
 if int(actor.mp) < int(habilidad.mp): return false
 if habilidad.target == "ally":
  if objetivo_indice < 0 or objetivo_indice >= luchadores.size(): return false
  if luchadores[objetivo_indice].team != "ally" or luchadores[objetivo_indice].hp <= 0: return false
 else:
  objetivo_indice = luchadores.size() - 1
 var objetivo: Dictionary = luchadores[objetivo_indice]
 if objetivo.hp <= 0: return false
 actor.mp -= int(habilidad.mp)
 if habilidad.kind == "heal":
  var curacion := resolver_curacion(actor, objetivo, habilidad, azar.randf())
  objetivo.hp += curacion
  mensaje = "%s usa %s: %s recupera %d PS." % [actor.name, habilidad.name, objetivo.name, curacion]
 else:
  var dano := resolver_dano_habilidad(actor, objetivo, habilidad, azar.randf(), azar.randf())
  objetivo.hp = maxi(0, int(objetivo.hp) - dano.valor)
  mensaje = "%s usa %s: %s pierde %d PS%s." % [actor.name, habilidad.name, objetivo.name, dano.valor, " (crítico)" if dano.critico else ""]
  if objetivo.hp > 0 and habilidad.get("effect", "") == "stun" and azar.randf() <= float(habilidad.get("chance", 1.0)):
   objetivo.st.stun = 1
   mensaje += " ¡Aturdido!"
 siguiente()
 return true

func enemigo_actuar() -> bool:
 if resultado != "" or turno < 0 or luchadores[turno].team != "enemy": return false
 var vivos: Array = []
 for f in luchadores:
  if f.team == "ally" and f.hp > 0: vivos.append(f)
 if vivos.is_empty(): _terminado(); return false
 var actor: Dictionary = luchadores[turno]
 var objetivo: Dictionary = vivos[azar.randi_range(0, vivos.size() - 1)]
 var dano := _golpear(actor, objetivo)
 mensaje = "%s muerde a %s: %d PS%s." % [actor.name, objetivo.name, dano.valor, " (crítico)" if dano.critico else ""]
 siguiente()
 return true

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
