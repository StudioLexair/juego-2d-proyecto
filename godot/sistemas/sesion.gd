extends Node

# Solo recuerda la elección de la visita de prueba; no es una partida completa.
var heroe_id := ""
var error_guardado := ""
const VERSION := 1

func _ruta() -> String:
 return "user://prueba_visita_test.json" if OS.has_environment("AURELION_PRUEBA_GUARDADO") else "user://visita_godot.json"

func iniciar(id: String) -> bool:
 if Catalogo.heroe(id).is_empty(): return false
 heroe_id = id
 var archivo := FileAccess.open(_ruta(), FileAccess.WRITE)
 if archivo == null:
  error_guardado = "No se pudo guardar esta elección en el dispositivo."
  return true # La visita sigue en memoria; no prometer guardado.
 archivo.store_string(JSON.stringify({"version": VERSION, "heroe_id": id}))
 archivo.flush()
 if archivo.get_error() != OK: error_guardado = "No se pudo guardar esta elección en el dispositivo."
 else: error_guardado = ""
 archivo.close()
 return true

func cargar() -> bool:
 if not FileAccess.file_exists(_ruta()): return false
 var archivo := FileAccess.open(_ruta(), FileAccess.READ)
 if archivo == null: return false
 var parser := JSON.new()
 var resultado := parser.parse(archivo.get_as_text())
 archivo.close()
 if resultado != OK: return false
 var datos: Variant = parser.data
 if typeof(datos) != TYPE_DICTIONARY: return false
 if datos.get("version") != VERSION or typeof(datos.get("heroe_id")) != TYPE_STRING: return false
 if Catalogo.heroe(datos.heroe_id).is_empty(): return false
 heroe_id = datos.heroe_id
 return true

func elegido() -> Dictionary:
 return Catalogo.heroe(heroe_id)

func miembros() -> Array:
 var h := elegido()
 if h.is_empty(): return []
 var grupo: Array = [h]
 grupo.append_array(h.companions)
 return grupo

func atributos(miembro: Dictionary) -> Dictionary:
 var h := elegido()
 if h.is_empty(): return {}
 var clase: Dictionary = Catalogo.clases[miembro.cls]
 var arma: Dictionary = h.divineWeapon if miembro.id == h.id else {}
 var piezas := {"armor": Catalogo.equipo.a_0}
 if miembro.id == h.id:
  piezas["charm"] = Catalogo.equipo.c_0
 else:
  piezas["weapon"] = Catalogo.equipo["w_%s_0" % clase.weapon]
 var gremios: Array = ["aventureros", h.sponsorGuild]
 return ReglasAurelion.atributos_inicio(clase, arma, piezas, gremios)
