extends Control
signal volver
signal historia
signal elegido(id: String)

var indice := 0
var pestana := "atributos"
var retratos: Array[Control] = []
var tiempo := 0.0
@onready var escenario: Control = $Escenario
@onready var tarjeta: PanelContainer = $Tarjeta
@onready var titulo: Label = $Tarjeta/VBox/Encabezado/Texto/Titulo
@onready var subtitulo: Label = $Tarjeta/VBox/Encabezado/Texto/Subtitulo
@onready var detalle: Label = $Tarjeta/VBox/ScrollDetalle/Contenido/Detalle
@onready var atributos: VBoxContainer = $Tarjeta/VBox/ScrollDetalle/Contenido/Atributos
@onready var arma_label: Label = $Tarjeta/VBox/ScrollDetalle/Contenido/Arma
@onready var elegir: Button = $Tarjeta/VBox/Elegir
@onready var retrato = $Tarjeta/VBox/Encabezado/Retrato

func _ready() -> void:
 $Volver.pressed.connect(func(): volver.emit())
 $Historia.pressed.connect(func(): historia.emit())
 $Guia/Dialogo/VBox/Continuar.pressed.connect(_cerrar_guia)
 var tabs = $Tarjeta/VBox/Pestanas.get_children()
 for i in range(3):
  var clave: String = ["atributos", "habilidad", "historia"][i]
  tabs[i].pressed.connect(func(): _pestana(clave))
 elegir.pressed.connect(func(): elegido.emit(Catalogo.heroes[indice].id))
 for i in range(13):
  var figura: Control = escenario.get_child(i)
  var zona: Button = figura.get_node("Zona")
  var actual := i
  figura.get_node("Sprite").texture = load("res://recursos/sprites/%s_idle.webp" % Catalogo.heroes[i].id)
  zona.tooltip_text = Catalogo.heroes[i].name
  zona.pressed.connect(func(): _seleccionar(actual))
  zona.mouse_entered.connect(func(): _iluminar(actual, true))
  zona.mouse_exited.connect(func(): _iluminar(actual, false))
  zona.focus_entered.connect(func(): _iluminar(actual, true))
  zona.focus_exited.connect(func(): _iluminar(actual, false))
  retratos.append(figura)
 resized.connect(_acomodar)
 call_deferred("_acomodar")
 _refrescar()

func activar() -> void:
 indice = 0
 pestana = "atributos"
 $Guia.show()
 $Guia/Dialogo/VBox/Continuar.call_deferred("grab_focus")
 _refrescar()
 call_deferred("_acomodar")

func _cerrar_guia() -> void:
 $Guia.hide()
 retratos[indice].get_node("Zona").grab_focus()

func _acomodar() -> void:
 if not is_instance_valid(tarjeta): return
 var w := size.x
 var h := size.y
 var sidebar := clampf(w * 0.31, 330.0, 435.0)
 $Titulo.position = Vector2(24, 16)
 $Titulo.size = Vector2(w - 260, 38)
 $Ayuda.position = Vector2(28, 55)
 $Ayuda.size = Vector2(w - 260, 28)
 $Volver.position = Vector2(w - 220, 18)
 $Volver.size = Vector2(90, 38)
 $Historia.position = Vector2(w - 125, 18)
 $Historia.size = Vector2(106, 38)
 tarjeta.position = Vector2(w - sidebar - 18, 85)
 tarjeta.size = Vector2(sidebar, h - 105)
 escenario.position = Vector2(20, 105)
 escenario.size = Vector2(w - sidebar - 55, h - 130)
 var cell_w := escenario.size.x / 7.0
 var sprite_dim := minf(cell_w * 1.53, escenario.size.y * 0.31)
 for i in range(13):
  var row := 0 if i < 6 else 1
  var col := i if row == 0 else i - 6
  var baseline := escenario.size.y * (0.59 if row == 0 else 0.94)
  var fig: Control = retratos[i]
  fig.position = Vector2((col + (0.5 if row == 0 else 0.0)) * cell_w, baseline - sprite_dim)
  fig.size = Vector2(cell_w, sprite_dim)
  var sprite = fig.get_node("Sprite")
  sprite.position = Vector2((cell_w - sprite_dim) * 0.5, 0)
  sprite.size = Vector2(sprite_dim, sprite_dim)
  sprite.pivot_offset = Vector2(sprite_dim * 0.5, sprite_dim * 0.96)
  var diametro := cell_w * 1.28
  var circle: Control = fig.get_node("Circulo")
  circle.position = Vector2((cell_w - diametro) * 0.5, sprite_dim * 0.95 - diametro * 0.16)
  circle.size = Vector2(diametro, diametro)
  circle.scale = Vector2(1.0, 0.32)
  var giro: TextureRect = circle.get_node("Giro")
  giro.size = Vector2(diametro, diametro)
  giro.pivot_offset = giro.size * 0.5
  var flecha: TextureRect = fig.get_node("Flecha")
  flecha.size = Vector2(cell_w * 0.38, cell_w * 0.38)
  flecha.position = Vector2((cell_w - flecha.size.x) * 0.5, -flecha.size.y * 0.88)
  var efecto: Sprite2D = fig.get_node("Efecto")
  efecto.position = Vector2(cell_w * 0.93, sprite_dim * 0.27)
  var frame_size := efecto.texture.get_size() / Vector2(efecto.hframes, efecto.vframes)
  var efecto_dim := minf(cell_w * 0.48, sprite_dim * 0.34)
  efecto.scale = Vector2.ONE * efecto_dim / maxf(frame_size.x, frame_size.y)
  var zone: Button = fig.get_node("Zona")
  zone.position = Vector2(0, 0)
  zone.size = Vector2(cell_w, sprite_dim)
 $Guia/Diosa.position = Vector2(w * 0.08, h * 0.05)
 $Guia/Diosa.size = Vector2(w * 0.42, h * 0.9)
 $Guia/Dialogo.position = Vector2(w * 0.48, h * 0.38)
 $Guia/Dialogo.size = Vector2(w * 0.43, h * 0.35)

