extends Control
signal volver
signal pausar
@export var encuentro_real := false
var fallo_guardado := false
var batalla: DueloEntrenamiento
var ocupado := false
var secuencia := 0
var tiempo := 0.0
var ajustes := 0
var ultimo_actor := ""
var titulo_examen := ""
@onready var campo: Control = $Campo
@onready var barra: HBoxContainer = $Barra
@onready var acciones: PanelContainer = $Acciones
@onready var nivel_ui: OptionButton = $Barra/Preparar/Nivel
@onready var cantidad_ui: OptionButton = $Barra/Preparar/Cantidad
@onready var seleccionar_habilidad: OptionButton = $Acciones/VBox/Opciones/Habilidades
@onready var seleccionar_enemigo: OptionButton = $Acciones/VBox/Opciones/Enemigo
@onready var atacar: Button = $Acciones/VBox/Botones/Atacar
@onready var divina_btn: Button = $Acciones/VBox/Botones/Divina
@onready var item_ui: OptionButton = $Acciones/VBox/Extra/Objeto
@onready var item_objetivo: OptionButton = $Acciones/VBox/Extra/Destino
@onready var item_usar: Button = $Acciones/VBox/Extra/Usar
@onready var huir_btn: Button = $Acciones/VBox/Extra/Huir
@onready var habilidad_btn: Button = $Acciones/VBox/Botones/Habilidad
@onready var objetivo: OptionButton = $Acciones/VBox/Botones/Objetivo
@onready var defender: Button = $Acciones/VBox/Botones/Defender
@onready var estado: Label = $Acciones/VBox/Estado
@onready var mensaje: Label = $Acciones/VBox/Mensaje

func _ready() -> void:
 $Barra/Volver.pressed.connect(_volver)
 for n in [1, 3, 5, 10, 20, 30]:
  nivel_ui.add_item("Nivel %d" % n)
  nivel_ui.set_item_metadata(nivel_ui.item_count - 1, n)
 for n in [1, 2, 3]:
  cantidad_ui.add_item("%d rival%s" % [n, "es" if n > 1 else ""])
  cantidad_ui.set_item_metadata(cantidad_ui.item_count - 1, n)
 $Barra/Preparar/Reiniciar.pressed.connect(activar)
 if encuentro_real:
  $Barra/Encabezado.text = "✦  ENCUENTRO EN EL BOSQUE  ✦"
  $Barra/Volver.text = "Guardar y salir"
  $Barra/Preparar/Nivel.visible = false
  $Barra/Preparar/Cantidad.visible = false
  $Barra/Preparar/Reiniciar.text = "Reintentar"
  $Barra/Preparar/Reiniciar.visible = false
  $Acciones/VBox/Opciones/Nota.text = "Encuentro con consecuencias: vida, objetos y recompensas se guardan."
 seleccionar_habilidad.item_selected.connect(func(_i): _refrescar())
 atacar.pressed.connect(func(): _accion("atacar"))
 defender.pressed.connect(func(): _accion("defender"))
 habilidad_btn.pressed.connect(func(): _accion("habilidad"))
 divina_btn.pressed.connect(func(): _accion("divina"))
 item_usar.pressed.connect(func(): _accion("objeto"))
 huir_btn.pressed.connect(func(): _accion("huir"))
 item_ui.item_selected.connect(func(_i): _refrescar())
 resized.connect(_programar_ajuste)

