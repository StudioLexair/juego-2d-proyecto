class_name EstiloAurelion
extends RefCounted

static func fondo(parent: Control, path: String, sombra := 0.56) -> void:
 var imagen := TextureRect.new()
 imagen.texture = load(path)
 imagen.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 imagen.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
 imagen.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
 imagen.mouse_filter = Control.MOUSE_FILTER_IGNORE
 parent.add_child(imagen)
 var velo := ColorRect.new()
 velo.color = Color(0.02, 0.035, 0.08, sombra)
 velo.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
 velo.mouse_filter = Control.MOUSE_FILTER_IGNORE
 parent.add_child(velo)

static func texto(t: String, size: int, color := Color("f6eedc"), centered := false) -> Label:
 var l := Label.new()
 l.text = t
 l.add_theme_font_size_override("font_size", size)
 l.add_theme_color_override("font_color", color)
 l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
 if centered: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
 return l

static func boton(t: String, minsize := Vector2(180, 46)) -> Button:
 var b := Button.new()
 b.text = t
 b.custom_minimum_size = minsize
 b.add_theme_font_size_override("font_size", 17)
 b.add_theme_color_override("font_color", Color("fff2d4"))
 b.add_theme_stylebox_override("normal", caja(Color("132139"), Color("a98b54")))
 b.add_theme_stylebox_override("hover", caja(Color("243b55"), Color("f4d895")))
 b.add_theme_stylebox_override("pressed", caja(Color("34465d"), Color("f4d895")))
 b.add_theme_stylebox_override("focus", caja(Color("293747"), Color("f5d38b")))
 return b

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

static func imagen(path: String, tamano: Vector2) -> TextureRect:
 var image := TextureRect.new()
 image.texture = load(path)
 image.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
 image.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
 image.texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
 image.custom_minimum_size = tamano
 return image
