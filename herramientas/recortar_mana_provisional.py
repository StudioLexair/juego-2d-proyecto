from pathlib import Path
import cv2,numpy as np
from PIL import Image
r=Path(__file__).resolve().parent.parent; p=r/'respaldo/formas-mana-originales'; d=r/'trabajo/recortes-mana/pendientes'; d.mkdir(parents=True,exist_ok=True)
for f in p.glob('*.png'):
 rgb=np.array(Image.open(f).convert('RGB'));h,w=rgb.shape[:2];lo=rgb.min(2);hi=rgb.max(2);dif=hi.astype(int)-lo.astype(int)
 # Very pale colors potentially belonging to white matte. Connected to outside only.
 possible=((lo>=190)&(hi>=230)&(dif<=80)).astype('uint8');n,lab,stats,_=cv2.connectedComponentsWithStats(possible,8);bg=np.zeros((h,w),bool)
 for i in range(1,n):
  x,y,ww,hh,sz=stats[i]
  if x==0 or y==0 or x+ww==w or y+hh==h:bg|=lab==i
 # Uncomposite white matte for colored light, without removing colored effects.
 alpha=np.full((h,w),255,dtype=np.uint8);af=np.clip((255-lo.astype(float))/150,0,1);alpha[bg]=(af[bg]*255).astype('uint8');alpha[bg & (lo>=252)]=0
 out=rgb.astype(float);sel=bg&(alpha>0);aa=alpha.astype(float)/255;out[sel]=np.clip((out[sel]-255*(1-aa[sel,None]))/aa[sel,None],0,255);rgba=np.dstack((out.astype('uint8'),alpha));rgba[alpha==0,:3]=0;Image.fromarray(rgba).save(d/f.name);
