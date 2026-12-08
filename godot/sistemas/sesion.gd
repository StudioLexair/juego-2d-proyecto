extends Node

# Guarda héroe, suministros y equipamiento de la visita; no es una partida completa.
var heroe_id := ""
var error_guardado := ""
var monedas := EconomiaAurelion.MONEDAS_INICIALES
var inventario: Dictionary = EconomiaAurelion.INVENTARIO_INICIAL.duplicate(true)
var mochila_equipo: Array = []
var equipo_personajes: Dictionary = {}
var vitales: Dictionary = {}
var progreso: Dictionary = {}
var materiales: Dictionary = {}
var patrones_combate: Dictionary = {}
var encuentro_guardado: Dictionary = {}
var contador_encuentros := 0
var misiones: Dictionary = {}
var archivo: Dictionary = {}
const VERSION := 5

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
 progreso = _progreso_inicial(id)
 materiales = {}
 patrones_combate = _patrones_iniciales()
 encuentro_guardado = {}
 contador_encuentros = 0
 misiones = _misiones_iniciales(id)
 archivo = ArchivoAurelion.inicial()
 if not _guardar_economia(monedas, inventario):
  error_guardado = "No se pudo guardar esta elección en el dispositivo."
 else: error_guardado = ""
 return true # Sigue en memoria si falló el guardado.

func _guardar_economia(saldo: int, bolsa: Dictionary, mochila: Variant = null, equipados: Variant = null, nuevos_vitales: Variant = null, estado_combate: Variant = null) -> bool:
 # Se escribe un archivo temporal en la misma carpeta; si no se puede
 # reemplazar, se conserva el anterior y la compra no se confirma.
 if mochila == null: mochila = mochila_equipo
 if equipados == null: equipados = equipo_personajes
 if nuevos_vitales == null: nuevos_vitales = vitales
 if estado_combate == null: estado_combate = _estado_combate()
 var temporal := _ruta() + ".tmp"
 var archivo := FileAccess.open(temporal, FileAccess.WRITE)
 if archivo == null: return false
 archivo.store_string(JSON.stringify({"version": VERSION, "heroe_id": heroe_id, "economia": {"monedas": saldo, "inventario": bolsa}, "equipamiento": {"mochila": mochila, "personajes": equipados}, "vitales": nuevos_vitales, "combate": estado_combate}))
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
 if (datos.get("version") != 1 and datos.get("version") != 2 and datos.get("version") != 3 and datos.get("version") != 4 and datos.get("version") != VERSION) or typeof(datos.get("heroe_id")) != TYPE_STRING: return false
 if datos.get("version") != 1 and not datos.has("combate"): return false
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
 var combate := {"progreso": _progreso_inicial(datos.heroe_id), "materiales": {}, "patrones": _patrones_iniciales(), "encuentro": {}, "contador": 0, "misiones": _misiones_iniciales(datos.heroe_id), "archivo": ArchivoAurelion.inicial()}
 if datos.has("combate"):
  if typeof(datos.combate) != TYPE_DICTIONARY: return false
  var cargado: Dictionary = datos.combate.duplicate(true)
  if not cargado.has("contador"): cargado.contador = 0
  if not cargado.has("misiones"):
   if datos.version >= 3: return false
   cargado.misiones = _misiones_iniciales(datos.heroe_id)
  if datos.version < 4 and typeof(cargado.misiones) == TYPE_DICTIONARY:
   if not cargado.misiones.has("rango"): cargado.misiones.rango = 0
   if not cargado.misiones.has("examen"): cargado.misiones.examen = {}
  if not cargado.has("archivo"):
   if datos.version >= 5: return false
   cargado.archivo = ArchivoAurelion.inicial()
  if not _combate_valido(datos.heroe_id, cargado): return false
  combate = cargado
 heroe_id = datos.heroe_id
 progreso = combate.progreso
 materiales = combate.materiales
 patrones_combate = combate.patrones
 encuentro_guardado = combate.encuentro
 contador_encuentros = int(combate.contador)
 misiones = combate.misiones
 self.archivo = combate.archivo
 vitales = salud
 mochila_equipo = mochila
 equipo_personajes = equipados
 monedas = saldo
 inventario = bolsa
 error_guardado = ""
 return true

func _entero_no_negativo(valor: Variant, maximo: int) -> bool:
 return typeof(valor) in [TYPE_INT, TYPE_FLOAT] and is_finite(float(valor)) and float(valor) >= 0.0 and float(valor) <= maximo and floor(float(valor)) == float(valor)

func _progreso_inicial(id: String) -> Dictionary:
 var h := Catalogo.heroe(id)
 if h.is_empty(): return {}
 var r := {h.id: {"level": 1, "exp": 0}}
 for m in h.companions: r[m.id] = {"level": 1, "exp": 0}
 return r

func _patrones_iniciales() -> Dictionary:
 return {"heavy": 0.0, "magic": 0.0, "ranged": 0.0, "light": 0.0, "defend": 0.0, "item": 0.0, "total": 0.0}

func _estado_combate() -> Dictionary:
 return {"progreso": progreso, "materiales": materiales, "patrones": patrones_combate, "encuentro": encuentro_guardado, "contador": contador_encuentros, "misiones": misiones, "archivo": archivo}

