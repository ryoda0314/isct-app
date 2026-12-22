"""Compare the odd/even exposures before the titles and colour conversion.
    node print.cjs check
    python pair-report.py [first_output_second [last_output_second [stride]]]
Also supports checking the VRM background before compositing by appending plates.
"""
from PIL import Image
from pathlib import Path
import numpy as np,sys,json
from itertools import groupby
from functools import lru_cache
root=Path('work/rushes')
rows=json.loads(Path('work/conform-list.json').read_text())
@lru_cache(maxsize=16)
def frame(key):
 with Image.open(root/(key+'.jpg')) as a:
  a.draft('RGB',(192,108))
  b=np.asarray(a.resize((160,90),Image.Resampling.BILINEAR),dtype='float32')
  return b[7:-7]
def run(start,stop,stride,plates=False):
 for shot,entries in groupby(rows,key=lambda r:r[1]):
  data=list(entries)
  if len(data)<3:continue
  begin=(data[0][0]+504)/60
  end=(data[-1][0]+505)/60
  if end<=start or begin>=stop:continue
  samples=[]
  if plates and data[0][2][0]!='z':continue
  for j in range(0,len(data)-2,2*stride):
   s=round(begin+j/60,3)
   if s<start or s>stop:continue
   try:
    a,b,c=[frame(r[3] if plates else r[2]) for r in data[j:j+3]]
   except (FileNotFoundError,OSError):continue
   diff=b-.5*(a+c)
   drift=float(np.max(np.abs(diff.mean(axis=(0,1)))))
   error=float(np.abs(diff).mean())
   travel=float(np.abs(a-c).mean())
   phase=error/(travel+.18)
   samples.append([s,drift,phase,error,travel])
  if not samples:continue
  arr=np.asarray(samples)
  luma=arr[:,1]
  score=arr[:,2]
  worst=arr[luma.argmax(),0]
  over=arr[(luma>1.2)|((score>.82)&(arr[:,3]>1.45)),0]
  print(f'{begin:7.3f} {shot:15s} {len(arr):4d}  drift {np.median(luma):5.2f} / {luma.max():5.2f} @ {worst:7.3f}   phase {np.median(score):5.2f} / {score.max():5.2f}   flagged {over.size:3d}',over[:6].tolist() or '',flush=True)
if __name__=='__main__':
 args=sys.argv[1:]
 run(float(args[0]) if args else 0,float(args[1]) if len(args)>1 else 202,int(args[2]) if len(args)>2 else 10,'plates' in args)

