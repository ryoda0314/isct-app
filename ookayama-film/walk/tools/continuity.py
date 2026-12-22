"""Compare the delivered media's PTS to the camera log and describe large visual changes."""
import json,sys
from pathlib import Path
import numpy as np
from develop import areas,d,root
from cadence import scan
def rhythm(diff):
 # Relative change around each moving frame, within a single location.
 # Test for a repeating quiet phase in a camera batch or in a GOP. Omit
 # very dark fades and shots near complete rest, where codec noise dominates.
 if len(diff)<40:return {}
 ref=np.median(np.lib.stride_tricks.sliding_window_view(diff,9),axis=1)
 use=ref>.25
 rel=diff[4:-4]/np.maximum(.25,ref)
 flags=[]
 summary={}
 for cycle in (2,3,4,5,6,8,10,12,15,16,20,24,30,60,120,180,240,300):
  if len(rel)<cycle*7:continue
  a=rel[:len(rel)//cycle*cycle].reshape(-1,cycle)
  keep=use[:a.size].reshape(a.shape)
  eligible=np.where(keep.sum(axis=0)>=7)[0]
  if not len(eligible):continue
  z=np.nanmedian(np.where(keep[:,eligible],a[:,eligible],np.nan),axis=0)
  low,high=float(z.min()),float(z.max())
  if low<.70 or high>1.39:flags.append([cycle,round(low,3),round(high,3)])
  if cycle in (16,60,120):summary[cycle]=[round(low,4),round(high,4)]
 return {'batches':summary,'review':flags,'moving':int(use.sum())}

def review(movie,ids,clips=None,d=d):
 movie=Path(movie)
 target=root/'work/qa'/movie.stem
 report=target.with_suffix('.json')
 if not report.exists() or report.stat().st_mtime<movie.stat().st_mtime:
  scan(movie)
 r=json.loads(report.read_text(encoding='utf8'))
 diag=np.load(target.with_suffix('.npz'))
 dif=diag['diff'];pts=diag['pts']
 count=0;locations=[];bad=[]
 cuts=[];stale=[]
 for c in clips or areas(ids):
  if count:cuts.append(count)
  n=c['frames']
  meta=json.loads((d/(c['id']+'.json')).read_text(encoding='utf-8'))
  if meta!=c:stale.append(c['id'])
  src=root/'work/takes'/(c['key']+'.json')
  log=json.loads(src.read_text(encoding='utf-8'))
  a=log['assets']
  assert log['validated'] and c.get('sourceFrames',n)==log['n'] and log['rate']==60,c['id']
  assert 0<=c.get('offset',0)<=log['n']-n
  # The ground-only model excludes the train floor, aerial crane and occupied seat.
  origin=log['motion']
  if origin['bad']:
   ok=c['id']=='daybreak' and log['shot']['flight']
   if c['id']=='arrival':
    alight=json.loads((root/'work/qa/arrival-train.json').read_text(encoding='utf8'))
    assert alight['startSecond']==log['shot']['sec'] and alight['nearestEdge']>.28
    # The static track boundary finishes just beyond the platform doors.
    ok=origin['from']==0 and origin['to']<=alight['last']+.18
   ok|=c['id']=='window' and origin['from']>=13.24 and log['shot']['seated']
   if c['id']=='home':
    # The walking mesh ends at the platform. From here on the carriage and
    # the opening leaf move with the map's commuter service.
    shot=log['shot']
    k=round((shot['rail']['dep']-shot['sec'])*60)
    ok|=shot.get('vehicle',False) and origin['from']>=16.44 and len(shot['rail']['moves'])>=n-k
   assert ok,(c['id'],origin)
  assert a['floors']==228 and len(a['hosts'])==62 and a['assets']['stamps']>=69
  assert not a['assets']['failed'] and a['assets']['compiled']==18 and a['tiles']
  assert a['trees'] and a['compiled'] and a['applied'] and not a['assets']['waiting'] and not a['assets']['ready'],c['id']
  if a['assets'].get('junction') is not None:assert a['assets']['junction'],c['id']
  if 'audit' in log:
   audit=log['audit']
   assert audit['total']==audit['single']+audit['block']==log['n'],c['id']
   assert not audit['bitmapHolds'] and not audit['staticMatrix'],c['id']
  assert movie.stat().st_mtime>=src.stat().st_mtime,(movie,c['id'],'new roll')
  end=count+n
  x=dif[count+1:end]
  h={'id':c['id'],'title':c['title'],'roll':c['key'],'n':n,'first':count,'last':end-1,
     'sameFrames':int((x==0).sum()),'p01':float(np.percentile(x,1)),'max':float(np.max(x)),
     'targets':[[f[0],round((f[0]-count)/60,4),*f[2:]] for f in r['stops'] if count<f[0]<end]}
  h['rhythm']=rhythm(x)
  if h['rhythm'].get('review'):print('Inspect repeating motion',h['id'],h['rhythm']['review'])
  if h['targets'] or h['sameFrames']:bad.append([h['id'],h['sameFrames'],h['targets'][:18]])
  locations.append(h);count=end
 assert not stale,stale
 assert count==r['frames'] and (pts==1000*np.arange(count)).all(),r['intervals']
 print(movie.name, 'frames',count,'time',count/60,'locations',len(locations),'cuts',[round(s/60,3) for s in cuts])
 print('possible holds and jumps within a location',bad)
 log={'file':movie.name,'fps':60,'step':1000,'timebase':60000,'count':count,'cuts':cuts,'areas':locations,'inspect':bad}
 (target.parent/(movie.stem+'-motion.json')).write_text(json.dumps(log,ensure_ascii=False,indent=1),encoding='utf-8')
 return log
if __name__=='__main__':review(sys.argv[1],sys.argv[2:])
