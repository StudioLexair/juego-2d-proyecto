extends Node

# Guarda héroe, suministros y equipamiento de la visita; no es una partida completa.
var heroe_id := ""
var error_guardado := ""
var monedas := EconomiaAurelion.MONEDAS_INICIALES
var inventario: Dictionary = EconomiaAurelion.INVENTARIO_INICIAL.duplicate(true)
var mochila_equipo: Array = []
var equipo_personajes: Dictionary = {}
var vitales: Dictionary = {}
const VERSION := 1

func _ruta() -> String:
 return "user://prueba_visita_test.json" if OS.has_environment("AURELION_PRUEBA_GUARDADO") else "user://visita_godot.json"

func iniciar(id: String) -> bool:
 if Catalogo.heroe(id).is_empty(): return false
 heroe_id = id
 monedas = EconomiaAurelion.MONEDAS_INICIALES
 inventario = EconomiaAurelion.INVENTARIO_INICIAL.duplicate(true)
 mochila_equipo = []
 equipo_personajes = _equipo_inicial(id)
 vitales = _vitales_iniciales(id, equipo_personajes)
 if not _guardar_economia(monedas, inventario):
  error_guardado = "No se pudo guardar esta elección en el dispositivo."
 else: error_guardado = ""
 return true # Sigue en memoria si falló el guardado.

func _guardar_economia(saldo: int, bolsa: Dictionary, mochila: Variant = null, equipados: Variant = null, nuevos_vitales: Variant = null) -> bool:
 # Se escribe un archivo temporal en la misma carpeta; si no se puede
 # reemplazar, se conserva el anterior y la compra no se confirma.
 if mochila == null: mochila = mochila_equipo
 if equipados == null: equipados = equipo_personajes
 if nuevos_vitales == null: nuevos_vitales = vitales
 var temporal := _ruta() + ".tmp"
 var archivo := FileAccess.open(temporal, FileAccess.WRITE)
 if archivo == null: return false
 archivo.store_string(JSON.stringify({"version": VERSION, "heroe_id": heroe_id, "economia": {"monedas": saldo, "inventario": bolsa}, "equipamiento": {"mochila": mochila, "personajes": equipados}, "vitales": nuevos_vitales}))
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
 var mochila: Array = []
 var equipados := _equipo_inicial(datos.heroe_id)
 if datos.has("equipamiento"):
  if typeof(datos.equipamiento) != TYPE_DICTIONARY: return false
  var eq: Dictionary = datos.equipamiento
  if typeof(eq.get("mochila")) != TYPE_ARRAY or typeof(eq.get("personajes")) != TYPE_DICTIONARY: return false
  if eq.mochila.size() > 10000: return false
  for pieza in eq.mochila:
   if typeof(pieza) != TYPE_STRING or not Catalogo.equipo.has(pieza): return false
  if not _equipo_valido(datos.heroe_id, eq.personajes): return false
  mochila = eq.mochila.duplicate(true)
  equipados = eq.personajes.duplicate(true)
 var salud := _vitales_iniciales(datos.heroe_id, equipados)
 if datos.has("vitales"):
  if typeof(datos.vitales) != TYPE_DICTIONARY or not _vitales_validos(datos.heroe_id, datos.vitales): return false
  salud = datos.vitales.duplicate(true)
 heroe_id = datos.heroe_id
 vitales = salud
 mochila_equipo = mochila
 equipo_personajes = equipados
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

func _equipo_inicial(id: String) -> Dictionary:
 var heroe := Catalogo.heroe(id)
 if heroe.is_empty(): return {}
 var resultado := {heroe.id: {"armor": "a_0", "charm": "c_0"}}
 for m in heroe.companions:
  resultado[m.id] = {"armor": "a_0", "weapon": "w_%s_0" % Catalogo.clases[m.cls].weapon}
 return resultado

func _vitales_iniciales(id: String, equipados: Dictionary) -> Dictionary:
 var h := Catalogo.heroe(id)
 if h.is_empty(): return {}
 var resultado := {}
 var grupo: Array = [h]
 grupo.append_array(h.companions)
 for m in grupo:
  var valores := _atributos_con_equipo(h, m, equipados)
  resultado[m.id] = {"hp": valores.hp, "mp": valores.mp}
 return resultado

