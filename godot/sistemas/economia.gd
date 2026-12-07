class_name EconomiaAurelion
extends RefCounted

# Fórmulas portadas de state.ts y TabsCity.tsx. El sistema económico global,
# algunos suministros están conectados; el mundo económico dinámico y el equipo siguen pendientes.
const MONEDAS_INICIALES := 750
const INVENTARIO_INICIAL := {"pot_s": 5, "eth_s": 2, "torch": 2, "ration": 2}

static func modificador_precio(estabilidad: float, mercado: float, fama: float, guerra: bool, gremios: Array, compra: bool = true) -> float:
 var m := 1.0
 if guerra: m += 0.25
 m += (55.0 - estabilidad) / 220.0
 m *= mercado
 m -= fama * 0.0008
 if compra:
  if "comerciantes" in gremios: m *= 0.9
  if "ladrones" in gremios: m *= 0.95
 elif "comerciantes" in gremios:
  m *= 1.1
 return clampf(m, 0.6, 2.2)

static func objeto_en_tienda(objeto: Dictionary, tier: int) -> bool:
 var precio := float(objeto.price)
 return precio <= 600 * pow(2.2, tier) or precio < 300

static func precio_objeto(objeto: Dictionary, modificador: float, gremios: Array) -> int:
 var descuento := 0.8 if "alquimistas" in gremios and (objeto.has("heal") or objeto.has("mp")) else 1.0
 return int(floor(float(objeto.price) * modificador * descuento + 0.5))

static func precio_equipo(equipo: Dictionary, modificador: float, gremios: Array) -> int:
 var descuento := 0.85 if "artesanos" in gremios else 1.0
 return int(floor(float(equipo.price) * modificador * descuento + 0.5))

static func precio_venta_materiales(valor_base: int, modificador_venta: float) -> int:
 return int(floor(valor_base * modificador_venta * 0.6 + 0.5))

static func dinero(cantidad: int) -> String:
 var c := maxi(0, cantidad)
 var platino := int(c / 1000000.0); c -= platino * 1000000
 var oro := int(c / 10000.0); c -= oro * 10000
 var plata := int(c / 100.0); c -= plata * 100
 var partes: Array[String] = []
 if platino: partes.append("%d Pt" % platino)
 if oro: partes.append("%d Au" % oro)
 if plata: partes.append("%d Ag" % plata)
 if c or partes.is_empty(): partes.append("%d Cu" % c)
 return " ".join(partes.slice(0, 3))
