extends Control
signal volver
var batalla: DueloEntrenamiento
var ocupado := false
var secuencia := 0
var tiempo := 0.0
var ajustes := 0
@onready var campo: Control = $Campo
@onready var barra: HBoxContainer = $Barra
@onready var acciones: PanelContainer = $Acciones
@onready var atacar: Button = $Acciones/VBox/Botones/Atacar
@onready var habilidad_btn: Button = $Acciones/VBox/Botones/Habilidad
@onready var objetivo: OptionButton = $Acciones/VBox/Botones/Objetivo
@onready var defender: Button = $Acciones/VBox/Botones/Defender
@onready var estado: Label = $Acciones/VBox/Estado
@onready var mensaje: Label = $Acciones/VBox/Mensaje

func _ready() -> void:
 $Barra/Volver.pressed.connect(_volver)
 atacar.pressed.connect(func(): _accion("atacar"))
 defender.pressed.connect(func(): _accion("defender"))
 habilidad_btn.pressed.connect(func(): _accion("habilidad"))
 resized.connect(_programar_ajuste)

func activar() -> void:
 secuencia += 1
 ocupado = false
 batalla = DueloEntrenamiento.crear()
 var atributos := {}
 for m in Sesion.miembros(): atributos[m.id] = Sesion.atributos(m)
 var limo: Dictionary = {}
 for enemigo in Catalogo.monstruos:
  if enemigo.id == "slime": limo = enemigo
 batalla.iniciar(Sesion.miembros(), atributos, limo, -1, Catalogo.clases, Catalogo.habilidades)
 objetivo.clear()
 for m in Sesion.miembros(): objetivo.add_item("Curar: " + m.name.split(" ")[0])
 _refrescar()
 _programar_ajuste()
 _avanzar(secuencia)

func _volver() -> void:
 secuencia += 1
 volver.emit()

func _programar_ajuste() -> void:
 ajustes = 12

func _acomodar() -> void:
 barra.position = Vector2(28, 18)
 barra.size = Vector2(size.x - 56, 45)
 campo.position = Vector2(30, 75)
 campo.size = Vector2(size.x - 60, size.y - 245)
 acciones.position = Vector2(30, size.y - 164)
 acciones.size = Vector2(size.x - 60, 145)
 var tam := minf(175.0, campo.size.y * .58)
 var centros := [0.13, 0.28, 0.43, 0.79]
 var profundidades := [0.67, 0.83, 0.61, 0.73]
 for i in range(4):
  var figura: Control = campo.get_child(i)
  figura.size = Vector2(tam + 30, tam + 72)
  figura.position = Vector2(campo.size.x * centros[i] - figura.size.x * .5, campo.size.y * profundidades[i] - figura.size.y * .65)
  figura.get_node("Sprite").position = Vector2(15, 26)
  figura.get_node("Sprite").size = Vector2(tam, tam)
  figura.get_node("Nombre").size = Vector2(tam + 30, 25)
  figura.get_node("Salud").position = Vector2(0, tam + 29)
  figura.get_node("Salud").size = Vector2(tam + 30, 24)
  figura.get_node("BarraPS").position = Vector2(6, tam + 53)
  figura.get_node("BarraPS").size = Vector2(tam + 18, 11)

