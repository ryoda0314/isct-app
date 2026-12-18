// IMG_1380 61.50, 68.90, 72.80, 81.20 s. The glass, the mirror tray,
// the clamps, the reflector hood and the projectors are separate solids.
// Local y points away from the entrance. v is measured up the clear pane.
import {exhibit} from "./campus3dHonkanFoyerPlan.js";

export function honkanDisplay(m, glass, F, depth, floor, top, T, fitted=false) {
  const H=top-floor,L=F.L, margin=fitted ? L/2-exhibit.halfPaneRun : .01;
  const pitch=(L-margin*2)/3, y=fitted?.14:.11*depth;
  const P=(s,t,h)=>[[F.a[0]+F.u[0]*s-F.nf[0]*t,F.a[1]+F.u[1]*s-F.nf[1]*t],floor+h];
  const up=[0,0,1],front=[...F.nf,0],back=front.map(v=>-v),side=[...F.u,0];
  const tone=(c,k)=>[k*c[0],k*c[1],k*c[2],c[3]];
  const box=(a,b,r,s,h,j,c)=>{
    if(j<=h)return;
    const lo=[P(a,r,h),P(b,r,h),P(b,s,h),P(a,s,h)];
    const hi=lo.map(([p])=>[p,floor+j]);
    m.quad(lo,[0,0,-1],tone(c,.6));
    m.quad(hi,up,tone(c,1.1));
    const normals=[front,side,back,side.map(v=>-v)];
    for(let i=0;i<4;i++){
      const k=(i+1)%4;
      m.quad([lo[i],lo[k],hi[k],hi[i]],normals[i],tone(c,[1,.79,.92,.84][i]));
    }
  };
  const silver=T("#b4b7b3"),steel=T("#6d706c"),dark=T("#292926"),edge=T("#8da59f");
  const black=T("#171818"),slate=T("#4c4c49");
  // Mirror base and shadow gap. The three light pools are cast by the
  // room material on this surface. No solid white patch under the glass.
  const b=margin+.019;
  box(b,L-b,.044,depth-.062,.006,.037,dark);
  box(b-.018,L-b+.018,.019,depth-.038,.037,.089,steel);
  box(b,L-b,y+.041,depth-.048,.089,.095,silver);
  box(b-.018,L-b+.018,.017,.046,.072,.098,silver);
  for(const x of [b-.011,L-b-.007])box(x,x+.018,.025,depth-.05,.080,.103,silver);
  // Back sheet and its folded top. The open sides show the dark inside
  // of the hood. Its lower edge deliberately exposes the light barrels.
  box(0,L,depth-.044,depth,.003,H-.025,steel);
  box(.02,L-.02,depth-.049,depth-.044,.112,H-.026,black);
  box(.012,L-.012,depth-.062,depth-.048,.098,.807,T("#878484"));
  const near=fitted?y+exhibit.paneY-exhibit.hood:depth*.618, divisions=48;
  for(let j=0;j<divisions;j++){
    const a=j*L/divisions,b=(j+1)*L/divisions;
    const t=near+.013*(j%2),s=near+.013*(1-j%2);
    const c=1.03+.095*Math.sin(.93*j+.2)+.045*Math.sin(j*3.01);
    const bottom=.997+.009*Math.cos(j*1.24);
    const panel=(offset,col,n)=>m.quad([P(a,t+offset,bottom),P(b,s+offset,.997+.009*Math.cos((j+1)*1.24)),
      P(b,s+offset,H-.023),P(a,t+offset,H-.023)],n,col);
    panel(0,tone(T("#838084"),c),front);
    panel(.012,black,back);
  }
  for(let j=0;j<6;j++){
    const s=j/6,t=(j+1)/6;
    const roof=(x,f)=>P(x,near+(depth-near)*f,H-.022-.072*Math.sin(Math.PI*f));
    m.quad([roof(0,s),roof(L,s),roof(L,t),roof(0,t)],null,tone(slate,.79+.06*j));
  }
  // Cylindrical spotlights point forward and down. A ring at the front
  // holds the recessed lens. Only three barrels are visible in the film.
  const barrel=(x,h,off,tilt,r0,r1,len,c)=>{
    const co=Math.cos(tilt),si=Math.sin(tilt);
    const ring=(i,r,t)=>{
      const a=i*Math.PI/6,u=Math.sin(a)*r;
      return P(x+r*Math.cos(a),off-co*t-si*u,h-si*t+co*u);
    };
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      m.quad([ring(j,r0,0),ring(j+1,r0,0),ring(j+1,r1,len),ring(j,r1,len)],null,tone(c,.84+.28*Math.sin(a)));
    }
  };
  const clear=.25;
  for(let i=0;i<3;i++){
    const x=margin+(i+.5)*pitch, left=margin+i*pitch+.014, right=margin+(i+1)*pitch-.014;
    box(x-.052,x+.052,depth-.12,depth-.048,.829,1.149,black);
    box(x-.024,x+.024,near+.026,depth-.063,1.042,1.094,slate);
    const lamp=(d,r,R,l,c)=>barrel(x,1.123-d*.744,near+.211-d*.668,.84,r,R,l,c);
    lamp(0,.087,.118,.315,black);
    lamp(.268,.122,.122,.039,slate);
    lamp(.315,.129,.133,.068,black);
    lamp(.383,.133,.082,.002,steel);
    lamp(.381,.084,.001,.001,T("#fffad7"));
    // Slender green glass edges and a pair of bolted clamps per sheet.
    for(const s of [left,right-.009])box(s,s+.009,y-.006,y+.006,clear-.019,H,edge);
    box(left,right,y-.01,y+.01,H-.018,H,silver);
    box(left,right,y-.037,y+.037,.09,clear,slate);
    box(left,right,y-.054,y+.054,clear-.032,clear,steel);
    box(left,right,y-.064,y+.064,.087,.124,silver);
    for(const dir of [-1,1]){
      const t=y+.044*dir;
      for(const k of [-.38,-.127,.127,.38]){
        for(const h of [.151,.217]){
          const s=x+pitch*k;
          box(s-.016,s+.016,t-.01,t+.01,h-.016,h+.016,silver);
          box(s-.007,s+.007,t-.012,t+.012,h-.007,h+.007,dark);
        }
      }
    }
    // Byte 78 is opaque stone in the building pass. In the ordered
    // glazing pass the two varying channels are continuous UV, not RGB.
    const uv=(u,v)=>[u,v,i*.5,78/255];
    glass.quadColors([P(left,y,clear),P(right,y,clear),P(right,y,H-.01),P(left,y,H-.01)],front,
      [uv(0,0),uv(1,0),uv(1,1),uv(0,1)]);
  }
}