func _misiones_iniciales(id: String) -> Dictionary:
 var h := Catalogo.heroe(id)
 if h.is_empty(): return {}
 var unidos := {"aventureros": 0}
 unidos[h.sponsorGuild] = 0
 return {"dia": 4, "rep": 0, "fama": 5, "unidos": unidos, "tablon": {"day": 0, "quests": []}, "siguiente": 1, "activa": {}, "rango": 0, "examen": {}}

func _misiones_validas(id: String, dato: Variant, encuentro: Dictionary) -> bool:
 if typeof(dato) != TYPE_DICTIONARY: return false
 var m: Dictionary = dato
 if not _entero_no_negativo(m.get("rango"), 11) or typeof(m.get("examen")) != TYPE_DICTIONARY or typeof(m.get("activa")) != TYPE_DICTIONARY: return false
 if not m.examen.is_empty():
  if not m.activa.is_empty() or encuentro.is_empty() or m.rango >= 11 or not _entero_no_negativo(m.examen.get("id"), 1000000000) or m.examen.id != encuentro.get("id") or encuentro.get("resultado") == "huida": return false
  if typeof(encuentro.get("luchadores")) != TYPE_ARRAY or encuentro.luchadores.size() != 4: return false
  var examinadora: Variant = encuentro.luchadores[3]
  if typeof(examinadora) != TYPE_DICTIONARY or examinadora.get("tpl") != "goblin" or examinadora.get("name") != "Examinadora Brega" or examinadora.get("boss") != true or examinadora.get("level") != RangosAurelion.nivel(int(m.rango)): return false
 if not _entero_no_negativo(m.get("dia"), 1000000000) or m.dia < 1 or not _entero_no_negativo(m.get("rep"), 1000000000) or not _entero_no_negativo(m.get("siguiente"), 1000000000) or m.siguiente < 1: return false
 if typeof(m.get("fama")) not in [TYPE_INT, TYPE_FLOAT] or not is_finite(float(m.fama)) or floor(float(m.fama)) != m.fama or abs(m.fama) > 1000000: return false
 if typeof(m.get("unidos")) != TYPE_DICTIONARY or not m.unidos.has("aventureros") or typeof(m.get("tablon")) != TYPE_DICTIONARY or typeof(m.get("activa")) != TYPE_DICTIONARY: return false
 for guild in m.unidos:
  if typeof(guild) != TYPE_STRING or Catalogo.gremio(guild).is_empty() or not _entero_no_negativo(m.unidos[guild], 1000000000): return false
 var tablero: Dictionary = m.tablon
 if not _entero_no_negativo(tablero.get("day"), 1000000000) or typeof(tablero.get("quests")) != TYPE_ARRAY or tablero.quests.size() > 6: return false
 var ids := {}
 for q in tablero.quests:
  if typeof(q) != TYPE_DICTIONARY or typeof(q.get("id")) != TYPE_STRING or q.id.length() > 30 or ids.has(q.id): return false
  ids[q.id] = true
  if typeof(q.get("guild")) != TYPE_STRING or not m.unidos.has(q.guild) or typeof(q.get("title")) != TYPE_STRING or q.title.length() > 200 or typeof(q.get("desc")) != TYPE_STRING or q.desc.length() > 500 or typeof(q.get("kind")) != TYPE_STRING: return false
  if q.get("region") != "valtheris" or not _entero_no_negativo(q.get("tier"), 1) or not _entero_no_negativo(q.get("battles"), 2) or q.battles < 1: return false
  for k in ["copper", "rep", "exp", "expires"]:
   if not _entero_no_negativo(q.get(k), 1000000000): return false
  if q.has("effect") and (typeof(q.effect) != TYPE_STRING or not q.effect in ["steal", "knowledge", "rumor"]): return false
 if m.activa.is_empty(): return true
 var a: Dictionary = m.activa
 if encuentro.is_empty() or typeof(a.get("id")) != TYPE_STRING or not ids.has(a.id) or not _entero_no_negativo(a.get("ola"), 1) or typeof(a.get("oleadas")) != TYPE_ARRAY or a.oleadas.size() < 1 or a.oleadas.size() > 2 or a.ola >= a.oleadas.size(): return false
 var q_activa: Dictionary = {}
 for q in tablero.quests:
  if q.id == a.id: q_activa = q
 if q_activa.is_empty() or int(q_activa.battles) != a.oleadas.size(): return false
 var ids_monstruos := {}
 for monstruo in Catalogo.monstruos: ids_monstruos[monstruo.id] = monstruo
 for i in range(a.oleadas.size()):
  var grupo = a.oleadas[i]
  if typeof(grupo) != TYPE_ARRAY or grupo.size() != (3 if i == 0 else 4): return false
  for rival in grupo:
   if typeof(rival) != TYPE_DICTIONARY or typeof(rival.get("tpl")) != TYPE_STRING or not ids_monstruos.has(rival.tpl) or "forest" not in ids_monstruos[rival.tpl].biomes or not _entero_no_negativo(rival.get("nivel"), 99) or rival.nivel < 1: return false
 return true

