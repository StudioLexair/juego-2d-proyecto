extends Sprite2D
## Hoja PVFX independiente; metadatos editables en cada nodo de la escena.
@export_range(1, 1000) var numero_fotogramas := 1
@export_range(0.01, 5.0, 0.001) var duracion_fotograma := 0.08
@export_range(0.0, 5.0, 0.01) var pausa_entre_ciclos := 0.0
var tiempo_animacion := 0.0

func reiniciar() -> void:
 tiempo_animacion = 0.0
 frame = 0

func _process(delta: float) -> void:
 if not is_visible_in_tree(): return
 var duracion := numero_fotogramas * duracion_fotograma
 tiempo_animacion = fmod(tiempo_animacion + delta, duracion + pausa_entre_ciclos)
 frame = mini(int(tiempo_animacion / duracion_fotograma), numero_fotogramas - 1)
