extends Control
signal volver
signal armeria
const IDS := ["pot_s", "pot_m", "eth_s", "eth_m", "anti", "torch", "ration", "bomb"]
const SELECCIONADO = preload("res://recursos/interfaz/botones_v2/interfaz_selected.tres")
var seleccionado := "pot_s"
@onready var barra: HBoxContainer = $Barra
@onready var panel: PanelContainer = $Panel
@onready var lista: GridContainer = $Panel/VBox/Cuerpo/Lista
@onready var titulo: Label = $Panel/VBox/Cuerpo/Detalle/Nombre
@onready var descripcion: Label = $Panel/VBox/Cuerpo/Detalle/Descripcion
@onready var cantidad: Label = $Panel/VBox/Cuerpo/Detalle/Cantidad
@onready var saldo: Label = $Panel/VBox/Saldo
@onready var aviso: Label = $Panel/VBox/Cuerpo/Detalle/Aviso
@onready var comprar: Button = $Panel/VBox/Cuerpo/Detalle/Comprar

func _ready() -> void:
 $Barra/Volver.pressed.connect(func(): volver.emit())
 $Barra/Armeria.pressed.connect(func(): armeria.emit())
 for i in range(IDS.size()):
  var id: String = IDS[i]
  var boton: Button = lista.get_child(i)
  boton.pressed.connect(func(): _seleccionar(id))
 comprar.pressed.connect(_comprar)
 $Panel/VBox/Venta/Vender.pressed.connect(_confirmar_venta)
 $ConfirmarVenta.confirmed.connect(_vender_materiales)
 resized.connect(_acomodar)
 call_deferred("_acomodar")

func activar() -> void:
 seleccionado = IDS[0]
 aviso.text = "Elige un suministro para ver su precio."
 _refrescar()
 call_deferred("_acomodar")

func _acomodar() -> void:
 if not is_instance_valid(panel): return
 barra.position = Vector2(28, 20)
 barra.size = Vector2(size.x - 56, 46)
 var ancho := minf(size.x - 56.0, 1000.0)
 var alto := minf(size.y - 110.0, 500.0)
 panel.position = Vector2((size.x - ancho) * 0.5, maxf(84.0, (size.y - alto) * 0.5))
 panel.size = Vector2(ancho, alto)

func _seleccionar(id: String) -> void:
 if not id in IDS: return
 seleccionado = id
 aviso.text = "Elige Comprar para añadirlo al inventario."
 _refrescar()

func _refrescar() -> void:
 if Sesion.elegido().is_empty(): return
 saldo.text = "BOLSA  ·  " + EconomiaAurelion.dinero(Sesion.monedas)
 var total := 0
 for n in Sesion.materiales.values(): total += int(n)
 $Panel/VBox/Venta/Materiales.text = "Materiales: %d · %s" % [total, EconomiaAurelion.dinero(Sesion.valor_venta_materiales())]
 $Panel/VBox/Venta/Vender.disabled = Sesion.valor_venta_materiales() <= 0
 for i in range(IDS.size()):
  var id: String = IDS[i]
  var boton: Button = lista.get_child(i)
  boton.text = "%s  ×%d" % [Catalogo.objetos[id].name, int(Sesion.inventario.get(id, 0))]
  if id == seleccionado: boton.add_theme_stylebox_override("normal", SELECCIONADO)
  else: boton.remove_theme_stylebox_override("normal")
 var objeto: Dictionary = Catalogo.objetos[seleccionado]
 titulo.text = objeto.name
 descripcion.text = objeto.desc
 cantidad.text = "En tu inventario: %d" % int(Sesion.inventario.get(seleccionado, 0))
 comprar.text = "Comprar  ·  " + EconomiaAurelion.dinero(Sesion.precio_suministro(seleccionado))

func _comprar() -> void:
 var resultado := Sesion.comprar_suministro(seleccionado)
 aviso.text = resultado.mensaje
 _refrescar()

func _confirmar_venta() -> void:
 $ConfirmarVenta.dialog_text = "¿Vender todos los materiales por %s?" % EconomiaAurelion.dinero(Sesion.valor_venta_materiales())
 $ConfirmarVenta.popup_centered()
func _vender_materiales() -> void:
 var resultado: Dictionary = Sesion.vender_materiales()
 aviso.text = resultado.mensaje
 _refrescar()
