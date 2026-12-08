class_name ArchivoAurelion
extends RefCounted

# Logros de Codex.tsx. Las métricas de sistemas aún no migrados permanecen en cero.
const LOGROS := [
 {"id":"k1", "nombre":"Primera sangre", "desc":"Derrota a tu primer enemigo.", "tipo":"kills", "meta":1, "premio":100},
 {"id":"k100", "nombre":"Cazador de monstruos", "desc":"Derrota a 100 enemigos.", "tipo":"kills", "meta":100, "premio":3000},
 {"id":"k1000", "nombre":"Azote del bestiario", "desc":"Derrota a 1000 enemigos.", "tipo":"kills", "meta":1000, "premio":60000},
 {"id":"q5", "nombre":"Mano del gremio", "desc":"Completa 5 contratos.", "tipo":"quests", "meta":5, "premio":800},
 {"id":"q50", "nombre":"Veterano de contratos", "desc":"Completa 50 contratos.", "tipo":"quests", "meta":50, "premio":25000},
 {"id":"d1", "nombre":"Conquistador de mazmorras", "desc":"Derrota a un jefe de mazmorra.", "tipo":"dungeons", "meta":1, "premio":1500},
 {"id":"d10", "nombre":"Señor de las profundidades", "desc":"Derrota a 10 jefes de mazmorra.", "tipo":"dungeons", "meta":10, "premio":50000},
 {"id":"c1", "nombre":"Cartógrafo subterráneo", "desc":"Completa una mazmorra explorando su mapa.", "tipo":"crawls", "meta":1, "premio":2500},
 {"id":"c5", "nombre":"Explorador incansable", "desc":"Completa 5 mazmorras explorando.", "tipo":"crawls", "meta":5, "premio":40000},
 {"id":"ch10", "nombre":"Ojo para el botín", "desc":"Abre 10 cofres.", "tipo":"chests", "meta":10, "premio":2000},
 {"id":"ch50", "nombre":"Saqueador legendario", "desc":"Abre 50 cofres.", "tipo":"chests", "meta":50, "premio":30000},
 {"id":"st300", "nombre":"Pies incansables", "desc":"Da 300 pasos en mazmorras.", "tipo":"steps", "meta":300, "premio":4000},
 {"id":"du1", "nombre":"Respeto entre héroes", "desc":"Gana un duelo amistoso.", "tipo":"duels", "meta":1, "premio":2000},
 {"id":"du5", "nombre":"Rival de leyendas", "desc":"Gana 5 duelos amistosos.", "tipo":"duels", "meta":5, "premio":60000},
 {"id":"r4", "nombre":"Especialista", "desc":"Alcanza el rango C.", "tipo":"rango", "meta":4, "premio":5000},
 {"id":"r8", "nombre":"Leyenda excepcional", "desc":"Alcanza el rango S.", "tipo":"rango", "meta":8, "premio":150000},
 {"id":"l10", "nombre":"Aprendiz curtido", "desc":"Alcanza el nivel 10.", "tipo":"nivel", "meta":10, "premio":1200},
 {"id":"l30", "nombre":"Maestro de armas", "desc":"Alcanza el nivel 30.", "tipo":"nivel", "meta":30, "premio":50000},
 {"id":"b15", "nombre":"Naturalista", "desc":"Registra 15 criaturas en el bestiario.", "tipo":"bestiario", "meta":15, "premio":3000},
 {"id":"b40", "nombre":"Enciclopedista", "desc":"Registra 40 criaturas en el bestiario.", "tipo":"bestiario", "meta":40, "premio":40000},
 {"id":"g4", "nombre":"Hombre de muchos gremios", "desc":"Únete a 4 gremios.", "tipo":"gremios", "meta":4, "premio":6000},
]
const ESTADISTICAS := ["kills", "quests", "dungeons", "crawls", "chests", "steps", "duels"]

static func inicial() -> Dictionary:
 return {"bestiario": {}, "stats": {"kills":0, "quests":0, "dungeons":0, "crawls":0, "chests":0, "steps":0, "duels":0}, "reclamados": []}

static func buscar(id: String) -> Dictionary:
 for logro in LOGROS:
  if logro.id == id: return logro
 return {}

static func avance(logro: Dictionary, archivo: Dictionary, rango: int, nivel: int, gremios: int) -> int:
 match logro.tipo:
  "rango": return rango
  "nivel": return nivel
  "bestiario": return archivo.bestiario.size()
  "gremios": return gremios
  _: return int(archivo.stats.get(logro.tipo, 0))
