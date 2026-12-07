extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 call_deferred("probar")
func probar() -> void:
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for j in range(4): await process_frame
 p.mostrar_seleccion()
 for j in range(4): await process_frame
 var v = p.pantalla
 v._cerrar_guia()
 var texturas := {}
 var ruta := OS.get_environment("AURELION_VFX_CAPTURAS")
 for i in range(13):
  v._seleccionar(i)
  var e = v.retratos[i].get_node("Efecto")
  if e.texture == null: fallos.append("Textura ausente: %d" % i)
  else:
   texturas[e.texture.resource_path] = true
   if e.numero_fotogramas > e.hframes * e.vframes: fallos.append("Fotogramas fuera de hoja %d" % i)
  e.reiniciar()
  e._process(e.duracion_fotograma * 2.1)
  if e.frame != 2: fallos.append("Fotogramas no avanzan %d" % i)
  e._process(e.numero_fotogramas * e.duracion_fotograma + e.pausa_entre_ciclos)
  if e.frame != 2: fallos.append("No se repite correctamente %d" % i)
  for j in range(13):
   if v.retratos[j].get_node("Efecto").visible != (i == j): fallos.append("Visibilidad incorrecta %d/%d" % [i,j])
  if not ruta.is_empty():
   await process_frame
   await RenderingServer.frame_post_draw
   root.get_texture().get_image().save_png(ruta + "/heroe_%02d.png" % (i + 1))
 if texturas.size() != 13: fallos.append("Los 13 efectos deben ser diferentes")
 if fallos.is_empty(): print("OK: 13 efectos independientes, animados, visibles solo al seleccionar, con hojas diferentes.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
