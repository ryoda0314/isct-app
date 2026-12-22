from acoustics import *
sounds={}
for f in ['sel','komori','onjin']:
 for path in (ROOT/f).rglob('*.mp3'):sounds.setdefault(path.stem,path)
if __name__=='__main__':
 length=float(sys.argv[1]);names=sys.argv[2:]
 a=blank(len(names)*(length+.135))
 for i,f in enumerate(names):
  f,_,start=f.partition(':')
  x=file(sounds[f],float(start or 0),length)
  y=x[:int(len(x)//480*480)].reshape(-1,960)
  peaks=np.sqrt((y*y).mean(axis=1))
  hits=signal.find_peaks(peaks,distance=30,prominence=np.max(peaks)*.16)[0]
  print(f,round(len(x)/S,2),db(peak(x)),db(rms(x)),''.join(' .-=+*#%@'[i] for i in (np.power(np.max(peaks[:len(peaks)//4*4].reshape(-1,4),axis=1)/np.max(peaks),.63)*8).astype(int)),(hits*.01).round(2).tolist())
  place(a,fade(x,.025,.11),i*(length+.135),min(.84/peak(x),.101/rms(x)))
 save('work/listen.mp3',a,bits=None)
