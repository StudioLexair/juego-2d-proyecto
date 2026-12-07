class_name ReglasAurelion
extends RefCounted

# Primera pieza portada: atributos por clase y crecimiento del arma divina.
static func atributos_clase(clase: Dictionary, nivel: int) -> Dictionary:
 var resultado := {}
 var aumento := maxi(0, nivel - 1)
 for clave in ["hp", "mp", "atk", "def", "mag", "spd"]:
  resultado[clave] = roundi(float(clase.base[clave]) + float(clase.grow[clave]) * aumento)
 return resultado

static func bonus_arma(arma: Dictionary, nivel: int) -> Dictionary:
 var aumento := maxi(0, nivel - 1)
 var resultado := {"stage": mini(12, 1 + floori(float(nivel) / 4.0))}
 for par in [["atk", "Atk"], ["mag", "Mag"], ["def", "Def"], ["spd", "Spd"], ["hp", "Hp"]]:
  resultado[par[0]] = roundi(float(arma["base" + par[1]]) + float(arma["grow" + par[1]]) * aumento)
 return resultado

static func atributos_seleccion(clase: Dictionary, arma: Dictionary) -> Dictionary:
 var base := atributos_clase(clase, 1)
 var arma_bonus := bonus_arma(arma, 1)
 for clave in ["atk", "mag", "def", "spd", "hp"]:
  base[clave] += arma_bonus[clave]
 return base

static func experiencia_necesaria(nivel: int) -> int:
 return roundi(18.0 * pow(float(nivel), 1.35))

static func prioridad_formacion(clase_id: String, arma_tipo: String) -> int:
 if clase_id == "tank": return 0
 if clase_id == "healer": return 3
 if clase_id in ["archer", "mage"] or arma_tipo in ["bow", "staff", "book"]: return 2
 return 1
