class_name EstiloAurelion
extends RefCounted

static func caja(color: Color, borde: Color) -> StyleBoxFlat:
 var box := StyleBoxFlat.new()
 box.bg_color = color
 box.border_color = borde
 box.set_border_width_all(1)
 box.set_corner_radius_all(10)
 box.content_margin_left = 16
 box.content_margin_right = 16
 box.content_margin_top = 12
 box.content_margin_bottom = 12
 return box