func _iluminar(i: int, encendido: bool) -> void:
 retratos[i].get_node("Sprite").modulate = Color(0.92, 0.97, 1.0) if encendido else Color.WHITE

func _process(delta: float) -> void:
 if not is_visible_in_tree(): return
 tiempo += delta
 for i in range(retratos.size()):
  var sprite = retratos[i].get_node("Sprite")
  var respirar := sin(tiempo * 2.0 + i * 0.38)
  sprite.scale = Vector2(1.0 - 0.012 * respirar, 1.0 + 0.024 * respirar)
 if retratos.size() == 13:
  var circle: Control = retratos[indice].get_node("Circulo")
  circle.modulate.a = 0.82 + 0.16 * sin(tiempo * 2.3)
  circle.get_node("Giro").rotation = tiempo * 0.55
  var flecha: TextureRect = retratos[indice].get_node("Flecha")
  flecha.position.y = -flecha.size.y * 0.88 + 3.5 * sin(tiempo * 3.1)

func _input(event: InputEvent) -> void:
 if not visible or $Guia.visible or not event is InputEventKey or not event.pressed or event.echo: return
 var foco := get_viewport().gui_get_focus_owner()
 var en_figura := foco == null
 for figura in retratos:
  if foco == figura.get_node("Zona"): en_figura = true
 if not en_figura: return
 if event.is_action_pressed("ui_right"): _seleccionar((indice + 1) % 13)
 elif event.is_action_pressed("ui_left"): _seleccionar((indice + 12) % 13)
 else: return
 retratos[indice].get_node("Zona").grab_focus()
 get_viewport().set_input_as_handled()

func _unhandled_key_input(event: InputEvent) -> void:
 if not visible or $Guia.visible or not event.pressed or event.echo: return
 if event.is_action_pressed("ui_accept"):
  elegido.emit(Catalogo.heroes[indice].id)
  get_viewport().set_input_as_handled()

func _seleccionar(i: int) -> void:
 if i != indice: retratos[i].get_node("Efecto").reiniciar()
 indice = i
 pestana = "atributos"
 _refrescar()

func _pestana(clave: String) -> void:
 pestana = clave
 _refrescar()

func _refrescar() -> void:
 if not Catalogo.errores.is_empty() or retratos.size() != 13: return
 var h: Dictionary = Catalogo.heroes[indice]
 var clase: Dictionary = Catalogo.clases[h.cls]
 var arma: Dictionary = h.divineWeapon
 retrato.texture = load("res://recursos/retratos/%s.webp" % h.id)
 titulo.text = h.name
 subtitulo.text = "%s · %d años\n%s" % [clase.name, int(h.age), h.title]
 elegir.text = "Elegir a %s  →" % h.name.split(" ")[0]
 for i in range(13):
  retratos[i].get_node("Circulo").visible = i == indice
  retratos[i].get_node("Flecha").visible = i == indice
  retratos[i].get_node("Efecto").visible = i == indice
 atributos.visible = pestana == "atributos"
 arma_label.visible = pestana == "atributos"
 for i in range(3):
  var b: Button = $Tarjeta/VBox/Pestanas.get_child(i)
  b.modulate = Color(1.25, 1.25, 1.1) if ["atributos", "habilidad", "historia"][i] == pestana else Color(0.8, 0.85, 1.0)
 if pestana == "historia":
  detalle.text = "✦ ANTES DEL VIAJE\n\n" + h.earthBio + "\n\nARMA DIVINA\n" + arma.name
 elif pestana == "habilidad":
  var habilidad: Dictionary = Catalogo.habilidades.get(arma.skillId, {})
  detalle.text = "✦ TÉCNICA DIVINA\n\n%s\n%s\n\nARMA DIVINA\n%s" % [habilidad.get("name", "Por revisar"), habilidad.get("desc", ""), arma.name]
  if h.id == "liam": detalle.text += "\n\nLa nueva barrera estelar está pendiente de integración en Godot."
  if h.id == "mei": detalle.text += "\n\nLa sinfonía de apoyo aprobada está pendiente de integración en Godot."
 else:
  var base: Dictionary = ReglasAurelion.atributos_seleccion(clase, arma)
  detalle.text = "✦ ATRIBUTOS INICIALES · NIVEL 1"
  var claves := ["hp", "mp", "atk", "def", "mag", "spd"]
  for i in range(claves.size()):
   atributos.get_child(i).get_node("Valor").text = str(int(base[claves[i]]))
  arma_label.text = "✦ ARMA DIVINA\n" + arma.name
