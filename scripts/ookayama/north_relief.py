"""Resample the Tokyo bare-earth returns in our metre frame.
Usage: python scripts/ookayama/north_relief.py out/ookayama-study/survey
No ortho/colour bands. Profiles are reproducible using only the DTM tiles.
"""
from pathlib import Path
import base64
import sys
import numpy as np
import json
import scipy.ndimage as nd
import tifffile
from survey_context import grid

d=Path(sys.argv[1])
tiles=np.empty((2400,4800),dtype=np.float32)
for r in range(2):
    for c in range(3):
        tiles[r*1200:(r+1)*1200,c*1600:(c+1)*1600]=tifffile.imread(d/f"09LD46{r+4}{c+4}-grd25.tif")
# Integer samples in the same frame as toXY(). Light smoothing only, to
# suppress centimetre-scale spikes and leave the original embankments intact.
bounds=[-568,65,46,556]
X,Y=np.meshgrid(np.arange(bounds[0],bounds[2]+1),np.arange(bounds[1],bounds[3]+1))
p=grid(np.stack([X,Y],axis=-1))*2+.5
z=nd.map_coordinates(tiles,[p[:,:,1],p[:,:,0]],order=1)
assert (z>0).all() and np.isfinite(z).all(), (z.min(),z.max())
z=nd.gaussian_filter(z,.49)
# Differential coding makes constant terraces compress well.
base=int(np.floor(z.min()))
unit=max(.10,int(np.ceil((z.max()-base)*100/255))*.01)
u=np.rint((z-base)/unit).astype("i")
assert 0<=u.min() and u.max()<=255
a=np.diff(u,axis=1,prepend=0).astype('uint8')
payload=dict(source="東京都デジタルツイン実現プロジェクト 23区 09LD46（加工）",bounds=bounds,step=1,base=base,unit=unit,
             delta=base64.b64encode(a.tobytes()).decode("ascii"))
target=Path("public/map-3d/ookayama-relief.json")
target.write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':'))+"\n",encoding="utf8")
print(a.shape,round(z.min(),2),round(z.max(),2),target.stat().st_size)
