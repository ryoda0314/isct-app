"""Compare the two bands of the Honkan pendant in seven 4K views.

Read-only analysis of crops from IMG_1380.MOV, with NumPy and Pillow.
Run locally, never import these frames in the application. For the two
steepest views only inspect the outer contour and colour. The lower rail
is partly hidden and cannot be tracked reliably. The remaining five
show the gap between the two rails. All samples are from the daytime.

The two camera fits are differentiated so that rim centring and changes
to the actual geometry can be assessed separately. For each paired PNG,
the left half contains the unaltered pixels of the camera frame. The
right has the same region rendered at the same resolution. A 4 px gutter
occupies columns [half-2,half+2). Values x and y are the original crop
origin for the right half including its two gutter pixels.
"""
from pathlib import Path
from sys import argv

import numpy as np
from PIL import Image


root = Path(__file__).resolve().parents[3] / 'out/ookayama-study'
# Seconds, view label, x, y, half width, height, two camera estimates.
# Camera = app east, north, elevation, heading, inclination, vertical FOV, roll.
views = [
    (18.5, "hold18", 1942, 740, 366, 608,
     [29.87028, 17.22299, 35.99485, 106.47636, 130.43334, 63.81914, 5.70248],
     [29.79372, 17.33569, 35.9251, 107.17734, 130.46458, 63.88743, 6.56782]),
    (19.4, "hold19", 1854, 332, 442, 608,
     [29.99254, 16.85668, 35.80494, 100.80911, 121.21404, 62.32783, 5.22587],
     [29.97133, 16.82326, 35.81892, 100.65032, 121.00713, 62.01852, 5.24848]),
    (20.45, "hold20", 1710, 0, 490, 516,
     [30.68816, 15.99445, 35.88581, 92.71976, 113.36013, 62.29037, 2.67713],
     [30.57544, 15.98559, 35.79544, 92.64011, 113.55027, 62.09572, 2.55248]),
    (22.4, "hold22", 1402, 376, 578, 600,
     [32.28196, 14.92147, 35.81602, 61.61973, 144.45347, 62.30209, 11.38464],
     [32.22222, 14.88141, 35.79833, 61.81048, 143.90722, 61.42967, 11.32402]),
    (24.78, "hold24", 1054, 376, 594, 672,
     [34.62896, 14.53694, 35.81708, 340.3065, 138.09521, 63.86856, 11.81103],
     [34.51516, 14.50531, 35.94818, 341.8853, 137.52043, 64.20384, 13.19596]),
    (51.9, "row51", 1630, 0, 450, 632,
     [49.97822, 15.28162, 35.87811, 242.01166, 112.26652, 62.74516, 8.62016],
     [49.89391, 15.252, 35.91297, 241.54182, 112.2625, 64.16553, 8.55704]),
    (53.25, "row53", 2146, 28, 414, 640,
     [48.45102, 15.77295, 35.79196, 235.77793, 105.34664, 62.40249, 5.44492],
     [48.38087, 15.76717, 35.78565, 235.48702, 105.38273, 62.78878, 5.05572]),
]


def sections(t, w, prefix):
    path = root / (prefix + str(t) + '.png')
    with Image.open(path) as image:
        im = np.asarray(image.convert('RGB'), dtype=int)
    assert im.shape[1] == 2*w
    return im[:, :w], im[:, w:]


def luminous(im):
    r, g, b = im.transpose(2, 0, 1)
    return (r > 196) & (r > b + 41) & (g > 146) & (g > b + 12)


def project(cam,pts,W,H):
    x,y,z,yaw,pitch,fov,roll=cam
    a,e,b,r=np.deg2rad([yaw-7.704,pitch-90,fov*.5,roll])
    dx,dy,dz=(pts-[x,y,z]).T
    d=dx*np.sin(a)+dy*np.cos(a)
    scale=H*.5/np.tan(b)/np.maximum(.1,d*np.cos(e)+dz*np.sin(e))
    u=dx*np.cos(a)-dy*np.sin(a)
    v=dz*np.cos(e)-d*np.sin(e)
    return np.column_stack((W*.5+scale*(u*np.cos(r)-v*np.sin(r)),
                            H*.5-scale*(v*np.cos(r)+u*np.sin(r))))



def basis(k):
    t,n,x,y,w,h,X,Y,Z,yaw,pitch,fov,roll=k
    c,s=.99097643968,-.13403617422
    A,B=X-39.077238113,Y-6.324150001
    v=np.array([c*A+s*B,-s*A+c*B,Z-34.30,yaw,pitch,fov,roll])
    return v,np.array([(-2 if t<36 else 1 if t>53 else 2)*3.518,8.534,4.435]),np.array([x,y])


