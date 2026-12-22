"""Unoccupied room tone from the supplied location recordings."""
from functools import lru_cache
from acoustics import file,frames,eq,rms,S,np,signal,sf,stereo,place,fade,blank
from listen import sounds
from scipy import ndimage
@lru_cache(3)
def take(name):
 # Suppress individual transients and calls across both channels together.
 # Preserve the stereo phase and the actual noise floor of the room.
 y=eq(file(sounds[name]),82,8012,3)
 chans=[]
 size=2048;hop=480
 for k in range(2):
  freq,time,z=signal.stft(y[:,k],fs=S,nperseg=size,noverlap=size-hop)
  chans.append(z)
 a=np.maximum(np.abs(chans[0]),np.abs(chans[1]))
 db=20*np.log10(a+1e-10)
 s=ndimage.gaussian_filter(db,(1.9,3.5))
 base=np.percentile(s,24,axis=1)
 excess=np.maximum(0,s-base[:,None]-1.33)
 att=10**(-.974*ndimage.gaussian_filter(ndimage.maximum_filter(excess,size=(6,9)),(2,3.52))/20)
 return np.stack([signal.istft(z*att.astype('float32'),fs=S,nperseg=size,noverlap=size-hop)[1][:len(y)] for z in chans],axis=1)
def airprint(name,skip,length):
 return take(name)[frames(skip):frames(skip+length)].copy()
if __name__=='__main__':
 from pathlib import Path
 import os
 os.chdir(Path(__file__).resolve().parents[1])
 ls=[]
 for n,a,b in [('class-room-quiet1',7,14),('quiet-residential-area2',17,24),('quiet-residential-area1',8,15)]:
  v=eq(airprint(n,a,b-a),110,3492,3)
  ls.append(fade(v,.05,.18)*(.042/rms(v)))
 sf.write('work/qa/roomtone.wav',np.vstack(ls),S)
