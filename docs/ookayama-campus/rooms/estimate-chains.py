"""Five views of the suspension above the Honkan carriage porch.

python estimate-chains.py [path/to/IMG_1380.MOV]
With a movie read the annotated strips again (Pillow and imageio-ffmpeg).
Without it, work from the 4K observations and cameras recorded below.
"""
from pathlib import Path
import runpy
import sys

import numpy as np

project=runpy.run_path(str(Path(__file__).with_name("estimate-pendants.py")))["project"]

# Time, lamp position / 3.518 m, native image row and x offsets in px
# from the central pipe. No estimate for chains hidden by the pipe or
# each other. Camera = east, north, altitude, yaw, pitch, vFOV, roll.
# Strip = left, top, w, h in 960x540 pixels, then native-pixel row start,
# stop, horizontal intercept and x/y slope in that crop, observed cycle.
samples=[
 (18.500,-2,880,[-28,-9,10,29],
  [29.87028,17.22299,35.99485,106.47636,130.43334,63.81914,5.70248],(486,185,91,152,108,327,67,.184,11.6)),
 (19.400,-2,504,[-32,None,None,35],
  [29.99254,16.85668,35.80494,100.80911,121.21404,62.32783,5.22587],(464,83,110,152,103,308,131.5,.144,13.0)),
 (20.450,-2,20,[-41,None,None,42],
  [30.68816,15.99445,35.88581,92.71976,113.36013,62.29037,2.67713],(428,0,122,129,2,79,184,.064,15.0)),
 (51.900,2,111,[-29,None,None,28],
  [49.97822,15.28162,35.87811,242.01166,112.26652,62.74516,8.62016],(408,0,112,158,57,286,169,.184,14.0)),
 (53.250,1,260,[-29,-13,12,29],
  [48.45102,15.77295,35.79196,235.77793,105.34664,62.40249,5.44492],(537,7,103,160,120,392,103.15,.1825,13.2))
]

def reading(sample,radius):
    sec,station,y,seen,camera,strip=sample
    u,v=camera[:2]-np.array([39.077238113,6.324150001])
    cam=[.99097644*u-.13403617*v,.13403617*u+.99097644*v,
         camera[2]-34.30,*camera[3:]]
    angles=np.arange(4)*np.pi/2
    xx=station*3.518+radius*np.r_[np.cos(angles),0]
    yy=8.535+radius*np.r_[np.sin(angles),0]
    lo,hi=[project(cam,np.column_stack([xx,yy,z*np.ones(5)]),3840,2160)
           for z in (4.463,5.894)]
    delta=hi-lo
    p=lo[:,0]+delta[:,0]*(y-lo[:,1])/delta[:,1]
    offsets=np.sort(p-p[-1])[[0,1,3,4]]
    # Approximate full length by the centre rod. One repeat includes two
    # interleaved links. The first and last links cannot be counted.
    errors=np.array([a-b for a,b in zip(offsets,seen) if b is not None])
    return errors,-2*delta[-1,1]/strip[-1]

def inspect(sample,movie):
    import io, subprocess, imageio_ffmpeg
    from PIL import Image
    x,y,w,h,a,b,c,k,cycle=sample[-1]
    raw=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),"-hide_banner",
        "-loglevel","error","-nostdin","-threads","2","-ss",str(sample[0]),"-i",movie,
        "-frames:v","1","-an","-vf",f"crop={w*4}:{h*4}:{x*4}:{y*4}",
        "-threads","1","-f","image2pipe","-vcodec","png","-"])
    gray=np.asarray(Image.open(io.BytesIO(raw)).convert("L"),dtype=float)
    rows=np.arange(a,b)
    profile=gray[rows[:,None],np.int32(np.round(c+k*rows))[:,None]+np.arange(-4,5)].min(1)
    # The short sample at 20.450 s only contains about five repeats.
    corr=[np.corrcoef(profile[:-n],profile[n:])[0,1] for n in range(4,23)]
    print("  strongest lag",4+np.argmax(corr),"px, r",round(max(corr),3))

if __name__=="__main__":
    best=min(np.linspace(.070,.110,81),key=lambda r:np.mean(
        np.concatenate([reading(s,r)[0] for s in samples])**2))
    print("link axes at radius",round(best,4),"m, using 0.090 m")
    for s in samples:
        errors,links=reading(s,.090)
        print(f"{s[0]:.3f} s | chain x errors (px)",errors.round(2),
              "| repeat (px)",s[-1][-1],"| links ~",round(links,1))
        if len(sys.argv)>1: inspect(s,sys.argv[1])