def cors(c,r=0,z=0,N=128):
    a=np.arange(N)*np.pi*2/N
    return c+np.stack([r*np.cos(a),r*np.sin(a),z+0*a],axis=1)


def uv(v,pts,x):
    return project(v,pts,3840,2160)-x


# Refine the *rim only*, masking the diffuser, lamp straps and chains.
# Find the outward transition from dark metal to ceiling at the rim.
def outline(cam,c,off):
    # Cylinder upper and lower arcs, take outer one
    q=uv(cam,np.vstack([cors(c,.384,z) for z in [-.008,.011]]),off).reshape(2,128,2)
    ctr=uv(cam,np.array([c]),off)
    j=np.argmax(np.linalg.norm(q-ctr,axis=2),axis=0)
    return q[j,np.arange(128)]


def sample(img,P):
    h,w=img.shape[:2]
    x,y=np.moveaxis(np.rint(P).astype('i'),-1,0)
    inside=(x>=0)&(x<w)&(y>=0)&(y<h)
    return img[np.clip(y,0,h-1),np.clip(x,0,w-1)],inside


def rimfit(k,a):
    v,c,off=basis(k)
    start=v.copy()
    dark=a[...,1]<116
    for it in range(11):
        P=outline(v,c,off)
        p0=uv(v,np.array([c]),off)
        bulb=uv(v,np.array([c+[0,0,-.217]]),off)
        dp=P-p0
        R=np.linalg.norm(dp,axis=1,keepdims=True)
        u=dp/R
        angle=(u@((bulb-p0)/np.linalg.norm(bulb-p0)).T).ravel()
        # Discard the lower part where straps cover the back rim.
        good=(angle<.63)&(angle>-.946)
        d=np.arange(-52,53)
        Q=P[:,None,:]+u[:,None,:]*d[None,:,None]
        z,inview=sample(dark,Q)
        edge=z[:,:-1]&(~z[:,1:])&inview[:,1:]
        obs=np.max(np.where(edge,d[None,:-1]+.5,-1e3),axis=1)
        good&=(obs>-48)&(obs<48)
        ds=P-np.roll(P,1,axis=0)
        n=np.stack([ds[:,1],-ds[:,0]],axis=1)
        n/=np.linalg.norm(n,axis=1,keepdims=True)
        target=(obs*np.sum(n*u,axis=1))[good]
        J=np.stack([np.sum(n*(outline(v+eps,c,off)-P),axis=1)/1e-4 for eps in np.eye(7)[3:]*1e-4],axis=1)[good]
        weights=1/np.sqrt(1+(target/(3 if it>2 else 15))**2)
        reg=1/np.array([.38,.37,1.8,.63])
        dx=np.linalg.lstsq(np.vstack([J*weights[:,None],np.diag(reg)]),
            np.r_[target*weights,(start-v)[3:]*reg],rcond=None)[0]
        v[3:]+=dx
    return v,c,off


# For each view use six narrow profiles away from the main vertical rib.
# Scale them to the plane through the lamp centre, perpendicular to the
# view. Band distances below are projected lengths, not the metal depth.
XS = np.array([-120, -85, -60, 60, 85, 120])


def scan(k, image):
    cam, c, offset = rimfit(k, image)
    contour = outline(cam, c, offset)
    centre = .5*(contour.max(axis=0) + contour.min(axis=0))
    cap, globe = uv(cam, np.array([c, c-[0, 0, .217]]), offset)
    e = (globe - cap)/np.linalg.norm(globe - cap)
    x = np.array([e[1], -e[0]])
    circle = uv(cam, cors(c, .2, -.217), offset)
    scale = np.linalg.norm(circle-globe, axis=1).max()/200
    y = np.arange(-250, 381)
    grid = globe+(e*y[:, None])[:, None, :]*scale+x*np.arange(-243, 244)[:, None]*scale
    hi = luminous(image)
    on, valid = sample(hi, grid)
    on &= valid

    def front(z, radius):
        ring = uv(cam, cors(c, radius, z, N=512), offset) - globe
        u, v = ring @ x/scale, ring @ e/scale
        return np.array([np.min(v[abs(u-a) < 2.5]) for a in XS])

    # Search in the same interval relative to a reference hoop in both
    # images. Do not pull the marks towards the adopted geometry.
    heights = front(-.272, .199)
    marks = {}
    if k[0] not in (22.4, 24.78):
        for i, approximate in zip(XS, heights):
            s = on[:, 243+i-9:243+i+10].mean(axis=1)
            s = np.convolve(s, np.ones(3)/3, 'same')
            ends = np.flatnonzero(np.diff(np.r_[False, s < .45, False]))
            options = []
            for a, b in zip(ends[::2], ends[1::2]):
                mid = .5*(a+b)+y[0]
                width = b-a
                if not (2 <= width <= 29 and -49 < mid-approximate < 20 and a > 47):
                    continue
                if min(s[a-20:a-1].mean(), s[b+1:b+21].mean()) < .53:
                    continue
                top = np.max(np.where(s[:a] < .45)[0], initial=0)+1
                if 20 < a-top < 73:
                    options.append((abs(mid-approximate)+abs(width-12), y[top], mid, width))
            if options:
                marks[i] = np.array(min(options)[1:])
    return centre, marks, scale, np.median(image[hi], axis=0)


