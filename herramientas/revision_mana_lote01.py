"""Ajuste local de zonas de fondo identificadas al inspeccionar originales.
No modifica diseños ni originales. Los identificadores corresponden al etiquetado
8-conexo del archivo original, con el umbral indicado abajo.
"""
from pathlib import Path
from PIL import Image
import numpy as np, cv2
R=Path(__file__).resolve().parent.parent
originales=R/'respaldo/formas-mana-originales'
candidatos=R/'trabajo/recortes-mana/pendientes'
destino=R/'trabajo/recortes-mana/lote-01';destino.mkdir(parents=True,exist_ok=True)
# Identificadas visualmente como huecos; no se seleccionan las zonas blancas de armaduras ni la magia.
componentes={
'liam_guardia':[254], 'liam_ataque':[332],
'kaelen_guardia':[69,102,155], 'kaelen_ataque':[59,126,143,164],
'dante_guardia':[2,13,14,16,17], 'dante_ataque':[2,3,12,21],
'sora_guardia':[6,40,42,140], 'sora_ataque':[11,49,52,228,351],
'aiden_guardia':[9,29,33,41,53,56,71,85,88], 'aiden_ataque':[8,19,20,27,33,59,62,77,93],
}
for nombre,ids in componentes.items():
 rgb=np.array(Image.open(originales/(nombre+'.png')).convert('RGB'));a=np.array(Image.open(candidatos/(nombre+'.png')).convert('RGBA'));lo=rgb.min(2);hi=rgb.max(2);diff=hi.astype(int)-lo.astype(int)
 estricta=((lo>=230)&(diff<=25)).astype('uint8');n,labels,stats,_=cv2.connectedComponentsWithStats(estricta,8)
 seleccion=np.zeros(lo.shape,np.uint8)
 for i in ids:
  if i>=n:raise ValueError(f'{nombre}: componente inexistente {i}')
  x,y,w,h,area=stats[i]
  if x==0 or y==0 or x+w>=lo.shape[1] or y+h>=lo.shape[0]:raise ValueError(f'{nombre}: componente exterior {i}')
  seleccion|=(labels==i).astype('uint8')
 # Transición suave solo dentro de los huecos identificados y sus bordes muy cercanos.
 borde=cv2.dilate(seleccion,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
 zona=(borde>0)&(lo>=190)&(hi>=230)&(diff<=80)
 alfa=np.clip((255-lo.astype(float))/150,0,1);aa=(alfa*255).astype(np.uint8);aa[(zona)&(lo>=252)]=0
 a[zona,3]=aa[zona]
 ix=zona&(aa>0);al=aa.astype(float)/255;col=rgb.astype(float);col[ix]=np.clip((col[ix]-255*(1-al[ix,None]))/al[ix,None],0,255);a[ix,:3]=col[ix].astype('uint8');a[a[:,:,3]<5,3]=0; a[:4,:,3]=0; a[-4:,:,3]=0; a[:,:4,3]=0; a[:,-4:,3]=0; a[a[:,:,3]==0,:3]=0
 Image.fromarray(a).save(destino/(nombre+'.png'),optimize=True)
 print(nombre,'huecos seleccionados',len(ids))
