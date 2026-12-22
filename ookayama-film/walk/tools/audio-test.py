"""Verify that the encoded stereo soundtrack follows the same frame clock."""
from develop import *
import tempfile,re
sys.path.insert(0,str(root.parent/'after-class'/'work'/'lib'))
import soundfile as sf
import numpy as np
S=48000

def inspect(media,wav):
 media=Path(media);wav=Path(wav)
 meta=sf.info(str(wav))
 assert meta.channels==2 and meta.samplerate==S and meta.frames%800==0
 # AAC-LC works in 1024 sample blocks. A demuxer may expose encoder padding at
 # the tail. Check the beginning, the full length, and the tail independently.
 args=cmd('-loglevel','info','-nostats','-threads',2,'-i',media,'-map','0:a:0','-map_chapters','-1',
          '-filter_threads',1,'-af','ebur128=peak=true:framelog=verbose','-c:a','pcm_f32le','-f','f32le','pipe:1')
 first=0
 energy=error=0.
 samplepeak=0
 regions=[];quiet=[];tail=0
 with tempfile.TemporaryFile() as out, sf.SoundFile(str(wav)) as ref:
  with sp.Popen(args,stdout=sp.PIPE,stderr=out) as ffm:
   while True:
    b=ffm.stdout.read(S*8*2)
    if not b:break
    a=np.frombuffer(b,dtype='<f4').reshape(-1,2)
    x=ref.read(len(a),dtype='float32',always_2d=True)
    n=len(x)
    tail+=len(a)-n
    if not n:continue
    a=a[:n]
    assert np.isfinite(a).all()
    s=float(np.sum(x*x,dtype='float64'))
    e=float(np.sum((a-x)**2,dtype='float64'))
    signal=float(np.sum(a*a,dtype='float64'))
    power=10*math.log10(signal/(2*n)+1e-15)
    if power< -55 and n==2*S:quiet.append(first/S)
    snr=10*math.log10((s+1e-12)/(e+1e-12))
    corr=float(np.sum(x*a,dtype='float64'))/(math.sqrt(s*signal)+1e-15)
    if s>.0001 and n>.12*S:regions.append((first/S,round(corr,6),round(snr,3)))
    energy+=s;error+=e
    samplepeak=max(samplepeak,float(np.max(np.abs(a))))
    first+=n
   code=ffm.wait()
  out.seek(0)
  log=out.read().decode('utf8',errors='replace')
 assert code==0,log[-2500:]
 assert first==meta.frames and 0<=tail<1024,(first,meta.frames,tail)
 def metric(k,u):
  m=re.findall(r'\s'+k+r':\s+([0-9.-]+) '+u,log)
  if not m:raise ValueError(log[-1600:])
  return float(m[-1])
 r={'file':str(media),'sampleFrames':first,'seconds':first/S,'expectedFrames':first//800,'paddingSamples':tail,
    'integrated':metric('I','LUFS'),'LRA':metric('LRA','LU'),'truePeak':metric('Peak','dBFS'),
    'absPeak':round(samplepeak,6),'snr':round(10*math.log10(energy/error),3),'regions':len(regions),
    'minCorrelation':min(regions,key=lambda p:p[1]),'quiet':quiet}
 print(json.dumps(r,ensure_ascii=False),flush=True)
 target=root/'work/qa'/(media.stem+'-audio.json')
 target.write_text(json.dumps({**r,'testWindows':regions},ensure_ascii=False,indent=1),encoding='utf8')
 assert r['truePeak']<0 and samplepeak<1 and r['snr']>12 and not quiet,(media,r)
 assert r['minCorrelation'][1]>.89,(media,r['minCorrelation'])

if __name__=='__main__':
 for f in sys.argv[1:]:
  k=Path(f).stem.removesuffix('-720p')
  if k=='Ookayama-Five-Minutes' or k=='35-Five-Opening':wav=Path('work/trailer/Ookayama-Five-Minutes.wav')
  elif k=='05-From-The-Train':wav=d/'station-only.wav'
  else:wav=d/(k+'.wav')
  inspect(f,wav)
