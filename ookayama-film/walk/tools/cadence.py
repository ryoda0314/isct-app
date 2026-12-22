"""Inspect the presentation times and consecutive decoded frame changes."""
import os,subprocess as sp,json,sys,math,re
import numpy as np
from pathlib import Path
import imageio_ffmpeg as ff
base=Path(__file__).resolve().parents[1]
os.chdir(base)
def scan(src,save=True):
 src=Path(src)
 # Thousands of frames must not accumulate in the Python process while
 # another part of the map is rendering, especially for the full release.
 import tempfile
 args=[ff.get_ffmpeg_exe(),'-hide_banner','-nostdin','-nostats','-xerror','-v','info','-threads','4','-i',str(src),'-an','-vf','scale=128:72:flags=fast_bilinear,format=gray,vfrdet,showinfo','-fps_mode','passthrough','-f','rawvideo','pipe:1']
 with tempfile.TemporaryFile() as info:
  p=sp.Popen(args,stdout=sp.PIPE,stderr=info)
  last=None;changes=[];lights=[];details=[]
  while True:
   data=p.stdout.read(120*72*128)
   if not data:break
   x=np.frombuffer(data,dtype='uint8').reshape(-1,72,128)
   lights.extend(x.mean(axis=(1,2)));details.extend(x.std(axis=(1,2)))
   y=x.astype('int16')
   if last is None:last=y[0]
   changes.append(float(np.abs(y[0]-last).mean()))
   changes.extend(np.abs(y[1:]-y[:-1]).mean(axis=(1,2)))
   last=y[-1].copy()
  code=p.wait()
  if code!=0:
   info.seek(max(0,info.tell()-3048))
   raise RuntimeError(info.read().decode(errors='replace'))
  info.seek(0)
  pts=[]
  pattern=re.compile(rb'n:\s*(\d+)\s+pts:\s*(-?\d+)\s+pts_time')
  for line in info:
   m=pattern.search(line)
   if m:
    assert int(m.group(1))==len(pts)
    pts.append(int(m.group(2)))
  pts=np.array(pts)
 assert len(pts)==len(changes) and len(pts)>1
 dt,freq=np.unique(np.diff(pts),return_counts=True)
 diff=np.array(changes);light=np.array(lights);detail=np.array(details)
 count=len(diff)
 stops=[]
 for i in range(1,count):
  med=np.median(diff[max(1,i-10):min(count,i+11)])
  if (diff[i]<.036 and med>.2) or diff[i]>max(2.73*med,7.95) or diff[i]>31.2:
   stops.append([i,round(i/60,4),round(float(diff[i]),2),round(float(med),2)])
 dtmap={int(k):int(n) for k,n in zip(dt,freq)}
 out={'src':src.name,'frames':count,'intervals':dtmap,'start':int(pts[0]),'last':int(pts[-1]),'stops':stops,'static':[int(k) for k in np.where(diff[1:]==0)[0]+1],'moves':np.percentile(diff,[0,1,50,95,100]).round(4).tolist(),'flat':np.where(detail<5.0)[0].tolist()}
 print(src.name,count,'intervals',dtmap,'suspects',len(stops),'min/p01/p50/p95/max',out['moves'],'uniform',len(out['flat']))
 print(stops[:30])
 if save:
  dest=Path('work/qa');dest.mkdir(exist_ok=True,parents=True)
  (dest/(src.stem+'.json')).write_text(json.dumps(out,ensure_ascii=False,indent=1),encoding='utf8')
  np.savez(dest/(src.stem+'.npz'),pts=pts,diff=diff,light=light,detail=detail)
 return out
if __name__=='__main__':
 for src in sys.argv[1:]:scan(src)
