class_name IACombate
extends RefCounted

# Traducción de aiChoose: azar inyectado, patrones y listas compartidas.
# Solo se invoca para enemigos; los índices del resultado apuntan a luchadores.
static func elegir(luchadores: Array, indice: int, habilidades: Dictionary, patrones: Dictionary, azar: Callable) -> Dictionary:
 var a: Dictionary = luchadores[indice]
 var rivales: Array[int] = []
 var amigos: Array[int] = []
 for i in range(luchadores.size()):
  if luchadores[i].hp <= 0: continue
  if luchadores[i].team == "ally": rivales.append(i)
  else: amigos.append(i)
 var total := maxf(1.0, float(patrones.heavy) + float(patrones.magic) + float(patrones.ranged) + float(patrones.light) + float(patrones.defend) + float(patrones.item))
 var cuota := {"heavy": float(patrones.heavy) / total, "magic": float(patrones.magic) / total, "ranged": float(patrones.ranged) / total, "defend": float(patrones.defend) / total, "item": float(patrones.item) / total}
 var aprende: bool = a.learn > 0 and patrones.total >= 6
 var vida: float = float(a.hp) / float(a.maxHp)
 var ruido: float = (1.0 - float(a.intel)) * 6.0
 var provocador := -1
 for i in rivales:
  if luchadores[i].st.taunt > 0:
   provocador = i
   break
 var mejor := {"score": -999.0, "kind": "defend", "skill": "", "target": -1, "note": ""}
 for sid in a.skills:
  var s: Dictionary = habilidades[sid]
  if s.mp > a.mp: continue
  var penalizacion: float = float(s.mp) * .04
  if s.target == "enemy":
   for i in rivales:
    var t: Dictionary = luchadores[i]
    if provocador >= 0 and i != provocador and float(azar.call()) < .8: continue
    var est := EstimacionCombate.estimar(a, t, s)
    var puntuacion := 10.0 * minf(est / float(t.hp), 1.2) + (6.0 if est >= t.hp else 0.0) + (1.0 - float(t.hp) / float(t.maxHp)) * 3.0 * float(a.intel)
    if t.get("cls", "") in ["healer", "mage"]: puntuacion += 1.8 * float(a.intel)
    if s.get("effect", "") == "stun" and not t.st.stun: puntuacion += 3
    if s.get("effect", "") == "poison" and not t.st.poison and t.hp > est * 2: puntuacion += 2.5
    if s.get("effect", "") == "pierce" and t.def > a.atk * .5: puntuacion += 2
    var nota := ""
    if aprende:
     if t.get("cls", "") in ["archer", "rogue"]: puntuacion += float(a.learn) * cuota.ranged * 6
     if t.get("cls", "") == "mage": puntuacion += float(a.learn) * cuota.magic * 6
     if s.get("effect", "") == "pierce" and cuota.defend > .25:
      puntuacion += float(a.learn) * 8
      nota = "¡%s aprende que te proteges y usa un ataque perforante!" % a.name
     if s.get("effect", "") == "stun" and cuota.heavy > .35:
      puntuacion += float(a.learn) * 8
      nota = "¡%s intenta interrumpir tus ataques pesados!" % a.name
    if vida < .3: puntuacion -= float(a.caution) * 5
    _considerar(mejor, puntuacion - penalizacion, "skill", sid, i, nota, ruido, azar)
  elif s.target == "allEnemies":
   var puntuacion := 0.0
   for i in rivales:
    var est := EstimacionCombate.estimar(a, luchadores[i], s)
    puntuacion += 7.0 * minf(est / float(luchadores[i].hp), 1.0)
   puntuacion *= .95 if rivales.size() > 1 else .7
   _considerar(mejor, puntuacion - penalizacion, "skill", sid, -1, "", ruido, azar)
  elif s.kind == "heal" and s.target == "ally":
   var peor := -1
   for i in amigos:
    var porcentaje: float = float(luchadores[i].hp) / float(luchadores[i].maxHp)
    if porcentaje < .55 and (peor < 0 or porcentaje < float(luchadores[peor].hp) / float(luchadores[peor].maxHp)): peor = i
   if peor >= 0: _considerar(mejor, (1.0 - float(luchadores[peor].hp) / float(luchadores[peor].maxHp)) * 14.0 - penalizacion, "skill", sid, peor, "", ruido, azar)
  elif s.kind == "heal" and s.target == "allAllies":
   var cuenta := 0
   for i in amigos:
    if float(luchadores[i].hp) / float(luchadores[i].maxHp) < .6: cuenta += 1
   if cuenta >= 2: _considerar(mejor, cuenta * 5.0 - penalizacion, "skill", sid, -1, "", ruido, azar)
  elif s.get("effect", "") == "atkUp":
   if not a.st.atkUp: _considerar(mejor, 4.0 + a.atk * .02, "skill", sid, -1, "", ruido, azar)
  elif s.get("effect", "") == "dodge":
   var puntuacion := .5
   var nota := ""
   if aprende and cuota.heavy > .3 and not a.st.dodge:
    puntuacion += float(a.learn) * cuota.heavy * 16
    nota = "¡%s se adapta a tus golpes pesados y adopta una postura evasiva!" % a.name
   _considerar(mejor, puntuacion, "skill", sid, -1, nota, ruido, azar)
  elif s.get("effect", "") == "ward":
   var puntuacion := .4
   var nota := ""
   if aprende and cuota.magic > .3 and not a.st.ward:
    puntuacion += float(a.learn) * cuota.magic * 16
    nota = "¡%s reconoce tu magia y levanta una contramagia!" % a.name
   _considerar(mejor, puntuacion, "skill", sid, -1, nota, ruido, azar)
  elif s.get("effect", "") == "slow":
   var alguno := false
   for i in rivales:
    if not luchadores[i].st.slow: alguno = true
   if alguno: _considerar(mejor, 3.5 - penalizacion, "skill", sid, -1, "", ruido, azar)
  elif s.get("effect", "") in ["taunt", "barrier", "guard"]:
   if not a.st.barrier: _considerar(mejor, 2.0 + (1.0 - vida) * 3.0, "skill", sid, -1, "", ruido, azar)
 var nota := "%s adopta una estrategia defensiva." % a.name if vida < .35 and a.caution > .5 else ""
 _considerar(mejor, 1.0 + (float(a.caution) * 9.0 + float(a.intel) * 2.0 if vida < .35 else 0.0), "defend", "", -1, nota, ruido, azar)
 return mejor

static func _considerar(mejor: Dictionary, puntuacion: float, tipo: String, skill: String, destino: int, nota: String, ruido: float, azar: Callable) -> void:
 puntuacion += float(azar.call()) * ruido
 if puntuacion > mejor.score:
  mejor.merge({"score": puntuacion, "kind": tipo, "skill": skill, "target": destino, "note": nota}, true)

# Categorías y decaimiento se actualizan solo en acciones del jugador.
static func registrar(patrones: Dictionary, categoria: String) -> void:
 for k in patrones: patrones[k] *= .97
 if patrones.has(categoria): patrones[categoria] += 1
 patrones.total += 1
