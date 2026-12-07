extends Control
signal terminado
signal volver

var indice := 0
@onready var fondo_rect: TextureRect = $FondoRect
@onready var acto: Label = $Superior/Acto
@onready var hablante: Label = $Panel/VBoxContainer/Hablante
@onready var texto: Label = $Panel/VBoxContainer/Texto
@onready var contador: Label = $Panel/VBoxContainer/HBoxContainer/Contador
@onready var superior: HBoxContainer = $Superior
@onready var panel: PanelContainer = $Panel
const IMAGENES = {
 "earth_bus": "res://recursos/prologo_guagua.webp",
 "ravine_crash": "res://recursos/prologo_desfiladero.webp",
 "astral_god": "res://recursos/portal.webp",
 "central_summon": "res://recursos/salon_convocatoria.webp"
}

func _ready() -> void:
 $Superior/Button.pressed.connect(func(): volver.emit())
 $Superior/Button2.pressed.connect(func(): terminado.emit())
 $Panel/VBoxContainer/HBoxContainer/Button.pressed.connect(func(): _mover(-1))
 $Panel/VBoxContainer/HBoxContainer/Button2.pressed.connect(func(): _mover(1))
 resized.connect(_acomodar)
 call_deferred("_acomodar")
 _refrescar()

func activar() -> void:
 indice = 0
 _refrescar()
 call_deferred("_acomodar")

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
 if not Catalogo.errores.is_empty(): return
 var escena: Dictionary = Catalogo.prologo[indice]
 fondo_rect.texture = load(IMAGENES.get(escena.scene, IMAGENES.central_summon))
 acto.text = escena.act
 hablante.text = escena.speaker + (" · " + escena.role if escena.has("role") else "")
 texto.text = escena.text
 contador.text = "%d / %d" % [indice + 1, Catalogo.prologo.size()]
