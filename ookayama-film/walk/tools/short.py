"""Five minutes on campus. Use original rolls and take each location once."""
from programme import *
from continuity import review
here=Path('work/trailer')
here.mkdir(exist_ok=True)
stem='Ookayama-Five-Minutes'
score_short=[
 ('daybreak',0,'morning',-24.04),
 ('arrival',40.413,'crossings',-24.836),
 ('library',14.383,'rosin',-24.348),
 ('honkan',22.823,'sill',-25.172),
 ('ridge',7.472,'fan',-24.37),
 ('pond',2.892,'roof',-24.941),
 ('home',5.496,'ticket',-23.975)
]
def assemble():
 cc=json.loads(sp.check_output(['node','tools/trailer.cjs','areas']).decode())
 assert len({q['key'] for q in cc})==len(cc)
 assert all(c['separation']>18 for c in cc[1:])
 assert sum(q['frames'] for q in cc)==18000
 return cc
def plates():
 sp.run(['node','tools/trailer.cjs','plates'],check=True)
def check(c):
 whole=areas([c['id']])[0]
 assert c['sourceFrames']==whole['frames'] and c['key']==whole['key']
 assert c['offset']>=0 and c['offset']+c['frames']<=whole['frames']
 assert c['frames']==round(c['duration']*60)
 raw=valid(whole)
 return raw
def render(cc,picks,force=False):
 for c in cc:
  if picks and c['id'] not in picks:continue
  raw=check(c)
  if c['id']=='daybreak':
   # An unchanged title and the same 804 frames.
   full=areas(['daybreak'])[0]
   assert c['offset']==0 and c['frames']==full['frames'] and c['events']==full['events']
   develop(full)
   for key in ['daybreak','daybreak-720']:
    src=d/(key+'.mp4')
    p=here/src.name
    if not p.exists() or src.stat().st_mtime>p.stat().st_mtime:shutil.copyfile(src,p)
   (here/'daybreak.json').write_text(json.dumps(c,ensure_ascii=False,indent=1),encoding='utf-8')
  else:expose(c,raw,force,here)
def track(cc):
 audio=here/(stem+'.wav')
 sound(cc,audio,score_short)
 assert sf.info(audio).frames==800*cc[-1]['frames']+800*cc[-1]['first']
 return audio
def finish(cc,out,hi):
 for c in cc:
  check(c)
  assert json.loads((here/(c['id']+'.json')).read_text(encoding='utf-8'))==c
 audio=track(cc)
 for high in hi:
  path=out.with_name(out.name+('' if high else '-720p')+'.mp4')
  mux(cc,audio,path,high,d=here,edition='　5分版')
  review(path,[],cc,here)
def run(jobs):
 cc=assemble()
 op,*ids=jobs
 if op=='plates':plates()
 elif op=='sound':track(cc)
 elif op=='render':render(cc,[s for s in ids if s!='--force'],'--force' in ids)
 elif op=='release':finish(cc,Path(stem),[True,False])
 elif op=='preview':
  upto=next(i for i,c in enumerate(cc) if c['id']==ids[0])
  finish(cc[:upto+1],Path('preview')/ids[1],[False])
 else:raise ValueError(op)
if __name__=='__main__':run(sys.argv[1:])