func obtener_tablon(semilla: int = -1) -> Dictionary:
 if elegido().is_empty() or not encuentro_guardado.is_empty(): return {"ok": false, "mensaje": "No puedes consultar el tablón durante un combate."}
 var nuevo := misiones.duplicate(true)
 var vigente: Array = []
 if int(nuevo.dia) - int(nuevo.tablon.day) < 5:
  for q in nuevo.tablon.quests:
   if q.expires > nuevo.dia: vigente.append(q)
 if not vigente.is_empty():
  if vigente.size() != nuevo.tablon.quests.size():
   nuevo.tablon.quests = vigente
  else: return {"ok": true, "quests": vigente}
 else:
  var gremios: Array = []
  for guild in nuevo.unidos:
   var def: Dictionary = Catalogo.gremio(guild)
   if "valtheris" in def.branches or def.hq == "valtheris": gremios.append(guild)
  var region: Dictionary = {}
  for r in Catalogo.regiones:
   if r.id == "valtheris": region = r
  var rng := RandomNumberGenerator.new()
  if semilla < 0: rng.randomize()
  else: rng.seed = semilla
  var generado := MisionesAurelia.generar(int(nuevo.dia), gremios, region.settlements, int(nuevo.siguiente), rng.randf, int(nuevo.rango))
  nuevo.siguiente = generado.siguiente
  nuevo.tablon = {"day": generado.day, "quests": generado.quests}
 var combate := _estado_combate().duplicate(true)
 combate.misiones = nuevo
 if not _combate_valido(heroe_id, combate) or not _guardar_economia(monedas, inventario, mochila_equipo, equipo_personajes, vitales, combate): return {"ok": false, "mensaje": "No se pudo guardar el tablón."}
 misiones = nuevo
 return {"ok": true, "quests": nuevo.tablon.quests.duplicate(true)}

func _patrones_validos(p: Variant) -> bool:
 if typeof(p) != TYPE_DICTIONARY or p.size() != 7: return false
 for k in _patrones_iniciales():
  if typeof(p.get(k)) not in [TYPE_INT, TYPE_FLOAT] or not is_finite(float(p[k])) or p[k] < 0 or p[k] > 1000000000: return false
 return true

func _archivo_valido(dato: Variant) -> bool:
 if typeof(dato) != TYPE_DICTIONARY or typeof(dato.get("bestiario")) != TYPE_DICTIONARY or typeof(dato.get("stats")) != TYPE_DICTIONARY or typeof(dato.get("reclamados")) != TYPE_ARRAY: return false
 if dato.bestiario.size() > Catalogo.monstruos.size() or dato.stats.size() != ArchivoAurelion.ESTADISTICAS.size() or dato.reclamados.size() > ArchivoAurelion.LOGROS.size(): return false
 var ids := {}
 for monstruo in Catalogo.monstruos: ids[monstruo.id] = true
 for id in dato.bestiario:
  if typeof(id) != TYPE_STRING or not ids.has(id) or not _entero_no_negativo(dato.bestiario[id], 1000000000) or dato.bestiario[id] < 1: return false
 for clave in ArchivoAurelion.ESTADISTICAS:
  if not _entero_no_negativo(dato.stats.get(clave), 1000000000): return false
 var vistos := {}
 for id in dato.reclamados:
  if typeof(id) != TYPE_STRING or ArchivoAurelion.buscar(id).is_empty() or vistos.has(id): return false
  vistos[id] = true
 return true

func _combate_valido(id: String, c: Dictionary) -> bool:
 if not _archivo_valido(c.get("archivo")): return false
 if typeof(c.get("progreso")) != TYPE_DICTIONARY or typeof(c.get("materiales")) != TYPE_DICTIONARY or not _patrones_validos(c.get("patrones")) or typeof(c.get("encuentro")) != TYPE_DICTIONARY: return false
 if not _entero_no_negativo(c.get("contador"), 1000000000) or not _misiones_validas(id, c.get("misiones"), c.encuentro): return false
 var inicial := _progreso_inicial(id)
 if c.progreso.size() != inicial.size(): return false
 for mid in inicial:
  if typeof(c.progreso.get(mid)) != TYPE_DICTIONARY: return false
  var p: Dictionary = c.progreso[mid]
  if p.size() != 2 or not _entero_no_negativo(p.get("level"), 99) or p.level < 1 or not _entero_no_negativo(p.get("exp"), 1000000000): return false
 if c.materiales.size() > 500: return false
 for k in c.materiales:
  if typeof(k) != TYPE_STRING or k.length() > 120 or not _entero_no_negativo(c.materiales[k], 1000000): return false
 if c.encuentro.is_empty(): return true
 if not _encuentro_valido(id, c.encuentro) or c.encuentro.id != c.contador: return false
 for i in range(3):
  var f: Dictionary = c.encuentro.luchadores[i]
  if f.level != c.progreso[f.id].level: return false
 return true

