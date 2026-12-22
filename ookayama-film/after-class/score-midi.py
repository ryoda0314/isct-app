"""Export the piano take, preserving the recorded timings and the sustain pedal."""
import json,struct,os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
score=json.loads(Path('work/keys.json').read_text())
ppq=960
def varint(n):
 assert n>=0
 data=[n&127];n>>=7
 while n:data.append(128|(n&127));n>>=7
 return bytes(data[::-1])
def meta(event,s):
 b=s.encode('utf8')
 return bytes([255,event])+varint(len(b))+b
def tick(t):return round(t*(2*ppq))
events=[(0,-3,meta(3,'After Class | Ookayama')),(0,-2,b'\xff\x51\x03\x07\xa1\x20'),(0,-1,bytes([192,0]))]
keys=score['keys']
for i,(t,note,v,dur) in enumerate(keys):
 end=min(t+dur,next((nt for nt,n,*_ in keys[i+1:] if n==note),1000.))
 events.append((tick(t),3,bytes([144,note,v])))
 events.append((tick(end),1,bytes([128,note,33])))
for a,b in score['pedals']:
 events.append((tick(a),2,bytes([176,64,112])))
 events.append((tick(b),0,bytes([176,64,0])))
events.append((tick(45.5),99,b'\xff\x2f\x00'))
track=bytearray();now=0;playing=set()
for t,_,data in sorted(events):
 track+=varint(t-now)+data;now=t
 if data[0]==144:
  assert data[1] not in playing
  playing.add(data[1])
 elif data[0]==128:
  playing.remove(data[1])
assert now==tick(45.5) and not playing and len(keys)==159
header=struct.pack('>4sIHHH4sI',b'MThd',6,0,1,ppq,b'MTrk',len(track))
Path('audio/After-Class-piano.mid').write_bytes(header+track)
print('Piano MIDI',len(keys),'notes,',len(score['pedals']),'pedal changes;',now/(ppq*2),'seconds')

