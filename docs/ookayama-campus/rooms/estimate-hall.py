"""Fit *views* to distinguish framing from geometry in five local sources.
Coordinates in metres along the 70th Anniversary Hall axes and above the
29.80 m datum. Image points in the annotated widths below. NumPy only.
The same observations are used for fitting and reported residuals.
"""
import numpy as np

def project(cam, points, width, height):
    s,t,z,yaw,pitch,fov=cam
    a,e,b=np.deg2rad([yaw-7.704,pitch-90,fov*.5])
    dx,dy,dz=(points[:,:3]-np.array([s,t,z])).T
    f=height*.5/np.tan(b)
    forward=dx*np.sin(a)+dy*np.cos(a)
    scale=f/(forward*np.cos(e)+dz*np.sin(e))
    return np.column_stack((width*.5+scale*(dx*np.cos(a)-dy*np.sin(a)),
                            height*.5-scale*(dz*np.cos(e)-forward*np.sin(e))))

def solve(name,size,landmarks,initial,limits):
    p=np.asarray(landmarks,float)
    v=np.array(initial,float)
    def residual(v):
        if name.startswith("2018"):
            # The eye has to be above the aisle. The unconstrained fit of
            # this low-resolution image puts it below the stepped floor.
            h=1.1+.308*max(0.,v[0]+11.)
            ground=[min(0.,v[2]-h-1.13)/.035,max(0.,v[2]-h-1.92)/.035]
        else:
            ground=[]
        return np.r_[(project(v,p,*size)-p[:,3:]).ravel()/(size[0]*.014),
                     (v-initial)/np.array(limits),ground]
    for _ in range(32):
        e=residual(v)
        w=(1+e**2)**(-.25)
        j=np.column_stack([(residual(v+d*1e-5)-e)*1e5 for d in np.eye(len(v))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-7)[0]
        new=min((v+step*t for t in (1,.5,.25,.125,0)),
                key=lambda x:np.sqrt(1+residual(x)**2).sum())
        if np.max(abs(v-new))<1e-5:break
        v=new
    delta=np.linalg.norm(project(v,p,*size)-p[:,3:],axis=1)/size[0]
    print(name,len(p),np.round(v,3),round(100*np.median(delta),2),'% of width')
    return v

def lamp(s,d):
    return [s,d+120.55,8.59-.052*(s-1.4)-(.0105-.00011*s)*d*d-.15]

# Manual p.8. Axis heights of three rows, door/rail ends, seat crowns,
# the post and the control plate. The lower part of the first seat and
# the camera height are uncertain. Use x alone for a cropped upright,
# and y alone for the landing edge behind the corner of the apron.
near=[
[1.06,124.75,6.867,675,20],[1.06,125.685,6.70,643,27],[1.06,123.81,6.70,707,27],
[1.12,125.68,4.55,644,151],[1.12,123.81,4.55,705,151],
[-11.05,128.64,2.171,436,299],[-11.05,125.51,2.171,665,304],
[-10.434,128.406,2.3075,461,282],[-10.434,125.735,2.3075,645,281],
[-1.10,128.406,5.183,510,91],[-1.10,125.735,5.183,630,92],
# Centres of the crown and end shoe, projected from the raked seat.
# k70-int-hall rows (0,0), (0,1), (1,0) use floor elevations
# .06109, .06507 and .18828 m and a .92 m back above each floor.
# The shoe sits on the slope at its forward end, below the seat anchor.
[-22.199,126.453,.98109,550,643],[-22.633,126.641,.034,491,979],
[-22.148,126.004,.98507,659,651],[-21.440,126.964,1.10828,463,576]]
p=-25.858
t=126.644
pa=near+[
 [p+.13,t-.008,.95,373,1052],[p+.123,t-.007,2.79,392,18],
 [p-.067,t+.463,2.723,89,154],[p-.067,t+.208,2.723,231,155],
 [p-.067,t+.463,2.105,88,512],[p-.067,t+.208,2.105,234,514],
 [p-.057,t+.301,1.83,187,664],
 # Side of the stage and a point on the landing above the four treads.
 [-23.874,126.30,.95,572,758],[-25.09,125.968,.95,570,1022]]

def fit_return():
    initial=np.array([-28.064,126.159,2.456,88.027,79.219,40.947,.37])
    amps=[1.7,.44,.156,6.,5.,7.,1.4]
    pts=np.asarray(pa+[
        # Extra constraints from the rows further from the camera.
        [-22.621,126.643,.668,501,778],[-21.858,127.09,.795,418,675],
        [-21.877,127.087,.174,411,853],[-21.386,126.517,1.108,559,585],
        [-20.629,126.968,1.227,480,526],[-20.574,126.52,1.227,561,531],
        [-20.519,126.073,1.228,642,535],
        [-22.50,126.43,.216,540,933],[-21.74,126.934,.343,458,807]])
    def check(x):
        out=project(x[:6],pts,736,1116)
        a=np.deg2rad(x[6])
        r=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])
        pos=(out-[368,558])@r+[368,558]
        d=pos-pts[:,3:]
        # Follow the oblique landing edge up to the observed x. The
        # inside endpoint of this edge is hidden by the side of the stair.
        end=np.array([[-25.09-.273,126.968,.95]])
        ux,uy=((project(x[:6],end,736,1116)-[368,558])@r+[368,558])[0]
        d[23,1]-=d[23,0]*(uy-pos[23,1])/(ux-pos[23,0])
        d[16,1]=d[23,0]=0
        d[-2:,0]=0
        return d
    def residual(x):
        d=check(x)
        # Give the partly occluded shoe, post foot and stair corners
        # less weight than complete seat crowns and panel corners.
        d[24:]*=.7
        d[[12,15,22,23]]*=.8
        # Keep the lens inside the stage-side wall.
        north=.273*(x[0]+30.985)+125.636
        return np.r_[d.ravel()/14,(x-initial)/np.array(amps),max(0.,x[1]-north+.082)/.012]
    v=initial.copy()
    for it in range(30):
        e=residual(v)
        w=(1+(e/5.4)**2)**(-.25)
        j=np.column_stack([(residual(v+d*1e-5)-e)*1e5 for d in np.eye(len(v))])
        step=np.linalg.lstsq(j*w[:,None],-e*w,rcond=1e-8)[0]
        new=min((v+step*t for t in (1,.5,.25,.125,.0625,0)),key=lambda x:np.sqrt(1+(residual(x)/5.4)**2).sum())
        if np.max(abs(v-new))<1e-5:break
        v=new
    for label,a in [("initial",initial),("selected",v)]:
        r=np.linalg.norm(check(a),axis=1)
        e=r[:24]
        print("k70-28.jpeg",label,np.round(a,5),"points",len(e),"additional",len(r)-len(e))
        print("median/max px",np.round([np.median(e),e.max(),np.median(r),r.max()],2),
              "foot of first seat/post, stair corners",np.round(e[[12,15,22,23]],1))
    return v

