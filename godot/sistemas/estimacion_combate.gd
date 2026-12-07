class_name EstimacionCombate
extends RefCounted

# Port fiel de estDamage en src/game/combat.ts: estimación determinista,
# previa a variación aleatoria, críticos, pérdida de vida y otros efectos.
static func estimar(actor: Dictionary, objetivo: Dictionary, habilidad: Dictionary) -> float:
 var fisico: bool = habilidad.kind == "phys"
 var atributo: float = float(actor.atk if fisico else actor.mag)
 var defensa: float = float(objetivo.def) if fisico else (float(objetivo.def) + float(objetivo.mag)) / 2.0
 if habilidad.get("effect", "") == "pierce": defensa *= 0.25
 var dano: float = float(habilidad.power) * atributo * (atributo / (atributo + 0.7 * defensa))
 if int(actor.st.atkUp) > 0: dano *= 1.35
 if bool(objetivo.st.guard): dano *= 0.5
 if int(objetivo.st.barrier) > 0: dano *= 0.65
 if not fisico and int(objetivo.st.ward) > 0: dano *= 0.4
 return maxf(1.0, dano)
