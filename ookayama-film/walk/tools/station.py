"""A standalone, single-shot station version at the original review address."""
from programme import *
from continuity import review
from pathlib import Path
import hashlib
name='05-From-The-Train'
dest=Path('preview')/(name+'.mp4')
backup=Path('work/superseded')/(name+'-99s.mp4')
tmp=Path('work/qa')/(name+'-new.mp4')
cc,n=read_program(['arrival'])
assert n==2640 and cc[0]['duration']==44
w=d/'station-only.wav'
sound(cc,w)
v=valid(cc[0])
# Use the labelled full resolution print, preserving the sole take's PTS.
args=cmd('-threads','4','-i',d/'arrival.mp4','-i',w,'-map','0:v','-map','1:a',
 '-vf','scale=1920:1080:flags=lanczos+accurate_rnd:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p,setsar=1,fade=in:0:16,fade=out:2603:36',
 '-c:v','libx264','-profile:v','high','-preset','veryfast','-crf','15','-threads','5','-maxrate','35500k','-bufsize','56500k','-fps_mode','passthrough',
 '-g','120','-video_track_timescale','60000','-color_range','tv','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
 '-c:a','aac','-b:a','256k','-metadata','title=大岡山駅　車内から中央改札を通って駅前へ','-movflags','+faststart',tmp)
sp.run(args,check=True)
log=review(tmp,['arrival'])
assert not log['inspect'] and log['count']==n
# Inspect the exact hand-over in the train to hall shot.
# Compare moving image content, independent of decoder presentation time.
from fidelity import brightness
import numpy as np
raw=brightness(v,183,389).astype('int16')[:,4:67,4:-4]
data={'from':390,'to':570,'editions':{}}
for movie in [d/'arrival.mp4',tmp,d/'arrival-720.mp4']:
 y=brightness(movie,181,390).astype('int16')[:,4:67,4:-4]
 err=np.stack([np.mean(np.abs(y-raw[k:k+181]),axis=(1,2)) for k in range(3)],axis=1)
 wrong=(np.flatnonzero(np.argmin(err,axis=1)!=1)+390).tolist()
 data['editions'][movie.name]={'mismatch':wrong,'direct':float(np.median(err[:,1])),
    'adjacent':float(np.median(np.minimum(err[:,0],err[:,2])))}
 assert not wrong,(movie,wrong)
delta=np.mean(np.abs(np.diff(raw,axis=0)),axis=(1,2))
data['step481']=float(delta[481-390])
data['median']=float(np.median(delta[481-390-10:481-390+11]))
assert .50<data['step481']/data['median']<1.7,data
Path('work/qa/arrival-8s.json').write_text(json.dumps(data,indent=1))
print('Station 6.5-9.5 seconds, matched original negative',data,flush=True)
def digest(path):
 with path.open('rb') as r:return hashlib.file_digest(r,'sha256').hexdigest()
backup.parent.mkdir(exist_ok=True)
if dest.exists() and not backup.exists():
 assert dest.stat().st_size==124802842,'unexpected original'
 shutil.copy2(dest,backup)
 assert digest(backup)==digest(dest)
elif dest.exists():
 assert digest(dest)==digest(backup) or (backup.parent/'station-print.txt').read_text()==digest(dest),'review file edited'
(backup.parent/'station-print.txt').write_text(digest(tmp))
tmp.replace(dest)
sp.run(['node','tools/viewer.cjs',name,'arrival'],check=True)
print(dest,round(dest.stat().st_size/1e6,2),'MB')
