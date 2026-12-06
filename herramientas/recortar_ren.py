from pathlib import Path
from PIL import Image
import numpy as np,cv2
R=Path(__file__).resolve().parent.parent; d=R/'trabajo/recortes-mana/revision-ren';d.mkdir(parents=True,exist_ok=True);
for name,src,seeds in [
 ('guardia',R/'respaldo/formas-mana-originales/ren_guardia.png',[(460,160),(410,190),(390,205),(410,350),(390,170),(365,180),(339,215),(325,260),(325,310),(345,356),(370,260),(420,535),(720,710)]),
 ('ataque',R/'respaldo/formas-mana-originales/ren_ataque.png',[(460,160),(410,190),(390,205),(410,350),(390,170),(365,180),(339,215),(325,260),(325,310),(345,356),(370,260),(420,535),(300,820),(700,640),(730,530)]),
 ('alzar',R/'respaldo/prueba-amanecer-del-juicio/ren_ataque_piloto.png',[(460,160),(410,190),(390,205),(410,350),(390,170),(365,180),(339,215),(325,260),(370,260)])]:
 rgb=np.array(Image.open(src).convert('RGB'));h,w=rgb.shape[:2];lo=rgb.min(2);hi=rgb.max(2);diff=hi.astype(int)-lo.astype(int);pale=((lo>=190)&(hi>=230)&(diff<=80)).astype('uint8');n,l,st,_=cv2.connectedComponentsWithStats(pale,8);sel=np.zeros((h,w),np.uint8)
 for i in range(1,n):
  x,y,ww,hh,_=st[i]
  if x==0 or y==0 or x+ww==w or y+hh==h:sel[l==i]=1
 strict=((lo>=230)&(diff<=25)).astype('uint8');n,l,st,_=cv2.connectedComponentsWithStats(strict,8)
 for x,y in seeds:
  i=l[y,x]
  if not i or st[i,4]>50000:print('ATENCIÓN semilla',name,x,y,i,st[i,4] if i else 0);continue
  component=(l==i).astype('uint8');expanded=cv2.dilate(component,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))) & pale
  sel|=expanded
 alpha=np.full((h,w),255,np.uint8);f=np.clip((255-lo.astype(float))/150,0,1);alpha[sel>0]=(f[sel>0]*255).astype('uint8');alpha[(sel>0)&(lo>=252)]=0
 col=rgb.astype(float);aa=alpha.astype(float)/255;ix=(sel>0)&(alpha>0);col[ix]=np.clip((col[ix]-255*(1-aa[ix,None]))/aa[ix,None],0,255);out=np.dstack((col.astype('uint8'),alpha));out[alpha==0,:3]=0
 Image.fromarray(out).save(d/f'ren_{name}_mate_mejorado.png');bg=Image.new('RGBA',(1024,1024),'#202c41');bg.alpha_composite(Image.fromarray(out));bg.convert('RGB').save(d/f'ren_{name}_mate_ver.png')
