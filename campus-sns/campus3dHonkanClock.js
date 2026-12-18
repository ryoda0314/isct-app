// Honkan foyer, IMG_1380 61.50, 62.65, 63.287 and 109.49 s.
// Arabic figures stand off the stone. The moving arms use the map's
// minute clock, so neither the dial nor the shadow mesh needs rebuilding.
export const foyerDial={height:4.378,radius:.295,face:-5.15,letter:.074};
const digit=[
  [[1,0],[3,0],[4,1],[4,5],[3,6],[1,6],[0,5],[0,1],[1,0]],
  [[.5,4.8],[2.15,6],[2.15,0],null,[.6,0],[3.7,0]],
  [[0,4.8],[.9,6],[3,6],[4,5],[4,4],[0,0],[4,0]],
  [[0,5.4],[1,6],[3.25,6],[4,5.05],[4,4],[3,3.1],[1.72,3.1],[3,3.15],[4,2.02],[4,1],[3,0],[.7,0],[0,.8]],
  [[3.13,0],[3.13,6],[0,1.88],[4.17,1.88]],
  [[4,6],[.4,6],[.2,3.2],[2.9,3.45],[4,2.55],[4,1.11],[3,0],[1,0],[0,.91]],
  [[3.79,5.7],[2.44,6],[1.33,5.59],[0,3.66],[0,1],[1.1,0],[3,0],[4,1],[4,2.52],[3,3.41],[1.41,3.41],[0,2.58]],
  [[0,4.83],[0,6],[4,6],[1.25,0]],
  [[1.15,3],[0,4.11],[0,5.13],[1,6],[3,6],[4,5.1],[4,4.14],[2.96,3],[1.15,3],[0,2],[0,.95],[1,0],[3,0],[4,1],[4,2],[2.96,3]],
  [[0,.37],[1.51,0],[2.71,.51],[4,2.36],[4,5.02],[3,6],[1,6],[0,5],[0,3.58],[1,2.58],[2.57,2.58],[4,3.34]]
];

// Construct front, back and the four edges of a narrow piece of metal.
// Coordinates (u,v) read to the right and up when facing the dial.
function strip(m,Q,a,b,r,R,depth,thick,face,side){
  const x=b[0]-a[0],y=b[1]-a[1],L=Math.hypot(x,y);
  const point=(p,d,h)=>Q(p[0]-d*y/L,p[1]+d*x/L,h);
  const quad=h=>[point(a,-r,h),point(b,-R,h),point(b,R,h),point(a,r,h)];
  const lo=quad(depth),hi=quad(depth+thick);
  m.quad(hi,null,face);m.quad(lo.slice().reverse(),null,side);
  for(let j=0;j<4;j++){
    const k=(j+1)%4;
    m.quad([lo[j],lo[k],hi[k],hi[j]],null,side);
  }
}

export function foyerClock({m,box,P,T,cut},clocks){
  const {height:h,face:y,radius,letter}=foyerDial;
  if(cut<h+radius)return;
  const dark=T("#48372b"),brass=T("#866c4a");
  const Q=(x,z,d)=>P(-x,y+d,h+z);
  // Deep limestone fascia below the three upper windows.
  for(const s of [-3.515,0,3.515]){
    const half=s===0?1.222:1.243;
    box(s-half,y-.118,half*2,.118,3.783,5.454,T("#d2c4aa"));
    box(s-half,y-.125,half*2,.129,3.748,3.783,T("#827664"));
    box(s-half,y-.121,half*2,.126,5.454,5.479,T("#9a8a74"));
  }
  for(let i=1;i<=12;i++){
    const a=i*Math.PI/6,text=String(i);
    const scale=letter/6,r=radius-letter*.55;
    for(let j=0;j<text.length;j++){
      let previous=null;
      for(const p of digit[Number(text[j])]){
        if(!p){previous=null;continue;}
        const x=(p[0]-2)*scale*.73+(j-(text.length-1)/2)*.047;
        const point=[Math.sin(a)*r+x,Math.cos(a)*r+(p[1]-3)*scale];
        if(previous)strip(m,Q,previous,point,.0057,.0057,.001,.013,dark,brass);
        previous=point;
      }
    }
  }
  strip(m,Q,[0,-.016],[0,.016],.015,.015,.001,.043,brass,dark);
  const [o,z0]=P(0,y,h);
  clocks?.push({analog:"honkan",o,z0,n:[.134036,.990976],u:[-.990976,.134036],
    w:2*radius,h:2*radius,d:.018});
}

export function foyerHands(m,Q,hour,minute){
  const c=[.198,.149,.113,.5],edge=[.352,.251,.161,.5];
  function arm(turn,r,width,d){
    const a=turn*2*Math.PI;
    const v=s=>[s*Math.sin(a),s*Math.cos(a)];
    strip(m,Q,v(-.042),v(r*.70),width,width*.92,d,.007,c,edge);
    strip(m,Q,v(r*.70),v(r),width*.92,width*.31,d,.007,c,edge);
  }
  arm((hour+minute/60)/12,.177,.016,.001);
  arm(minute/60,.244,.010,.011);
  strip(m,Q,[0,-.012],[0,.012],.012,.012,.021,.008,edge,c);
}