func _refrescar() -> void:
 if batalla == null: return
 for i in range(4):
  var f: Dictionary = batalla.luchadores[i]
  var figura: Control = campo.get_child(i)
  var sprite = figura.get_node("Sprite")
  var ruta: String = "res://recursos/sprites/%s_idle.webp" % (f.id if i < 3 else f.art)
  if f.hp <= 0:
   if i < 3: ruta = "res://recursos/sprites/%s_ko.webp" % f.id
   else: sprite.visible = false
  else: sprite.visible = true
  if ResourceLoader.exists(ruta): sprite.texture = load(ruta)
  figura.get_node("Nombre").text = f.name.split(" ")[0] + (" ✦" if batalla.turno == i and batalla.resultado == "" else "")
  figura.get_node("Salud").text = "PS %d/%d   PM %d/%d%s" % [f.hp, f.maxHp, f.mp, f.maxMp, " · GUARDIA" if f.st.guard else ""]
  figura.get_node("BarraPS").max_value = f.maxHp
  figura.get_node("BarraPS").value = f.hp
 estado.text = "RONDA %d  ·  %s" % [batalla.ronda, ("VICTORIA" if batalla.resultado == "victoria" else "DERROTA") if batalla.resultado != "" else "TURNO DE " + str(batalla.luchadores[batalla.turno].name).to_upper()]
 mensaje.text = batalla.mensaje
 atacar.disabled = ocupado or batalla.resultado != "" or batalla.turno < 0 or batalla.luchadores[batalla.turno].team != "ally"
 defender.disabled = atacar.disabled
 for i in range(3): objetivo.set_item_disabled(i, batalla.luchadores[i].hp <= 0)
 if objetivo.selected >= 0 and batalla.luchadores[objetivo.selected].hp <= 0:
  for i in range(3):
   if batalla.luchadores[i].hp > 0:
    objetivo.select(i)
    break
 var es_aliado: bool = batalla.resultado == "" and batalla.turno >= 0 and batalla.luchadores[batalla.turno].team == "ally"
 var datos_habilidad: Dictionary = {}
 if es_aliado: datos_habilidad = Catalogo.habilidades.get(batalla.luchadores[batalla.turno].habilidad, {})
 habilidad_btn.text = "%s · %d PM" % [datos_habilidad.name, datos_habilidad.mp] if not datos_habilidad.is_empty() else "Habilidad de clase"
 habilidad_btn.disabled = atacar.disabled or datos_habilidad.is_empty() or (es_aliado and batalla.luchadores[batalla.turno].mp < datos_habilidad.get("mp", 0))
 objetivo.disabled = habilidad_btn.disabled or datos_habilidad.get("target", "") != "ally"
 objetivo.tooltip_text = "Elige el aliado para la curación"
 habilidad_btn.tooltip_text = datos_habilidad.get("desc", "")

func _accion(accion: String) -> void:
 if ocupado or batalla == null or batalla.turno < 0: return
 var indice := batalla.turno
 var id_secuencia := secuencia
 var era_curacion := false
 if accion == "habilidad":
  var actor: Dictionary = batalla.luchadores[indice]
  era_curacion = Catalogo.habilidades[actor.habilidad].kind == "heal"
  if not batalla.usar_habilidad(objetivo.selected): return
 elif not batalla.actuar(accion): return
 ocupado = true
 _refrescar()
 if accion == "atacar" or (accion == "habilidad" and not era_curacion):
  var sprite = campo.get_child(indice).get_node("Sprite")
  var id: String = batalla.luchadores[indice].id
  var ataque := "res://recursos/sprites/%s_attack.webp" % id
  if ResourceLoader.exists(ataque): sprite.texture = load(ataque)
  await get_tree().create_timer(.35).timeout
  if id_secuencia != secuencia or not is_visible_in_tree(): return
 ocupado = false
 _refrescar()
 _avanzar(id_secuencia)

func _avanzar(id: int) -> void:
 if batalla == null or batalla.resultado != "": return
 while batalla.turno >= 0 and batalla.luchadores[batalla.turno].team == "enemy":
  ocupado = true
  _refrescar()
  await get_tree().create_timer(.4).timeout
  if id != secuencia or not is_visible_in_tree(): return
  batalla.enemigo_actuar()
  ocupado = false
  _refrescar()

func _process(delta: float) -> void:
 if not is_visible_in_tree() or batalla == null: return
 tiempo += delta
 if ajustes > 0:
  _acomodar()
  ajustes -= 1
 for i in range(4):
  if batalla.luchadores[i].hp > 0: MovimientoIdle.aplicar(campo.get_child(i).get_node("Sprite"), tiempo, i * 1.7)
