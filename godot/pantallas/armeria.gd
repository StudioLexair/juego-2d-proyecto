extends Control
signal volver
const SELECCIONADO = preload("res://recursos/interfaz/botones_v2/interfaz_selected.tres")
var modo := "comprar"
var pieza := ""
var miembro := 0
var slot := "armor"
@onready var panel: PanelContainer = $Panel
@onready var barra: HBoxContainer = $Barra
@onready var comprar_vista: VBoxContainer = $Panel/VBox/ComprarVista
@onready var equipo_vista: VBoxContainer = $Panel/VBox/EquipoVista
@onready var lista: GridContainer = $Panel/VBox/ComprarVista/Cuerpo/Lista
@onready var nombre: Label = $Panel/VBox/ComprarVista/Cuerpo/Detalle/Nombre
@onready var bonus: Label = $Panel/VBox/ComprarVista/Cuerpo/Detalle/Bonus
@onready var boton_comprar: Button = $Panel/VBox/ComprarVista/Cuerpo/Detalle/Comprar
@onready var saldo: Label = $Panel/VBox/ComprarVista/Saldo
@onready var miembros_ui: HBoxContainer = $Panel/VBox/EquipoVista/Miembros
@onready var slots_ui: HBoxContainer = $Panel/VBox/EquipoVista/Slots
@onready var actual_ui: Label = $Panel/VBox/EquipoVista/Actual
@onready var atributos_ui: Label = $Panel/VBox/EquipoVista/Atributos
@onready var opciones: OptionButton = $Panel/VBox/EquipoVista/Acciones/Opciones
@onready var equipar_btn: Button = $Panel/VBox/EquipoVista/Acciones/Equipar
@onready var quitar_btn: Button = $Panel/VBox/EquipoVista/Acciones/Quitar
@onready var mensaje: Label = $Panel/VBox/Mensaje

func _ready() -> void:
 $Barra/Volver.pressed.connect(func(): volver.emit())
 $Panel/VBox/Pestanas/Tienda.pressed.connect(func(): cambiar_modo("comprar"))
 $Panel/VBox/Pestanas/Equipo.pressed.connect(func(): cambiar_modo("equipo"))
 for i in range(lista.get_child_count()):
  var indice := i
  lista.get_child(i).pressed.connect(func(): _elegir_pieza(indice))
 for i in range(3):
  var indice := i
  miembros_ui.get_child(i).pressed.connect(func(): miembro = indice; _refrescar())
  slots_ui.get_child(i).pressed.connect(func(): slot = ["weapon", "armor", "charm"][indice]; _refrescar())
 boton_comprar.pressed.connect(_comprar)
 equipar_btn.pressed.connect(_equipar)
 quitar_btn.pressed.connect(_quitar)
 $Panel/VBox/EquipoVista/VenderSobrante.pressed.connect(_confirmar_venta)
 $ConfirmarVenta.confirmed.connect(_vender_equipo)
 resized.connect(_acomodar)

func activar() -> void:
 miembro = 0
 slot = "armor"
 pieza = ""
 mensaje.text = ""
 cambiar_modo(modo)
 call_deferred("_acomodar")

func cambiar_modo(nuevo: String) -> void:
 modo = nuevo
 mensaje.text = ""
 comprar_vista.visible = modo == "comprar"
 equipo_vista.visible = modo == "equipo"
 for par in [[$Panel/VBox/Pestanas/Tienda, "comprar"], [$Panel/VBox/Pestanas/Equipo, "equipo"]]:
  if modo == par[1]: par[0].add_theme_stylebox_override("normal", SELECCIONADO)
  else: par[0].remove_theme_stylebox_override("normal")
 _refrescar()

func _acomodar() -> void:
 barra.position = Vector2(28, 20)
 barra.size = Vector2(size.x - 56, 46)
 var ancho := minf(size.x - 56.0, 1000.0)
 var alto := minf(size.y - 110.0, 550.0)
 panel.position = Vector2((size.x - ancho) * .5, maxf(84.0, (size.y - alto) * .5))
 panel.size = Vector2(ancho, alto)

func _elegir_pieza(indice: int) -> void:
 var disponibles := Sesion.piezas_en_venta()
 if indice >= disponibles.size(): return
 pieza = disponibles[indice]
 mensaje.text = ""
 _refrescar()

