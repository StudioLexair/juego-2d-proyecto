"""Trabajo provisional: restaura poses concretas usando sus originales.
No modifica el proyecto web ni afirma revisar los demás NPC.
Requiere Pillow, numpy, scipy y los originales de design_refs/pilot/.
"""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage

RAIZ = Path(__file__).resolve().parents[1]
fuentes = {
    'comp_04_astrid_idle': 'comp_04_astrid_idle_cuerda.png',
    'comp_13_thalor_idle': 'comp_13_thalor_idle_raw.png',
    'comp_15_roland_idle': 'comp_15_roland_idle_raw.png',
    'comp_16_theo_idle': 'comp_16_theo_idle_raw.png',
    'comp_23_fiora_idle': 'comp_23_fiora_idle_raw.png',
    'comp_24_puck_idle': 'comp_24_puck_idle_raw.png',
    'comp_25_seraph_idle': 'comp_25_seraph_idle_v2.png',
    'comp_04_astrid_attack': 'comp_04_astrid_attack_v3.png',
    'comp_16_theo_attack': 'comp_16_theo_attack_fixed.png',
    'comp_05_darian_attack': 'comp_05_darian_attack_raw.png',
    'comp_13_thalor_attack': 'comp_13_thalor_attack_raw.png',
    'comp_15_roland_attack': 'comp_15_roland_attack_raw.png',
    'comp_23_fiora_attack': 'comp_23_fiora_attack_raw.png',
    'comp_04_astrid_ko': 'comp_04_astrid_ko_raw.png',
    'comp_05_darian_ko': 'comp_05_darian_ko_raw.png',
    'comp_14_liriel_ko': 'comp_14_liriel_ko_raw.png',
    'comp_15_roland_ko': 'comp_15_roland_ko_raw.png',
    'comp_16_theo_ko': 'comp_16_theo_ko_v2.png',
    'comp_22_marina_ko': 'comp_22_marina_ko_raw.png',
    'comp_07_rhea_ko': 'comp_07_rhea_ko_raw.png',
    'comp_23_fiora_ko': 'comp_23_fiora_ko_v3.png',
    'comp_11_garran_ko': 'comp_11_garran_ko_v7.png',
    'comp_17_garrick_ko': 'comp_17_garrick_ko_v2.png',
    'comp_19_rashid_ko': 'comp_19_rashid_ko_v4.png',
    'comp_21_neron_ko': 'comp_21_neron_ko_raw.png',
    'comp_24_puck_ko': 'comp_24_puck_ko_raw.png',
    'comp_25_seraph_ko': 'comp_25_seraph_ko_v2.png',
    'comp_05_darian_idle': 'comp_05_darian_idle_raw.png',
    'comp_08_mina_idle': 'comp_08_mina_idle_raw.png',
    'comp_09_orin_idle': 'comp_09_orin_idle_raw.png',
    'comp_09_orin_attack': 'comp_09_orin_attack_raw.png',
    'comp_14_liriel_idle': 'comp_14_liriel_idle_raw.png',
    'comp_14_liriel_attack': 'comp_14_liriel_attack_v2.png',
    'comp_17_garrick_idle': 'comp_17_garrick_idle_raw.png',
    'comp_17_garrick_attack': 'comp_17_garrick_attack_raw.png',
    'comp_19_rashid_idle': 'comp_19_rashid_idle_raw.png',
    'comp_19_rashid_attack': 'comp_19_rashid_attack_raw.png',
    'comp_21_neron_idle': 'comp_21_neron_idle_v3.png',
    'comp_21_neron_attack': 'comp_21_neron_attack_v3.png',
    'comp_22_marina_attack': 'comp_22_marina_attack_raw.png',
    'comp_22_marina_idle': 'comp_22_marina_idle_raw.png',
    'comp_18_sela_idle': 'comp_18_sela_idle_raw.png',
}
SEMILLAS_FONDO = {'comp_08_mina_idle': [(409, 552)], 'comp_09_orin_attack': [(679, 587)], 'comp_14_liriel_idle': [(656, 643), (273, 427)], 'comp_14_liriel_attack': [(274, 427)], 'comp_17_garrick_idle': [(401, 678), (635, 601)], 'comp_17_garrick_attack': [(394, 613), (397, 819)], 'comp_19_rashid_idle': [(654, 602)], 'comp_21_neron_idle': [(663, 607)], 'comp_22_marina_attack': [(873, 766), (288, 430)], 'comp_18_sela_idle': [(659, 628), (606, 821), (783, 257), (724, 242), (412, 574)]}
for nombre, fuente in fuentes.items():
    original = RAIZ / 'design_refs' / 'pilot' / fuente
    rgb = np.asarray(Image.open(original).convert('RGB'))
    claro = rgb.min(axis=2) > 246
    componentes, _ = ndimage.label(claro, structure=np.ones((3, 3)))
    quitar = {int(componentes[0, 0])}
    for x, y in SEMILLAS_FONDO.get(nombre, []):
        semilla = int(componentes[y, x])
        if semilla == 0:
            raise ValueError(f'Semilla no blanca: {nombre} {x} {y}')
        quitar.add(semilla)
    if nombre in ('comp_04_astrid_idle', 'comp_16_theo_idle'):
        # Fondo cerrado por la cuerda, separado de la ropa blanca y de la cuerda oscura.
        quitar.update((int(componentes[400, 750]), int(componentes[700, 690]), int(componentes[590, 415])))
    if nombre in ('comp_04_astrid_attack', 'comp_16_theo_attack'):
        quitar.update((int(componentes[400, 750]), int(componentes[700, 690])))
    if nombre == 'comp_04_astrid_attack':
        quitar.add(int(componentes[761, 486]))  # fondo entre las piernas
    if nombre in ('comp_23_fiora_idle', 'comp_23_fiora_attack'):
        # Fondo entre mechones y entre coleta y escudo; conservar el lazo.
        semillas = [(332,320), (448,388)]
        if nombre == 'comp_23_fiora_idle': semillas.append((463,387))
        for x,y in semillas:
            semilla = int(componentes[y,x])
            if semilla == 0: raise ValueError('Semilla de Fiora inválida')
            quitar.add(semilla)
    if nombre == 'comp_07_rhea_ko':
        for x,y in [(247,699), (166,546)]:
            semilla = int(componentes[y,x])
            if semilla == 0: raise ValueError('Semilla de Rhea KO inválida')
            quitar.add(semilla)
    if nombre == 'comp_22_marina_idle':
        for x,y in [(780,192),(605,819),(654,597),(286,430),(629,430),(263,551),(674,605)]:
            semilla = int(componentes[y,x])
            if semilla == 0: raise ValueError('Semilla de Marina guardia inválida')
            quitar.add(semilla)
    if nombre == 'comp_11_garran_ko':
        quitar.update((int(componentes[546,440]), int(componentes[687,865])))  # huecos del timón y empuñadura
    if nombre == 'comp_17_garrick_ko':
        quitar.add(int(componentes[565,689]))  # fondo entre escudo y cuerpo
    if nombre == 'comp_22_marina_ko':
        for x, y in [(107,744), (403,283), (383,682), (482,697)]:
            semilla = int(componentes[y,x])
            if semilla == 0: raise ValueError('Semilla de Marina inválida')
            quitar.add(semilla)
    if nombre == 'comp_04_astrid_ko':
        quitar.add(int(componentes[645, 654]))  # hueco del arco
    if nombre == 'comp_16_theo_ko':
        quitar.add(int(componentes[764, 729]))
    if nombre == 'comp_14_liriel_ko':
        quitar.add(int(componentes[622, 438]))  # hueco entre mechones
    if nombre == 'comp_05_darian_attack':
        quitar.add(int(componentes[600, 550]))  # hueco entre brazo y escudo
    if nombre == 'comp_13_thalor_idle':
        quitar.add(int(componentes[660, 375]))  # hueco de fondo entre mano y capa
    if nombre == 'comp_25_seraph_idle':
        # Fondo cerrado entre el brazo derecho y el torso, no la hoja ni la armadura.
        quitar.add(int(componentes[600, 650]))
    fondo = np.isin(componentes, tuple(quitar))
    borde = ndimage.binary_dilation(fondo, iterations=2) & ~fondo
    alfa = np.full(claro.shape, 255, dtype=np.uint8)
    alfa[fondo] = 0
    suave = borde & (rgb.min(axis=2) > 220)
    alfa[suave] = np.clip((255 - rgb.min(axis=2)[suave]) * 255 / 35, 0, 255).astype(np.uint8)
    color = rgb.copy()
    # Reducir halos blancos de antialiasing exterior: separar el blanco de fondo
    # solo en el borde externo, sin tratar blancos encerrados dentro del diseño.
    aa = alfa.astype('float32') / 255.0
    seleccionar = suave & (aa > 0)
    color_float = rgb.astype('float32')
    color_float[seleccionar] = np.clip((color_float[seleccionar] - 255 * (1 - aa[seleccionar, None])) / aa[seleccionar, None], 0, 255)
    color = color_float.astype('uint8')
    if nombre == 'comp_07_rhea_ko':
        # En los dos huecos del farol, el original contiene fondo blanco y un
        # suave reflejo cálido. Separar el blanco y preservar ese reflejo como
        # transparencia coloreada; no se alteran ni gema ni contornos.
        luz = (rgb[:,:,0] > 220) & (rgb[:,:,1] > 190) & (rgb[:,:,2] > 175)
        componentes_luz, _ = ndimage.label(luz, structure=np.ones((3,3)))
        huecos_luz = np.isin(componentes_luz, [componentes_luz[699,247], componentes_luz[769,217]])
        intensidad = (255 - rgb.min(axis=2)).astype('float32')
        alfa[huecos_luz] = intensidad[huecos_luz].astype('uint8')
        aplicar = huecos_luz & (intensidad > 0)
        factor = intensidad[aplicar, None] / 255.0
        color[aplicar] = np.clip((rgb.astype('float32')[aplicar] - 255 * (1-factor)) / factor, 0, 255).astype('uint8')
    if nombre in ('comp_04_astrid_idle', 'comp_16_theo_idle', 'comp_04_astrid_attack', 'comp_16_theo_attack'):
        # Convertir el trazo gris antialiasado original en un trazo oscuro semitransparente.
        # Solo se procesa la banda de la cuerda y se deja intacta la manga que pasa por delante.
        yy, xx = np.indices(claro.shape)
        linea_x = 773.4 - 0.1675 * yy if nombre == 'comp_04_astrid_attack' else 771.3 - 0.155 * yy
        cuerda = (np.abs(xx - linea_x) < 4) & (((yy >= 240) & (yy < 500)) | ((yy > 575) & (yy <= 820)))
        tono = rgb.mean(axis=2)
        cuerda &= tono > 50
        alfa[cuerda] = np.clip(255 - tono[cuerda], 0, 255).astype(np.uint8)
        color[cuerda] = 0
    if nombre in ('comp_04_astrid_ko', 'comp_16_theo_ko'):
        yy, xx = np.indices(claro.shape)
        linea_y = 678.8 - 0.07 * xx if nombre == 'comp_04_astrid_ko' else 720.1 + 0.034 * xx
        minimo, maximo = (640, 1160) if nombre == 'comp_04_astrid_ko' else (210, 820)
        cuerda = (np.abs(yy - linea_y) < 5) & (xx >= minimo) & (xx <= maximo)
        tono = rgb.mean(axis=2)
        cuerda &= tono > 50
        alfa[cuerda] = np.clip(255 - tono[cuerda], 0, 255).astype(np.uint8)
        color[cuerda] = 0
    recorte = Image.fromarray(np.dstack((color, alfa)))
    limites = recorte.getchannel('A').point(lambda v: 255 if v > 5 else 0).getbbox()
    if not limites:
        raise ValueError('Sprite vacío: ' + nombre)
    recorte = recorte.crop(limites)
    recorte.thumbnail((468, 320) if nombre.endswith('_ko') else (468, 464), Image.Resampling.LANCZOS)
    salida = Image.new('RGBA', (512, 512), (0, 0, 0, 0))
    salida.alpha_composite(recorte, ((512 - recorte.width) // 2, 494 - recorte.height))
    salida.save(RAIZ / 'godot' / 'recursos' / 'sprites' / (nombre + '.webp'), 'WEBP', lossless=True)

# El remolino de Soren ya tenía recorte de brillo; retirar solo tres manchas
# blancas de fondo encerradas y mantener el resplandor cian existente.
import cv2
original_soren = RAIZ / 'src/assets/sprites/comp_03_soren_attack.webp'
soren = np.array(Image.open(original_soren).convert('RGBA'))
blanco = ((soren[:, :, :3].min(axis=2) > 235) & (soren[:, :, 3] > 20)).astype('uint8')
_, etiquetas = cv2.connectedComponents(blanco, 8)
manchas = [int(etiquetas[y, x]) for x, y in [(413,230),(412,182),(447,278)]]
if 0 in manchas: raise ValueError('No se encontraron las manchas de fondo de Soren')
quitar = np.isin(etiquetas, manchas)
soren[quitar, 3] = 0
Image.fromarray(soren).save(RAIZ/'godot/recursos/sprites/comp_03_soren_attack.webp', 'WEBP', lossless=True)

# Los recortes antiguos de Nadia perdieron parte blanca de un ojo en cada pose.
# Reponer únicamente el interior del ojo con el original alineado; se conserva
# todo el recorte anterior (en particular los huecos del complicado astrolabio).
for nombre, referencia, caja in [
    ('comp_20_nadia_idle', 'comp_20_nadia_idle_v2.png', (254, 151, 267, 164)),
    ('comp_20_nadia_attack', 'comp_20_nadia_attack_raw.png', (194, 153, 206, 166)),
]:
    fuente = np.asarray(Image.open(RAIZ/'design_refs/pilot'/referencia).convert('RGB').resize((512,512), Image.Resampling.LANCZOS))
    ruta = RAIZ/'src/assets/sprites'/(nombre+'.webp')
    destino = np.array(Image.open(ruta).convert('RGBA'))
    fondo_blanco = np.full((512,512,3),255,np.uint8)
    a = destino[:,:,3:4].astype('float32')/255
    sobre_blanco = (destino[:,:,:3]*a + fondo_blanco*(1-a)).astype('uint8')
    detector = cv2.SIFT_create(nfeatures=2000, contrastThreshold=0.02)
    k1,d1 = detector.detectAndCompute(cv2.cvtColor(fuente,cv2.COLOR_RGB2GRAY),None)
    k2,d2 = detector.detectAndCompute(cv2.cvtColor(sobre_blanco,cv2.COLOR_RGB2GRAY),None)
    pares = cv2.BFMatcher().knnMatch(d1,d2,k=2)
    matches = [m for m,n in pares if m.distance < 0.72*n.distance]
    puntos1 = np.float32([k1[m.queryIdx].pt for m in matches])
    puntos2 = np.float32([k2[m.trainIdx].pt for m in matches])
    mat, usados = cv2.estimateAffine2D(puntos1,puntos2,method=cv2.RANSAC,ransacReprojThreshold=2)
    if mat is None or int(usados.sum()) < 100: raise ValueError('Alineación insuficiente: '+nombre)
    original_alineado = cv2.warpAffine(fuente,mat,(512,512),flags=cv2.INTER_LINEAR,borderValue=(255,255,255))
    x1,y1,x2,y2 = caja
    area = np.zeros((512,512),bool); area[y1:y2,x1:x2] = True
    reponer = area & (destino[:,:,3] < 240) & (original_alineado.min(axis=2) > 190)
    if reponer.sum() < 10: raise ValueError('No se encontró el ojo perdido: '+nombre)
    destino[reponer,:3] = original_alineado[reponer]
    destino[reponer,3] = 255
    Image.fromarray(destino).save(RAIZ/'godot/recursos/sprites'/(nombre+'.webp'),'WEBP',lossless=True)
