from technique import *
from scipy.signal import butter,sosfiltfilt
ev=json.loads(subprocess.check_output(['node','keymotion.js']))
def measure(file):
 poses=np.asarray(json.load(open(file))['series'])
 print(file)
 for hand,m in enumerate(poses):
  j=m[:,13:].reshape(N,5,4,3)
  wrist=m[:,1:4];f=j[:,:,3]
  mask=(T>=7.085)&(T<=14.8)
  for name,points in [('wrist',wrist[:,None,:]),('tip',f),('interior',j[:,:,:3].reshape(N,15,3))]:
   v=np.linalg.norm(np.diff(points,axis=0),axis=-1)*60
   a=np.linalg.norm(np.diff(points,n=2,axis=0),axis=-1)*3600
   hi=np.linalg.norm(sosfiltfilt(butter(4,6.,btype='highpass',fs=60,output='sos'),points,axis=0),axis=-1)
   hi10=np.linalg.norm(sosfiltfilt(butter(4,10.,btype='highpass',fs=60,output='sos'),points,axis=0),axis=-1)
   print(hand,name,'RMS6/10',round(np.sqrt(np.mean(hi[mask]**2)),4),round(np.sqrt(np.mean(hi10[mask]**2)),4),'speed max,p90',np.round([np.max(v[mask[:-1]]),np.percentile(v[mask[:-1]],90)]),'acceleration med,p90,max',np.round(np.percentile(a[mask[:-2]],[50,90,100])))
  slip=[]
  for e in ev[hand]:
   t=(T>e['t']+.012)&(T<e['end']-.012)
   pose=f[t,e['f'],:]
   d=np.ptp(pose,axis=0)
   slip.append([np.linalg.norm(d),e['t'],*d])
  print('Held keys drift percentiles',np.percentile(slip,[50,90,100],axis=0)[:,[0,2,3,4]].round(1).tolist())
  print('Largest drifts',np.round(sorted(slip,reverse=True)[:6],2))
if __name__=='__main__':
 for file in sys.argv[1:]:measure(file)