func _vitales_validos(id: String, datos: Dictionary) -> bool:
 var h := Catalogo.heroe(id)
 if h.is_empty() or datos.size() != 3: return false
 var grupo: Array = [h]
 grupo.append_array(h.companions)
 for m in grupo:
  if not datos.has(m.id) or typeof(datos[m.id]) != TYPE_DICTIONARY: return false
  var v: Dictionary = datos[m.id]
  if v.size() != 2 or not _entero_no_negativo(v.get("hp"), 1000000) or not _entero_no_negativo(v.get("mp"), 1000000): return false
 return true

func _equipo_valido(id: String, datos: Dictionary) -> bool:
 var heroe := Catalogo.heroe(id)
 if heroe.is_empty() or datos.size() != 3: return false
 var integrantes: Array = [heroe]
 integrantes.append_array(heroe.companions)
 for m in integrantes:
  if not datos.has(m.id) or typeof(datos[m.id]) != TYPE_DICTIONARY: return false
  for slot in datos[m.id]:
   var pieza = datos[m.id][slot]
   if not slot in ["weapon", "armor", "charm"] or typeof(pieza) != TYPE_STRING or not Catalogo.equipo.has(pieza): return false
   var info: Dictionary = Catalogo.equipo[pieza]
   if info.slot != slot: return false
   if slot == "weapon" and (m.id == heroe.id or info.wtype != Catalogo.clases[m.cls].weapon): return false
 return true

func piezas_en_venta() -> Array:
 if elegido().is_empty(): return []
 var tipos: Array = []
 for m in miembros().slice(1):
  var tipo: String = Catalogo.clases[m.cls].weapon
  if not tipos.has(tipo): tipos.append(tipo)
 var piezas: Array = []
 for nivel in [0, 1]:
  for tipo in tipos: piezas.append("w_%s_%d" % [tipo, nivel])
  piezas.append("a_%d" % nivel)
  piezas.append("c_%d" % nivel)
 return piezas

func precio_pieza(id: String) -> int:
 if not piezas_en_venta().has(id): return -1
 var factor := EconomiaAurelion.modificador_precio(70.0, 1.0, 5.0, false, gremios_iniciales())
 return EconomiaAurelion.precio_equipo(Catalogo.equipo[id], factor, gremios_iniciales())

func comprar_pieza(id: String) -> Dictionary:
 var precio := precio_pieza(id)
 if precio < 0: return {"ok": false, "mensaje": "Esta pieza no está disponible."}
 if monedas < precio: return {"ok": false, "mensaje": "No tienes dinero suficiente."}
 if mochila_equipo.size() >= 10000: return {"ok": false, "mensaje": "La mochila está llena."}
 var mochila := mochila_equipo.duplicate()
 mochila.append(id)
 if not _guardar_economia(monedas - precio, inventario, mochila, equipo_personajes):
  return {"ok": false, "mensaje": "No se pudo guardar la compra; no se descontó dinero."}
 monedas -= precio
 mochila_equipo = mochila
 return {"ok": true, "mensaje": "Compra realizada: " + Catalogo.equipo[id].name}

func cambiar_pieza(personaje: String, slot: String, id: String = "") -> Dictionary:
 if not equipo_personajes.has(personaje) or not slot in ["weapon", "armor", "charm"]: return {"ok": false, "mensaje": "Selección inválida."}
 if personaje == heroe_id and slot == "weapon": return {"ok": false, "mensaje": "El arma divina está ligada al héroe."}
 var mochila := mochila_equipo.duplicate()
 if id != "":
  if not Catalogo.equipo.has(id) or not mochila.has(id): return {"ok": false, "mensaje": "No tienes esa pieza en la mochila."}
  var pieza: Dictionary = Catalogo.equipo[id]
  if pieza.slot != slot: return {"ok": false, "mensaje": "La pieza no corresponde a esta ranura."}
  var integrante: Dictionary = {}
  for m in miembros():
   if m.id == personaje: integrante = m
  if integrante.is_empty() or (slot == "weapon" and pieza.wtype != Catalogo.clases[integrante.cls].weapon):
   return {"ok": false, "mensaje": "Esta clase no puede usar esa arma."}
  mochila.erase(id)
 var actuales: Dictionary = equipo_personajes.duplicate(true)
 var anterior: String = actuales[personaje].get(slot, "")
 if id == "" and anterior == "": return {"ok": false, "mensaje": "La ranura ya está vacía."}
 if anterior != "": mochila.append(anterior)
 if mochila.size() > 10000: return {"ok": false, "mensaje": "La mochila está llena."}
 actuales[personaje].erase(slot)
 if id != "": actuales[personaje][slot] = id
 if not _guardar_economia(monedas, inventario, mochila, actuales): return {"ok": false, "mensaje": "No se pudo guardar el cambio de equipo."}
 mochila_equipo = mochila
 equipo_personajes = actuales
 return {"ok": true, "mensaje": "Equipo actualizado."}

