class_name MovimientoIdle
extends RefCounted
## Animación de reposo por transformación; no añade fotogramas ni caminar.
static func aplicar(vista: Control, tiempo: float, fase: float = 0.0) -> void:
 var onda := sin(tiempo * 1.8 + fase)
 vista.pivot_offset = Vector2(vista.size.x * 0.5, vista.size.y * 0.96)
 vista.scale = Vector2(1.0 - onda * 0.007, 1.0 + onda * 0.014)
