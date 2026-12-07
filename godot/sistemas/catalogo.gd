extends Node

var heroes: Array = []
var prologo: Array = []
var monstruos: Array = []
var regiones: Array = []
var gremios: Array = []
var clases: Dictionary = {}
var habilidades: Dictionary = {}
var equipo: Dictionary = {}
var objetos: Dictionary = {}
var errores: Array[String] = []

func _ready() -> void:
 heroes = _leer("heroes", [])
 prologo = _leer("prologo", [])
 monstruos = _leer("monstruos", [])
 regiones = _leer("regiones", [])
 gremios = _leer("gremios", [])
 clases = _leer("clases", {})
 habilidades = _leer("habilidades", {})
 equipo = _leer("equipo", {})
 objetos = _leer("objetos", {})
 _validar()

func _leer(nombre: String, alternativo: Variant) -> Variant:
 var path := "res://datos/%s.json" % nombre
 if not FileAccess.file_exists(path):
  errores.append("No se encuentra %s" % path)
  return alternativo
 var valor: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
 if typeof(valor) != typeof(alternativo):
  errores.append("Datos inválidos: %s" % nombre)
  return alternativo
 return valor

func _validar() -> void:
 if heroes.size() != 13: errores.append("Deben existir 13 héroes")
 if monstruos.size() != 65: errores.append("Deben existir 65 monstruos")
 var cantidad_companeros := 0
 for h in heroes:
  cantidad_companeros += h.get("companions", []).size()
  _validar_personaje(h.id)
  for c in h.get("companions", []): _validar_personaje(c.id)
 for m in monstruos:
  var path := "res://recursos/sprites/%s_idle.webp" % m.art
  if not ResourceLoader.exists(path): errores.append("Falta: %s" % path)
 if cantidad_companeros != 26: errores.append("Deben existir 26 compañeros")

func _validar_personaje(id: String) -> void:
 var retrato := "res://recursos/retratos/%s.webp" % id
 if not ResourceLoader.exists(retrato): errores.append("Falta: %s" % retrato)
 for pose in ["idle", "attack", "ko"]:
  var path := "res://recursos/sprites/%s_%s.webp" % [id, pose]
  if not ResourceLoader.exists(path): errores.append("Falta: %s" % path)

func heroe(id: String) -> Dictionary:
 for h in heroes:
  if h.id == id: return h
 return {}

func gremio(id: String) -> Dictionary:
 for g in gremios:
  if g.id == id: return g
 return {}
