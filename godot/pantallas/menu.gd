extends Control
signal historia
signal seleccion
signal continuar

@onready var continuar_btn: Button = %Continuar

func _ready() -> void:
 continuar_btn.visible = Sesion.cargar()
 %Continuar.pressed.connect(func(): continuar.emit())
 %Historia.pressed.connect(func(): historia.emit())
 %Seleccion.pressed.connect(func(): seleccion.emit())

func activar() -> void:
 continuar_btn.visible = Sesion.cargar()