func _encuentro_valido(id: String, e: Dictionary) -> bool:
 if not _entero_no_negativo(e.get("id"), 1000000000) or e.id < 1: return false
 if e.get("version") != 1 or typeof(e.get("luchadores")) != TYPE_ARRAY or e.luchadores.size() < 4 or e.luchadores.size() > 7 or typeof(e.get("cola")) != TYPE_ARRAY: return false
 if not _entero_no_negativo(e.get("ronda"), 1000000) or not _patrones_validos(e.get("patrones")): return false
 if typeof(e.get("turno")) not in [TYPE_INT, TYPE_FLOAT] or floor(float(e.turno)) != e.turno or e.turno < -1 or e.turno >= e.luchadores.size(): return false
 if typeof(e.get("resultado")) != TYPE_STRING or not e.resultado in ["", "victoria", "derrota", "huida"]: return false
 if (e.resultado == "" and e.turno < 0) or (e.resultado != "" and e.turno != -1): return false
 if typeof(e.get("mensaje")) != TYPE_STRING or e.mensaje.length() > 3000 or typeof(e.get("azar")) != TYPE_STRING or e.azar.length() > 20 or not e.azar.is_valid_int(): return false
 if typeof(e.get("inventario")) != TYPE_DICTIONARY or e.inventario.size() > Catalogo.objetos.size(): return false
 for k in e.inventario:
  if typeof(k) != TYPE_STRING or not Catalogo.objetos.has(k) or not _entero_no_negativo(e.inventario[k], 1000000): return false
 var defs: Array = [Catalogo.heroe(id)]
 defs.append_array(defs[0].companions)
 var ids := {}
 for i in range(e.luchadores.size()):
  var f = e.luchadores[i]
  if typeof(f) != TYPE_DICTIONARY or typeof(f.get("id")) != TYPE_STRING or ids.has(f.id): return false
  ids[f.id] = true
  if i < 3:
   if f.id != defs[i].id or f.get("team") != "ally" or f.get("cls") != defs[i].cls: return false
   if typeof(f.get("habilidad")) != TYPE_STRING or typeof(f.get("divina")) != TYPE_STRING: return false
  else:
   if f.get("team") != "enemy" or f.id != "e%d" % (i - 3) or typeof(f.get("tpl")) != TYPE_STRING: return false
   var plantilla_valida := false
   for plantilla in Catalogo.monstruos:
    if plantilla.id == f.tpl: plantilla_valida = true
   if not plantilla_valida or typeof(f.get("art")) != TYPE_STRING: return false
   for k in ["intel", "caution", "learn"]:
    if typeof(f.get(k)) not in [TYPE_INT, TYPE_FLOAT] or not is_finite(float(f[k])) or f[k] < 0 or f[k] > 1: return false
   if typeof(f.get("drop")) != TYPE_DICTIONARY or typeof(f.drop.get("name")) != TYPE_STRING: return false
  if typeof(f.get("name")) != TYPE_STRING or f.name.length() > 120 or typeof(f.get("skills")) != TYPE_ARRAY or f.skills.size() > 100: return false
  for habilidad in f.skills:
   if typeof(habilidad) != TYPE_STRING or not Catalogo.habilidades.has(habilidad): return false
  for k in ["hp", "maxHp", "mp", "maxMp", "atk", "def", "mag", "spd", "level"]:
   if not _entero_no_negativo(f.get(k), 1000000): return false
  if f.level < 1 or f.level > 99 or f.maxHp < 1 or f.atk < 1 or f.mag < 1 or f.hp > f.maxHp or f.mp > f.maxMp: return false
  if typeof(f.get("st")) != TYPE_DICTIONARY: return false
  for k in ["guard", "dodge"]:
   if typeof(f.st.get(k)) != TYPE_BOOL: return false
  for k in ["stun", "poison", "atkUp", "barrier", "slow", "taunt", "ward"]:
   if not _entero_no_negativo(f.st.get(k), 100): return false
 if e.resultado == "" and e.luchadores[int(e.turno)].hp <= 0: return false
 var vistos := {}
 for n in e.cola:
  if not _entero_no_negativo(n, e.luchadores.size() - 1) or vistos.has(int(n)): return false
  vistos[int(n)] = true
 return true

# Solo confirma la copia en memoria cuando la escritura entera ha terminado.
func guardar_encuentro(datos: Dictionary) -> bool:
 if encuentro_guardado.is_empty() or datos.get("id") != encuentro_guardado.id or (not misiones.examen.is_empty() and datos.get("resultado") == "huida") or not _encuentro_valido(heroe_id, datos): return false
 var combate := _estado_combate().duplicate(true)
 combate.encuentro = datos.duplicate(true)
 if not _combate_valido(heroe_id, combate): return false
 if not _guardar_economia(monedas, inventario, mochila_equipo, equipo_personajes, vitales, combate): return false
 encuentro_guardado = combate.encuentro
 return true

