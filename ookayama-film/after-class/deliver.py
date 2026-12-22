"""Encode the alternate copy from the approved master and verify the piano insert."""
from pathlib import Path
from master import exe,measure
import subprocess as sp,sys,os
import numpy as np
import json,re
def video(*flags):
 sp.run([exe,'-nostdin','-y','-v','error','-xerror',*map(str,flags)],check=True)
def light():
 src=Path('Ookayama-After-Class.mp4')
 target=src.with_stem(src.stem+'-720p')
 tmp=Path('work')/target.name
 assert src.is_file()
 # Maintain 60 distinct phases per second. The bit-rate ceiling is low enough
 # for transferring the lightweight version as a single file.
 video('-threads',5,'-i',src,'-map','0:v:0','-map','0:a:0','-map_chapters',0,'-map_metadata',0,
       '-vf','scale=1280:720:flags=lanczos+accurate_rnd,format=yuv420p',
       '-c:v','libx264','-threads',8,'-profile:v','high','-preset','medium','-crf',21,
       '-maxrate','3500k','-bufsize','6900k','-g',180,
       '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-color_range','tv',
       '-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
       '-af','atrim=end_sample=9696000','-c:a','aac','-b:a','192k','-ar',48000,
       '-t','202','-movflags','+faststart',tmp)
 assert 0<tmp.stat().st_size<100000000
 tmp.replace(target)
 print(target,target.stat().st_size,'bytes',flush=True)
def piano():
 src=Path('Ookayama-Piano.mp4')
 info=sp.run([exe,'-hide_banner','-i',src],capture_output=True).stderr.decode('utf8','replace')
 for marker in ['00:00:45.50','Video: h264','1920x1080','60 fps','bt709','Audio: aac','48000 Hz, stereo']:
  assert marker in info,info
 video('-ss','27.65','-i',src,'-frames:v',1,'-q:v',1,src.with_suffix('.jpg'))
 # Decode every frame at 1/12 scale and compare against an independently
 # downmixed copy of the stereo piano. Check for a lost first frame or a
 # duplicated gesture frame even in the quiet part of the cadence.
 def sample(p):
  return np.frombuffer(sp.check_output([exe,'-v','error','-xerror','-i',str(p),'-map','0:a:0','-ac','1','-ar','16000','-f','f32le','pipe:1']),dtype=np.float32)
 reference=sample('audio/After-Class-piano.wav')
 heard=sample(src)
 assert len(reference)==728000 and abs(len(reference)-len(heard))<350
 match=float(np.corrcoef(reference,heard[:len(reference)])[0,1])
 assert match>.993,match
 raw=sp.check_output([exe,'-v','error','-xerror','-threads','5','-i',str(src),'-map','0:v:0','-vf','scale=160:90:flags=area','-pix_fmt','gray','-fps_mode','passthrough','-f','rawvideo','pipe:1'])
 a=np.frombuffer(raw,np.uint8).reshape(-1,90,160)
 assert len(a)==2730,len(a)
 changes=np.mean(np.abs(np.diff(a.astype('int16'),axis=0)),axis=(1,2))
 # Repeated frames over 1/10 second, or an unplanned hard cut, are suspect.
 repeated=np.where((np.convolve((changes<.02).astype(int),np.ones(6),'valid')==6))[0]
 assert not any((repeated>30)&(repeated<2650)),repeated
 assert changes[45:-66].max()<14
 result={'frames':len(a),'seconds':len(a)/60,'audio_correlation':round(match,6),'peak_frame_change':round(float(changes[45:-66].max()),3),'audio':measure(src),'bytes':src.stat().st_size}
 Path('work/piano.review.json').write_text(json.dumps(result,indent=2),encoding='utf8')
 print('verified piano',result,flush=True)
if __name__=='__main__':
 if len(sys.argv)==1 or 'piano' in sys.argv:piano()
 if len(sys.argv)==1 or 'light' in sys.argv:light()

