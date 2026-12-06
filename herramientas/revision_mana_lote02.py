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
destino=R/'trabajo/recortes-mana/lote-02';destino.mkdir(parents=True,exist_ok=True)
# Identificadas visualmente como huecos; no se seleccionan las zonas blancas de armaduras ni la magia.
componentes={
 'noel_guardia':[85,186,192,328,366,391,687,698,741,927,945,978,980,988,990,991],
 'noel_ataque':[63,171,172,298,342,350,353,424,651,689,664,842,850,917,918,955,958,973,1002],
 'aria_guardia':[], 'aria_ataque':[],
 'yuki_guardia':[129,282,452,541,782], 'yuki_ataque':[185,413,519,578,809],
 'elena_guardia':[16,29,31,48,124,252,286,291,336,349,368,376,380,432],
 'elena_ataque':[23,34,68,188,232,348,419,422,427,482],
 'chloe_guardia':[98,191,344,502,538,540,590,776,793,821,922,1065,1179],
 'chloe_ataque':[84,179,328,495,513,555,798,808,825,837,1067,1159]
}
# Huecos transparentes entre eslabones, etiquetados con umbral más estricto.
cadenas={
 'chloe_guardia':[517,526,542,562,565,618,627,639,650,672,679,686,691,736,751,765,769,770,775,458,513,561,606,632,661],
 'chloe_ataque':[519,551,577,579,614,622,636,651,675,682,684,697,704,766,793,800,806,813,437,515,569,575,586,611,627,643,662]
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
 # Huecos de cadena, seleccionados con especial cuidado para no borrar sus eslabones.
 if nombre in cadenas:
  muy_estricta=((lo>=242)&(diff<=12)).astype('uint8');_,et2,st2,_=cv2.connectedComponentsWithStats(muy_estricta,8)
  for i in cadenas[nombre]:
   if i>=len(st2):raise ValueError(f'{nombre}: eslabón inexistente {i}')
   seleccion|=(et2==i).astype('uint8')
 # Transición suave solo dentro de los huecos identificados y sus bordes muy cercanos.
 borde=cv2.dilate(seleccion,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
 zona=(borde>0)&(lo>=190)&(hi>=230)&(diff<=80)
 alfa=np.clip((255-lo.astype(float))/150,0,1);aa=(alfa*255).astype(np.uint8);aa[(zona)&(lo>=252)]=0
 a[zona,3]=aa[zona]
 ix=zona&(aa>0);al=aa.astype(float)/255;col=rgb.astype(float);col[ix]=np.clip((col[ix]-255*(1-al[ix,None]))/al[ix,None],0,255);a[ix,:3]=col[ix].astype('uint8');a[a[:,:,3]<5,3]=0; a[:4,:,3]=0; a[-4:,:,3]=0; a[:,:4,3]=0; a[:,-4:,3]=0; a[a[:,:,3]==0,:3]=0
 Image.fromarray(a).save(destino/(nombre+'.png'),optimize=True)
 print(nombre,'huecos seleccionados',len(ids))
