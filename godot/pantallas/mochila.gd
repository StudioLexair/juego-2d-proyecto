extends Control
signal volver
const IDS := ["pot_s", "pot_m", "pot_l", "pot_x", "eth_s", "eth_m", "eth_l", "rev", "ration", "anti", "torch", "bomb"]
const SELECCIONADO = preload("res://recursos/interfaz/botones_v2/interfaz_selected.tres")
var elegido := "pot_s"
var miembro := 0
@onready var panel: PanelContainer = $Panel
@onready var barra: HBoxContainer = $Barra
@onready var lista: GridContainer = $Panel/VBox/Cuerpo/Lista
@onready var miembros_ui: HBoxContainer = $Panel/VBox/Cuerpo/Detalle/Miembros
@onready var titulo: Label = $Panel/VBox/Cuerpo/Detalle/Nombre
@onready var descripcion: Label = $Panel/VBox/Cuerpo/Detalle/Descripcion
@onready var salud: Label = $Panel/VBox/Cuerpo/Detalle/Salud
@onready var usar: Button = $Panel/VBox/Cuerpo/Detalle/Usar
@onready var aviso: Label = $Panel/VBox/Cuerpo/Detalle/Aviso
func _ready() -> void:
 $Barra/Volver.pressed.connect(func(): volver.emit())
 for i in range(IDS.size()):
  var id: String = IDS[i]
  lista.get_child(i).pressed.connect(func(): elegido = id; aviso.text = ""; _refrescar())
 for i in range(3):
  var indice := i
  miembros_ui.get_child(i).pressed.connect(func(): miembro = indice; aviso.text = ""; _refrescar())
 usar.pressed.connect(_usar)
 resized.connect(_acomodar)
func activar() -> void:
 miembro = 0
 elegido = "pot_s"
 aviso.text = ""
 _refrescar()
 call_deferred("_acomodar")
func _acomodar() -> void:
 barra.position = Vector2(28, 20)
 barra.size = Vector2(size.x - 56, 46)
 var ancho := minf(size.x - 56.0, 1000.0)
 var alto := minf(size.y - 110.0, 510.0)
 panel.position = Vector2((size.x - ancho) * .5, maxf(84.0, (size.y - alto) * .5))
 panel.size = Vector2(ancho, alto)
func _refrescar() -> void:
 if Sesion.elegido().is_empty(): return
 for i in range(IDS.size()):
  var id: String = IDS[i]
  var b: Button = lista.get_child(i)
  b.text = "%s ×%d" % [Catalogo.objetos[id].name, int(Sesion.inventario.get(id, 0))]
  if elegido == id: b.add_theme_stylebox_override("normal", SELECCIONADO)
  else: b.remove_theme_stylebox_override("normal")
 var lista_materiales: Array[String] = []
 for material in Sesion.materiales:
  if Sesion.materiales[material] > 0: lista_materiales.append("%s ×%d" % [material, Sesion.materiales[material]])
 var resumen := ", ".join(lista_materiales.slice(0, 3)) if not lista_materiales.is_empty() else "ninguno"
 if lista_materiales.size() > 3: resumen += " y %d más" % (lista_materiales.size() - 3)
 $Panel/VBox/Pie.text = "Materiales: " + resumen + " · Sin efecto no se consume."
 $Panel/VBox/Pie.tooltip_text = ", ".join(lista_materiales)
 var m: Dictionary = Sesion.miembros()[miembro]
 for i in range(3):
  var b: Button = miembros_ui.get_child(i)
  b.text = Sesion.miembros()[i].name.split(" ")[0]
  if i == miembro: b.add_theme_stylebox_override("normal", SELECCIONADO)
  else: b.remove_theme_stylebox_override("normal")
 var item: Dictionary = Catalogo.objetos[elegido]
 titulo.text = item.name
 descripcion.text = item.desc
 var stats: Dictionary = Sesion.atributos(m)
 var v: Dictionary = Sesion.vitales[m.id]
 salud.text = "%s  ·  PS %d/%d   PM %d/%d" % [m.name, v.hp, stats.hp, v.mp, stats.mp]
 var utilizable: bool = item.has("heal") or item.has("mp") or item.has("revive") or item.get("field", "") == "ration"
 usar.disabled = not utilizable or int(Sesion.inventario.get(elegido, 0)) <= 0
 usar.text = "Usar en el escuadrón" if item.get("field", "") == "ration" else "Usar en " + m.name.split(" ")[0]
 if not utilizable: aviso.text = "Se usa en otro sistema, aún pendiente."
func _usar() -> void:
 var resultado := Sesion.usar_suministro(elegido, Sesion.miembros()[miembro].id)
 aviso.text = resultado.mensaje
 _refrescar()