# El encuentro desaparece en la misma escritura que concede los resultados;
# volver a solicitarlo no puede repetir la recompensa.
func resolver_encuentro() -> Dictionary:
 if encuentro_guardado.is_empty() or not encuentro_guardado.resultado in ["victoria", "derrota", "huida"]: return {"ok": false, "mensaje": "No hay un resultado pendiente."}
 var e := encuentro_guardado.duplicate(true)
 var salud := vitales.duplicate(true)
 var bolsa: Dictionary = e.inventario.duplicate(true)
 var nuevo_progreso := progreso.duplicate(true)
 var nuevos_materiales := materiales.duplicate(true)
 var nuevos_patrones: Dictionary = e.patrones.duplicate(true)
 var nuevas_misiones := misiones.duplicate(true)
 var nuevo_archivo := archivo.duplicate(true)
 var saldo := monedas
 var mensaje := ""
 var aliados: Array = []
 var enemigos: Array = []
 var defs := {}
 for d in miembros(): defs[d.id] = d
 for f in e.luchadores:
  if f.team == "enemy": enemigos.append(f)
  else:
   salud[f.id] = {"hp": int(f.hp), "mp": int(f.mp)}
   aliados.append({"id": f.id, "name": f.name, "level": int(nuevo_progreso[f.id].level), "exp": int(nuevo_progreso[f.id].exp), "hp": int(f.hp), "divina": f.id == heroe_id, "nombre_arma": elegido().divineWeapon.name})
 var siguiente_batalla: DueloEntrenamiento = null
 var nuevo_contador := contador_encuentros
 var tiene_mision: bool = not nuevas_misiones.activa.is_empty()
 var es_examen: bool = not nuevas_misiones.examen.is_empty()
 if e.resultado == "victoria":
  for enemigo in enemigos:
   var tpl: String = enemigo.tpl
   nuevo_archivo.bestiario[tpl] = int(nuevo_archivo.bestiario.get(tpl, 0)) + 1
   nuevo_archivo.stats.kills += 1
  var rng := RandomNumberGenerator.new()
  rng.state = int(e.azar)
  var botin := ProgresionCombate.botin(enemigos, "cazadores" in gremios_iniciales(), es_examen, rng.randf)
  saldo += int(botin.dinero)
  for material in botin.materiales: nuevos_materiales[material] = int(nuevos_materiales.get(material, 0)) + 1
  var maximos := func(m: Dictionary, nivel: int) -> Dictionary: return atributos_nivel(defs[m.id], nivel)
  var avisos := ProgresionCombate.otorgar_experiencia(aliados, int(botin.experiencia), maximos)
  for m in aliados:
   nuevo_progreso[m.id] = {"level": int(m.level), "exp": int(m.exp)}
   salud[m.id].hp = int(m.hp)
  mensaje = "Victoria: +%d EXP, +%s%s." % [botin.experiencia, EconomiaAurelion.dinero(botin.dinero), " · " + ", ".join(botin.materiales) if not botin.materiales.is_empty() else ""]
  if not avisos.is_empty(): mensaje += " " + "; ".join(avisos)
  if es_examen:
   nuevas_misiones.rango += 1
   nuevas_misiones.rep = 0
   nuevas_misiones.examen = {}
   mensaje += " ¡Examen aprobado! Ascenso al rango %s." % RangosAurelion.IDS[int(nuevas_misiones.rango)]
  elif tiene_mision:
   var activa: Dictionary = nuevas_misiones.activa
   if int(activa.ola) + 1 < activa.oleadas.size():
    activa.ola += 1
    if nuevo_contador >= 1000000000: return {"ok": false, "mensaje": "Se alcanzó el límite de encuentros de esta visita."}
    nuevo_contador += 1
    siguiente_batalla = _crear_oleada(activa.oleadas[int(activa.ola)], salud, nuevo_progreso, bolsa, nuevos_patrones, int(rng.randi()))
    siguiente_batalla.id_encuentro = nuevo_contador
    siguiente_batalla.mensaje = "Oleada %d/%d. " % [int(activa.ola) + 1, activa.oleadas.size()] + mensaje
    mensaje = siguiente_batalla.mensaje
   else:
    var q: Dictionary = _buscar_mision(nuevas_misiones, activa.id)
    var premio := roundi(int(q.copper) * (1.0 + float(nuevas_misiones.fama) * .002))
    saldo += premio
    nuevas_misiones.rep += int(q.rep)
    nuevo_archivo.stats.quests += 1
    nuevas_misiones.unidos[q.guild] += int(q.rep)
    nuevas_misiones.fama += -5 if q.get("effect", "") == "steal" else 4
    nuevas_misiones.dia += 1
    nuevas_misiones.tablon.quests = nuevas_misiones.tablon.quests.filter(func(x): return x.id != q.id)
    nuevas_misiones.activa = {}
    mensaje += " Misión completada: +%s y +%d reputación." % [EconomiaAurelion.dinero(premio), q.rep]
    if q.get("effect", "") == "rumor": mensaje += " Rumores del mundo aún no disponibles."
    if q.get("effect", "") == "knowledge": mensaje += " Mejora del mapa aún no disponible."
 elif e.resultado == "derrota":
  for d in miembros():
   var stats := atributos(d)
   salud[d.id] = {"hp": stats.hp, "mp": stats.mp}
  if es_examen:
   nuevas_misiones.examen = {}
   mensaje = "Examen no superado. El equipo recupera PS y PM; puedes volver a intentarlo."
  else:
   var perdida := floori(saldo * .1)
   saldo -= perdida
   nuevas_misiones.dia += 2
   nuevas_misiones.activa = {}
   mensaje = "Derrota: pierdes %s y recuperas PS y PM en la posada." % EconomiaAurelion.dinero(perdida)
 else:
  nuevas_misiones.activa = {}
  mensaje = "El grupo ha huido. Se conservan las heridas y los objetos gastados."
 var siguiente_estado: Dictionary = siguiente_batalla.instantanea() if siguiente_batalla != null else {}
 var combate := {"progreso": nuevo_progreso, "materiales": nuevos_materiales, "patrones": nuevos_patrones, "encuentro": siguiente_estado, "contador": nuevo_contador, "misiones": nuevas_misiones, "archivo": nuevo_archivo}
 if not _combate_valido(heroe_id, combate) or not _guardar_economia(saldo, bolsa, mochila_equipo, equipo_personajes, salud, combate): return {"ok": false, "mensaje": "No se pudo guardar el resultado; vuelve a intentarlo."}
 monedas = saldo
 inventario = bolsa
 vitales = salud
 progreso = nuevo_progreso
 materiales = nuevos_materiales
 patrones_combate = nuevos_patrones
 encuentro_guardado = siguiente_estado
 contador_encuentros = nuevo_contador
 misiones = nuevas_misiones
 archivo = nuevo_archivo
 if siguiente_batalla != null: return {"ok": true, "continuar": true, "mensaje": mensaje, "batalla": siguiente_batalla}
 return {"ok": true, "continuar": false, "mensaje": mensaje}