func atributos(miembro: Dictionary) -> Dictionary:
 var h := elegido()
 if h.is_empty(): return {}
 return _atributos_con_equipo(h, miembro, equipo_personajes)

# Atributos de prueba a nivel indicado; no cambia la progresión guardada.
func atributos_nivel(miembro: Dictionary, nivel: int) -> Dictionary:
 var h := elegido()
 if h.is_empty(): return {}
 return _atributos_con_equipo(h, miembro, equipo_personajes, clampi(nivel, 1, 99))

func _atributos_con_equipo(h: Dictionary, miembro: Dictionary, equipados: Dictionary, nivel: int = 1) -> Dictionary:
 var clase: Dictionary = Catalogo.clases[miembro.cls]
 var arma: Dictionary = h.divineWeapon if miembro.id == h.id else {}
 var piezas := {}
 var ids: Dictionary = equipados.get(miembro.id, _equipo_inicial(h.id).get(miembro.id, {}))
 for slot in ids:
  piezas[slot] = Catalogo.equipo[ids[slot]]
 return ReglasAurelion.atributos_inicio(clase, arma, piezas, ["aventureros", h.sponsorGuild], nivel)

# Fuera de combate: reproduce las ramas de PartyTab.useItem. A diferencia
# de la web, se evita gastar suministros si no tendrían ningún efecto.
func usar_suministro(id: String, personaje: String) -> Dictionary:
 if not Catalogo.objetos.has(id) or int(inventario.get(id, 0)) <= 0: return {"ok": false, "mensaje": "No tienes ese suministro."}
 if not vitales.has(personaje): return {"ok": false, "mensaje": "Personaje no válido."}
 var objeto: Dictionary = Catalogo.objetos[id]
 var nuevos := vitales.duplicate(true)
 var aplicable := false
 if objeto.get("field", "") == "ration":
  for m in miembros():
   var valor: Dictionary = nuevos[m.id]
   if valor.hp <= 0: continue
   var maximo: int = atributos(m).hp
   if valor.hp < maximo:
    valor.hp = mini(maximo, int(valor.hp) + roundi(maximo * 0.3))
    aplicable = true
 else:
  var m: Dictionary = {}
  for integrante in miembros():
   if integrante.id == personaje: m = integrante
  if m.is_empty(): return {"ok": false, "mensaje": "Personaje no válido."}
  var v: Dictionary = nuevos[personaje]
  var stats := atributos(m)
  if objeto.has("heal") and v.hp > 0 and v.hp < stats.hp:
   v.hp = mini(stats.hp, int(v.hp) + int(objeto.heal))
   aplicable = true
  elif objeto.has("mp") and v.mp < stats.mp:
   v.mp = mini(stats.mp, int(v.mp) + int(objeto.mp))
   aplicable = true
  elif objeto.get("revive", false) and v.hp <= 0:
   v.hp = roundi(stats.hp / 2.0)
   aplicable = true
 if not aplicable: return {"ok": false, "mensaje": "Ahora no tendría efecto o se usa en otro sistema."}
 var bolsa := inventario.duplicate(true)
 bolsa[id] = int(bolsa[id]) - 1
 if not _guardar_economia(monedas, bolsa, mochila_equipo, equipo_personajes, nuevos): return {"ok": false, "mensaje": "No se pudo guardar; el objeto no se consumió."}
 inventario = bolsa
 vitales = nuevos
 return {"ok": true, "mensaje": "Has usado " + objeto.name + "."}
