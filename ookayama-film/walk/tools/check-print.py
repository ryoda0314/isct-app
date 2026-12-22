"""Compare every displayed H.264 picture with its approved chapter master.

Chapter insertion rewrites colour metadata and repeats parameter sets at
boundaries. Compare only the slice payload, keyed by presentation time rather
than decode order, and check every input and output frame duration.
"""
from develop import cmd, sp, d, Path, areas, json, sys
from hashlib import sha256

def pictures(src,count,width):
 data=sp.check_output(cmd('-i',src,'-map','0:v:0','-map_chapters',-1,'-c','copy',
  '-bsf:v','h264_mp4toannexb,filter_units=pass_types=1-5','-hash','sha256','-f','framehash','-'))
 assert b'#tb 0: 1/60000' in data
 assert ('#dimensions 0: '+width).encode() in data
 table=[None]*count
 for line in data.splitlines():
  if line.startswith(b'#'):continue
  channel,dts,pts,dur,n,digest=line.split(b',')
  k,rem=divmod(int(pts),1000)
  assert int(channel)==0 and rem==0 and 0<=k<count and int(dur)==1000 and int(n)>0,(src,line)
  assert table[k] is None,(src,'two packets',k)
  table[k]=bytes.fromhex(digest.strip().decode('ascii'))
 assert all(table),(src,'missing',table.count(None))
 return table

def match(src,cc,folder,hi):
 count=sum(c['frames'] for c in cc)
 w='2560x1440' if hi else '1280x720'
 print('Reading',src,count,w,flush=True)
 film=pictures(src,count,w)
 at=0;rows=[]
 for c in cc:
  n=c['frames']
  file=folder/(c['id']+('' if hi else '-720')+'.mp4')
  original=pictures(file,n,w)
  chunk=film[at:at+n]
  if original!=chunk:
   bad=[at+k for k in range(n) if original[k]!=chunk[k]]
   raise AssertionError((file,'mismatched frames',len(bad),bad[:30]))
  rows.append({'id':c['id'],'start':at,'frames':n,'hash':sha256(b''.join(chunk)).hexdigest()})
  at+=n
 assert at==count
 out={'file':str(src),'resolution':w,'frames':count,'matches':at,'chapters':rows}
 fp=Path('work/qa')/(src.stem+'-pictures.json')
 fp.write_text(json.dumps(out,indent=1),encoding='utf-8')
 print('All pictures and timestamps match',len(rows),'chapters',at,'frames',flush=True)

if __name__=='__main__':
 op,*args=sys.argv[1:]
 if op=='preview':
  name,*ids=args
  match(Path('preview')/(name+'.mp4'),areas(ids),d,False)
 else:
  if op=='walk':
   folder=d;cc=areas([]);stem='Ookayama-Campus-Walk'
  elif op=='short':
   folder=Path('work/trailer');stem='Ookayama-Five-Minutes'
   cc=json.loads(sp.check_output(['node','tools/trailer.cjs','areas']).decode())
  else:raise ValueError(op)
  for kind in args or ['full','lite']:
   assert kind in ['full','lite']
   hi=kind=='full'
   match(Path(stem+('' if hi else '-720p')+'.mp4'),cc,folder,hi)
