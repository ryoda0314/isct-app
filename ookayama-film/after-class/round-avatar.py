"""Export a local cut of Roomwear90 with continuous, unpainted fingertips."""
from pathlib import Path
import os,sys,struct,json
sys.path.insert(0,'work/lib')
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
base=Path(os.environ.get('OOKAYAMA_ACTOR',str(Path.home()/'Desktop'/'v')))
model=base/'deliverables'/'ScienceTokyo-Roomwear90.vrm'
output=Path(__file__).resolve().parent/'ScienceTokyo-Roomwear90-NoNails.vrm'
def read(file):
 data=file.read_bytes()
 assert struct.unpack_from('<4sII',data)==(b'glTF',2,len(data))
 size,kind=struct.unpack_from('<I4s',data,12)
 assert kind==b'JSON' and struct.unpack_from('<I4s',data,20+size)==(len(data)-28-size,b'BIN\0')
 return json.loads(data[20:20+size]),data[28+size:]
g,raw=read(model)
def arr(i):
 a=g['accessors'][i]
 v=g['bufferViews'][a['bufferView']]
 t={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]
 k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
 d=np.dtype(t).itemsize
 assert 'sparse' not in a and not a.get('byteOffset') and v.get('byteStride',d*k)==d*k and v['byteLength']==a['count']*k*d
 return np.ndarray((a['count'],k),dtype=t,buffer=raw,offset=v.get('byteOffset',0))
def islands(p):
 xyz=arr(p['attributes']['POSITION'])
 ids=arr(p['indices']).reshape(-1,3)
 n=len(xyz)
 assert ids.max()==n-1
 mat=coo_matrix((np.ones(3*len(ids),np.uint8),(ids.ravel(),ids[:,[1,2,0]].ravel())),shape=(n,n))
 return connected_components(mat,directed=False)[1]
def attrs(p):
 return {idx for group in [p['attributes'],*p.get('targets',[])] for idx in group.values()}
parts=[i for i,m in enumerate(g['meshes']) if m['name'].startswith('left.Little nail · skin')]
assert len(parts)==2
changes={}
keep=None
for mid in parts:
 m=g['meshes'][mid]
 p,=m['primitives']
 xyz=arr(p['attributes']['POSITION'])
 comp=islands(p)
 js=arr(p['attributes']['JOINTS_0'])
 weights=arr(p['attributes']['WEIGHTS_0'])
 remove={}
 for i,n in enumerate(np.bincount(comp)):
  if n!=525:continue
  sel=comp==i
  patch=xyz[sel]
  assert np.ptp(patch,axis=0).max()<.014 and abs(patch[:,0]).min()>.59
  jj=np.argmax(np.bincount(js[sel].ravel(),weights=weights[sel].ravel()))
  name=g['nodes'][g['skins'][0]['joints'][jj]]['name']
  remove[name]=i
 assert set(remove)=={s+f+'Distal' for s in ['left','right'] for f in ['Thumb','Index','Middle','Ring','Little']}
 mask=~np.isin(comp,list(remove.values()))
 if keep is not None: assert np.array_equal(mask,keep)
 keep=mask
 new=np.cumsum(mask)-1
 ix=arr(p['indices']).reshape(-1,3)
 kept=mask[ix[:,0]]
 assert (kept[:,None]==mask[ix]).all()
 changes[p['indices']]=new[ix[kept]].astype(ix.dtype).reshape(-1,1)
 for i in attrs(p):
  changes[i]=arr(i)[mask]
 print(m['name'],len(remove),'islands removed,',int(mask.sum()),'vertices and',int(kept.sum()),'triangles kept')
 # Keep the existing node paths, rig and expression bindings for the artist's tools.
other={idx for j,m in enumerate(g['meshes']) if j not in parts for p in m['primitives'] for idx in attrs(p)|{p.get('indices')}}
assert other.isdisjoint(changes)
rewritten={}
for i,val in changes.items():
 a=g['accessors'][i]
 k=a['bufferView']
 assert k not in rewritten and sum(v.get('bufferView')==k for v in g['accessors'])==1
 rewritten[k]=val.tobytes()
 a['count']=len(val)
 for key,fn in [('min',np.min),('max',np.max)]:
  if key in a:a[key]=fn(val,axis=0).tolist()
buf=bytearray()
assert len(g['buffers'])==1
for i,v in enumerate(g['bufferViews']):
 off=v.get('byteOffset',0)
 block=rewritten.get(i) or raw[off:off+v['byteLength']]
 v['byteOffset']=len(buf)
 v['byteLength']=len(block)
 buf.extend(block)
 buf.extend(b'\x00'*(-len(buf)%4))
g['buffers'][0]['byteLength']=len(buf)
header=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode()
header+=b' '*(-len(header)%4)
with output.open('wb') as out:
 out.write(struct.pack('<4sIII4s',b'glTF',2,len(header)+len(buf)+28,len(header),b'JSON'))
 out.write(header)
 out.write(struct.pack('<I4s',len(buf),b'BIN\0'))
 out.write(buf)
g,raw=read(output)
for mid in parts:
 p,=g['meshes'][mid]['primitives']
 assert len(np.unique(islands(p)))==6
 for i in attrs(p)|{p['indices']}:assert np.array_equal(arr(i),changes[i])
print(output.name,output.stat().st_size,'bytes. Both hand surfaces, all ten fingers and eight morphs intact.')

