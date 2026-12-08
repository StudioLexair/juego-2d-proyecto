class_name AccionesCombate
extends RefCounted

# Ejecución de habilidades de combat.ts. Los diccionarios se mutan en memoria;
# se inyecta la fuente de azar para poder comparar con la web.
static func habilidad(luchadores: Array, actor_indice: int, habilidad: Dictionary, objetivo_indice: int, azar: Callable) -> Dictionary:
 var actor: Dictionary = luchadores[actor_indice]
 actor.mp -= int(habilidad.mp)
 var objetivos: Array = []
 var tipo: String = habilidad.target
 match tipo:
  "enemy":
   for i in range(luchadores.size()):
    if luchadores[i].team != actor.team and luchadores[i].hp > 0:
     objetivos.append(i)
   if objetivo_indice in objetivos: objetivos = [objetivo_indice]
   elif not objetivos.is_empty(): objetivos = [objetivos[0]]
  "allEnemies":
   for i in range(luchadores.size()):
    if luchadores[i].team != actor.team and luchadores[i].hp > 0: objetivos.append(i)
  "ally":
   if objetivo_indice < 0 or objetivo_indice >= luchadores.size() or luchadores[objetivo_indice].hp <= 0: objetivo_indice = actor_indice
   objetivos = [objetivo_indice]
  "allAllies":
   for i in range(luchadores.size()):
    if luchadores[i].team == actor.team and luchadores[i].hp > 0: objetivos.append(i)
  "self": objetivos = [actor_indice]
  "deadAlly":
   if objetivo_indice >= 0 and objetivo_indice < luchadores.size(): objetivos = [objetivo_indice]
   else:
    for i in range(luchadores.size()):
     if luchadores[i].team == actor.team and luchadores[i].hp <= 0:
      objetivos = [i]
      break
 var sucesos: Array = []
 for i in objetivos:
  var t: Dictionary = luchadores[i]
  if habilidad.kind in ["phys", "mag"]:
   if t.st.dodge and habilidad.kind == "phys" and tipo == "enemy":
    t.st.dodge = false
    sucesos.append({"tipo": "esquiva", "objetivo": i})
    continue
   var d := EstimacionCombate.estimar(actor, t, habilidad) * (0.9 + float(azar.call()) * .2)
   var critico: bool = float(azar.call()) < 0.08 + (float(actor.spd) - float(t.spd)) * .004
   if critico: d *= 1.5
   var dano := maxi(1, roundi(d))
   t.hp = maxi(0, int(t.hp) - dano)
   sucesos.append({"tipo": "dano", "objetivo": i, "valor": dano, "critico": critico})
   if habilidad.get("effect", "") == "drain":
    var recuperacion := roundi(dano * .5)
    actor.hp = mini(int(actor.maxHp), int(actor.hp) + recuperacion)
    sucesos.append({"tipo": "absorcion", "objetivo": actor_indice, "valor": recuperacion})
   if t.hp > 0: _efecto(t, habilidad, azar, sucesos, i)
  elif habilidad.kind == "heal":
   if habilidad.id == "revive":
    if t.hp <= 0:
     t.hp = roundi(float(t.maxHp) * .4)
     sucesos.append({"tipo": "curacion", "objetivo": i, "valor": t.hp})
   else:
    var curacion := mini(roundi(float(habilidad.power) * (float(actor.mag) + 8.0) * (0.95 + float(azar.call()) * .1)), int(t.maxHp) - int(t.hp))
    t.hp += curacion
    sucesos.append({"tipo": "curacion", "objetivo": i, "valor": curacion})
  else: _efecto(t, habilidad, azar, sucesos, i)
 return {"sucesos": sucesos}

static func _efecto(t: Dictionary, habilidad: Dictionary, azar: Callable, sucesos: Array, indice: int) -> void:
 var efecto: String = habilidad.get("effect", "")
 if efecto in ["", "pierce", "drain"]: return
 if habilidad.has("chance") and float(azar.call()) > float(habilidad.chance): return
 match efecto:
  "poison": t.st.poison = 3
  "stun":
   if t.get("boss", false) and float(azar.call()) < .5: return
   t.st.stun = 1
  "slow": t.st.slow = 2
  "atkUp": t.st.atkUp = 3
  "barrier", "shield", "guard": t.st.barrier = 3
  "taunt": t.st.taunt = 2
  "dodge": t.st.dodge = true
  "ward": t.st.ward = 2
  _: return
 sucesos.append({"tipo": "efecto", "objetivo": indice, "efecto": efecto})

# La selección válida y la cantidad disponible se comprueban antes de llamar.
static func objeto(luchadores: Array, actor_indice: int, item: Dictionary, objetivo_indice: int, inventario: Dictionary, nivel: int = 1) -> Dictionary:
 inventario[item.id] = int(inventario.get(item.id, 0)) - 1
 var sucesos: Array = []
 if item.get("bomb", false):
  var dano := roundi(25.0 + nivel * 7.0)
  for i in range(luchadores.size()):
   if luchadores[i].team != luchadores[actor_indice].team and luchadores[i].hp > 0:
    luchadores[i].hp = maxi(0, int(luchadores[i].hp) - dano)
    sucesos.append({"tipo": "dano", "objetivo": i, "valor": dano, "critico": false})
 else:
  var t: Dictionary = luchadores[objetivo_indice]
  if item.get("revive", false) and t.hp <= 0:
   t.hp = roundi(float(t.maxHp) * .5)
   sucesos.append({"tipo": "curacion", "objetivo": objetivo_indice, "valor": t.hp})
  elif t.hp > 0:
   if item.has("heal"):
    var h := mini(int(item.heal), int(t.maxHp) - int(t.hp))
    t.hp += h
    sucesos.append({"tipo": "curacion", "objetivo": objetivo_indice, "valor": h})
   if item.has("mp"):
    t.mp = mini(int(t.maxMp), int(t.mp) + int(item.mp))
    sucesos.append({"tipo": "mana", "objetivo": objetivo_indice, "valor": int(item.mp)})
   if item.get("cure", false):
    t.st.poison = 0
    sucesos.append({"tipo": "curado", "objetivo": objetivo_indice})
 return {"sucesos": sucesos}
