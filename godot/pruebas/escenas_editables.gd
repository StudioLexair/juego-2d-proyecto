extends SceneTree
var fallos: Array[String] = []
func _initialize() -> void:
 call_deferred("comprobar")
func comprobar() -> void:
 var pruebas = {"carga": 8, "principal": 8, "menu": 10, "prologo": 10, "seleccion": 45, "llegada": 15, "ciudad": 25, "escuadron": 20, "gremio": 17, "mercado": 20, "armeria": 25, "mochila": 25, "entrenamiento": 25, "tablon": 20, "ascenso": 15, "archivo": 20, "encuentro": 25}
 for nombre in pruebas:
  var recurso = load("res://escenas/%s.tscn" % nombre)
  if recurso == null:
   fallos.append("No se pudo cargar " + nombre)
   continue
  # La instancia se inspecciona antes de entrar en el árbol: _ready aún no se ejecutó.
  var raiz = recurso.instantiate()
  var total := contar(raiz) - 1
  if total < pruebas[nombre]: fallos.append("%s tiene solo %d hijos serializados" % [nombre, total])
  if nombre == "seleccion":
   for i in range(13):
    if not raiz.has_node("Escenario/Heroe%02d" % (i + 1)): fallos.append("Falta héroe serializado %d" % i)
   for nombre_boton in ["Anterior", "Siguiente"]:
    if not raiz.has_node("Escenario/" + nombre_boton): fallos.append("Falta flecha serializada " + nombre_boton)
  if nombre == "principal" and (not raiz.has_node("Llegada/Tarjeta/VBoxContainer/Nombre") or not raiz.has_node("Ciudad/Escenario") or not raiz.has_node("Mercado/Panel/VBox/Cuerpo/Lista/PocionMenor")):
   fallos.append("Las escenas hijas no están serializadas en Principal")
  print("%s: %d nodos hijos serializados" % [nombre, total])
  raiz.free()
 for archivo in ["carga", "menu", "prologo", "seleccion", "llegada", "ciudad", "escuadron", "gremio", "mercado", "armeria", "mochila", "entrenamiento", "tablon", "ascenso", "archivo"]:
  revisar_codigo("res://pantallas/%s.gd" % archivo)
 revisar_codigo("res://sistemas/principal.gd")
 if fallos.is_empty(): print("OK: jerarquías existentes antes de ejecutar y sin creación de nodos en scripts de pantallas.")
 else:
  for fallo in fallos: printerr("FALLO: ", fallo)
 quit(0 if fallos.is_empty() else 1)
func contar(nodo: Node) -> int:
 var total := 1
 for hijo in nodo.get_children(): total += contar(hijo)
 return total
func revisar_codigo(archivo: String) -> void:
 var codigo := FileAccess.get_file_as_string(archivo)
 for prohibido in [".new()", ".add_child(", "add_child(", ".instantiate("]:
  if codigo.contains(prohibido): fallos.append("%s contiene %s" % [archivo, prohibido])