func activar() -> void:
 secuencia += 1
 ocupado = false
 fallo_guardado = false
 ultimo_actor = ""
 titulo_examen = ""
 $Fondo.texture = preload("res://recursos/forest.jpg")
 if encuentro_real:
  if not Sesion.misiones.examen.is_empty():
   titulo_examen = RangosAurelion.IDS[int(Sesion.misiones.rango) + 1]
   $Fondo.texture = preload("res://recursos/guild.jpg")
  $Barra/Volver.text = "Guardar y salir"
  $Barra/Preparar/Reiniciar.visible = false
  var r: Dictionary = Sesion.iniciar_encuentro()
  if not r.ok:
   batalla = null
   estado.text = "ENCUENTRO NO DISPONIBLE"
   mensaje.text = r.get("mensaje", "No se ha podido preparar el encuentro.")
   atacar.disabled = true
   defender.disabled = true
   habilidad_btn.disabled = true
   divina_btn.disabled = true
   item_usar.disabled = true
   huir_btn.disabled = true
   $Barra/Volver.text = "← Ciudad"
   return
  batalla = r.batalla
  if batalla.resultado != "": _persistir_y_resolver()
 else:
  batalla = DueloEntrenamiento.crear()
  var atributos := {}
  var niveles := {}
  var nivel: int = nivel_ui.get_item_metadata(nivel_ui.selected)
  var cantidad: int = cantidad_ui.get_item_metadata(cantidad_ui.selected)
  for m in Sesion.miembros():
   atributos[m.id] = Sesion.atributos_nivel(m, nivel)
   niveles[m.id] = nivel
  var limo: Dictionary = {}
  var extras: Array = []
  for enemigo in Catalogo.monstruos:
   if enemigo.id == "slime": limo = enemigo
   if enemigo.id in ["wolf", "goblin"] and extras.size() < cantidad - 1: extras.append(enemigo)
  batalla.iniciar(Sesion.miembros(), atributos, limo, -1, Catalogo.clases, Catalogo.habilidades, Catalogo.objetos, Sesion.inventario, extras, niveles, nivel)
 _poblar_rivales()
 objetivo.clear()
 item_objetivo.clear()
 for m in Sesion.miembros():
  objetivo.add_item("Aliado: " + m.name.split(" ")[0])
  item_objetivo.add_item("Para: " + m.name.split(" ")[0])
 _refrescar()
 _programar_ajuste()
 if not fallo_guardado: _avanzar(secuencia)

func _poblar_rivales() -> void:
 seleccionar_enemigo.clear()
 for i in range(3, batalla.luchadores.size()):
  seleccionar_enemigo.add_item("Rival: " + batalla.luchadores[i].name)
  seleccionar_enemigo.set_item_metadata(seleccionar_enemigo.item_count - 1, i)

func _persistir_y_resolver() -> bool:
 if not encuentro_real: return true
 if not Sesion.guardar_encuentro(batalla.instantanea()):
  batalla.restaurar(Sesion.encuentro_guardado, Catalogo.clases, Catalogo.habilidades, Catalogo.objetos)
  fallo_guardado = true
  batalla.mensaje = "No se pudo guardar el turno. Se ha restaurado el último turno guardado; reintenta o sal."
  $Barra/Preparar/Reiniciar.visible = true
  return false
 if batalla.resultado != "":
  var r: Dictionary = Sesion.resolver_encuentro()
  if not r.ok:
   fallo_guardado = true
   batalla.mensaje = r.mensaje
   $Barra/Preparar/Reiniciar.visible = true
   return false
  if r.get("continuar", false):
   batalla = r.batalla
   _poblar_rivales()
   _programar_ajuste()
   return true
  batalla.mensaje = r.mensaje
  # Los ascensos pueden recuperar PS o cambiar máximos: reflejar lo que se guardó.
  for i in range(3):
   var f: Dictionary = batalla.luchadores[i]
   var def: Dictionary = Sesion.miembros()[i]
   var stats: Dictionary = Sesion.atributos(def)
   f.hp = Sesion.vitales[f.id].hp
   f.mp = Sesion.vitales[f.id].mp
   f.maxHp = stats.hp
   f.maxMp = stats.mp
   f.level = Sesion.progreso[f.id].level
   f.st = Combatientes.estado_inicial()
  $Barra/Volver.text = "← Ciudad"
 return true

func _volver() -> void:
 secuencia += 1
 if encuentro_real and not Sesion.encuentro_guardado.is_empty(): pausar.emit()
 else: volver.emit()

func _programar_ajuste() -> void:
 ajustes = 12

