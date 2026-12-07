extends SceneTree
var fallos: Array[String] = []
var comparaciones := 0
func _initialize() -> void:
 call_deferred("_probar")
func verificar(ok: bool, texto: String) -> void:
 comparaciones += 1
 if not ok: fallos.append(texto)
func _probar() -> void:
 var ref = JSON.parse_string(FileAccess.get_file_as_string("res://pruebas/referencias_economia.json"))
 var catalogo = root.get_node("Catalogo")
 for c in ref.casos:
  var compra := EconomiaAurelion.modificador_precio(c.estabilidad,c.mercado,c.fama,c.guerra,c.gremios,true)
  var venta := EconomiaAurelion.modificador_precio(c.estabilidad,c.mercado,c.fama,c.guerra,c.gremios,false)
  var contexto: String = str(c.gremios) + " / estabilidad " + str(c.estabilidad)
  verificar(absf(compra-float(c.compra)) < 0.000001, "Compra: " + contexto)
  verificar(absf(venta-float(c.venta)) < 0.000001, "Venta: " + contexto)
  for o in c.objetos:
   var objeto: Dictionary = catalogo.objetos[o.id]
   verificar(EconomiaAurelion.precio_objeto(objeto,compra,c.gremios) == int(o.precio), "Precio objeto " + o.id + contexto)
   verificar(EconomiaAurelion.objeto_en_tienda(objeto,0) == o.disponible, "Disponibilidad " + o.id + contexto)
  for e in c.equipos:
   verificar(EconomiaAurelion.precio_equipo(catalogo.equipo[e.id],compra,c.gremios) == int(e.precio), "Equipo " + e.id + contexto)
  verificar(EconomiaAurelion.precio_venta_materiales(int(c.valorMateriales),venta) == int(c.precioVenta), "Venta materiales " + contexto)
 for d in ref.dinero:
  verificar(EconomiaAurelion.dinero(int(d.n)) == d.texto, "Formato de moneda " + str(d.n))
 verificar(EconomiaAurelion.MONEDAS_INICIALES == 750, "Monedas iniciales")
 verificar(EconomiaAurelion.INVENTARIO_INICIAL == {"pot_s":5,"eth_s":2,"torch":2,"ration":2}, "Inventario inicial")
 if fallos.is_empty(): print("OK: %d comparaciones de economía con el código web en %d escenarios." % [comparaciones,ref.casos.size()])
 else:
  for f in fallos: printerr("FALLO: ",f)
 quit(0 if fallos.is_empty() else 1)
