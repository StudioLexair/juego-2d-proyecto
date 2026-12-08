class_name Combatientes
extends RefCounted

static func estado_inicial() -> Dictionary:
 return {"guard": false, "stun": 0, "poison": 0, "atkUp": 0, "barrier": 0, "slow": 0, "dodge": false, "taunt": 0, "ward": 0}

static func habilidades_clase(clase: Dictionary, nivel: int) -> Array:
 var ids: Array = []
 for par in clase.kit:
  if nivel >= int(par[0]): ids.append(par[1])
 return ids

static func monstruo(plantilla: Dictionary, nivel: int, indice: int, jefe: bool = false, nombre: String = "") -> Dictionary:
 var vida := roundi((26.0 + nivel * 15.0) * float(plantilla.hp) * (4.2 if jefe else 1.15))
 var mana := 40 + nivel * 4
 var ids: Array = plantilla.skills.duplicate()
 if jefe:
  ids.append("slam")
  if nivel >= 10: ids.append("apoc")
 var sin_duplicados: Array = []
 for id in ids:
  if not sin_duplicados.has(id): sin_duplicados.append(id)
 return {"id": "e%d" % indice, "tpl": plantilla.id, "name": nombre if not nombre.is_empty() else plantilla.name, "art": plantilla.art, "color": plantilla.color, "team": "enemy", "level": nivel, "hp": vida, "maxHp": vida, "mp": mana, "maxMp": mana, "atk": roundi((7 + nivel * 2.7) * float(plantilla.atk) * (1.18 if jefe else 1.0)), "def": roundi((4 + nivel * 1.8) * float(plantilla.def) * (1.15 if jefe else 1.0)), "mag": roundi((6 + nivel * 2.6) * float(plantilla.mag) * (1.2 if jefe else 1.0)), "spd": roundi((7 + nivel * .55) * float(plantilla.spd)), "skills": sin_duplicados, "intel": maxf(float(plantilla.intel), .6) if jefe else plantilla.intel, "caution": .1 if jefe else plantilla.caution, "learn": maxf(float(plantilla.learn), .5) if jefe else plantilla.learn, "boss": jefe, "drop": plantilla.drop, "scale": 1.55 if jefe else 1.0, "st": estado_inicial()}