func _acomodar() -> void:
 barra.position = Vector2(28, 18)
 barra.size = Vector2(size.x - 56, 45)
 campo.position = Vector2(30, 75)
 campo.size = Vector2(size.x - 60, size.y - 340)
 acciones.position = Vector2(30, size.y - 259)
 acciones.size = Vector2(size.x - 60, 240)
 var varios: bool = batalla != null and batalla.luchadores.size() > 4
 var cuatro: bool = batalla != null and batalla.luchadores.size() > 6
 var tam := minf(120.0 if cuatro else (145.0 if varios else 175.0), campo.size.y * (.48 if cuatro else (.52 if varios else .58)))
 var centros := [0.08, 0.22, 0.35, 0.55, 0.68, 0.81, 0.94] if cuatro else ([0.10, 0.25, 0.40, 0.62, 0.76, 0.90, .95] if varios else [0.13, 0.28, 0.43, 0.79, .85, .95, .98])
 var profundidades := [0.68, 0.87, 0.60, 0.72, 0.62, 0.88, 0.67]
 for i in range(7):
  var figura: Control = campo.get_child(i)
  figura.size = Vector2(tam + 30, tam + 86)
  figura.position = Vector2(campo.size.x * centros[i] - figura.size.x * .5, minf(campo.size.y * profundidades[i] - figura.size.y * .65, campo.size.y - figura.size.y - 4.0))
  figura.get_node("Sprite").position = Vector2(15, 26)
  figura.get_node("Sprite").size = Vector2(tam, tam)
  figura.get_node("Nombre").size = Vector2(tam + 30, 25)
  figura.get_node("Salud").position = Vector2(0, tam + 29)
  figura.get_node("Salud").size = Vector2(tam + 30, 38)
  figura.get_node("BarraPS").position = Vector2(6, tam + 67)
  figura.get_node("BarraPS").size = Vector2(tam + 18, 11)

