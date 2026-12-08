class_name RangosAurelion
extends RefCounted

const IDS := ["G", "F", "E", "D", "C", "B", "A", "AA", "S", "SS", "SSS", "EX"]
const NOMBRES := ["Principiantes absolutos", "Principiantes", "Aventureros novatos", "Aventureros experimentados", "Especialistas", "Élite regional", "Grandes aventureros", "Élite extraordinaria", "Leyendas excepcionales", "Leyendas superiores", "Leyendas supremas", "Categoría excepcional"]

static func reputacion(indice: int) -> int:
 return roundi(60.0 * pow(indice + 1, 1.7))

static func nivel(indice: int) -> int:
 return 4 + indice * 5

# examinerFighter en actions.ts, usando el tercer monstruo de core.
# art es provisional: la web dibuja un personaje procedural, no este sprite.
static func examinadora(plantilla: Dictionary, nivel_examen: int) -> Dictionary:
 var f := Combatientes.monstruo(plantilla, nivel_examen, 0, true, "Examinadora Brega")
 f.art = "npc_skadi"
 f.cls = "blade"
 f.skills = ["slash2", "heavy", "dodge", "ward", "pierce", "warcry"]
 f.intel = .75
 f.learn = .7
 f.caution = .5
 f.scale = 1.2
 f.maxHp = roundi(float(f.maxHp) * .7)
 f.hp = f.maxHp
 return f
