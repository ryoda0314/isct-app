"""Pack the portable screening folder without build caches, raw assets or model files."""
from pathlib import Path
import json,zipfile,sys,os
os.chdir(Path(__file__).resolve().parent)
files=[
 'index.html','captions.js','上映について.txt',
 'Ookayama-After-Class.mp4','Ookayama-After-Class-720p.mp4','Ookayama-After-Class.jpg',
 'Ookayama-After-Class.ja.srt','Ookayama-After-Class.en.srt',
 'Ookayama-Piano.mp4','Ookayama-Piano.jpg','audio/After-Class-piano.wav','audio/After-Class-piano.mid'
]
def make():
 for p in map(Path,files):
  assert p.is_file() and p.stat().st_size>0,p
  if p.suffix=='.mp4':
   solo=p.stem=='Ookayama-Piano'
   result=Path('work')/(('piano' if solo else p.stem)+'.review.json')
   report=json.loads(result.read_text())
   assert report['bytes']==p.stat().st_size and report['frames']==(2730 if solo else 12120)
   assert result.stat().st_mtime>=p.stat().st_mtime
   for name in ['dark','freezes','alternations','oscillations']:assert not report.get(name)
 target=Path('Ookayama-Screening.zip')
 temp=Path('work')/target.name
 with zipfile.ZipFile(temp,'w') as z:
  for p in map(Path,files):
   kind=zipfile.ZIP_STORED if p.suffix in ['.jpg','.mp4'] else zipfile.ZIP_DEFLATED
   z.write(p,'Ookayama/'+p.as_posix(),compress_type=kind)
 with zipfile.ZipFile(temp) as z:
  assert len(z.namelist())==len(files) and z.testzip() is None
 temp.replace(target)
 print(target,target.stat().st_size,'bytes, verified',len(files),'files')
if __name__=='__main__':make()