func _refrescar() -> void:
 if Sesion.elegido().is_empty(): return
 if modo == "comprar":
  var disponibles := Sesion.piezas_en_venta()
  if not disponibles.has(pieza): pieza = disponibles[0]
  saldo.text = "BOLSA  ·  " + EconomiaAurelion.dinero(Sesion.monedas)
  for i in range(lista.get_child_count()):
   var b: Button = lista.get_child(i)
   b.visible = i < disponibles.size()
   if not b.visible: continue
   var id: String = disponibles[i]
   b.text = Catalogo.equipo[id].name
   if id == pieza: b.add_theme_stylebox_override("normal", SELECCIONADO)
   else: b.remove_theme_stylebox_override("normal")
  nombre.text = Catalogo.equipo[pieza].name
  bonus.text = _bonus(Catalogo.equipo[pieza]) + "\nEn la mochila: %d" % Sesion.mochila_equipo.count(pieza)
  boton_comprar.text = "Comprar  ·  " + EconomiaAurelion.dinero(Sesion.precio_pieza(pieza))
 else:
  $Panel/VBox/EquipoVista/VenderSobrante.disabled = Sesion.mochila_equipo.is_empty()
  $Panel/VBox/EquipoVista/VenderSobrante.text = "Vender equipo sobrante (%d) · %s" % [Sesion.mochila_equipo.size(), EconomiaAurelion.dinero(Sesion.valor_venta_equipo())]
  var m: Dictionary = Sesion.miembros()[miembro]
  for i in range(3):
   var b: Button = miembros_ui.get_child(i)
   b.text = Sesion.miembros()[i].name.split(" ")[0]
   if i == miembro: b.add_theme_stylebox_override("normal", SELECCIONADO)
   else: b.remove_theme_stylebox_override("normal")
  for i in range(3):
   var b: Button = slots_ui.get_child(i)
   if ["weapon", "armor", "charm"][i] == slot: b.add_theme_stylebox_override("normal", SELECCIONADO)
   else: b.remove_theme_stylebox_override("normal")
  var divina: bool = miembro == 0 and slot == "weapon"
  var id: String = Sesion.equipo_personajes[m.id].get(slot, "")
  var texto: String = Sesion.elegido().divineWeapon.name + " · ligada al alma" if divina else (Catalogo.equipo[id].name + " · " + _bonus(Catalogo.equipo[id]) if id != "" else "Sin equipar")
  actual_ui.text = "ACTUAL  ·  " + texto
  var s: Dictionary = Sesion.atributos(m)
  atributos_ui.text = "PS %d    PM %d    ATQ %d    DEF %d    MAG %d    VEL %d" % [s.hp, s.mp, s.atk, s.def, s.mag, s.spd]
  opciones.clear()
  var usados: Array = []
  for opcion in Sesion.mochila_equipo:
   var e: Dictionary = Catalogo.equipo[opcion]
   if divina or e.slot != slot or (slot == "weapon" and e.wtype != Catalogo.clases[m.cls].weapon) or opcion in usados: continue
   usados.append(opcion)
   opciones.add_item("%s  ×%d  ·  %s" % [e.name, Sesion.mochila_equipo.count(opcion), _bonus(e)])
   opciones.set_item_metadata(opciones.item_count - 1, opcion)
  if opciones.item_count == 0: opciones.add_item("Sin piezas compatibles en la mochila")
  equipar_btn.disabled = usados.is_empty()
  opciones.disabled = usados.is_empty()
  quitar_btn.disabled = divina or id == ""

func _bonus(e: Dictionary) -> String:
 var textos: Array[String] = []
 for par in [["atk", "ATQ"], ["mag", "MAG"], ["def", "DEF"], ["spd", "VEL"], ["hp", "PS"]]:
  if e.get(par[0], 0): textos.append("%s +%d" % [par[1], e[par[0]]])
 return "  ".join(textos)

func _comprar() -> void:
 var resultado := Sesion.comprar_pieza(pieza)
 mensaje.text = resultado.mensaje
 _refrescar()
func _equipar() -> void:
 var resultado := Sesion.cambiar_pieza(Sesion.miembros()[miembro].id, slot, opciones.get_item_metadata(opciones.selected))
 mensaje.text = resultado.mensaje
 _refrescar()
func _quitar() -> void:
 var resultado := Sesion.cambiar_pieza(Sesion.miembros()[miembro].id, slot)
 mensaje.text = resultado.mensaje
 _refrescar()

func _confirmar_venta() -> void:
 $ConfirmarVenta.dialog_text = "¿Vender las %d piezas de la mochila por %s? No se vende nada equipado." % [Sesion.mochila_equipo.size(), EconomiaAurelion.dinero(Sesion.valor_venta_equipo())]
 $ConfirmarVenta.popup_centered()
func _vender_equipo() -> void:
 var resultado: Dictionary = Sesion.vender_equipo()
 mensaje.text = resultado.mensaje
 _refrescar()
