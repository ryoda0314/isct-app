from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import os,sys,re
os.chdir(Path(__file__).resolve().parent.parent)
target=sys.argv[1]
spec=sys.argv[2:]
files=[f for pattern in spec for f in sorted(Path('preview').glob(pattern+'.jpg'),key=lambda p:[int(x) if x.isdigit() else x for x in re.split('(\\d+)',p.stem)])]
cols=int(os.environ.get('COLS',3))
w=int(os.environ.get('GRIDW',432));h=round(w*9/16)
tab=Image.new('RGB',(cols*w,((len(files)+cols-1)//cols)*(h+25)),(14,17,21))
g=ImageDraw.Draw(tab)
font=ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf',15)
for i,f in enumerate(files):
 img=Image.open(f)
 x,y=i%cols*w,i//cols*(h+25)
 tab.paste(img.resize((w,h),Image.Resampling.LANCZOS),(x,y))
 g.text((x+8,y+h+4),f.stem,font=font,fill='#efe7d8')
tab.save('preview/'+target+'.jpg',quality=92,subsampling=0)
