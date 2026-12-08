extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 if not OS.has_environment("AURELION_PRUEBA_GUARDADO"):
  printerr("Se requiere AURELION_PRUEBA_GUARDADO")
  quit(2)
  return
 call_deferred("probar")
func verificar(condicion: bool, texto: String) -> void:
 if not condicion: fallos.append(texto)
func probar() -> void:
 var c = root.get_node("Catalogo")
 var s = root.get_node("Sesion")
 var casos = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_habilidades_iniciales.json"))
 verificar(casos is Array and casos.size() == 96, "Faltan referencias de la web")
 for caso in casos:
  var habilidad: Dictionary = c.habilidades[caso.skill]
  if caso.skill == "heal":
   verificar(DueloEntrenamiento.resolver_curacion(caso.actor, caso.target, habilidad, caso.rolls[0]) == int(caso.valor), "Curación distinta de la web")
  else:
   var dano := DueloEntrenamiento.resolver_dano_habilidad(caso.actor, caso.target, habilidad, caso.rolls[0], caso.rolls[1])
   verificar(dano.valor == int(caso.valor) and dano.critico == caso.critico, "Daño distinto de la web: " + caso.skill)
   if caso.skill == "bash": verificar(int(float(caso.rolls[2]) <= float(habilidad.chance)) == int(caso.stun), "Probabilidad de aturdir distinta")
  verificar(int(caso.mp) == 40 - int(habilidad.mp), "Coste de maná distinto")
 # Prueba real de las seis clases en escuadrones existentes.
 var clases_probadas := {}
 var limo: Dictionary = c.monstruos[0]
 for h in c.heroes:
  s.iniciar(h.id)
  var valores := {}
  for m in s.miembros(): valores[m.id] = s.atributos(m)
  for n in range(3):
   var m: Dictionary = s.miembros()[n]
   if clases_probadas.has(m.cls): continue
   clases_probadas[m.cls] = true
   var b := DueloEntrenamiento.crear()
   b.iniciar(s.miembros(), valores, limo, 19, c.clases, c.habilidades)
   b.turno = n
   b.cola = [(n + 1) % 3]
   var actor: Dictionary = b.luchadores[n]
   var habilidad: Dictionary = c.habilidades[actor.habilidad]
   var saldo: int = actor.mp
   var enemigo: Dictionary = b.luchadores.back()
   var salud: int = enemigo.hp
   if habilidad.kind == "heal":
    b.luchadores[(n+1)%3].hp = 1
    var objetivo: Dictionary = b.luchadores[(n+1)%3]
    verificar(b.usar_habilidad((n+1)%3) and objetivo.hp > 1, "Curación no modifica objetivo vivo")
   else:
    verificar(b.usar_habilidad(0) and enemigo.hp < salud, "Habilidad no daña: " + m.cls)
   verificar(actor.mp == saldo - int(habilidad.mp), "Habilidad no descontó PM: " + m.cls)
   # Rechaza maná insuficiente sin consumir turno ni cambiar vida.
   b.turno = n
   actor.mp = int(habilidad.mp) - 1
   var foto := JSON.stringify(b.luchadores)
   verificar(not b.usar_habilidad(0) and JSON.stringify(b.luchadores) == foto and b.turno == n, "Habilidad con PM insuficiente")
 verificar(clases_probadas.size() == 6, "No se probaron las seis clases")
 # Selección de objetivo aliado inválido o caído para curación.
 s.iniciar("mei")
 var v := {}
 for m in s.miembros(): v[m.id] = s.atributos(m)
 var b := DueloEntrenamiento.crear()
 b.iniciar(s.miembros(), v, limo, 8, c.clases, c.habilidades)
 b.turno = 0
 b.luchadores[1].hp = 0
 var antes := JSON.stringify(b.luchadores)
 verificar(not b.usar_habilidad(1) and not b.usar_habilidad(3) and not b.usar_habilidad(-1) and JSON.stringify(b.luchadores) == antes, "Aceptó objetivo inválido o caído")
 # Buscar un aturdimiento reproducible: con ataque real debe saltar el turno enemigo.
 var encontrado := false
 for seed in range(40):
  s.iniciar("mei")
  b = DueloEntrenamiento.crear()
  b.iniciar(s.miembros(), v, limo, seed, c.clases, c.habilidades)
  b.turno = 1 # Fiora es tanque
  b.cola = [3, 0]
  b.luchadores[3].hp = 1000
  b.luchadores[3].maxHp = 1000
  verificar(b.usar_habilidad(0), "Tanque no ejecutó habilidad")
  if b.mensaje.contains("pierde el turno"):
   encontrado = true
   verificar(b.turno == 0 and b.luchadores[3].st.stun == 0, "Aturdimiento no consumió turno")
   break
 verificar(encontrado, "No se observó aturdimiento")
 # Prueba real de interfaz: coste y resultado de la habilidad activa.
 s.iniciar("mei")
 var p = load("res://escenas/principal.tscn").instantiate()
 root.add_child(p)
 for i in range(6): await process_frame
 p.mostrar_entrenamiento()
 var pantalla = p.pantalla
 for i in range(20): await process_frame
 var espera := 0
 while pantalla.ocupado and espera < 40:
  await create_timer(.1).timeout
  espera += 1
 var idx: int = pantalla.batalla.turno
 var actor: Dictionary = pantalla.batalla.luchadores[idx]
 var elegido: Dictionary = c.habilidades[actor.habilidad]
 var mp: int = actor.mp
 if elegido.kind == "heal": pantalla.batalla.luchadores[0].hp = maxi(1, pantalla.batalla.luchadores[0].hp - 30)
 pantalla._refrescar()
 verificar(not pantalla.habilidad_btn.disabled, "El botón de habilidad no está disponible")
 await capturar("antes")
 await pulsar(pantalla.habilidad_btn)
 verificar(actor.mp == mp - int(elegido.mp), "El clic no aplicó el coste de la habilidad")
 await create_timer(.6).timeout
 await capturar("habilidad")
 # Comprobación de la selección de aliado a través de los controles de la escena.
 pantalla.secuencia += 1
 pantalla.ocupado = false
 pantalla.batalla.turno = 0
 pantalla.batalla.cola = [1]
 pantalla.batalla.luchadores[0].mp = 55
 pantalla.batalla.luchadores[1].hp = 1
 pantalla.objetivo.select(1)
 pantalla._refrescar()
 verificar(not pantalla.objetivo.disabled and pantalla.objetivo.selected == 1, "El selector de curación no está habilitado")
 await capturar("curar_antes")
 await pulsar(pantalla.habilidad_btn)
 verificar(pantalla.batalla.luchadores[1].hp > 1, "La interfaz no curó al aliado elegido")
 await capturar("curar_despues")
 p.queue_free()
 await process_frame
 DirAccess.remove_absolute("user://prueba_visita_test.json")
 if fallos.is_empty(): print("OK: 96 referencias web, seis clases, maná, curación, aturdimiento y controles.")
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
 quit(0 if fallos.is_empty() else 1)
func pulsar(boton: Button) -> void:
 if DisplayServer.get_name() == "headless": boton.pressed.emit()
 else:
  var punto: Vector2 = root.get_final_transform() * boton.get_global_rect().get_center()
  var mover := InputEventMouseMotion.new()
  mover.position = punto
  mover.global_position = punto
  Input.parse_input_event(mover)
  var abajo := InputEventMouseButton.new()
  abajo.position = punto
  abajo.global_position = punto
  abajo.button_index = MOUSE_BUTTON_LEFT
  abajo.pressed = true
  Input.parse_input_event(abajo)
  var arriba := InputEventMouseButton.new()
  arriba.position = punto
  arriba.global_position = punto
  arriba.button_index = MOUSE_BUTTON_LEFT
  arriba.pressed = false
  Input.parse_input_event(arriba)
 await process_frame
func capturar(nombre: String) -> void:
 var ruta := OS.get_environment("AURELION_HABILIDAD_CAPTURAS")
 if not ruta.is_empty():
  for i in range(3): await process_frame
  await RenderingServer.frame_post_draw
  root.get_texture().get_image().save_png(ruta + "/" + nombre + ".png")
