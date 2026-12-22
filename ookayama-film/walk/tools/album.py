"""An audio-only programme with a cue sheet and seekable chapter markers."""
from programme import *
from edition import stamp
from hashlib import sha256
titles={
 'morning':'寄り道日和。','crossings':'駅前の赤信号','gate':'正門で待ち合わせ','gears':'数学時計',
 'lightwell':'光の井戸','verso':'ページの裏','leaves':'書架と木の葉','rosin':'舞台に続く通路',
 'tower':'時計塔の下で','chalk':'まだ白いチョーク','luncheon':'アーチ窓の昼休み','wing':'部室の鍵',
 'sill':'窓ぎわの席','switchback':'坂を下って','petals':'石川台の桜','alley':'中庭の足音',
 'shade':'軒下の日陰','span':'空中の渡り廊下','stairs':'西の大階段','brick':'レンガ色の午後',
 'fan':'扇形の客席','breeze':'東デッキの風','circuit':'白線を一周','shadows':'ピロティの影',
 'ripples':'ひょうたん池','crossing':'電車が来るまで','canal':'呑川の桜並木','roof':'屋上の光',
 'glass':'ガラスの歩道橋','ticket':'帰りの切符'
}
folder=Path('work/album')
folder.mkdir(exist_ok=True)
out=Path('Ookayama-Soundtrack.m4a')
def read_levels(src):
 cache=folder/(src.stem+'-levels.json')
 if cache.exists() and cache.stat().st_mtime>src.stat().st_mtime:
  return json.loads(cache.read_text())
 # Measure first. The actual mix uses fixed gains and keeps the
 # uncompressed attacks, short rests and releases in the source.
 args=cmd('-v','info','-threads',1,'-i',src,'-filter_threads',1,'-af','ebur128=peak=true:framelog=verbose','-f','null','-')
 p=sp.run(args,capture_output=True,check=True)
 z=p.stderr.decode(errors='replace')
 avg=float(re.findall(r'I:\s*(-?[\d.]+) LUFS',z)[-1])
 peak=float(re.findall(r'Peak:\s*(-?[\d.]+) dBFS',z)[-1])
 r={'avg':avg,'peak':peak}
 cache.write_text(json.dumps(r))
 return r

def arrange():
 assert list(titles)==[key for ident,t,key,vol in music]
 wav=folder/'collection.wav'
 timings=[];first=0
 with sf.SoundFile(str(wav),mode='w',channels=2,samplerate=S,subtype='PCM_24') as f:
  for i,(chapter,offset,k,level) in enumerate(music):
   src=Path('work/music')/(k+'.wav')
   x=file(src)
   ref=read_levels(src)
   aim=-19.047+(level+25.12)*.655
   amount=min(-2.014-ref['peak'],aim-ref['avg'])
   x*=gain(amount)
   assert peak(x)<.89
   f.write(x)
   if i+1<len(music):
    breath=1.354 if k in ['morning','leaves','rosin','shade','ripples','canal','glass'] else .878
    f.write(blank(breath))
   end=f.tell()
   timings.append(dict(key=k,title=titles[k],area=chapter,start=first,end=end,level=ref['avg'],gain=round(amount,4)))
   first=end
 assert sf.info(wav).frames==first
 (folder/'tracks.json').write_text(json.dumps(timings,ensure_ascii=False,indent=1),encoding='utf8')
 print(len(timings),'tracks',stamp(first/S),first,'samples',flush=True)
 return wav,timings

def package(wav,rows):
 title='寄り道日和。　大岡山 3Dマップ　オリジナル・サウンドトラック'
 meta=[';FFMETADATA1','title='+title,'album=寄り道日和。','artist=ScienceTokyo App','genre=Soundtrack','comment=Accurate-Salamander / Noct-Salamander Grand Piano by Alexander Holm and Chisato Yamauchi • CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ • Edited performances and arrangements.']
 guide=[title,'',f"全{len(rows)}曲　　{stamp(rows[-1]['end']/S)}",'','朝の桜並木から帰りの電車まで、散歩編のために作った曲を登場する順に収めました。','映像では足音や街の音に重なる、弓の返しや鍵盤を離すときの小さな音までお楽しみください。','']
 for i,q in enumerate(rows,1):
  num=f"{i:02}　{q['title']}"
  meta+=['[CHAPTER]','TIMEBASE=1/48000','START='+str(q['start']),'END='+str(q['end']),'title='+esc(num)]
  guide.append(stamp(q['start']/S)+'　　'+num)
 materials=Path('tools/notes.txt').read_text(encoding='utf8').split('オリジナルスコア')[-1]
 Path('曲目.txt').write_text('\n'.join(guide)+'\n\n■ 楽器の音源\n'+materials.strip()+'\n',encoding='utf-8-sig')
 data=folder/'collection.ffmeta';data.write_text('\n'.join(meta)+'\n',encoding='utf8')
 tmp=folder/'collection.part.m4a'
 inputs=['-i',wav,'-f','ffmetadata','-i',data]
 cover=folder/'cover.jpg'
 amap=['-map','0:a:0','-map_metadata',1,'-map_chapters',1]
 if cover.is_file():
  inputs+=['-i',cover]
  amap+=['-map','2:v','-c:v','copy','-disposition:v','attached_pic']
 sp.run(cmd(*inputs,*amap,'-threads',2,'-c:a','aac','-b:a','320k','-ar',S,'-movflags','+faststart',tmp),check=True)
 verify(tmp,rows,cover)
def verify(tmp,rows,cover):
 p=sp.run(cmd('-v','info','-i',tmp,'-map','0:a','-map_chapters','-1','-f','null','-'),capture_output=True,check=True)
 z=p.stderr.decode(errors='replace').split('Output #0')[0]
 timings=re.findall(r'Chapter #0:(\d+): start ([0-9.]+), end ([0-9.]+)',z)
 assert len(timings)==len(rows)
 for i,(j,a,b) in enumerate(timings):
  q=rows[i]
  assert int(j)==i and q['title'] in z and abs(float(a)-q['start']/S)<.002 and abs(float(b)-q['end']/S)<.002
 assert ('attached pic' in z)==cover.is_file()
 tmp.replace(out)
 print(out,out.stat().st_size,'bytes',len(rows),'chapters')
if __name__=='__main__':
 if 'verify' in sys.argv:
  verify(folder/'collection.part.m4a',json.loads((folder/'tracks.json').read_text(encoding='utf8')),folder/'cover.jpg')
 elif 'pack' in sys.argv:
  package(folder/'collection.wav',json.loads((folder/'tracks.json').read_text(encoding='utf8')))
 else:package(*arrange())
