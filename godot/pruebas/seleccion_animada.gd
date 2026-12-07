extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 call_deferred("comprobar")
func comprobar() -> void:
 var principal = load("res://escenas/principal.tscn").instantiate()
 root.add_child(principal)
 for j in range(4): await process_frame
 principal.mostrar_seleccion()
 for j in range(4): await process_frame
 var vista = principal.pantalla
 vista._cerrar_guia()
 var catalogo = root.get_node("Catalogo")
 for i in range(13):
  vista._seleccionar(i)
  vista._pestana("atributos")
  var sprite: TextureRect = vista.retratos[i].get_node("Sprite")
  var circulo: Control = vista.retratos[i].get_node("Circulo")
  var giro: TextureRect = circulo.get_node("Giro")
  var flecha: TextureRect = vista.retratos[i].get_node("Flecha")
  var rotacion: float = giro.rotation
  var posicion: float = flecha.position.y
  var escala: Vector2 = sprite.scale
  vista._process(0.31)
  if is_equal_approx(giro.rotation, rotacion): fallos.append("El círculo no gira: %d" % i)
  if is_equal_approx(flecha.position.y, posicion): fallos.append("La flecha no se mueve: %d" % i)
  if sprite.scale.is_equal_approx(escala): fallos.append("El sprite no respira: %d" % i)
  for j in range(13):
   if vista.retratos[j].get_node("Flecha").visible != (i == j): fallos.append("Indicador incorrecto: %d/%d" % [i, j])
   if vista.retratos[j].get_node("Circulo").visible != (i == j): fallos.append("Círculo incorrecto: %d/%d" % [i, j])
  var h: Dictionary = catalogo.heroes[i]
  var stats: Dictionary = ReglasAurelion.atributos_seleccion(catalogo.clases[h.cls], h.divineWeapon)
  var claves = ["hp", "mp", "atk", "def", "mag", "spd"]
  for n in range(6):
   var fila = vista.atributos.get_child(n)
   if fila.get_node("Icono").texture == null: fallos.append("Icono ausente: %d" % n)
   if fila.get_node("Valor").text != str(int(stats[claves[n]])): fallos.append("Atributo equivocado: %d/%d" % [i, n])
  for pestana in ["habilidad", "historia"]:
   vista._pestana(pestana)
   if vista.atributos.visible: fallos.append("Las estadísticas tapan %s" % pestana)
   if vista.detalle.text.is_empty(): fallos.append("Detalle ausente: %s" % pestana)
 var atlas = load("res://recursos/interfaz/rediseño/iconos_atlas.png")
 if atlas == null or atlas.get_size() != Vector2(512, 384): fallos.append("Atlas de iconos ausente o de tamaño incorrecto")
 if vista.tarjeta.get_theme_stylebox("panel") is not StyleBoxTexture: fallos.append("Falta el panel ornamental independiente")
 if fallos.is_empty(): print("OK: 13 animaciones, 13 indicadores, 78 atributos, pestañas, panel y atlas.")
 else:
  for f in fallos: printerr("FALLO: ", f)
 quit(0 if fallos.is_empty() else 1)
