extends Control
signal terminado
signal volver

var indice := 0
var fondo_rect: TextureRect
var acto: Label
var hablante: Label
var texto: Label
var contador: Label
var superior: HBoxContainer
var panel: PanelContainer
const IMAGENES = {
 "earth_bus": "res://recursos/prologo_guagua.webp",
 "ravine_crash": "res://recursos/prologo_desfiladero.webp",
 "astral_god": "res://recursos/portal.webp",
 "central_summon": "res://recursos/salon_convocatoria.webp"
}

func _ready() -> void:
 EstiloAurelion.fondo(self, IMAGENES.earth_bus, 0.30)
 fondo_rect = get_child(0)
 superior = HBoxContainer.new()
 superior.position = Vector2(35, 25)
 superior.size = Vector2(1210, 45)
 add_child(superior)
 var menu := EstiloAurelion.boton("← Menú", Vector2(130, 42))
 menu.pressed.connect(func(): volver.emit())
 superior.add_child(menu)
 acto = EstiloAurelion.texto("", 19, Color("f2d291"), true)
 acto.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 superior.add_child(acto)
 var saltar := EstiloAurelion.boton("Elegir héroe →", Vector2(190, 42))
 saltar.pressed.connect(func(): terminado.emit())
 superior.add_child(saltar)
 panel = PanelContainer.new()
 panel.position = Vector2(74, 410)
 panel.size = Vector2(1132, 260)
 panel.add_theme_stylebox_override("panel", EstiloAurelion.caja(Color(0.035, 0.055, 0.105, 0.94), Color("c3a467")))
 add_child(panel)
 var box := VBoxContainer.new()
 box.add_theme_constant_override("separation", 12)
 panel.add_child(box)
 hablante = EstiloAurelion.texto("", 24, Color("f5d38d"))
 box.add_child(hablante)
 texto = EstiloAurelion.texto("", 20)
 texto.size_flags_vertical = Control.SIZE_EXPAND_FILL
 box.add_child(texto)
 var row := HBoxContainer.new()
 box.add_child(row)
 var atras := EstiloAurelion.boton("← Anterior", Vector2(150, 42))
 atras.pressed.connect(func(): _mover(-1))
 row.add_child(atras)
 contador = EstiloAurelion.texto("", 15, Color("c3ccdc"), true)
 contador.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 row.add_child(contador)
 var siguiente := EstiloAurelion.boton("Continuar →", Vector2(170, 42))
 siguiente.pressed.connect(func(): _mover(1))
 row.add_child(siguiente)
 resized.connect(_acomodar)
 call_deferred("_acomodar")
 _refrescar()

func _acomodar() -> void:
 if not is_instance_valid(panel): return
 superior.size = Vector2(size.x - 70, 45)
 panel.position = Vector2(74, size.y - 310)
 panel.size = Vector2(size.x - 148, 260)

func _mover(paso: int) -> void:
 if indice + paso >= Catalogo.prologo.size():
  terminado.emit()
  return
 indice = maxi(0, indice + paso)
 _refrescar()

func _refrescar() -> void:
 var escena: Dictionary = Catalogo.prologo[indice]
 fondo_rect.texture = load(IMAGENES.get(escena.scene, IMAGENES.central_summon))
 acto.text = escena.act
 hablante.text = escena.speaker + (" · " + escena.role if escena.has("role") else "")
 texto.text = escena.text
 contador.text = "%d / %d" % [indice + 1, Catalogo.prologo.size()]
