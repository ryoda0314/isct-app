import sys, os, glob
from PIL import Image,ImageDraw,ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__)))
name=sys.argv[1]
files=sorted(glob.glob(sys.argv[2])) if len(sys.argv)==3 else sys.argv[2:]
cols=3
w,h=456,257
img=Image.new('RGB',(w*cols,(h+21)*((len(files)+cols-1)//cols)),(20,23,27))
g=ImageDraw.Draw(img)
f=ImageFont.truetype('C:/Windows/Fonts/bahnschrift.ttf',16)
for i,p in enumerate(files):
 x,y=i%cols*w,i//cols*(h+21)
 im=Image.open(p).convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
 img.paste(im,(x,y));g.text((x+6,y+h+1),os.path.basename(p).split('.')[0],font=f)
img.save('preview/'+name+'.jpg',quality=92,subsampling=0)
