extends Control
signal volver
signal combatir
var quests: Array = []
var elegido := -1
@onready var barra: HBoxContainer = $Barra
@onready var panel: PanelContainer = $Panel
@onready var lista: VBoxContainer = $Panel/Contenido/Cuerpo/Lista
@onready var detalle: VBoxContainer = $Panel/Contenido/Cuerpo/Detalle
@onready var aviso: Label = $Panel/Contenido/Aviso

func _ready() -> void:
 $Barra/Volver.pressed.connect(func(): volver.emit())
 for i in range(6):
  var indice := i
  lista.get_child(i).pressed.connect(func(): _elegir(indice))
 detalle.get_node("Aceptar").pressed.connect(_aceptar)
 resized.connect(_acomodar)

func activar() -> void:
 var datos: Dictionary = Sesion.obtener_tablon()
 if not datos.ok:
  quests = []
  elegido = -1
  aviso.text = datos.mensaje
 else:
  quests = datos.quests
  elegido = 0 if not quests.is_empty() else -1
  aviso.text = "Misiones iniciales de Aurelia · El mundo dinámico y los rumores aún no están disponibles."
 _refrescar()
 call_deferred("_acomodar")

func _acomodar() -> void:
 barra.position = Vector2(28, 18)
 barra.size = Vector2(size.x - 56, 46)
 panel.position = Vector2(30, 82)
 panel.size = Vector2(size.x - 60, size.y - 104)

func _elegir(indice: int) -> void:
 if indice < 0 or indice >= quests.size(): return
 elegido = indice
 _refrescar()

func _refrescar() -> void:
 $Panel/Contenido/Estado.text = "AURELIA  ·  RANGO %s  ·  DÍA %d  ·  REPUTACIÓN %d  ·  FAMA %d" % [RangosAurelion.IDS[int(Sesion.misiones.rango)], Sesion.misiones.dia, Sesion.misiones.rep, Sesion.misiones.fama]
 for i in range(6):
  var boton: Button = lista.get_child(i)
  boton.visible = i < quests.size()
  if not boton.visible: continue
  var q: Dictionary = quests[i]
  boton.text = "%s · Nv %d+ · %d ola%s" % [q.title, 4 + int(q.tier) * 5, q.battles, "s" if q.battles != 1 else ""]
  if i == elegido: boton.add_theme_stylebox_override("normal", preload("res://recursos/interfaz/botones_v2/interfaz_selected.tres"))
  else: boton.remove_theme_stylebox_override("normal")
 if elegido < 0 or elegido >= quests.size():
  detalle.get_node("Nombre").text = "No hay misiones disponibles"
  detalle.get_node("Descripcion").text = ""
  detalle.get_node("Recompensa").text = ""
  detalle.get_node("Aceptar").disabled = true
  return
 var q: Dictionary = quests[elegido]
 detalle.get_node("Nombre").text = q.title
 detalle.get_node("Descripcion").text = q.desc
 var premio := roundi(int(q.copper) * (1.0 + float(Sesion.misiones.fama) * .002))
 detalle.get_node("Recompensa").text = "%s\n%d oleada%s · expira día %d\nRecompensa: %s · %d reputación\nEl combate concede EXP y botín por oleada." % [Catalogo.gremio(q.guild).name, q.battles, "s" if q.battles != 1 else "", q.expires, EconomiaAurelion.dinero(premio), q.rep]
 if q.get("effect", "") == "rumor": detalle.get_node("Recompensa").text += "\nEl sistema de rumores aún no está disponible."
 if q.get("effect", "") == "knowledge": detalle.get_node("Recompensa").text += "\nLa mejora del mapa aún no está disponible."
 detalle.get_node("Aceptar").disabled = false

func _aceptar() -> void:
 if elegido < 0 or elegido >= quests.size(): return
 var r: Dictionary = Sesion.aceptar_mision(quests[elegido].id)
 if r.ok: combatir.emit()
 else: aviso.text = r.mensaje
