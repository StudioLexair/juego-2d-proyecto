"""Prepara miniaturas nítidas sin modificar los sprites originales.
Ejecutar desde la raíz del repositorio con Pillow instalado.
"""
from pathlib import Path
from PIL import Image
import json

proyecto = Path('godot')
destino = proyecto / 'recursos' / 'retratos'
destino.mkdir(parents=True, exist_ok=True)
heroes = json.loads((proyecto / 'datos' / 'heroes.json').read_text(encoding='utf-8'))
personajes = [p for heroe in heroes for p in [heroe, *heroe['companions']]]
for heroe in personajes:
    original = Image.open(proyecto / 'recursos' / 'sprites' / f'{heroe["id"]}_idle.webp').convert('RGBA')
    limites = original.getchannel('A').point(lambda alpha: 255 if alpha > 5 else 0).getbbox()
    if not limites:
        raise ValueError(f'Sprite vacío: {heroe["id"]}')
    personaje = original.crop(limites)
    personaje.thumbnail((234, 282), Image.Resampling.LANCZOS)
    cuadro = Image.new('RGBA', (240, 288), (0, 0, 0, 0))
    cuadro.alpha_composite(personaje, ((240 - personaje.width) // 2, 288 - personaje.height - 3))
    cuadro.save(destino / f'{heroe["id"]}.webp', 'WEBP', lossless=True)
