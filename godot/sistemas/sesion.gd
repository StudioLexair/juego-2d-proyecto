extends Node

# Guarda el héroe y la economía parcial de suministros; no es una partida completa.
var heroe_id := ""
var error_guardado := ""
var monedas := EconomiaAurelion.MONEDAS_INICIALES
var inventario: Dictionary = EconomiaAurelion.INVENTARIO_INICIAL.duplicate(true)
const VERSION := 1

func _ruta() -> String:
 return "user://prueba_visita_test.json" if OS.has_environment("AURELION_PRUEBA_GUARDADO") else "user://visita_godot.json"

func iniciar(id: String) -> bool:
 if Catalogo.heroe(id).is_empty(): return false
 heroe_id = id
 monedas = EconomiaAurelion.MONEDAS_INICIALES
 inventario = EconomiaAurelion.INVENTARIO_INICIAL.duplicate(true)
 if not _guardar_economia(monedas, inventario):
  error_guardado = "No se pudo guardar esta elección en el dispositivo."
 else: error_guardado = ""
 return true # Sigue en memoria si falló el guardado.

func _guardar_economia(saldo: int, bolsa: Dictionary) -> bool:
 # Se escribe un archivo temporal en la misma carpeta; si no se puede
 # reemplazar, se conserva el anterior y la compra no se confirma.
 var temporal := _ruta() + ".tmp"
 var archivo := FileAccess.open(temporal, FileAccess.WRITE)
 if archivo == null: return false
 archivo.store_string(JSON.stringify({"version": VERSION, "heroe_id": heroe_id, "economia": {"monedas": saldo, "inventario": bolsa}}))
 archivo.flush()
 var error := archivo.get_error()
 archivo.close()
 if error != OK:
  DirAccess.remove_absolute(temporal)
  return false
 error = DirAccess.rename_absolute(temporal, _ruta())
 if error != OK:
  DirAccess.remove_absolute(temporal)
  return false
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
 # Los guardados v1 anteriores solo contenían heroe_id: se conservan y
 # obtienen los suministros iniciales sin reescribir el archivo al cargar.
 var saldo := EconomiaAurelion.MONEDAS_INICIALES
 var bolsa: Dictionary = EconomiaAurelion.INVENTARIO_INICIAL.duplicate(true)
 if datos.has("economia"):
  if typeof(datos.economia) != TYPE_DICTIONARY: return false
  var e: Dictionary = datos.economia
  if not _entero_no_negativo(e.get("monedas"), 1000000000): return false
  if typeof(e.get("inventario")) != TYPE_DICTIONARY: return false
  bolsa = {}
  for id in e.inventario:
   if typeof(id) != TYPE_STRING or not Catalogo.objetos.has(id): return false
   if not _entero_no_negativo(e.inventario[id], 1000000): return false
   bolsa[id] = int(e.inventario[id])
  saldo = int(e.monedas)
 heroe_id = datos.heroe_id
 monedas = saldo
 inventario = bolsa
 error_guardado = ""
 return true

func _entero_no_negativo(valor: Variant, maximo: int) -> bool:
 return typeof(valor) in [TYPE_INT, TYPE_FLOAT] and is_finite(float(valor)) and float(valor) >= 0.0 and float(valor) <= maximo and floor(float(valor)) == float(valor)

func gremios_iniciales() -> Array:
 var h := elegido()
 if h.is_empty(): return []
 return ["aventureros", h.sponsorGuild]

func precio_suministro(id: String) -> int:
 if elegido().is_empty() or not Catalogo.objetos.has(id): return -1
 var objeto: Dictionary = Catalogo.objetos[id]
 if not EconomiaAurelion.objeto_en_tienda(objeto, 0): return -1
 # Estado económico fijo de prueba hasta portar el mundo dinámico.
 var factor := EconomiaAurelion.modificador_precio(70.0, 1.0, 5.0, false, gremios_iniciales())
 return EconomiaAurelion.precio_objeto(objeto, factor, gremios_iniciales())

func comprar_suministro(id: String) -> Dictionary:
 var precio := precio_suministro(id)
 if precio < 0: return {"ok": false, "mensaje": "Este suministro no está disponible."}
 if monedas < precio: return {"ok": false, "mensaje": "No tienes dinero suficiente."}
 var cantidad := int(inventario.get(id, 0))
 if cantidad >= 1000000: return {"ok": false, "mensaje": "No puedes llevar más de este objeto."}
 var nueva_bolsa := inventario.duplicate(true)
 nueva_bolsa[id] = cantidad + 1
 var nuevo_saldo := monedas - precio
 if not _guardar_economia(nuevo_saldo, nueva_bolsa):
  error_guardado = "No se pudo guardar la compra; no se ha descontado dinero."
  return {"ok": false, "mensaje": error_guardado}
 monedas = nuevo_saldo
 inventario = nueva_bolsa
 error_guardado = ""
 return {"ok": true, "mensaje": "Compra realizada: " + Catalogo.objetos[id].name, "precio": precio}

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
