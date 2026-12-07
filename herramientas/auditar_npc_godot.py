"""Inventario y comparación asistida de NPC. No corrige ni certifica sprites.
Originales de design_refs no se versionan: requiere archivos locales y Pillow, OpenCV, numpy.
"""
from pathlib import Path
import ast, csv, re
import cv2
import numpy as np
from PIL import Image, ImageDraw

R = Path(__file__).resolve().parents[1]
P = R/'design_refs/pilot'
D = R/'godot/recursos/sprites'
OUT = R.parent/'trabajo_video13'/'revision_npc_local'
OUT.mkdir(exist_ok=True)
cv2.setNumThreads(2)
sift = cv2.SIFT_create(nfeatures=2000, contrastThreshold=0.02)
matcher = cv2.BFMatcher()

# Interpretar datos literales, no ejecutar los scripts antiguos que escriben en la web.
fuentes = {}
for lote in range(2, 12):
    arbol=ast.parse((R/f'design_refs/preparar_lote_{lote}.py').read_text())
    for n in arbol.body:
        if not isinstance(n, ast.Assign) or not any(isinstance(t,ast.Name) and t.id=='jobs' for t in n.targets): continue
        try: trabajos=ast.literal_eval(n.value)
        except ValueError: continue
        if isinstance(trabajos,dict):
            for identificador, rutas in trabajos.items():
                for pose, ruta in zip(('idle','attack','ko'), rutas): fuentes[f'{identificador}_{pose}'] = P/ruta
        else:
            for identificador,pose,ruta in trabajos: fuentes[f'{identificador}_{pose}'] = P/ruta
for ruta in sorted(P.glob('comp_0[123]_*_raw.png')):
    fuentes[ruta.stem.removesuffix('_raw')] = ruta
lideres={'odalys':'maestra_odalys_guardia_v2','rhogar':'maestro_rhogar_guardia_v6','nerea':'maestra_nerea_guardia_v1'}
for nombre in ['velvet','ambrose','ysolde','durin','maelis','ilyra','susurro','flamel','skadi']:
    lideres[nombre]=('maestra_' if nombre in ('velvet','ysolde','maelis','ilyra','skadi') else 'maestro_')+nombre+'_guardia_v1'
for nombre,ruta in lideres.items(): fuentes[f'npc_{nombre}_idle']=P/(ruta+'.png')

def abrir_blanco(ruta):
    im=Image.open(ruta).convert('RGBA'); f=Image.new('RGBA',im.size,'white');f.alpha_composite(im)
    return np.asarray(f.convert('RGB').resize((512,512),Image.Resampling.LANCZOS))

def buscar(original, imagen):
    g1=cv2.cvtColor(original,cv2.COLOR_RGB2GRAY);g2=cv2.cvtColor(imagen,cv2.COLOR_RGB2GRAY)
    k1,d1=sift.detectAndCompute(g1,None);k2,d2=sift.detectAndCompute(g2,None)
    if d1 is None or d2 is None: return None,0
    pares=matcher.knnMatch(d1,d2,k=2); matches=[a for a,b in pares if a.distance < 0.72*b.distance]
    if len(matches)<4:return None,0
    pts1=np.float32([k1[m.queryIdx].pt for m in matches]);pts2=np.float32([k2[m.trainIdx].pt for m in matches])
    mat, inliers=cv2.estimateAffine2D(pts1,pts2,method=cv2.RANSAC,ransacReprojThreshold=2)
    return mat, int(inliers.sum()) if inliers is not None else 0

files=sorted(D.glob('comp_*_*.webp'))+sorted(D.glob('npc_*_idle.webp'))
filas=[]
for j,actual in enumerate(files):
    nombre=actual.stem
    candidates=[fuentes[nombre]] if nombre in fuentes else []
    if nombre.startswith(('comp_01_', 'comp_02_', 'comp_03_')):
        candidates=sorted(P.glob(nombre+'_*.png'))
    destino=Image.open(actual).convert('RGBA'); rgb=abrir_blanco(actual)
    mejor=None
    for ruta in candidates:
        if not ruta.exists():continue
        orig=abrir_blanco(ruta); mat, aciertos=buscar(orig,rgb)
        if mejor is None or aciertos>mejor[0]: mejor=(aciertos,mat,orig,ruta)
    if mejor is None or mejor[1] is None:
        filas.append((nombre,'SIN ALINEAR',str(fuentes.get(nombre,'')),0,0,0));continue
    aciertos,mat,orig,ruta=mejor
    confiable = aciertos >= 25
    alineada = cv2.warpAffine(orig,mat,(512,512),flags=cv2.INTER_LINEAR,borderValue=(255,255,255)) if confiable else orig
    al=np.asarray(destino)[:,:,3]
    # Pérdida potencial de trazo oscuro. No diagnostica blancos interiores ni fondo encerrado.
    oscuro=alineada.min(axis=2)<130
    oscuro=cv2.erode(oscuro.astype('uint8'),np.ones((3,3),np.uint8))>0
    perdido=oscuro&(al<50)
    npix=int(perdido.sum()) if confiable else -1
    # Marcar huecos potenciales del interior, incluso blancos; también marca blancos
    # encerrados que realmente son fondo. Una persona debe decidir cada caso.
    blanco=(alineada.min(axis=2)>244).astype('uint8')
    n, etiquetas = cv2.connectedComponents(blanco, 8)
    bordes=np.unique(np.concatenate([etiquetas[0,:], etiquetas[-1,:], etiquetas[:,0], etiquetas[:,-1]]))
    exterior=np.isin(etiquetas, bordes[bordes != 0])
    figura=cv2.erode((~exterior).astype('uint8'),np.ones((3,3),np.uint8))>0
    posible=(figura & (al<64)).astype('uint8')
    n, comp, stats, _=cv2.connectedComponentsWithStats(posible,8)
    sospechoso=np.zeros_like(posible)
    for indice in range(1,n):
        if stats[indice,cv2.CC_STAT_AREA]>=12: sospechoso[comp==indice]=1
    huecos=int(sospechoso.sum()) if confiable else -1
    bg=Image.new('RGBA',(512,512),(47,61,72,255));bg.alpha_composite(destino)
    panel=Image.new('RGB',(1024,550),(25,29,39)); panel.paste(Image.fromarray(alineada),(0,38));panel.paste(bg.convert('RGB'),(512,38))
    draw=ImageDraw.Draw(panel);draw.text((8,8),nombre+' | original alineado',fill='white');draw.text((522,8),f'Godot | trazos oscuros sospechosos: {npix}',fill='white')
    panel.save(OUT/(nombre+'.jpg'),quality=92)
    aviso=np.asarray(bg.convert('RGB')).copy()
    aviso[sospechoso>0]=[255,40,170]
    Image.fromarray(aviso).save(OUT/(nombre+'_posibles.png'))
    filas.append((nombre,'REVISIÓN VISUAL PENDIENTE' if confiable else 'ALINEACIÓN INCIERTA: COMPARAR MANUALMENTE',ruta.name,aciertos,npix,huecos))
    if j%10==0: print(j,nombre,aciertos,npix,flush=True)
with (OUT/'inventario.csv').open('w',newline='',encoding='utf-8') as f:
    w=csv.writer(f);w.writerow(['sprite','estado','original_candidato','puntos_alineados','pixeles_oscuros_sospechosos','huecos_posibles_no_diagnostico']);w.writerows(filas)
print('Total:',len(files),'sin alinear:',sum(x[1]=='SIN ALINEAR' for x in filas))