if __name__=="__main__":
    fit_return()
    # From stage: three rear doors, front edge of stage, the two ends of
    # the aisle screen, side exit lights, ceiling light rows (near and far).
    solve("images (1).jpg",(520,390),[
        [1.1,124.75,6.87,200,195],[1.1,120.34,6.87,258,195],[1.1,115.8,6.87,315,195],
        [1.1,120.35,8.54,258,152],[-11,128.63,2.175,61,266],[-11,112.1,2.175,450,266],
        [-11.87,130.07,3.38,34,236],[-11.87,111.03,3.38,477,236],
        [-24.14,120.4,.95,260,358],
        *[lamp(-14.55,d)+[x,y] for d,x,y in zip([8.2,4.92,1.64,-1.64,-4.92,-8.2],
                    [54,137,219,301,379,457],[32,26,22,25,31,40])],
        *[lamp(.25,d)+[x,y] for d,x,y in zip([8.2,4.92,1.64,-1.64,-4.92,-8.2],
                    [156,198,237,278,317,358],[150,147,145,145,147,151])]],
        [-29.6,120.33,2.37,97.7,97,49],[1.4,.56,.24,2.1,6,5])
    # From the back row, opposite direction. Image is slightly off centre.
    solve("43967_195550703781330506958_900.jpg",(520,369),[
        [-31,114.97,6.6,197,149],[-31,125.91,6.6,310,149],
        [-31,114.97,.95,197,222],[-31,125.91,.95,310,222],
        [-24.2,113.38,.95,155,240],[-24.2,127.44,.95,353,240],
        [-20.74,112.27,4.6,131,186],[-20.74,128.63,4.6,381,186],
        [-23.17,113.04,9.5,154,114],[-23.17,127.95,9.5,351,114],
        [-11.02,120.34,2.19,258,290],[-11.02,120.34,1.1,258,320],
        *[lamp(-18.25,d)+[x,y] for d,x,y in zip([-8.2,-4.92,-1.64,1.64,4.92,8.2],
                 [83,151,220,290,357,425],[55,50,47,47,51,57])]],
        [.54,120.36,6.14,277.7,84,52],[1.3,.56,.22,2.1,6,5])
    # The sloping lining and last row of four lights over the stage.
    solve("2018-01_clip_image003.jpg",(488,324),[
        [-30.8,114.97,6.54,174,145],[-30.8,125.91,6.54,316,145],
        [-30.8,114.97,.95,174,232],[-30.8,125.91,.95,316,232],
        [-24.15,113.38,.95,116,248],[-24.15,127.45,.95,374,248],
        [-20.74,112.29,4.6,59,134],[-20.74,128.64,4.6,428,134],
        [-23.18,113.15,9.48,110,104],[-23.18,127.74,9.48,378,104],
        *[lamp(-21.95,d)+[x,41] for d,x in zip([-4.92,-1.64,1.64,4.92],[136,211,277,351])]],
        [-8.76,120.45,3.39,277.7,91,54],[3.05,.72,.69,2.1,6,6])
    # North side facing the back. Position of front speaker, first two
    # square columns and the exit constrain the side view.
    solve("DSC06057.jpg",(820,615),[
        [-20.73,128.41,3.78,244,159],[-17.45,130.12,.7,377,460],
        [-17.45,130.12,9.0,377,32],[-13.77,130.12,1.07,514,402],
        [-11.86,130.07,3.37,492,326],[-10,130.12,1.74,556,363],
        [-11.04,128.62,2.17,531,377],[1.12,124.75,6.86,729,253],
        [-11.03,125.5,2.16,709,378],[1.12,130.07,7.49,609,207]],
        [-24.45,125.55,2.33,70,93,58],[1.2,.95,.37,7,6,7])
