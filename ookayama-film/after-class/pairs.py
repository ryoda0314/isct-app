"""Check the interleaved, independently rendered frames for exposure/timing differences."""
from PIL import Image
from pathlib import Path
import numpy as np,sys
from functools import lru_cache
def path(i,k):
 return Path('work/rushes')/(k+('P' if i<0 else '')+f'{abs(i):05d}.jpg')
@lru_cache(maxsize=8)
def plate(i,k):
 with Image.open(path(i,k)) as a:
  a.draft('RGB',(220,123))
  return np.array(a.resize((192,108),Image.Resampling.BILINEAR),float)[7:-7]
def check(lo,hi,step=1,base='x',alt='y'):
 errors=[]
 for i in range(lo,hi,step):
  if not (path(i,base).exists() and path(i+1,base).exists() and path(i,alt).exists()):continue
  try:a,b,c=plate(i,base),plate(i,alt),plate(i+1,base)
  except OSError:continue
  diff=b-(a+c)*.5
  drift=np.abs(diff.mean(axis=(0,1))).max()
  mae=np.abs(diff).mean()
  moved=np.abs(a-c).mean()
  score=mae/(moved+.18)
  errors.append([score,i,round(drift,3),round(mae,3),round(moved,3)])
 if not errors:return
 a=np.asarray(errors)
 print(base,alt,lo,hi,len(errors),'ratios,drift,MAE,movement')
 print(np.percentile(a[:,[0,2,3,4]],[10,50,90,100],axis=0).round(3))
 print(sorted([[round(r,2),*v] for r,*v in errors],reverse=True)[:5])
if __name__=='__main__':
 check(int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),*sys.argv[4:])