func _buscar_mision(m: Dictionary, id: String) -> Dictionary:
 for q in m.tablon.quests:
  if q.id == id: return q
 return {}

func _crear_oleada(grupo: Array, salud: Dictionary, niveles_guardados: Dictionary, bolsa: Dictionary, patrones: Dictionary, semilla: int) -> DueloEntrenamiento:
 var plantillas: Array = []
 var rivales: Array = []
 for dato in grupo:
  for plantilla in Catalogo.monstruos:
   if plantilla.id == dato.tpl:
    plantillas.append(plantilla)
    rivales.append(int(dato.nivel))
    break
 var niveles := {}
 var valores := {}
 for m in miembros():
  niveles[m.id] = int(niveles_guardados[m.id].level)
  valores[m.id] = atributos_nivel(m, niveles[m.id])
 var b := DueloEntrenamiento.crear()
 b.iniciar(miembros(), valores, plantillas[0], semilla, Catalogo.clases, Catalogo.habilidades, Catalogo.objetos, bolsa, plantillas.slice(1), niveles, 1, salud, patrones, rivales)
 return b

func aceptar_mision(id: String, semilla: int = -1) -> Dictionary:
 if elegido().is_empty() or not encuentro_guardado.is_empty() or not misiones.activa.is_empty(): return {"ok": false, "mensaje": "Hay un encuentro en curso."}
 var q := _buscar_mision(misiones, id)
 if q.is_empty() or q.expires <= misiones.dia: return {"ok": false, "mensaje": "La misión ya no está disponible."}
 var vivos := 0
 for m in miembros():
  if vitales[m.id].hp > 0: vivos += 1
 if vivos == 0: return {"ok": false, "mensaje": "No queda ningún aliado en pie."}
 var bosque: Array = []
 for plantilla in Catalogo.monstruos:
  if "forest" in plantilla.biomes: bosque.append(plantilla)
 if bosque.is_empty() or contador_encuentros >= 1000000000: return {"ok": false, "mensaje": "No se pudo preparar el encuentro."}
 var rng := RandomNumberGenerator.new()
 if semilla < 0: rng.randomize()
 else: rng.seed = semilla
 var oleadas: Array = []
 for i in range(int(q.battles)):
  var grupo: Array = []
  var cantidad := 3 if i == 0 else 4
  var base := maxi(1, roundi(1.0 + int(q.tier) * 5.0 + i * 1.1))
  for n in range(cantidad):
   var monstruo: Dictionary = bosque[mini(bosque.size() - 1, floori(rng.randf() * bosque.size()))]
   var nivel := maxi(1, base + floori(rng.randf() * 2.0 - .5))
   grupo.append({"tpl": monstruo.id, "nivel": nivel})
  oleadas.append(grupo)
 var b := _crear_oleada(oleadas[0], vitales, progreso, inventario, patrones_combate, int(rng.randi()))
 b.id_encuentro = contador_encuentros + 1
 b.mensaje = "%s · Oleada 1/%d." % [q.title, oleadas.size()]
 var combate := _estado_combate().duplicate(true)
 combate.misiones.activa = {"id": id, "ola": 0, "oleadas": oleadas}
 combate.contador = b.id_encuentro
 combate.encuentro = b.instantanea()
 if not _combate_valido(heroe_id, combate) or not _guardar_economia(monedas, inventario, mochila_equipo, equipo_personajes, vitales, combate): return {"ok": false, "mensaje": "No se pudo guardar la misión; no ha comenzado."}
 misiones = combate.misiones
 encuentro_guardado = combate.encuentro
 contador_encuentros = b.id_encuentro
 return {"ok": true, "batalla": b}

func gremios_iniciales() -> Array:
 var h := elegido()
 if h.is_empty(): return []
 return ["aventureros", h.sponsorGuild]

func avance_logro(id: String) -> int:
 var logro := ArchivoAurelion.buscar(id)
 if logro.is_empty() or elegido().is_empty(): return 0
 return ArchivoAurelion.avance(logro, archivo, int(misiones.rango), int(progreso[heroe_id].level), misiones.unidos.size())

