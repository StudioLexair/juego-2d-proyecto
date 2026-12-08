extends Control
signal volver
const BIOMAS := ["", "forest", "dungeon", "ruins", "abyss", "town"]
const BIOMAS_NOMBRES := {"forest":"Bosque", "dungeon":"Cuevas", "ruins":"Ruinas", "abyss":"Abismo", "town":"Poblado"}
const SELECTO = preload("res://recursos/interfaz/botones_v2/interfaz_selected.tres")
var pestana := "bestiario"
var seleccionado := ""
@onready var barra: HBoxContainer = $Barra
@onready var panel: PanelContainer = $Panel
@onready var lista: ItemList = $Panel/Contenido/Cuerpo/Columna/Lista
@onready var filtro: OptionButton = $Panel/Contenido/Cuerpo/Columna/Filtro
@onready var detalle: VBoxContainer = $Panel/Contenido/Cuerpo/Detalle
@onready var aviso: Label = $Panel/Contenido/Cuerpo/Detalle/Estado
func _ready() -> void:
 $Barra/Volver.pressed.connect(func(): volver.emit())
 $Panel/Contenido/Cabecera/Bestiario.pressed.connect(func(): _cambiar("bestiario"))
 $Panel/Contenido/Cabecera/Logros.pressed.connect(func(): _cambiar("logros"))
 for n in ["Todos los biomas", "Bosque", "Cuevas", "Ruinas", "Abismo", "Poblado"]: filtro.add_item(n)
 filtro.item_selected.connect(func(_i): seleccionado = ""; _listar())
 lista.item_selected.connect(func(i): seleccionado = lista.get_item_metadata(i); aviso.text = ""; _detalle())
 detalle.get_node("Reclamar").pressed.connect(_reclamar)
 resized.connect(_acomodar)
func activar() -> void:
 filtro.select(0)
 _cambiar("bestiario")
 call_deferred("_acomodar")
func _acomodar() -> void:
 barra.position = Vector2(28, 18)
 barra.size = Vector2(size.x - 56, 46)
 panel.position = Vector2(30, 82)
 panel.size = Vector2(size.x - 60, size.y - 104)
func _cambiar(nuevo: String) -> void:
 pestana = nuevo
 seleccionado = ""
 aviso.text = ""
 for par in [[$Panel/Contenido/Cabecera/Bestiario,"bestiario"], [$Panel/Contenido/Cabecera/Logros,"logros"]]:
  if par[1] == pestana: par[0].add_theme_stylebox_override("normal", SELECTO)
  else: par[0].remove_theme_stylebox_override("normal")
 filtro.visible = pestana == "bestiario"
 _listar()
func _listar() -> void:
 lista.clear()
 if pestana == "bestiario":
  $Panel/Contenido/Cabecera/Estado.text = "%d / %d criaturas registradas" % [Sesion.archivo.bestiario.size(), Catalogo.monstruos.size()]
  var bioma: String = BIOMAS[filtro.selected]
  for m in Catalogo.monstruos:
   if bioma != "" and bioma not in m.biomes: continue
   var n := int(Sesion.archivo.bestiario.get(m.id, 0))
   lista.add_item("%s  ·  %s" % [m.name if n > 0 else "???", "Derrotados: %d" % n if n > 0 else "Sin registrar"])
   lista.set_item_metadata(lista.item_count - 1, m.id)
 else:
  $Panel/Contenido/Cabecera/Estado.text = "%d / %d logros reclamados" % [Sesion.archivo.reclamados.size(), ArchivoAurelion.LOGROS.size()]
  for logro in ArchivoAurelion.LOGROS:
   var avance := mini(int(logro.meta), Sesion.avance_logro(logro.id))
   var estado := "✓" if logro.id in Sesion.archivo.reclamados else ("✦" if avance >= logro.meta else "·")
   lista.add_item("%s  %s  ·  %d/%d" % [estado, logro.nombre, avance, logro.meta])
   lista.set_item_metadata(lista.item_count - 1, logro.id)
 if lista.item_count > 0:
  var indice := 0
  for i in range(lista.item_count):
   if lista.get_item_metadata(i) == seleccionado: indice = i; break
  lista.select(indice)
  seleccionado = lista.get_item_metadata(indice)
 else: seleccionado = ""
 _detalle()
func _detalle() -> void:
 var imagen: TextureRect = detalle.get_node("Imagen")
 var reclamar: Button = detalle.get_node("Reclamar")
 imagen.visible = pestana == "bestiario"
 reclamar.visible = pestana == "logros"
 if seleccionado == "":
  detalle.get_node("Nombre").text = "Sin resultados"
  detalle.get_node("Texto").text = ""
  reclamar.disabled = true
  return
 if pestana == "bestiario":
  var m: Dictionary = {}
  for monstruo in Catalogo.monstruos:
   if monstruo.id == seleccionado: m = monstruo; break
  if m.is_empty(): return
  var cantidad := int(Sesion.archivo.bestiario.get(m.id, 0))
  imagen.texture = load("res://recursos/sprites/%s_idle.webp" % m.art)
  imagen.modulate = Color.WHITE if cantidad > 0 else Color(0, 0, 0, .6)
  detalle.get_node("Nombre").text = m.name if cantidad > 0 else "Criatura desconocida"
  if cantidad == 0: detalle.get_node("Texto").text = "Derrota a esta criatura para registrar sus datos."
  else:
   var biomas: Array[String] = []
   for b in m.biomes: biomas.append(BIOMAS_NOMBRES.get(b, b))
   var habilidades: Array[String] = []
   for h in m.skills:
    if Catalogo.habilidades.has(h): habilidades.append(Catalogo.habilidades[h].name)
   detalle.get_node("Texto").text = "Derrotados: %d  ·  %s\nPS ×%.1f   ATQ ×%.1f   DEF ×%.1f   MAG ×%.1f   VEL ×%.1f\nHabilidades: %s\nBotín: %s · Valor base %s · Inteligencia %d%%" % [cantidad, ", ".join(biomas), m.hp, m.atk, m.def, m.mag, m.spd, ", ".join(habilidades), m.drop.name, EconomiaAurelion.dinero(m.drop.value), roundi(m.intel * 100)]
 else:
  var l := ArchivoAurelion.buscar(seleccionado)
  var n := Sesion.avance_logro(seleccionado)
  var reclamado: bool = seleccionado in Sesion.archivo.reclamados
  detalle.get_node("Nombre").text = l.nombre
  detalle.get_node("Texto").text = "%s\n\nProgreso: %d / %d\nRecompensa: %s" % [l.desc, mini(n, int(l.meta)), l.meta, EconomiaAurelion.dinero(l.premio)]
  if l.tipo in ["dungeons", "crawls", "chests", "steps", "duels", "gremios"]: detalle.get_node("Texto").text += "\nEste sistema aún no está disponible en esta versión."
  reclamar.disabled = reclamado or n < l.meta
  reclamar.text = "Ya reclamado" if reclamado else "Reclamar  ·  " + EconomiaAurelion.dinero(l.premio)
func _reclamar() -> void:
 var r: Dictionary = Sesion.reclamar_logro(seleccionado)
 aviso.text = r.mensaje
 _listar()
