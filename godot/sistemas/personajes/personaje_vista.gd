@tool
extends Control
## Adaptador para mostrar la misma escena de personaje dentro de interfaces.
@export var texture: Texture2D:
 set(value):
  texture = value
  if is_inside_tree(): _actualizar()
@export var animaciones: SpriteFrames:
 set(value):
  animaciones = value
  if is_inside_tree(): _actualizar()
@export var usar_animaciones := false:
 set(value):
  usar_animaciones = value
  if is_inside_tree(): _actualizar()

func _ready() -> void:
 resized.connect(_actualizar)
 _actualizar()

func _actualizar() -> void:
 var actor = get_node_or_null("PersonajeBase")
 if actor == null: return
 actor.textura = texture
 actor.animaciones = animaciones
 actor.usar_animaciones = usar_animaciones
 var dimensiones := Vector2.ZERO
 if usar_animaciones and animaciones != null and animaciones.has_animation("default") and animaciones.get_frame_count("default") > 0:
  var frame := animaciones.get_frame_texture("default", 0)
  if frame: dimensiones = frame.get_size()
 elif texture:
  dimensiones = texture.get_size()
 if dimensiones.x <= 0 or dimensiones.y <= 0 or size.x <= 0 or size.y <= 0: return
 var factor := minf(size.x / dimensiones.x, size.y / dimensiones.y)
 actor.position = size * 0.5
 actor.scale = Vector2.ONE * factor
