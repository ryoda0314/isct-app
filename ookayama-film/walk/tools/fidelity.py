"""Compare decoded motion frame by frame with its camera roll.

Work only on the image outside the titles. Test the intended frame and
its two neighbours, so an extra or missing frame is visible even with
perfect container presentation times. This check does not interpolate.
"""
from develop import *
import numpy as np

def brightness(src,count,offset=0):
 # Match the full-resolution and smaller editions exactly in view space.
 # The material has a limited-range Y plane at both resolutions.
 w,h=160,90
 ffargs=cmd('-threads',3,'-ss',offset/60,'-i',src,'-map','0:v:0','-vf',f'extractplanes=y,scale={w}:{h}:flags=area','-filter_threads',1,'-fps_mode','passthrough','-an','-frames:v',count,'-pix_fmt','gray','-f','rawvideo','pipe:1')
 with sp.Popen(ffargs,stdout=sp.PIPE) as ffmpeg:
  out=np.empty((count,h,w),dtype=np.uint8)
  for i in range(0,count,64):
   dst=out[i:i+64]
   n=ffmpeg.stdout.readinto(dst)
   if n!=dst.size:raise ValueError((src,n,dst.size))
  assert ffmpeg.wait()==0
 return out

def align(c,target=d):
 n=c['frames']
 id=c['id']
 assert json.loads((target/(id+'.json')).read_text(encoding='utf-8'))==c
 raw=Path('work/takes')/(c['key']+'.mp4')
 ref=brightness(raw,n,c.get('offset',0))
 checks={}
 for version in ['','-720']:
  src=target/(id+version+'.mp4')
  image=brightness(src,n)
  # Only the right-hand part of the upper field is shared during the
  # opening titles. Other plates cover the lower left of the frame.
  a=48 if id=='daybreak' else 1
  b=min([e['start'] for e in c['events'] if e['type']=='end']+[n-1])
  scores=[]
  for start in range(a,b,56):
   end=min(start+56,b)
   x=image[start:end,2:-2,2:-2].astype('int16')
   y=ref[start-1:end+1,2:-2,2:-2].astype('int16')
   for e in c['events']:
    if start>=e['end'] or end<=e['start']:continue
    if e['type']=='start':corner=np.s_[:49,:88]
    elif e['type']=='chapter':corner=np.s_[-41:,:100]
    elif e['type']=='label':corner=np.s_[-25:,:86]
    else:continue
    x[(slice(None),*corner)]=0
    y[(slice(None),*corner)]=0
   scores.append(np.stack([np.mean(np.abs(y[k:k+len(x)]-x),axis=(1,2)) for k in [0,1,2]],axis=1))
  scores=np.concatenate(scores,axis=0)
  near=np.minimum(scores[:,0],scores[:,2])
  intended=scores[:,1]
  # Changes below the compression noise floor are inconclusive. Report
  # only clear mismatches, plus the unthresholded tallies for inspection.
  misses=np.where((near+.024)<intended*.827)[0]
  better=int((intended>near).sum())
  stats={'source':str(raw),'file':str(src),'n':n,'tested':[a,b-1],
   'closerNeighbour':better,'suspect':(misses+a).tolist(),
   'errorP50':round(float(np.median(intended)),4),
   'neighbourP50':round(float(np.median(near)),4),
   'errorP99':round(float(np.quantile(intended,.99)),4)}
  print(id+version,'comparisons',b-a,'closer',better,'review',len(misses),stats['suspect'][:8],
        'median',stats['errorP50'],'next',stats['neighbourP50'],flush=True)
  checks[version or 'full']=stats
  del image
 path=Path('work/qa')/(target.name+'-'+id+'-source.json')
 path.write_text(json.dumps(checks,indent=1),encoding='utf8')
 return checks
if __name__=='__main__':
 t,*ids=sys.argv[1:]
 if t=='short':
  clips=json.loads(sp.check_output(['node','tools/trailer.cjs','areas']).decode())
  folder=Path('work/trailer')
 elif t=='walk':
  clips=areas(ids)
  folder=d
 else:raise ValueError(t)
 for c in clips:
  if ids and c['id'] not in ids:continue
  align(c,folder)
