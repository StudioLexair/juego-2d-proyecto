extends Control
signal volver
signal historia
signal elegido(id: String)

var indice := 0
var pestana := "atributos"
var retrato: TextureRect
var titulo: Label
var subtitulo: Label
var detalle: Label
var elegir: Button
var indicador: Label
var retratos: Array[Button] = []
var barra: HBoxContainer
var escenario: PanelContainer
var tarjeta: PanelContainer
var leyenda: Label
var scroll: ScrollContainer

func _ready() -> void:
 EstiloAurelion.fondo(self, "res://recursos/salon_convocatoria.webp", 0.72)
 barra = HBoxContainer.new()
 barra.position = Vector2(32, 22)
 barra.size = Vector2(1216, 46)
 add_child(barra)
 var volver_btn := EstiloAurelion.boton("← Menú", Vector2(140, 44))
 volver_btn.pressed.connect(func(): volver.emit())
 barra.add_child(volver_btn)
 var encabezado := EstiloAurelion.texto("✦  LA GRAN CONVOCATORIA  ✦", 23, Color("f2d18d"), true)
 encabezado.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 barra.add_child(encabezado)
 var historia_btn := EstiloAurelion.boton("Ver historia", Vector2(160, 44))
 historia_btn.pressed.connect(func(): historia.emit())
 barra.add_child(historia_btn)
 escenario = PanelContainer.new()
 escenario.position = Vector2(34, 90)
 escenario.size = Vector2(610, 410)
 escenario.add_theme_stylebox_override("panel", EstiloAurelion.caja(Color(0.035, 0.075, 0.12, 0.83), Color("b69a61")))
 add_child(escenario)
 var escena_box := VBoxContainer.new()
 escena_box.alignment = BoxContainer.ALIGNMENT_CENTER
 escenario.add_child(escena_box)
 escena_box.add_child(EstiloAurelion.texto("LOS TRECE AMIGOS", 15, Color("dcc189"), true))
 retrato = EstiloAurelion.imagen("res://recursos/sprites/ren_idle.webp", Vector2(360, 300))
 retrato.size_flags_vertical = Control.SIZE_EXPAND_FILL
 escena_box.add_child(retrato)
 indicador = EstiloAurelion.texto("", 20, Color("f5dcaa"), true)
 escena_box.add_child(indicador)
 tarjeta = PanelContainer.new()
 tarjeta.position = Vector2(664, 90)
 tarjeta.size = Vector2(582, 410)
 tarjeta.add_theme_stylebox_override("panel", EstiloAurelion.caja(Color(0.035, 0.055, 0.105, 0.94), Color("b69a61")))
 add_child(tarjeta)
 var tarjeta_box := VBoxContainer.new()
 tarjeta_box.add_theme_constant_override("separation", 8)
 tarjeta.add_child(tarjeta_box)
 tarjeta_box.add_child(EstiloAurelion.texto("✦ HÉROE ELEGIDO", 14, Color("d2b67b")))
 titulo = EstiloAurelion.texto("", 29, Color("fff2d6"))
 tarjeta_box.add_child(titulo)
 subtitulo = EstiloAurelion.texto("", 17, Color("becfe0"))
 tarjeta_box.add_child(subtitulo)
 var tabs := HBoxContainer.new()
 tabs.add_theme_constant_override("separation", 8)
 tarjeta_box.add_child(tabs)
 for par in [["atributos", "Atributos"], ["habilidad", "Habilidad"], ["historia", "Historia"]]:
  var boton := EstiloAurelion.boton(par[1], Vector2(125, 40))
  boton.size_flags_horizontal = Control.SIZE_EXPAND_FILL
  var clave: String = par[0]
  boton.pressed.connect(func(): _pestana(clave))
  tabs.add_child(boton)
 detalle = EstiloAurelion.texto("", 17, Color("ebeff5"))
 detalle.size_flags_vertical = Control.SIZE_EXPAND_FILL
 tarjeta_box.add_child(detalle)
 elegir = EstiloAurelion.boton("Elegir", Vector2(300, 46))
 elegir.pressed.connect(func(): elegido.emit(Catalogo.heroes[indice].id))
 tarjeta_box.add_child(elegir)
 leyenda = EstiloAurelion.texto("ELIGE TU DESTINO  ·  Los trece héroes", 14, Color("efcf88"))
 leyenda.position = Vector2(39, 550)
 leyenda.size = Vector2(700, 24)
 add_child(leyenda)
 scroll = ScrollContainer.new()
 scroll.position = Vector2(35, 575)
 scroll.size = Vector2(1210, 135)
 scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
 add_child(scroll)
 var fila := HBoxContainer.new()
 fila.add_theme_constant_override("separation", 7)
 scroll.add_child(fila)
 for i in range(Catalogo.heroes.size()):
  var h: Dictionary = Catalogo.heroes[i]
  var b := EstiloAurelion.boton("", Vector2(85, 125))
  b.tooltip_text = h.name
  var actual := i
  b.pressed.connect(func(): _seleccionar(actual))
  fila.add_child(b)
  retratos.append(b)
  var contenido := VBoxContainer.new()
  contenido.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
  contenido.mouse_filter = Control.MOUSE_FILTER_IGNORE
  b.add_child(contenido)
  var img := EstiloAurelion.imagen("res://recursos/retratos/%s.webp" % h.id, Vector2(77, 94))
  img.mouse_filter = Control.MOUSE_FILTER_IGNORE
  contenido.add_child(img)
  var nombre := EstiloAurelion.texto(h.name.split(" ")[0], 12, Color("fff2d4"), true)
  nombre.mouse_filter = Control.MOUSE_FILTER_IGNORE
  contenido.add_child(nombre)
 resized.connect(_acomodar)
 call_deferred("_acomodar")
 _refrescar()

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
