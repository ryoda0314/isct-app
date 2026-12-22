"""Evaluate the local 4:4:4 camera codec on the same full-sized frames.
A captured frame always goes through the full-range conversion exactly once.
"""
from develop import *
import re
sensor=Path('work/qa/clock')
dest=Path('work/qa/codecs')
dest.mkdir(exist_ok=True)
flt='scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv444p'
settings={
 'direct':'copy',
 'master':'libx264 -preset veryfast -crf 10 -threads 4',
 'rapid':'libx264 -preset ultrafast -crf 8 -threads 4',
 'archival':'h264_nvenc -preset p3 -tune lossless -profile:v high444p -rc constqp -qp 0 -bf 0 -surfaces 6',
 'camera':'h264_nvenc -preset p4 -tune hq -profile:v high444p -rc constqp -qp 5 -bf 0 -surfaces 6',
 'press':'h264_nvenc -preset p4 -tune hq -profile:v high444p -rc constqp -qp 8 -bf 0 -surfaces 6'
}
def run(name,repeats=1):
 src=[sensor/f'{key}-parallel-{k}.jpg' for key in ['east','classrooms'] for k in range(16)]
 pic=[path.read_bytes() for path in src]
 out=dest/(name+'.mp4')
 opt=cmd('-threads',2,'-f','image2pipe','-framerate',60,'-vcodec','mjpeg','-i','pipe:0','-filter_threads',2,'-vf',flt,'-c:v',*settings[name].split(),'-g',120,'-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-an','-movflags','+faststart',out)
 if name=='direct':
  opt=cmd('-threads',2,'-f','image2pipe','-framerate',60,'-vcodec','mjpeg','-i','pipe:0','-c:v','copy','-video_track_timescale','60000',out)
 k=time.time()
 with sp.Popen(opt,stdin=sp.PIPE) as pr:
  for j in range(repeats):
   for b in pic:pr.stdin.write(b)
  pr.stdin.close()
  assert pr.wait()==0
 elapsed=time.time()-k
 n=len(pic)*repeats
 mb=out.stat().st_size/1e6
 print(name,n,'time',round(elapsed,2),'fps',round(n/elapsed,2),'MB',round(mb,3),'KB/frame',round(1000*mb/n),flush=True)
 assert imageio_ffmpeg.count_frames_and_secs(str(out))[0]==n
 second='[1:v]'+flt+'[coded];[orig][coded]' if name=='direct' else '[orig][1:v]'
 opt=cmd('-v','info','-threads',2,'-f','image2pipe','-framerate',60,'-vcodec','mjpeg','-i','pipe:0','-threads',3,'-i',out,'-filter_complex_threads',2,'-filter_complex','[0:v]'+flt+'[orig];'+second+'psnr','-f','null','-')
 with sp.Popen(opt,stdin=sp.PIPE,stderr=sp.PIPE) as pr:
  _,diag=pr.communicate(b''.join(pic)*repeats)
  if pr.wait():raise RuntimeError(diag[-860:])
 stats=diag.decode(errors='replace')
 print(name,[b.split('PSNR ')[-1] for b in stats.splitlines() if 'PSNR ' in b][-1:],flush=True)
if __name__=='__main__':
 for name in sys.argv[1:]:
  try:run(name)
  except Exception as e:print('codec',name,str(e)[:185])
