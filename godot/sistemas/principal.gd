extends Control
var pantalla: Control
var retorno_armeria := "mercado"

func _ready() -> void:
 if not Engine.is_embedded_in_editor() and DisplayServer.get_name() != "headless" and not OS.has_environment("AURELION_PRUEBA_VENTANA"):
  get_window().mode = Window.MODE_FULLSCREEN
 $Menu.historia.connect(mostrar_prologo)
 $Menu.seleccion.connect(mostrar_seleccion)
 $Menu.continuar.connect(continuar_visita)
 $Prologo.terminado.connect(mostrar_seleccion)
 $Prologo.volver.connect(mostrar_menu)
 $Seleccion.volver.connect(mostrar_menu)
 $Seleccion.historia.connect(mostrar_prologo)
 $Seleccion.elegido.connect(mostrar_llegada)
 $Llegada.volver.connect(mostrar_seleccion)
 $Llegada.entrar.connect(iniciar_visita)
 $Ciudad.salir.connect(mostrar_menu)
 $Ciudad.equipo.connect(mostrar_escuadron)
 $Ciudad.gremio.connect(mostrar_gremio)
 $Ciudad.mercado.connect(mostrar_mercado)
 $Ciudad.entrenamiento.connect(mostrar_entrenamiento)
 $Ciudad.encuentro.connect(mostrar_encuentro)
 $Ciudad.archivo.connect(mostrar_archivo)
 $Archivo.volver.connect(mostrar_ciudad)
 $Encuentro.volver.connect(mostrar_ciudad)
 $Encuentro.pausar.connect(mostrar_menu)
 $Entrenamiento.volver.connect(mostrar_ciudad)
 $Mercado.volver.connect(mostrar_ciudad)
 $Mercado.armeria.connect(mostrar_armeria)
 $Escuadron.gestionar_equipo.connect(mostrar_equipo)
 $Escuadron.abrir_mochila.connect(mostrar_mochila)
 $Mochila.volver.connect(mostrar_escuadron)
 $Armeria.volver.connect(volver_armeria)
 $Escuadron.volver.connect(mostrar_ciudad)
 $Gremio.volver.connect(mostrar_ciudad)
 $Gremio.tablon.connect(mostrar_tablon)
 $Gremio.ascenso.connect(mostrar_ascenso)
 $Ascenso.volver.connect(mostrar_gremio)
 $Ascenso.combatir.connect(mostrar_encuentro)
 $Tablon.volver.connect(mostrar_gremio)
 $Tablon.combatir.connect(mostrar_encuentro)
 if not Catalogo.errores.is_empty():
  $Menu.visible = false
  $AvisoRecursos.text = "No se puede abrir la prueba: faltan recursos.\n" + "\n".join(Catalogo.errores)
  $AvisoRecursos.visible = true
  return
 mostrar_menu()

func _cambiar(vista: Control) -> void:
 if is_instance_valid(pantalla): pantalla.visible = false
 pantalla = vista
 pantalla.visible = true
 if pantalla.has_method("activar"): pantalla.call("activar")

func mostrar_menu() -> void:
 _cambiar($Menu)
func mostrar_prologo() -> void:
 _cambiar($Prologo)
func mostrar_seleccion() -> void:
 _cambiar($Seleccion)
func mostrar_llegada(id: String) -> void:
 _cambiar($Llegada)
 $Llegada.presentar(id)
func iniciar_visita(id: String) -> void:
 if Sesion.iniciar(id): mostrar_ciudad()
func continuar_visita() -> void:
 if Sesion.cargar():
  if not Sesion.encuentro_guardado.is_empty(): mostrar_encuentro()
  else: mostrar_ciudad()
func mostrar_ciudad() -> void:
 if Sesion.elegido().is_empty():
  mostrar_seleccion()
  return
 _cambiar($Ciudad)
func mostrar_escuadron() -> void:
 _cambiar($Escuadron)
func mostrar_gremio() -> void:
 _cambiar($Gremio)
func mostrar_archivo() -> void:
 _cambiar($Archivo)
func mostrar_ascenso() -> void:
 _cambiar($Ascenso)
func mostrar_tablon() -> void:
 _cambiar($Tablon)
func mostrar_mercado() -> void:
 _cambiar($Mercado)
func mostrar_entrenamiento() -> void:
 _cambiar($Entrenamiento)
func mostrar_encuentro() -> void:
 _cambiar($Encuentro)
func mostrar_mochila() -> void:
 _cambiar($Mochila)
func mostrar_armeria() -> void:
 retorno_armeria = "mercado"
 $Armeria.modo = "comprar"
 _cambiar($Armeria)
func mostrar_equipo() -> void:
 retorno_armeria = "escuadron"
 $Armeria.modo = "equipo"
 _cambiar($Armeria)
func volver_armeria() -> void:
 if retorno_armeria == "mercado": mostrar_mercado()
 else: mostrar_escuadron()
func _unhandled_input(event: InputEvent) -> void:
 if event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_F11:
  if not Engine.is_embedded_in_editor():
   var ventana := get_window()
   ventana.mode = Window.MODE_WINDOWED if ventana.mode in [Window.MODE_FULLSCREEN, Window.MODE_EXCLUSIVE_FULLSCREEN] else Window.MODE_FULLSCREEN
  get_viewport().set_input_as_handled()