func _refrescar() -> void:
 if batalla == null: return
 for i in range(7):
  var figura: Control = campo.get_child(i)
  figura.visible = i < batalla.luchadores.size()
  if not figura.visible: continue
  var f: Dictionary = batalla.luchadores[i]
  var sprite = figura.get_node("Sprite")
  var ruta: String = "res://recursos/sprites/%s_idle.webp" % (f.id if i < 3 else f.art)
  if f.hp <= 0:
   if i < 3: ruta = "res://recursos/sprites/%s_ko.webp" % f.id
   else: sprite.visible = false
  else: sprite.visible = true
  if ResourceLoader.exists(ruta): sprite.texture = load(ruta)
  figura.get_node("Nombre").text = f.name.split(" ")[0] + (" ✦" if batalla.turno == i and batalla.resultado == "" else "")
  var efectos: Array[String] = []
  if f.hp > 0 and f.st.guard: efectos.append("GUARDIA")
  if f.hp > 0 and f.st.poison > 0: efectos.append("VENENO")
  if f.hp > 0 and f.st.stun > 0: efectos.append("ATURDIDO")
  if f.hp > 0 and f.st.slow > 0: efectos.append("LENTO")
  if f.hp > 0 and f.st.atkUp > 0: efectos.append("ATAQUE ↑")
  if f.hp > 0 and f.st.barrier > 0: efectos.append("BARRERA")
  if f.hp > 0 and f.st.taunt > 0: efectos.append("PROVOCA")
  if f.hp > 0 and f.st.dodge: efectos.append("EVASIÓN")
  if f.hp > 0 and f.st.ward > 0: efectos.append("CONTRAMAGIA")
  figura.get_node("Salud").text = "PS %d/%d   PM %d/%d%s" % [f.hp, f.maxHp, f.mp, f.maxMp, "\n" + ", ".join(efectos) if not efectos.is_empty() else ""]
  figura.get_node("BarraPS").max_value = f.maxHp
  figura.get_node("BarraPS").value = f.hp
 if encuentro_real and titulo_examen != "":
  $Barra/Encabezado.text = "✦  EXAMEN DE ASCENSO A %s  ✦" % titulo_examen
 elif encuentro_real and not Sesion.misiones.activa.is_empty():
  var a: Dictionary = Sesion.misiones.activa
  $Barra/Encabezado.text = "✦  MISIÓN · OLEADA %d/%d  ✦" % [int(a.ola) + 1, a.oleadas.size()]
 elif encuentro_real: $Barra/Encabezado.text = "✦  ENCUENTRO EN EL BOSQUE  ✦"
 estado.text = "RONDA %d  ·  %s" % [batalla.ronda, {"victoria": "VICTORIA", "derrota": "DERROTA", "huida": "HUIDA"}.get(batalla.resultado, "") if batalla.resultado != "" else "TURNO DE " + str(batalla.luchadores[batalla.turno].name).to_upper()]
 mensaje.text = batalla.mensaje
 atacar.disabled = ocupado or fallo_guardado or batalla.resultado != "" or batalla.turno < 0 or batalla.luchadores[batalla.turno].team != "ally"
 defender.disabled = atacar.disabled
 var es_aliado: bool = batalla.resultado == "" and batalla.turno >= 0 and batalla.luchadores[batalla.turno].team == "ally"
 var seleccionado_habilidad: String = seleccionar_habilidad.get_item_metadata(seleccionar_habilidad.selected) if seleccionar_habilidad.selected >= 0 and seleccionar_habilidad.get_item_metadata(seleccionar_habilidad.selected) != null else ""
 var actor_id: String = batalla.luchadores[batalla.turno].id if es_aliado else ""
 if actor_id != ultimo_actor: seleccionado_habilidad = ""
 ultimo_actor = actor_id
 seleccionar_habilidad.clear()
 if es_aliado:
  var actor: Dictionary = batalla.luchadores[batalla.turno]
  for id in actor.skills:
   if id == "atk" or id == actor.divina or not Catalogo.habilidades.has(id): continue
   var skill: Dictionary = Catalogo.habilidades[id]
   seleccionar_habilidad.add_item("%s · %d PM" % [skill.name, skill.mp])
   seleccionar_habilidad.set_item_metadata(seleccionar_habilidad.item_count - 1, id)
   if id == seleccionado_habilidad: seleccionar_habilidad.select(seleccionar_habilidad.item_count - 1)
 if seleccionar_habilidad.item_count == 0: seleccionar_habilidad.add_item("Sin habilidades")
 var habilidad_elegida: String = seleccionar_habilidad.get_item_metadata(seleccionar_habilidad.selected) if seleccionar_habilidad.selected >= 0 and seleccionar_habilidad.get_item_metadata(seleccionar_habilidad.selected) != null else ""
 var datos_habilidad: Dictionary = Catalogo.habilidades.get(habilidad_elegida, {})
 habilidad_btn.text = "%s · %d PM" % [datos_habilidad.name, datos_habilidad.mp] if not datos_habilidad.is_empty() else "Habilidad de clase"
 habilidad_btn.disabled = atacar.disabled or datos_habilidad.is_empty() or (es_aliado and batalla.luchadores[batalla.turno].mp < datos_habilidad.get("mp", 0))
 seleccionar_habilidad.disabled = atacar.disabled or datos_habilidad.is_empty()
 var objetivo_caido: bool = datos_habilidad.get("target", "") == "deadAlly"
 var objetivo_disponible := false
 for i in range(3):
  var valido: bool = batalla.luchadores[i].hp <= 0 if objetivo_caido else batalla.luchadores[i].hp > 0
  objetivo.set_item_disabled(i, not valido)
  if valido: objetivo_disponible = true
 if objetivo_disponible and (objetivo.selected < 0 or objetivo.is_item_disabled(objetivo.selected)):
  for i in range(3):
   if not objetivo.is_item_disabled(i):
    objetivo.select(i)
    break
 if datos_habilidad.get("target", "") in ["ally", "deadAlly"] and not objetivo_disponible: habilidad_btn.disabled = true
 objetivo.disabled = habilidad_btn.disabled or not datos_habilidad.get("target", "") in ["ally", "deadAlly"]
 objetivo.tooltip_text = "Elige el aliado que recibe la habilidad"
 habilidad_btn.tooltip_text = datos_habilidad.get("desc", "")
 for i in range(seleccionar_enemigo.item_count):
  var idx: int = seleccionar_enemigo.get_item_metadata(i)
  seleccionar_enemigo.set_item_disabled(i, batalla.luchadores[idx].hp <= 0)
 if seleccionar_enemigo.selected >= 0 and seleccionar_enemigo.is_item_disabled(seleccionar_enemigo.selected):
  for i in range(seleccionar_enemigo.item_count):
   if not seleccionar_enemigo.is_item_disabled(i):
    seleccionar_enemigo.select(i)
    break
 seleccionar_enemigo.disabled = atacar.disabled or seleccionar_enemigo.item_count < 2
 var divina: Dictionary = {}
 if es_aliado: divina = Catalogo.habilidades.get(batalla.luchadores[batalla.turno].divina, {})
 divina_btn.text = "%s · %d PM" % [divina.name, divina.mp] if not divina.is_empty() else "Sin arma divina"
 divina_btn.tooltip_text = divina.get("desc", "")
 divina_btn.disabled = atacar.disabled or divina.is_empty() or (es_aliado and batalla.luchadores[batalla.turno].mp < divina.get("mp", 0))
 huir_btn.disabled = atacar.disabled or batalla.sin_huida
 var seleccionado: String = item_ui.get_item_metadata(item_ui.selected) if item_ui.selected >= 0 and item_ui.get_item_metadata(item_ui.selected) != null else ""
 item_ui.clear()
 for id in batalla.inventario:
  if int(batalla.inventario[id]) > 0 and Catalogo.objetos.has(id) and not Catalogo.objetos[id].has("field"):
   item_ui.add_item("%s ×%d" % [Catalogo.objetos[id].name, batalla.inventario[id]])
   item_ui.set_item_metadata(item_ui.item_count - 1, id)
   if id == seleccionado: item_ui.select(item_ui.item_count - 1)
 if item_ui.item_count == 0: item_ui.add_item("Sin objetos de combate")
 var elegido: String = item_ui.get_item_metadata(item_ui.selected) if item_ui.selected >= 0 and item_ui.get_item_metadata(item_ui.selected) != null else ""
 var item: Dictionary = Catalogo.objetos.get(elegido, {})
 var reanimar: bool = item.get("revive", false)
 var disponible := false
 for i in range(3):
  var valido: bool = batalla.luchadores[i].hp <= 0 if reanimar else batalla.luchadores[i].hp > 0
  item_objetivo.set_item_disabled(i, not valido)
  if valido: disponible = true
 if disponible and (item_objetivo.selected < 0 or item_objetivo.is_item_disabled(item_objetivo.selected)):
  for i in range(3):
   if not item_objetivo.is_item_disabled(i):
    item_objetivo.select(i)
    break
 item_ui.disabled = atacar.disabled or item.is_empty()
 item_objetivo.disabled = item_ui.disabled or item.get("bomb", false) or not disponible
 item_usar.disabled = item_ui.disabled or (not item.get("bomb", false) and not disponible)

