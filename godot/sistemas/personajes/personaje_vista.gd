@tool
extends Control
## Adaptador para mostrar la misma escena de personaje dentro de interfaces.
## En esta vista el arte ilustrado se reduce: usar mipmaps evita aliasing.
const MATERIAL_REDUCCION = preload("res://recursos/interfaz/personajes/nitidez_reduccion.tres")
@export_enum("Heredar:0", "Nearest:1", "Linear:2", "Nearest + mipmaps:3", "Linear + mipmaps:4") var filtro_personaje := 4:
 set(value):
  filtro_personaje = value
  if is_inside_tree(): _actualizar()
@export var optimizar_reduccion := true:
 set(value):
  optimizar_reduccion = value
  if is_inside_tree(): _actualizar()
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
 for nombre in ["Sprite2D", "AnimatedSprite2D"]:
  var lienzo = actor.get_node_or_null(nombre) as CanvasItem
  if lienzo:
   lienzo.texture_filter = filtro_personaje
   lienzo.material = MATERIAL_REDUCCION if optimizar_reduccion and filtro_personaje == 4 else null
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
