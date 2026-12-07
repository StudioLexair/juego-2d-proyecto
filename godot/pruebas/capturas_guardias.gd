extends SceneTree

# Capturas de regresión en la escena real de llegada; no escribe partidas.
func _initialize() -> void:
 call_deferred("_run")

func _run() -> void:
 var destino := OS.get_environment("AURELION_CAPTURAS_GUARDIAS")
 if destino.is_empty():
  printerr("Falta AURELION_CAPTURAS_GUARDIAS con la ruta de salida.")
  quit(2)
  return
 DirAccess.make_dir_recursive_absolute(destino)
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 await process_frame
 await process_frame
 var buscados := ["comp_04_astrid", "comp_16_theo", "comp_13_thalor", "comp_23_fiora"]
 var encontrados: Array[String] = []
 for heroe in root.get_node("Catalogo").heroes:
  principal.mostrar_llegada(heroe.id)
  await process_frame
  var llegada = principal.pantalla
  for i in range(2):
   llegada._avanzar()
   var nombre: String = llegada.heroe.companions[i].id
   if nombre in buscados:
    for espera in range(5): await process_frame
    var ruta := destino.path_join("guardia_" + nombre.to_lower() + ".png")
    var err := root.get_texture().get_image().save_png(ruta)
    if err != OK:
     printerr("No se pudo guardar: ", ruta)
     quit(1)
     return
    encontrados.append(nombre)
    print("Capturada: ", ruta)
 if encontrados.size() != buscados.size():
  printerr("Faltan capturas: ", encontrados)
  quit(1)
  return
 print("OK: cuatro guardias capturadas en llegada.")
 quit()