func _accion(accion: String) -> void:
 if ocupado or fallo_guardado or batalla == null or batalla.turno < 0: return
 var indice := batalla.turno
 var id_secuencia := secuencia
 var era_curacion := false
 if accion in ["habilidad", "divina"]:
  var actor: Dictionary = batalla.luchadores[indice]
  var id_habilidad: String = seleccionar_habilidad.get_item_metadata(seleccionar_habilidad.selected) if accion == "habilidad" else actor.divina
  era_curacion = Catalogo.habilidades[id_habilidad].kind not in ["phys", "mag"]
  var target: int = int(seleccionar_enemigo.get_item_metadata(seleccionar_enemigo.selected)) if Catalogo.habilidades[id_habilidad].target == "enemy" else objetivo.selected
  if not batalla.usar_habilidad_id(id_habilidad, target): return
 elif accion == "objeto":
  if item_ui.selected < 0 or item_ui.get_item_metadata(item_ui.selected) == null: return
  if not batalla.usar_objeto(item_ui.get_item_metadata(item_ui.selected), item_objetivo.selected): return
 elif accion == "huir":
  if batalla.sin_huida or not batalla.huir(): return
 elif not batalla.actuar(accion, int(seleccionar_enemigo.get_item_metadata(seleccionar_enemigo.selected))): return
 if encuentro_real and not _persistir_y_resolver():
  _refrescar()
  return
 ocupado = true
 _refrescar()
 if accion == "atacar" or (accion in ["habilidad", "divina"] and not era_curacion):
  var sprite = campo.get_child(indice).get_node("Sprite")
  var id: String = batalla.luchadores[indice].id
  var ataque := "res://recursos/sprites/%s_attack.webp" % id
  if ResourceLoader.exists(ataque): sprite.texture = load(ataque)
  await get_tree().create_timer(.35).timeout
  if id_secuencia != secuencia or not is_visible_in_tree(): return
 ocupado = false
 _refrescar()
 _avanzar(id_secuencia)

func _avanzar(id: int) -> void:
 if batalla == null or batalla.resultado != "": return
 while batalla.turno >= 0 and batalla.luchadores[batalla.turno].team == "enemy":
  ocupado = true
  _refrescar()
  await get_tree().create_timer(.4).timeout
  if id != secuencia or not is_visible_in_tree(): return
  batalla.enemigo_actuar()
  if encuentro_real and not _persistir_y_resolver():
   ocupado = false
   _refrescar()
   return
  ocupado = false
  _refrescar()

func _process(delta: float) -> void:
 if not is_visible_in_tree() or batalla == null: return
 tiempo += delta
 if ajustes > 0:
  _acomodar()
  ajustes -= 1
 for i in range(batalla.luchadores.size()):
  if batalla.luchadores[i].hp > 0: MovimientoIdle.aplicar(campo.get_child(i).get_node("Sprite"), tiempo, i * 1.7)
