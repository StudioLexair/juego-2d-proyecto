class_name ProgresionCombate
extends RefCounted

# Equivalente a addExp. Los miembros son una copia de trabajo de la partida;
# maximos(miembro, nivel) debe devolver los atributos con equipo y gremios.
static func otorgar_experiencia(miembros: Array, cantidad: int, maximos: Callable) -> Array:
 var mensajes: Array[String] = []
 for m in miembros:
  m.exp += cantidad
  while m.level < 99:
   var necesidad := roundi(ReglasAurelion.experiencia_necesaria(int(m.level)) * (1.25 if m.get("divina", false) else 1.0))
   if m.exp < necesidad: break
   var anterior := mini(12, 1 + floori(float(m.level) / 4.0)) if m.get("divina", false) else 0
   m.exp -= necesidad
   m.level += 1
   var s: Dictionary = maximos.call(m, int(m.level))
   m.hp = mini(int(s.hp), int(m.hp) + roundi(float(s.hp) * .35))
   mensajes.append("%s sube al nivel %d" % [m.name, m.level])
   var siguiente := mini(12, 1 + floori(float(m.level) / 4.0))
   if m.get("divina", false) and siguiente > anterior:
    mensajes.append("✦ ¡%s evoluciona a Despertar %d!" % [m.nombre_arma, siguiente])
 return mensajes

# Fórmulas de finishWave; no otorga el resultado ni modifica una partida.
static func botin(enemigos: Array, cazadores: bool, sin_dinero: bool, azar: Callable) -> Dictionary:
 var experiencia := 0
 var dinero := 0
 var materiales: Array = []
 for f in enemigos:
  experiencia += roundi((8 + int(f.level) * 7) * (5 if f.get("boss", false) else 1))
  if not sin_dinero:
   dinero += roundi(10.0 * pow(1.18, int(f.level)) * (6 if f.get("boss", false) else 1) * (.8 + float(azar.call()) * .4))
  if f.has("drop") and f.drop != null and float(azar.call()) < .7: materiales.append(f.drop.name)
 dinero = roundi(dinero * (1.15 if cazadores else 1.0))
 return {"experiencia": experiencia, "dinero": dinero, "materiales": materiales}
