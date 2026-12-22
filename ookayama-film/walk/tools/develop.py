"""Develop the original 60 fps camera rolls. A title never changes the picture time axis."""
from pathlib import Path
import subprocess as sp, os,sys,time,json,math
import imageio_ffmpeg
root=Path(__file__).resolve().parents[1]
os.chdir(root)
ff=imageio_ffmpeg.get_ffmpeg_exe()
d=Path('work/segments')
d.mkdir(exist_ok=True)
def cmd(*args):return [ff,'-nostdin','-hide_banner','-y','-v','error','-xerror',*map(str,args)]
def areas(ids):
 return json.loads(sp.check_output(['node','tools/edit.cjs','areas',*ids]).decode())
def playlist():
 return json.loads(sp.check_output(['node','tools/edit.cjs','route']).decode())
def valid(c):
 raw=Path('work/takes')/(c['key']+'.mp4')
 log=json.loads(raw.with_suffix('.json').read_text(encoding='utf-8'))
 a=log['assets']
 assert log['rate']==60 and log['validated'] and log['n']==c['frames']
 assert a['tiles'] and a['floors']==228 and len(a['hosts'])==62 and a['compiled'] and a['applied']
 assert a['assets']['stamps']>=69 and not a['assets']['failed'] and a['assets']['compiled']==18
 assert a['world']==[2560,1440],a['world']
 # A retimed, relocated, relit or redesigned scene has to be filmed again.
 shot=json.loads(sp.check_output(['node','-e',"process.stdout.write(JSON.stringify(require('./chapters/'+process.argv[1]+'.cjs').shots[0]))",c['id']]).decode())
 for k in ['id','keys','frames','stride','contacts','smooth','style','tapAt','sec','readers','door','follow','belowUntil','belowFrom','below','rail','vehicle']:
  assert shot.get(k)==log['shot'].get(k),('Changed roll',c['key'],k)
 return raw
def develop(c,force=False):
 return expose(c,valid(c),force)

def expose(c,raw,force=False,d=d):
 key=c['id']
 info=d/(key+'.json')
 paths=[d/(key+x+'.mp4') for x in ('','-720')]
 if not force and all(t.is_file() and t.stat().st_mtime>raw.stat().st_mtime for t in paths) and info.is_file() and c==json.loads(info.read_text(encoding='utf-8')):
  print(key,'ready');return
 t0=time.time()
 needed=[Path('work/letters')/(e['id']+'.png') for e in c['events']]
 if 'offset' in c:
  assert all(x.is_file() for x in needed)
 elif force or not all(x.is_file() for x in needed):sp.run(['node','tools/edit.cjs','plates',key],check=True)
 # Seek to a whole second in the previous GOP. Trim by integer frame
 # numbers with a 60 Hz clock. No padding, rate filters or interpolation.
 start=c.get('offset',0)
 cue=max(0,start//60-2)
 skip=start-cue*60
 opt=cmd('-threads',4,*(['-ss',cue] if cue else []),'-i',raw)
 trim=f",trim=start_frame={skip}:end_frame={skip+c['frames']},setpts=PTS-STARTPTS" if 'offset' in c else ''
 layers=['[0:v]settb=1/60'+trim+(',fade=t=in:s=0:n=48' if key=='daybreak' else '')+'[v0]']
 for i,(e,r) in enumerate(zip(c['events'],needed)):
  opt+=['-threads','1','-framerate','60','-i',str(r)]
  a,b,f=e['start'],e['end'],e['fade']
  length=b-a
  layers.append(f'[{i+1}:v]scale=out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuva444p,loop=loop={length-1}:size=1:start=0,settb=1/60,setpts=N,fade=t=in:s=0:n={f}:alpha=1,fade=t=out:s={length-f-1}:n={f}:alpha=1,setpts=PTS+{a}[t{i}]')
  y='0' if e['type']=='start' else 'H-h'
  layers.append(f"[v{i}][t{i}]overlay=x=0:y={y}:eval=init:format=yuv444:eof_action=pass:repeatlast=0:enable='between(n,{a},{b-1})'[v{i+1}]")
 n=len(needed)
 if key=='home':
  layers.append(f'[v{n}]fade=t=out:s={c["frames"]-79}:n=78,split=2[big][little]')
 else:layers.append(f'[v{n}]split=2[big][little]')
 layers.append('[big]scale=2560:1440:flags=bicubic+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1[hd]')
 layers.append('[little]scale=1280:720:flags=lanczos+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1[lo]')
 opt+=['-filter_complex_threads','3','-filter_complex',';'.join(layers),'-progress',str(d/(key+'.txt'))]
 for p,m,threads,preset,crf,limit,buf in zip(paths,['hd','lo'],[8,4],['fast','fast'],[16,18],[60000,12900],[95000,20500]):
  opt+=['-map','['+m+']','-an','-c:v','libx264','-pix_fmt','yuv420p','-preset',preset,'-threads',str(threads),'-crf',str(crf),'-profile:v','high','-g','120','-keyint_min','30','-x264-params','open-gop=0:b-pyramid=normal:aq-mode=3','-maxrate',str(limit)+'k','-bufsize',str(buf)+'k','-fps_mode','passthrough','-video_track_timescale','60000','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(p.with_suffix('.part.mp4'))]
 print('develop',key,'frames',c['frames'],flush=True)
 sp.run(opt,check=True)
 for p in paths:
  tmp=p.with_suffix('.part.mp4')
  assert imageio_ffmpeg.count_frames_and_secs(str(tmp))[0]==c['frames'],p
 for p in paths:p.with_suffix('.part.mp4').replace(p)
 info.write_text(json.dumps(c,ensure_ascii=False,indent=1),encoding='utf-8')
 print('exposed',key,'frames',c['frames'],'seconds',round(time.time()-t0,1),'MB',[round(p.stat().st_size/1e6,1) for p in paths],flush=True)
if __name__=='__main__':
 ids=[i for i in sys.argv[1:] if i!='--force']
 for c in areas(ids):develop(c,'--force' in sys.argv)
