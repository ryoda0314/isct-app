"""Screening notes and a portable, fully local copy with chapter links."""
from develop import *
from hashlib import sha256
from zipfile import ZipFile,ZIP_STORED
import shutil
def stamp(t):
 m,s=divmod(int(t),60)
 return f'{m:02}:{s:02}'
def reading():
 cc=areas([])
 at=0
 for i,c in enumerate(cc):
  assert c['n']==i
  c['start']=at
  at+=c['frames']
 assert [c['id'] for c in cc]==[c['id'] for c in playlist()]
 return cc,at

def notes(dest,portable=False):
 cc,n=reading()
 timings=[]
 for c in cc:
  title=c['title'] if c['n'] else '大岡山の朝'
  timings.append(f"{stamp(c['start']/60)}　{title}")
 m,s=divmod(round(n/60),60)
 length=f'約{m}分{s:02}秒'
 view='ZIPをすべて展開し、映像と上映ページを同じフォルダーに入れてお使いください。\n' if portable else '上映ページの「1440p」から、再生中も画質を切り替えられます。\n'
 view+='インターネットに接続せずに上映できます。MP4だけでも再生できます。\n'
 view+='\n'
 if not portable:view+='  Ookayama-Campus-Walk.mp4　　　 2560 × 1440　60 fps\n'
 view+='  Ookayama-Campus-Walk-720p.mp4　1280 × 720　60 fps'
 view+='\n\n  5分版.html　　17か所を5分で歩く短編です。\n'
 if not portable:view+='  Ookayama-Five-Minutes.mp4　　　 2560 × 1440　60 fps\n'
 view+='  Ookayama-Five-Minutes-720p.mp4　1280 × 720　60 fps'
 template=Path('tools/notes.txt').read_text(encoding='utf8')
 txt=template.format(edition=view,count=len(cc),length=length,chapters='\n'.join(timings))
 dest.mkdir(parents=True,exist_ok=True)
 (dest/'上映について.txt').write_text(txt,encoding='utf-8-sig')
 print('notes',len(cc),'areas',length,flush=True)

def write_guide(dest):
 cc,n=reading()
 assert len(cc)==32 and n==107694
 template=Path('tools/production.md').read_text(encoding='utf8')
 table=[]
 for c in cc:
  title=c['title'] if c['n'] else '大岡山の朝'
  desc=c['desc'] if c['n'] else '桜の枝越しに、本館の時計塔が見えてきます。'
  if c['id']=='window':desc='セブン-イレブンのイートインで、窓ぎわの丸テーブルへ。'
  assert desc and '|' not in desc+title
  link=f"[{title}](./寄り道日和.html#scene={c['id']})"
  table.append(f"| {stamp(c['start']/60)} | {link} | {desc} |")
 text=template.format(guide='\n'.join(table))
 assert sum(row.count('#scene=') for row in table)==len(cc)
 import re
 for id,t in re.findall(r'#scene=(\w+)(?:&t=([0-9.]+))?\)',text):
  assert 0<=float(t or 0)*60<next(c['frames'] for c in cc if c['id']==id),id
 dest.mkdir(parents=True,exist_ok=True)
 (dest/'README.md').write_text(text,encoding='utf-8')
 print('Guide',len(cc),'locations',dest/'README.md')

def digest(path):
 h=sha256()
 with path.open('rb') as f:
  for chunk in iter(lambda:f.read(2**20),b''):h.update(chunk)
 return h.hexdigest()

def stage():
 notes(Path('.'))
 write_guide(Path('.'))
 target=Path('work/share')
 notes(target,True)
 sp.run(['node','tools/tour-map.cjs','--release'],check=True)
 sp.run(['node','tools/viewer.cjs','release'],check=True)
 for page in ['portable','five','pocket']:
  sp.run(['node','tools/viewer.cjs',page],check=True)
 for stem in ['Ookayama-Campus-Walk','Ookayama-Five-Minutes']:
  src=Path(stem+'-720p.mp4')
  # The portable copies are used for both the ZIP and the browser test.
  dest=target/src.name
  if not dest.is_file() or src.stat().st_mtime>dest.stat().st_mtime or digest(dest)!=digest(src):
   shutil.copyfile(src,dest)
  assert digest(dest)==digest(src)

def pack():
 target=Path('work/share')
 export=Path('Ookayama-Campus-Walk-Screening.zip')
 files=['寄り道日和.html','上映について.txt','Ookayama-Campus-Walk-720p.mp4','5分版.html','Ookayama-Five-Minutes-720p.mp4']
 for img in ['Ookayama-Campus-Walk.jpg','Walk-Guide.jpg','Walk-Map.jpg']:
  assert Path(img).is_file()
  shutil.copyfile(img,target/img)
  files.append(img)
 for p in files:
  if p.endswith('.mp4'):assert digest(target/p)==digest(Path(p))
 tmp=export.with_suffix('.part.zip')
 with ZipFile(tmp,mode='w',compression=ZIP_STORED,allowZip64=True) as z:
  for name in files:
   z.write(target/name,'寄り道日和/'+name)
 with ZipFile(tmp,'r') as z:
  assert len(z.infolist())==len(files)
  assert z.testzip() is None
  for name in files:
   assert z.getinfo('寄り道日和/'+name).file_size==(target/name).stat().st_size
 tmp.replace(export)
 print(export,len(files),'files',export.stat().st_size,flush=True)
 for f in [export,Path('Ookayama-Campus-Walk.mp4'),Path('Ookayama-Campus-Walk-720p.mp4'),Path('Ookayama-Five-Minutes.mp4'),Path('Ookayama-Five-Minutes-720p.mp4')]:
  print(f.name,digest(f),flush=True)
if __name__=='__main__':
 for job in sys.argv[1:]:
  if job=='stage':stage()
  elif job=='notes':
   notes(Path('work/paper'))
   write_guide(Path('work/paper'))
  elif job=='pack':pack()
  else:raise ValueError(job)