# Positions and lenses unchanged. Align the shade centre only, after
# setting the 3840 x 2160 viewport in the browser. The band and the
# bottom of the glass are deliberately not used in this adjustment.
detail_cameras = {
    "hold18": [29.79372, 17.33569, 35.9251, 107.32128, 130.562719, 63.88743, 6.56782],
    "hold19": [29.97133, 16.82326, 35.81892, 100.809386, 121.07978, 62.01852, 5.24848],
    "hold20": [30.57544, 15.98559, 35.79544, 92.701122, 113.613871, 62.09572, 2.55248],
    "hold22": [32.22222, 14.88141, 35.79833, 61.228488, 143.840903, 61.42967, 11.32402],
    "hold24": [34.51516, 14.50531, 35.94818, 342.534937, 137.234168, 64.20384, 13.19596],
    "row51": [49.89391, 15.252, 35.91297, 241.112233, 112.232881, 64.16553, 8.55704],
    "row53": [48.38087, 15.76717, 35.78565, 235.122928, 105.385221, 62.78878, 5.05572],
}


def suspension():
    # Ceiling rose centres, read in the source crop at four opposing
    # angles. Solve for height on the axis at the centre of the shade.
    y = {18.5: 74, 19.4: 45, 24.78: 75, 53.25: 62}
    for t, label, x, top, w, h, _, q in views:
        if t not in y:
            continue
        k = (t, label, x, top, w, h, *q)
        photo, _ = sections(t, w, 'rooms-pair-')
        v, c, origin = rimfit(k, photo)
        z = np.arange(1.3, 1.76, .001)
        p = uv(v, c + np.column_stack((z*0, z*0, z)), origin)
        i = np.argmin(abs(p[:, 1]-y[t]))
        print(t, 'projected centre height above rim', round(z[i], 3),
              'old and new y residual (px)', np.round(p[[277,180], 1]-y[t], 2))


def report(version):
    print('View | rim centre error px | pairs | wide edge, thin centre, width difference px | RGB error')
    rows, centres, colors = [], [], []
    for t, label, left, top, w, h, initial, adjusted in views:
        file = 'rooms-pair-' if version == 'current' else 'ax-'+version+'-pair-'
        cam = adjusted if version in ('V32', 'V138') else initial
        if version in ('current', 'V139', 'V142', 'V144'):
            cam = detail_cameras[label]
        frames = sections(t, w, file)
        k = (t, label, left, top, w, h, *cam)
        (a, obs, scale, c), (b, sim, _, d) = [scan(k, im) for im in frames]
        diff = np.array([(sim[i]-obs[i])*scale for i in sorted(obs.keys() & sim.keys())])
        med = np.round(np.median(diff, axis=0), 2) if len(diff) else 'crossed bottom only'
        centres.append(np.linalg.norm(a-b))
        colors.append(abs(d-c))
        print(t, round(centres[-1], 2), len(diff), med, (d-c).round().astype(int))
        rows.extend(diff)
    print('median centre (px)', round(np.median(centres), 2), 'valid profiles', len(rows))
    if rows:
        print('absolute median and peak px', np.median(np.abs(rows), axis=0).round(2),
              np.max(np.abs(rows), axis=0).round(2))
    print('absolute RGB median over seven views', np.median(colors, axis=0))


if __name__ == '__main__':
    suspension()
    for group in (argv[1:] or ['current']):
        print(group)
        report(group)
