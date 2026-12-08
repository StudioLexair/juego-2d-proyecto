class_name MisionesAurelia
extends RefCounted

# Plantillas originales de state.ts; la sede disponible es Valtheris.
const PLANTILLAS := {
 "aventureros": [
  {"title": "Exterminar monstruos cerca de {s}", "desc": "Los aldeanos de {s} piden ayuda contra las criaturas que atacan los campos.", "kind": "hunt"},
  {"title": "Escoltar una caravana desde {s}", "desc": "Una caravana necesita protección en el camino salvaje.", "kind": "escort"},
  {"title": "Rescatar a un viajero perdido", "desc": "Un viajero desapareció cerca de {s}. Búscalo antes del anochecer.", "kind": "rescue"},
  {"title": "Investigar ruinas junto a {s}", "desc": "Se han visto luces extrañas en unas ruinas.", "kind": "explore"}],
 "ladrones": [{"title": "Infiltrarse en la mansión de {s}", "desc": "Recupera un objeto «prestado». Habrá guardias.", "kind": "heist", "effect": "steal"}, {"title": "Contrabando en el muelle de {s}", "desc": "Descarga mercancía sin que nadie vea.", "kind": "heist", "effect": "steal"}],
 "comerciantes": [{"title": "Proteger el cargamento a {s}", "desc": "Un contrato de transporte con paga generosa.", "kind": "escort"}],
 "magos": [{"title": "Sellar una anomalía mágica en {s}", "desc": "Una grieta arcana libera criaturas.", "kind": "hunt"}],
 "artesanos": [{"title": "Reunir materiales para la forja de {s}", "desc": "El maestro necesita materiales de monstruos.", "kind": "hunt"}],
 "sanadores": [{"title": "Expedición médica a {s}", "desc": "Recoge hierbas y protege a los sanadores.", "kind": "escort"}, {"title": "Rescatar heridos cerca de {s}", "desc": "Hay heridos atrapados.", "kind": "rescue"}],
 "exploradores": [{"title": "Cartografiar los alrededores de {s}", "desc": "Actualiza el mapa de la región. Mejora el conocimiento de la región.", "kind": "explore", "effect": "knowledge"}],
 "informantes": [{"title": "Localizar a un testigo en {s}", "desc": "Consigue información. Puede revelar rumores nuevos.", "kind": "explore", "effect": "rumor"}],
 "alquimistas": [{"title": "Recolectar reactivos en {s}", "desc": "Reactivos raros para pociones.", "kind": "hunt"}],
 "mercenarios": [{"title": "Defender una aldea en {s}", "desc": "Una banda armada amenaza una aldea.", "kind": "hunt"}],
 "cazadores": [{"title": "Cazar a la bestia mayor de {s}", "desc": "Una bestia aterroriza la zona.", "kind": "hunt"}],
 "navegantes": [{"title": "Escoltar un barco desde {s}", "desc": "Piratas rondan la costa.", "kind": "escort"}]
}

# Las fórmulas y el orden de tiradas de refreshBoard son los originales.
# Los identificadores son contadores persistidos, no Math.random().toString(36).
static func generar(dia: int, gremios: Array, asentamientos: Array, siguiente: int, azar: Callable, rango: int = 0) -> Dictionary:
 var cantidad := mini(6, 3 + gremios.size())
 var quests: Array = []
 for i in range(cantidad):
  var gremio: String = "aventureros" if i == 0 else gremios[mini(gremios.size() - 1, floori(float(azar.call()) * gremios.size()))]
  var plantillas: Array = PLANTILLAS.get(gremio, PLANTILLAS.aventureros)
  var t: Dictionary = plantillas[mini(plantillas.size() - 1, floori(float(azar.call()) * plantillas.size()))]
  # Valtheris es tier 0. A partir de F, las tiradas más altas pueden dar tier 1.
  var tier := mini(clampi(floori(float(azar.call()) * 1.4 - .6 + .5), 0, 11), 0 if rango == 0 else rango + 1)
  var batallas := 1 + floori(float(azar.call()) * 2.0)
  var asentamiento: String = asentamientos[mini(asentamientos.size() - 1, floori(float(azar.call()) * asentamientos.size()))].split(" (")[0]
  var multiplicador := 1.6 if gremio == "ladrones" else 1.0
  var dinero := roundi(80.0 * pow(2.15, tier) * (1.0 + batallas * .7) * (.9 + float(azar.call()) * .4) * multiplicador)
  azar.call() # Identificador de la web, sustituido por contador estable.
  var expiracion := dia + 6 + floori(float(azar.call()) * 9.0)
  var q := {"id": "q%d" % siguiente, "guild": gremio, "title": t.title.replace("{s}", asentamiento), "desc": t.desc.replace("{s}", asentamiento), "kind": t.kind, "region": "valtheris", "tier": tier, "battles": batallas, "copper": dinero, "rep": 6 + tier * 4 + batallas * 3, "exp": roundi((8 + (4 + tier * 5) * 7) * batallas * .9), "expires": expiracion}
  if t.has("effect"): q.effect = t.effect
  quests.append(q)
  siguiente += 1
 return {"day": dia, "quests": quests, "siguiente": siguiente}
