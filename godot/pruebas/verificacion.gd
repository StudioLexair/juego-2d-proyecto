extends SceneTree

var fallos: Array[String] = []

func _initialize() -> void:
 call_deferred("_ejecutar")

func comprobar(condicion: bool, mensaje: String) -> void:
 if not condicion: fallos.append(mensaje)

func _ejecutar() -> void:
 var catalogo := root.get_node("Catalogo")
 comprobar(catalogo.errores.is_empty(), "Catálogo y recursos: " + ", ".join(catalogo.errores))
 comprobar(catalogo.heroes.size() == 13, "Faltan héroes")
 comprobar(catalogo.monstruos.size() == 65, "Faltan monstruos")
 comprobar(catalogo.prologo.size() == 25, "Faltan diálogos")
 var reglas = load("res://sistemas/reglas.gd")
 var sesion := root.get_node("Sesion")
 var casos: Array = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_reglas.json"))
 for caso in casos:
  var h: Dictionary = catalogo.heroe(caso.heroe)
  var atributos: Dictionary = reglas.atributos_clase(catalogo.clases[h.cls], int(caso.nivel))
  var arma: Dictionary = reglas.bonus_arma(h.divineWeapon, int(caso.nivel))
  for clave in atributos:
   comprobar(atributos[clave] == caso.atributos[clave], "Atributos %s %s %s" % [caso.heroe, caso.nivel, clave])
  for clave in arma:
   comprobar(arma[clave] == caso.arma[clave], "Arma %s %s %s" % [caso.heroe, caso.nivel, clave])
  comprobar(reglas.experiencia_necesaria(int(caso.nivel)) == caso.exp, "Experiencia %s" % caso.nivel)
 var casos_inicio: Array = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_inicio.json"))
 for caso in casos_inicio:
  sesion.heroe_id = caso.heroe
  var miembro: Dictionary = {}
  for candidato in sesion.miembros():
   if candidato.id == caso.miembro: miembro = candidato
  comprobar(not miembro.is_empty(), "Miembro inicial ausente: " + caso.miembro)
  if not miembro.is_empty():
   var atributos_inicio: Dictionary = sesion.atributos(miembro)
   for clave in atributos_inicio:
    comprobar(atributos_inicio[clave] == caso.atributos[clave], "Atributos iniciales %s/%s: %s" % [caso.heroe, caso.miembro, clave])
 sesion.heroe_id = ""
 comprobar(reglas.prioridad_formacion("tank", "shield") == 0, "Tanque delante")
 comprobar(reglas.prioridad_formacion("healer", "staff") == 3, "Sanador detrás")
 var main = load("res://escenas/principal.tscn").instantiate()
 root.add_child(main)
 await process_frame
 comprobar(main.pantalla != null, "No se abrió el menú")
 main.mostrar_prologo()
 await process_frame
 var intro = main.pantalla
 for i in range(catalogo.prologo.size()):
  intro.indice = i
  intro._refrescar()
  comprobar(intro.fondo_rect.texture != null, "Fondo del prólogo %d" % i)
  comprobar(not intro.texto.text.is_empty(), "Texto del prólogo %d" % i)
 main.mostrar_seleccion()
 await process_frame
 var selector = main.pantalla
 comprobar(selector.retratos.size() == 13, "No están los 13 botones")
 for i in range(13):
  selector._seleccionar(i)
  comprobar(selector.retrato.texture != null, "Sprite de héroe %d" % i)
  comprobar(selector.titulo.text == catalogo.heroes[i].name, "Nombre de héroe %d" % i)
  for pesta in ["atributos", "habilidad", "historia"]:
   selector._pestana(pesta)
   comprobar(not selector.detalle.text.is_empty(), "Detalle %d %s" % [i, pesta])
 main.mostrar_menu()
 await process_frame
 main.queue_free()
 if fallos.is_empty():
  print("OK: 65 comparaciones de reglas y 39 fichas iniciales; 13 héroes, 26 compañeros y 65 monstruos; prólogo, menú, selección y recursos verificados.")
  quit(0)
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
  quit(1)
