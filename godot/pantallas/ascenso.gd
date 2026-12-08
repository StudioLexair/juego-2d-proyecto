extends Control
signal volver
signal combatir
@onready var barra: HBoxContainer = $Barra
@onready var panel: PanelContainer = $Panel
@onready var detalle: VBoxContainer = $Panel/Cuerpo/Detalle
func _ready() -> void:
 $Barra/Volver.pressed.connect(func(): volver.emit())
 detalle.get_node("Iniciar").pressed.connect(_iniciar)
 resized.connect(_acomodar)
func activar() -> void:
 var rango := int(Sesion.misiones.rango)
 var req: Dictionary = Sesion.requisitos_ascenso()
 detalle.get_node("Nombre").text = RangosAurelion.NOMBRES[rango]
 if req.maximo:
  detalle.get_node("Rango").text = "RANGO EX  ·  CATEGORÍA EXCEPCIONAL"
  detalle.get_node("Requisitos").text = "Has alcanzado el rango máximo."
  detalle.get_node("Iniciar").disabled = true
 else:
  detalle.get_node("Rango").text = "RANGO %s  →  %s" % [req.actual, req.siguiente]
  detalle.get_node("Requisitos").text = "REQUISITOS\nNivel del héroe   %d / %d\nReputación   %d / %d" % [req.nivel, req.nivel_requerido, req.rep, req.rep_requerida]
  detalle.get_node("Iniciar").disabled = not req.puede
 detalle.get_node("Aviso").text = ""
 call_deferred("_acomodar")
func _acomodar() -> void:
 barra.position = Vector2(28, 18)
 barra.size = Vector2(size.x - 56, 46)
 panel.position = Vector2(30, 82)
 panel.size = Vector2(size.x - 60, size.y - 104)
func _iniciar() -> void:
 var resultado: Dictionary = Sesion.iniciar_examen()
 if resultado.ok: combatir.emit()
 else: detalle.get_node("Aviso").text = resultado.mensaje
