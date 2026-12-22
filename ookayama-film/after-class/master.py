"""Integrated loudness with one static gain for the entire day. Keep contrast between spaces."""
from pathlib import Path
import subprocess, json, re, imageio_ffmpeg as video, os
os.chdir(Path(__file__).resolve().parent)
exe=video.get_ffmpeg_exe()
def measure(f):
 s=subprocess.run([exe,'-nostdin','-hide_banner','-i',str(f),'-vn','-af','loudnorm=I=-17.5:TP=-1.4:LRA=13:print_format=json','-f','null','-'],stderr=subprocess.PIPE,check=True).stderr.decode('utf8',errors='replace')
 m=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',s)[-1])
 return {k[6:]:float(v) for k,v in m.items() if k.startswith('input_')}
if __name__=='__main__':
 inp='work/location.wav'
 out='audio/Master.wav'
 before=measure(inp)
 add=-17.5-before['i']
 print('Source',before,'linear gain',round(add,2),'dB',flush=True)
 filt=f'volume={add:.3f}dB,alimiter=limit=0.795:attack=5:release=103:level=0:latency=1,apad=whole_len=9696000,atrim=end_sample=9696000'
 subprocess.run([exe,'-nostdin','-v','error','-y','-i',inp,'-af',filt,'-ar','48000','-c:a','pcm_s24le',out],check=True)
 after=measure(out)
 print('Master',after)
 json.dump({'in':before,'gain':add,'result':after},open('work/levels.json','w'))
 assert -18<after['i']<-17 and after['tp']<=-1.1

