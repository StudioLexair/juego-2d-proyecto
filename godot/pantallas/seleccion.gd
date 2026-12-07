extends Control
signal volver
signal historia
signal elegido(id: String)

var indice := 0
var pestana := "atributos"
@onready var retrato: TextureRect = $Escenario/VBoxContainer/Retrato
@onready var titulo: Label = $Tarjeta/VBoxContainer/Titulo
@onready var subtitulo: Label = $Tarjeta/VBoxContainer/Subtitulo
@onready var detalle: Label = $Tarjeta/VBoxContainer/Detalle
@onready var elegir: Button = $Tarjeta/VBoxContainer/Elegir
@onready var indicador: Label = $Escenario/VBoxContainer/Indicador
var retratos: Array[Button] = []
@onready var barra: HBoxContainer = $Barra
@onready var escenario: PanelContainer = $Escenario
@onready var tarjeta: PanelContainer = $Tarjeta
@onready var leyenda: Label = $Leyenda
@onready var scroll: ScrollContainer = $Scroll

func _ready() -> void:
 $Barra/Button.pressed.connect(func(): volver.emit())
 $Barra/Button2.pressed.connect(func(): historia.emit())
 var tabs = $Tarjeta/VBoxContainer/HBoxContainer.get_children()
 for i in range(3):
  var clave: String = ["atributos", "habilidad", "historia"][i]
  tabs[i].pressed.connect(func(): _pestana(clave))
 elegir.pressed.connect(func(): elegido.emit(Catalogo.heroes[indice].id))
 for i in range($Scroll/HBoxContainer.get_child_count()):
  var b: Button = $Scroll/HBoxContainer.get_child(i)
  var actual := i
  b.pressed.connect(func(): _seleccionar(actual))
  retratos.append(b)
 resized.connect(_acomodar)
 call_deferred("_acomodar")
 _refrescar()

func activar() -> void:
 indice = 0
 pestana = "atributos"
 _refrescar()
 call_deferred("_acomodar")

func _acomodar() -> void:
 if not is_instance_valid(barra): return
 var w := size.x
 var h := size.y
 var margen := 34.0
 barra.position = Vector2(margen, 22)
 barra.size = Vector2(w - 2.0 * margen, 46)
 var alto_cuerpo := maxf(410.0, h - 310.0)
 var ancho := (w - 3.0 * margen) / 2.0
 escenario.position = Vector2(margen, 90)
 escenario.size = Vector2(ancho, alto_cuerpo)
 tarjeta.position = Vector2(2.0 * margen + ancho, 90)
 tarjeta.size = Vector2(ancho, alto_cuerpo)
 leyenda.position = Vector2(margen + 4.0, h - 170.0)
 scroll.position = Vector2(margen, h - 145.0)
 scroll.size = Vector2(w - 2.0 * margen, 135)

func _seleccionar(i: int) -> void:
 indice = i
 pestana = "atributos"
 _refrescar()

func _pestana(clave: String) -> void:
 pestana = clave
 _refrescar()

func _refrescar() -> void:
 if not Catalogo.errores.is_empty(): return
 var h: Dictionary = Catalogo.heroes[indice]
 var clase: Dictionary = Catalogo.clases[h.cls]
 var arma: Dictionary = h.divineWeapon
 retrato.texture = load("res://recursos/sprites/%s_idle.webp" % h.id)
 titulo.text = h.name
 subtitulo.text = "%s  ·  %d años\n%s" % [clase.name, int(h.age), h.title]
 indicador.text = "%02d / 13    %s" % [indice + 1, h.name.split(" ")[0]]
 elegir.text = "Elegir a %s" % h.name.split(" ")[0]
 for i in range(retratos.size()):
  retratos[i].add_theme_stylebox_override("normal", EstiloAurelion.caja(Color("263c52") if i == indice else Color("132139"), Color("f1d38f") if i == indice else Color("846f4d")))
 if pestana == "historia":
  detalle.text = "ANTES DEL VIAJE\n\n" + h.earthBio
 elif pestana == "habilidad":
  var habilidad: Dictionary = Catalogo.habilidades.get(arma.skillId, {})
  detalle.text = "TÉCNICA DIVINA\n\n%s\n%s\n\nArma: %s" % [habilidad.get("name", "Por revisar"), habilidad.get("desc", ""), arma.name]
  if h.id == "liam": detalle.text = "TÉCNICA DIVINA\n\nLa nueva barrera estelar está pendiente de integración en Godot.\n\nArma: " + arma.name
  if h.id == "mei": detalle.text = "TÉCNICA DIVINA\n\nLa sinfonía de apoyo aprobada está pendiente de integración en Godot.\n\nArma: " + arma.name
 else:
  var base: Dictionary = ReglasAurelion.atributos_seleccion(clase, arma)
  detalle.text = "ATRIBUTOS INICIALES · NIVEL 1\n\nSalud %d    Maná %d    Ataque %d\nDefensa %d    Magia %d    Velocidad %d\n\nARMA DIVINA\n%s" % [int(base.hp), int(base.mp), int(base.atk), int(base.def), int(base.mag), int(base.spd), arma.name]
