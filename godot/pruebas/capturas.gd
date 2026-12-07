extends SceneTree
func _initialize() -> void:
 call_deferred("_capturar")
func _capturar() -> void:
 var main = load("res://escenas/principal.tscn").instantiate()
 root.add_child(main)
 await process_frame
 await process_frame
 root.get_texture().get_image().save_png("user://prueba_menu.png")
 main.mostrar_prologo()
 await process_frame
 await process_frame
 root.get_texture().get_image().save_png("user://prueba_prologo.png")
 main.mostrar_seleccion()
 await process_frame
 await process_frame
 root.get_texture().get_image().save_png("user://prueba_seleccion.png")
 quit()
