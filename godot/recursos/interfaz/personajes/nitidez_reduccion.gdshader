shader_type canvas_item;
// Prioriza ligeramente un mip más detallado al reducir ilustraciones 2D.
// El filtrado y los mipmaps siguen gestionados por el CanvasItem y la textura.
varying vec4 color_vertice;
void vertex() {
 color_vertice = COLOR;
}
void fragment() {
 COLOR = color_vertice * texture(TEXTURE, UV, -0.65);
}
