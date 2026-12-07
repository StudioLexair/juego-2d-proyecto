extends SceneTree

# Casos concretos del fondo atrapado, no una certificación de todos los píxeles.
func _initialize() -> void:
 var comprobaciones = {
  "idle": {"huecos": [Vector2i(123,149), Vector2i(181,182)], "interiores": [Vector2i(145,60), Vector2i(100,300)]},
  "attack": {"huecos": [Vector2i(171,171), Vector2i(226,201)], "interiores": [Vector2i(250,250)]},
 }
 var fallos: Array[String] = []
 for pose in comprobaciones:
  var textura: Texture2D = load("res://recursos/sprites/comp_23_fiora_%s.webp" % pose)
  var imagen: Image = textura.get_image()
  for p in comprobaciones[pose].huecos:
   if imagen.get_pixelv(p).a > 0.05: fallos.append("Fondo opaco %s %s" % [pose,p])
  for p in comprobaciones[pose].interiores:
   if imagen.get_pixelv(p).a < 0.95: fallos.append("Detalle perdido %s %s" % [pose,p])
 if fallos.is_empty(): print("OK: huecos del cabello de Fiora transparentes y detalles claros conservados.")
 else:
  for f in fallos: printerr("FALLO: ",f)
 quit(0 if fallos.is_empty() else 1)
