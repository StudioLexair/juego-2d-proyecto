@tool
extends CharacterBody2D
## Base visual/física reutilizable. No incluye movimiento, IA ni combate.
@export_enum("Jugador", "NPC", "Enemigo", "Jefe") var categoria := 0
@export var textura: Texture2D:
 set(value):
  textura = value
  if is_inside_tree(): _aplicar_visual()
@export var animaciones: SpriteFrames:
 set(value):
  animaciones = value
  if is_inside_tree(): _aplicar_visual()
@export var usar_animaciones := false:
 set(value):
  usar_animaciones = value
  if is_inside_tree(): _aplicar_visual()

func _ready() -> void:
 _aplicar_visual()

func _aplicar_visual() -> void:
 var estatico := get_node_or_null("Sprite2D") as Sprite2D
 var animado := get_node_or_null("AnimatedSprite2D") as AnimatedSprite2D
 if not estatico or not animado: return
 estatico.texture = textura
 var reproducir := usar_animaciones and animaciones != null and animaciones.has_animation("default") and animaciones.get_frame_count("default") > 0
 estatico.visible = not reproducir
 animado.visible = reproducir
 if reproducir:
  animado.sprite_frames = animaciones
  if not Engine.is_editor_hint(): animado.play("default")
 else:
  animado.stop()

## Solo para escenas jugables que hayan definido capas, máscara y forma adecuadas.
func configurar_colision(activa: bool, capas: int = 1, mascara: int = 1) -> void:
 collision_layer = capas if activa else 0
 collision_mask = mascara if activa else 0
 $CollisionShape2D.set_deferred("disabled", not activa)
