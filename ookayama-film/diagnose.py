import os,sys,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
os.chdir(Path(__file__).parent)
d=Path('work/rushes')
if len(sys.argv)>1:
 rows=[]
 for f in sorted(d.glob(sys.argv[1]+'*.jpg')):
  ix=int(f.stem[1:])
  if len(sys.argv)>3 and (ix<int(sys.argv[2]) or ix>int(sys.argv[3]) or ix%int(sys.argv[4])):continue
  rows.append(f)
 tile=360;h=203
 out=Image.new("RGB",(tile*4,h*((len(rows)+3)//4)));c=ImageDraw.Draw(out)
 for i,f in enumerate(rows):
  a=Image.open(f);a.draft("RGB",(320,180));x=i%4*tile;y=i//4*h;out.paste(a.resize((tile,h)),(x,y));c.text((x+6,y+3),f.stem,fill="white",stroke_fill="black",stroke_width=2)
 out.save('preview/check-'+sys.argv[1]+'.jpg',quality=94)
else:
 for k in 'debn':
  prev=None;vals=[]
  for f in sorted(d.glob(k+'*.jpg')):
   a=Image.open(f);a.draft('RGB',(320,180))
   im=np.asarray(a,dtype='float32')
   if prev is not None:
    vals.append((f.stem,round(float(np.abs(im-prev).mean()),2)))
   prev=im
  print(k,sorted(vals,key=lambda a:-a[1])[:20], 'min', sorted(vals,key=lambda a:a[1])[:5],flush=True)