func reclamar_logro(id: String) -> Dictionary:
 if elegido().is_empty() or not encuentro_guardado.is_empty(): return {"ok": false, "mensaje": "No puedes reclamar durante un encuentro."}
 var logro := ArchivoAurelion.buscar(id)
 if logro.is_empty() or id in archivo.reclamados or avance_logro(id) < int(logro.meta): return {"ok": false, "mensaje": "El logro no está disponible para reclamar."}
 var saldo := monedas + int(logro.premio)
 if saldo > 1000000000: return {"ok": false, "mensaje": "La bolsa ha alcanzado su límite."}
 var estado := _estado_combate().duplicate(true)
 estado.archivo.reclamados.append(id)
 if not _combate_valido(heroe_id, estado) or not _guardar_economia(saldo, inventario, mochila_equipo, equipo_personajes, vitales, estado): return {"ok": false, "mensaje": "No se pudo guardar el logro; no se ha cobrado."}
 monedas = saldo
 archivo = estado.archivo
 return {"ok": true, "mensaje": "Logro «%s»: +%s." % [logro.nombre, EconomiaAurelion.dinero(logro.premio)]}

func valor_venta_materiales() -> int:
 var valores := {}
 for monstruo in Catalogo.monstruos: valores[monstruo.drop.name] = int(monstruo.drop.value)
 var base := 0
 for nombre in materiales: base += int(valores.get(nombre, 5)) * int(materiales[nombre])
 var factor := EconomiaAurelion.modificador_precio(70.0, 1.0, 5.0, false, gremios_iniciales(), false)
 return EconomiaAurelion.precio_venta_materiales(base, factor)

func vender_materiales() -> Dictionary:
 if elegido().is_empty() or not encuentro_guardado.is_empty(): return {"ok": false, "mensaje": "No puedes vender durante un encuentro."}
 var total := valor_venta_materiales()
 if total <= 0: return {"ok": false, "mensaje": "No hay materiales que vender."}
 if monedas + total > 1000000000: return {"ok": false, "mensaje": "La bolsa ha alcanzado su límite."}
 var estado := _estado_combate().duplicate(true)
 estado.materiales = {}
 if not _combate_valido(heroe_id, estado) or not _guardar_economia(monedas + total, inventario, mochila_equipo, equipo_personajes, vitales, estado): return {"ok": false, "mensaje": "No se pudo guardar la venta; no se ha cobrado."}
 monedas += total
 materiales = {}
 return {"ok": true, "mensaje": "Vendes todos los materiales por %s." % EconomiaAurelion.dinero(total), "precio": total}

func valor_venta_equipo() -> int:
 var total := 0.0
 for id in mochila_equipo: total += float(Catalogo.equipo[id].price) * .35
 return roundi(total)

func vender_equipo() -> Dictionary:
 if elegido().is_empty() or not encuentro_guardado.is_empty(): return {"ok": false, "mensaje": "No puedes vender durante un encuentro."}
 if mochila_equipo.is_empty(): return {"ok": false, "mensaje": "No hay equipo sobrante que vender."}
 var total := valor_venta_equipo()
 if monedas + total > 1000000000: return {"ok": false, "mensaje": "La bolsa ha alcanzado su límite."}
 if not _guardar_economia(monedas + total, inventario, [], equipo_personajes, vitales): return {"ok": false, "mensaje": "No se pudo guardar la venta; no se ha cobrado."}
 monedas += total
 mochila_equipo = []
 return {"ok": true, "mensaje": "Vendes el equipo sobrante por %s." % EconomiaAurelion.dinero(total), "precio": total}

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
 return _atributos_con_equipo(h, miembro, equipo_personajes, int(progreso.get(miembro.id, {}).get("level", 1)))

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

func requisitos_ascenso() -> Dictionary:
 var indice := int(misiones.get("rango", 0))
 if indice >= RangosAurelion.IDS.size() - 1: return {"maximo": true, "puede": false}
 var nivel := int(progreso.get(heroe_id, {}).get("level", 1))
 var reputacion := int(misiones.get("rep", 0))
 return {"maximo": false, "puede": nivel >= RangosAurelion.nivel(indice) and reputacion >= RangosAurelion.reputacion(indice), "nivel": nivel, "nivel_requerido": RangosAurelion.nivel(indice), "rep": reputacion, "rep_requerida": RangosAurelion.reputacion(indice), "actual": RangosAurelion.IDS[indice], "siguiente": RangosAurelion.IDS[indice + 1]}

func iniciar_examen(semilla: int = -1) -> Dictionary:
 if elegido().is_empty() or not encuentro_guardado.is_empty() or not misiones.activa.is_empty() or not misiones.examen.is_empty(): return {"ok": false, "mensaje": "Hay un encuentro en curso."}
 if not requisitos_ascenso().puede: return {"ok": false, "mensaje": "Aún no cumples los requisitos del examen."}
 if contador_encuentros >= 1000000000: return {"ok": false, "mensaje": "Se alcanzó el límite de encuentros."}
 var vivos := 0
 for m in miembros():
  if vitales[m.id].hp > 0: vivos += 1
 if vivos == 0: return {"ok": false, "mensaje": "No queda ningún aliado en pie."}
 var plantilla: Dictionary = {}
 for monstruo in Catalogo.monstruos:
  if monstruo.id == "goblin": plantilla = monstruo
 if plantilla.is_empty(): return {"ok": false, "mensaje": "Faltan datos de la examinadora."}
 var niveles := {}
 var valores := {}
 for m in miembros():
  niveles[m.id] = int(progreso[m.id].level)
  valores[m.id] = atributos(m)
 var f := RangosAurelion.examinadora(plantilla, RangosAurelion.nivel(int(misiones.rango)))
 var b := DueloEntrenamiento.crear()
 b.iniciar(miembros(), valores, plantilla, semilla, Catalogo.clases, Catalogo.habilidades, Catalogo.objetos, inventario, [], niveles, 1, vitales, patrones_combate, [], f)
 b.sin_huida = true
 b.id_encuentro = contador_encuentros + 1
 b.mensaje = "Examen de ascenso a %s: no se puede huir." % RangosAurelion.IDS[int(misiones.rango) + 1]
 var combate := _estado_combate().duplicate(true)
 combate.misiones.examen = {"id": b.id_encuentro}
 combate.contador = b.id_encuentro
 combate.encuentro = b.instantanea()
 if not _combate_valido(heroe_id, combate) or not _guardar_economia(monedas, inventario, mochila_equipo, equipo_personajes, vitales, combate): return {"ok": false, "mensaje": "No se pudo guardar el examen; no ha comenzado."}
 misiones = combate.misiones
 encuentro_guardado = combate.encuentro
 contador_encuentros = b.id_encuentro
 return {"ok": true, "batalla": b}

