"""Render the chamber cues from individual performances in the owner's sample bank."""
import json,subprocess as sp,sys
from pathlib import Path
from programme import music
sessions={
 'chamber':['morning'],'overture':['crossings'],'portico':['gate'],
 'atrium':['gears','lightwell'],'reading':['verso','leaves'],
 'chairs':['rosin'],'avenue':['tower'],'noon':['chalk','luncheon'],
 'airing':['wing','sill'],'stone':['switchback','petals'],'grove':['alley','shade'],
 'westend':['span','stairs'],'steps':['brick','fan'],'terracette':['breeze','circuit'],
 'water':['shadows','ripples'],'evening':['crossing','canal'],
 'returning':['roof','glass','ticket']
}
def record(requested,force):
 cues=[k for _,_,k,_ in music]
 assert cues==[k for seq in sessions.values() for k in seq]
 for key in requested:
  if key not in cues:raise ValueError(key)
 for session,names in sessions.items():
  selected=[k for k in names if (not requested or k in requested) and
    (force or not (Path('work/music')/(k+'.wav')).exists())]
  if selected:sp.run([sys.executable,'tools/'+session+'.py',*selected],check=True)
 print('Complete',sum((Path('work/music')/(k+'.wav')).is_file() for k in cues),'of',len(cues))
if __name__=='__main__':record([k for k in sys.argv[1:] if k!='--force'],'--force' in sys.argv)
