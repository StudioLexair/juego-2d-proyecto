extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void: call_deferred("probar")
func verificar(valor: bool, texto: String) -> void:
 if not valor: fallos.append(texto)
func probar() -> void:
 var clases = ["jugador", "npc", "enemigo", "jefe"]
 for tipo in clases:
  var personaje = load("res://escenas/personajes/%s.tscn" % tipo).instantiate()
  root.add_child(personaje)
  await process_frame
  var estatico: Sprite2D = personaje.get_node("Sprite2D")
  var animado: AnimatedSprite2D = personaje.get_node("AnimatedSprite2D")
  var colision: CollisionShape2D = personaje.get_node("CollisionShape2D")
  verificar(personaje is CharacterBody2D, tipo + ": sin cuerpo")
  verificar(estatico.texture == personaje.textura and estatico.visible, tipo + ": textura incorrecta")
  verificar(estatico.texture_filter == CanvasItem.TEXTURE_FILTER_NEAREST and animado.texture_filter == CanvasItem.TEXTURE_FILTER_NEAREST, tipo + ": filtro incorrecto")
  verificar(animado.sprite_frames != null and not animado.visible, tipo + ": animación base incorrecta")
  verificar(colision.shape != null and colision.disabled and personaje.collision_layer == 0, tipo + ": colisión de prueba activa")
  personaje.configurar_colision(true, 2, 4)
  await physics_frame
  await physics_frame
  verificar(not colision.disabled and personaje.collision_layer == 2 and personaje.collision_mask == 4, tipo + ": activar colisión")
  personaje.configurar_colision(false)
  await physics_frame
  await physics_frame
  verificar(colision.disabled and personaje.collision_layer == 0, tipo + ": desactivar colisión")
  var cuadros := SpriteFrames.new()
  cuadros.add_frame("default", personaje.textura)
  personaje.animaciones = cuadros
  personaje.usar_animaciones = true
  verificar(animado.visible and not estatico.visible and animado.sprite_frames == cuadros, tipo + ": animación no cambia")
  personaje.usar_animaciones = false
  verificar(estatico.visible and not animado.visible, tipo + ": regreso a estático")
  personaje.queue_free()
  await process_frame
 var actor = load("res://escenas/personajes/jugador.tscn").instantiate()
 root.add_child(actor)
 var pared := StaticBody2D.new()
 pared.collision_layer = 1
 var forma := CollisionShape2D.new()
 var rect := RectangleShape2D.new()
 rect.size = Vector2(20, 200)
 forma.shape = rect
 pared.add_child(forma)
 pared.position = Vector2(120, 195)
 root.add_child(pared)
 actor.configurar_colision(true, 1, 1)
 await physics_frame
 await physics_frame
 var choque = actor.move_and_collide(Vector2(200, 0))
 verificar(choque != null and choque.get_collider() == pared, "El cuerpo no detecta la pared")
 actor.queue_free()
 pared.queue_free()
 await process_frame
 var seleccion = load("res://escenas/seleccion.tscn").instantiate()
 for i in range(13):
  var vista = seleccion.get_node("Escenario/Heroe%02d/Sprite" % (i + 1))
  var catalogo = root.get_node("Catalogo")
  var ruta: String = "res://recursos/sprites/%s_idle.webp" % catalogo.heroes[i].id
  verificar(vista.texture != null and vista.texture.resource_path == ruta, "Textura editable errónea %d" % i)
  verificar(vista.size.x > 0 and vista.size.y > 0, "Sin tamaño editable %d" % i)
  verificar(vista.has_node("PersonajeBase/Sprite2D"), "Vista no reutilizable %d" % i)
 seleccion.free()
 if fallos.is_empty(): print("OK: jugador, NPC, enemigo y jefe; textura, filtros, animaciones y colisiones; 13 vistas editables.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