# Encuentro repetible de bosque; también reanuda misiones y exámenes.
func iniciar_encuentro(semilla: int = -1) -> Dictionary:
 if elegido().is_empty(): return {"ok": false, "mensaje": "Elige primero un héroe."}
 if not encuentro_guardado.is_empty():
  var retomada := DueloEntrenamiento.crear()
  retomada.restaurar(encuentro_guardado, Catalogo.clases, Catalogo.habilidades, Catalogo.objetos)
  retomada.sin_huida = not misiones.examen.is_empty()
  return {"ok": true, "batalla": retomada}
 var vivos := 0
 for m in miembros():
  if vitales[m.id].hp > 0: vivos += 1
 if vivos == 0: return {"ok": false, "mensaje": "No queda ningún aliado en pie."}
 var bosque: Array = []
 for p in Catalogo.monstruos:
  if "forest" in p.biomes: bosque.append(p)
 if bosque.is_empty(): return {"ok": false, "mensaje": "No hay criaturas disponibles para el encuentro."}
 var rng := RandomNumberGenerator.new()
 if semilla < 0: rng.randomize()
 else: rng.seed = semilla
 var elegidos: Array = []
 var rivales: Array = []
 for i in range(3):
  elegidos.append(bosque[mini(bosque.size() - 1, floori(rng.randf() * bosque.size()))])
  # makeEnemies usa nivel + Math.round(rnd(-1,1)); Math.round(-.5) es cero.
  rivales.append(maxi(1, 1 + floori((rng.randf() * 2.0 - 1.0) + .5)))
 var niveles := {}
 var valores := {}
 for m in miembros():
  niveles[m.id] = int(progreso[m.id].level)
  valores[m.id] = atributos(m)
 var b := DueloEntrenamiento.crear()
 b.iniciar(miembros(), valores, elegidos[0], int(rng.randi()), Catalogo.clases, Catalogo.habilidades, Catalogo.objetos, inventario, elegidos.slice(1), niveles, 1, vitales, patrones_combate, rivales)
 b.mensaje = "Encuentro del bosque. Los PS, objetos y resultados se guardan."
 if contador_encuentros >= 1000000000: return {"ok": false, "mensaje": "Se alcanzó el límite de encuentros de esta visita."}
 b.id_encuentro = contador_encuentros + 1
 var combate := _estado_combate().duplicate(true)
 combate.contador = b.id_encuentro
 combate.encuentro = b.instantanea()
 if not _combate_valido(heroe_id, combate) or not _guardar_economia(monedas, inventario, mochila_equipo, equipo_personajes, vitales, combate): return {"ok": false, "mensaje": "No se pudo guardar el encuentro; no ha comenzado."}
 contador_encuentros = b.id_encuentro
 encuentro_guardado = combate.encuentro
 return {"ok": true, "batalla": b}

# Posada inicial: coste web con el mismo estado económico fijo del mercado.
# Avanza el día local, pero no simula el mundo.
func precio_descanso() -> int:
 var factor := EconomiaAurelion.modificador_precio(70.0, 1.0, 5.0, false, gremios_iniciales())
 return roundi(20.0 * factor * (.5 if "sanadores" in gremios_iniciales() else 1.0))

func descansar_posada() -> Dictionary:
 if elegido().is_empty() or not encuentro_guardado.is_empty(): return {"ok": false, "mensaje": "No puedes descansar durante un encuentro."}
 var precio := precio_descanso()
 if monedas < precio: return {"ok": false, "mensaje": "No tienes dinero suficiente para la posada."}
 var salud := vitales.duplicate(true)
 for m in miembros():
  var stats := atributos(m)
  salud[m.id] = {"hp": stats.hp, "mp": stats.mp}
 var nuevo := _estado_combate().duplicate(true)
 nuevo.misiones.dia += 1
 if not _guardar_economia(monedas - precio, inventario, mochila_equipo, equipo_personajes, salud, nuevo): return {"ok": false, "mensaje": "No se pudo guardar el descanso; no se ha cobrado."}
 monedas -= precio
 vitales = salud
 misiones = nuevo.misiones
 return {"ok": true, "mensaje": "Descansas en la posada por %s. El grupo recupera PS y PM." % EconomiaAurelion.dinero(precio)}
