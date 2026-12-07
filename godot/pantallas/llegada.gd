extends Control
signal volver
signal entrar(id: String)

var heroe: Dictionary = {}
var paso := 0
var detalles := false
var encabezado: HBoxContainer
var escenario: PanelContainer
var tarjeta: PanelContainer
var imagen: TextureRect
var marca: Label
var etiqueta: Label
var nombre: Label
var linea: Label
var info: Label
var ver_mas: Button
var anterior: Button
var siguiente: Button

func _ready() -> void:
 EstiloAurelion.fondo(self, "res://recursos/salon_convocatoria.webp", 0.69)
 encabezado = HBoxContainer.new()
 add_child(encabezado)
 var atras := EstiloAurelion.boton("← Cambiar héroe", Vector2(195, 44))
 atras.pressed.connect(func(): volver.emit())
 encabezado.add_child(atras)
 var titulo := EstiloAurelion.texto("✦  LA CONVOCATORIA  ✦", 23, Color("f2d18d"), true)
 titulo.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 encabezado.add_child(titulo)
 var relleno := Control.new()
 relleno.custom_minimum_size = Vector2(195, 44)
 encabezado.add_child(relleno)
 escenario = PanelContainer.new()
 escenario.add_theme_stylebox_override("panel", EstiloAurelion.caja(Color(0.035, 0.075, 0.12, 0.83), Color("b69a61")))
 add_child(escenario)
 var escena := VBoxContainer.new()
 escena.alignment = BoxContainer.ALIGNMENT_CENTER
 escenario.add_child(escena)
 marca = EstiloAurelion.texto("✧\nUN NUEVO COMIENZO", 28, Color("f0d397"), true)
 escena.add_child(marca)
 imagen = EstiloAurelion.imagen("res://recursos/sprites/ren_idle.webp", Vector2(340, 320))
 imagen.size_flags_vertical = Control.SIZE_EXPAND_FILL
 imagen.visible = false
 escena.add_child(imagen)
 tarjeta = PanelContainer.new()
 tarjeta.add_theme_stylebox_override("panel", EstiloAurelion.caja(Color(0.035, 0.055, 0.105, 0.94), Color("b69a61")))
 add_child(tarjeta)
 var caja := VBoxContainer.new()
 caja.add_theme_constant_override("separation", 12)
 tarjeta.add_child(caja)
 etiqueta = EstiloAurelion.texto("", 14, Color("d2b67b"))
 caja.add_child(etiqueta)
 nombre = EstiloAurelion.texto("", 27, Color("fff2d6"))
 caja.add_child(nombre)
 linea = EstiloAurelion.texto("", 20)
 caja.add_child(linea)
 ver_mas = EstiloAurelion.boton("+ Conocer más", Vector2(170, 42))
 ver_mas.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
 ver_mas.pressed.connect(func(): detalles = not detalles; _refrescar())
 caja.add_child(ver_mas)
 info = EstiloAurelion.texto("", 16, Color("bdcee0"))
 info.size_flags_vertical = Control.SIZE_EXPAND_FILL
 caja.add_child(info)
 var fila := HBoxContainer.new()
 caja.add_child(fila)
 anterior = EstiloAurelion.boton("← Anterior", Vector2(150, 44))
 anterior.pressed.connect(func(): paso = maxi(0, paso - 1); detalles = false; _refrescar())
 fila.add_child(anterior)
 var espacio := Control.new()
 espacio.size_flags_horizontal = Control.SIZE_EXPAND_FILL
 fila.add_child(espacio)
 siguiente = EstiloAurelion.boton("Continuar →", Vector2(180, 44))
 siguiente.pressed.connect(_avanzar)
 fila.add_child(siguiente)
 resized.connect(_acomodar)
 call_deferred("_acomodar")

func presentar(id: String) -> void:
 heroe = Catalogo.heroe(id)
 if heroe.is_empty():
  volver.emit()
  return
 _refrescar()

func _acomodar() -> void:
 if not is_instance_valid(tarjeta): return
 var m := 34.0
 encabezado.position = Vector2(m, 22)
 encabezado.size = Vector2(size.x - 2 * m, 48)
 var ancho := (size.x - 3 * m) / 2.0
 var alto := maxf(470.0, size.y - 140.0)
 escenario.position = Vector2(m, 90)
 escenario.size = Vector2(ancho, alto)
 tarjeta.position = Vector2(2 * m + ancho, 90)
 tarjeta.size = Vector2(ancho, alto)

func _avanzar() -> void:
 if paso >= 3:
  entrar.emit(heroe.id)
  return
 paso += 1
 detalles = false
 _refrescar()

func _refrescar() -> void:
 if heroe.is_empty(): return
 var con_companero := paso == 1 or paso == 2
 imagen.visible = con_companero
 marca.visible = not con_companero
 ver_mas.visible = con_companero
 info.text = ""
 anterior.disabled = paso == 0
 siguiente.text = "Entrar en la ciudad" if paso == 3 else "Continuar →"
 if paso == 0:
  etiqueta.text = "NARRADOR   ·   1 / 3"
  nombre.text = "El comienzo de tu viaje"
  linea.text = "En el Gran Salón, %s encuentra a quienes caminarán a su lado. Dos nuevos aliados están a punto de presentarse." % heroe.name
 elif con_companero:
  var c: Dictionary = heroe.companions[paso - 1]
  etiqueta.text = "TU COMPAÑERO   ·   %d / 3" % [paso + 1]
  nombre.text = c.name
  linea.text = c.quote
  imagen.texture = load("res://recursos/sprites/%s_idle.webp" % c.id)
  ver_mas.text = "− Ocultar información" if detalles else "+ Conocer más"
  if detalles: info.text = "%s · %d años · %s\n\n%s" % [c.trinityRole, int(c.age), c.roleTitle, c.bio]
 else:
  etiqueta.text = "MIGRACIÓN EN CURSO"
  nombre.text = "Un nuevo comienzo"
  linea.text = "Ya has conocido a tus compañeros. Ahora puedes visitar la ciudad y consultar a tu escuadrón."
  info.text = "Vista de prueba: las misiones y el combate aún se están trasladando a Godot."

 call_deferred("_acomodar")
