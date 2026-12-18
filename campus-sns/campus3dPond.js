// ひょうたん池。表面の色と鏡面反射は共通の水面シェーダーで処理。
// 水面の位置は平地に追従する。石の明暗は濡れ、面の傾き、苔を分けている。
import {ringDirection,tintBy,up} from "./campus3dEnvelope.js";
import {bankHeights} from "./campus3dPondPlan.js";
import {WATER} from "./campus3dSunMaterials.js";
const noise=i=>{const v=Math.sin(i*31.772+2.435)*18468;return v-Math.floor(v);};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const move=(p,u,l)=>[p[0]+u[0]*l,p[1]+u[1]*l];
const unit=(x,y)=>{const n=Math.hypot(x,y)||1;return [x/n,y/n];};
const height=i=>{
  const j=Math.floor(i/4),t=i/4-j;
  return bankHeights[j]*(1-t)+bankHeights[(j+1)%bankHeights.length]*t;
};
function edge(ring,i,z,g,dir){
  const a=ring[(i+ring.length-1)%ring.length],p=ring[i],b=ring[(i+1)%ring.length];
  const out=unit((b[1]-a[1])*dir,(a[0]-b[0])*dir);
  const density=noise(i+1);
  const w=.24+density*.164;
  const lip=move(p,out,w), bank=move(p,out,1.411+noise(i)*.321);
  const land=g(...bank);
  const high=z+Math.min(height(i),Number.isFinite(land)?Math.max(.36,land+.179-z):1.2);
  return {p,out,lip,bank,high,land:Number.isFinite(land)?land-.087:high-.214};
}

// Blunt irregular faces. The lowest course has a dark waterline and a
// straighter foot. A few stones project above the soil at the crest.
function stone(m,a,b,low,high,seed,wet,c) {
  const half=(low+high)*.5;
  const s=.518+noise(seed)*.285;
  const fill=wet?c(.353,.344,.292):noise(seed+9)<.34?c(.389,.423,.272):c(.47,.442,.388);
  const base=tintBy(fill,s*1.177);
  const n=unit(-a.out[0]-b.out[0],-a.out[1]-b.out[1]);
  const center=mix(a.p,b.p,.5);
  const off=wet?.013:.024;
  const at=(u,v,delta=0)=>[move(mix(mix(a.p,a.lip,v),mix(b.p,b.lip,v),u),n,delta+off),
    low+(high-low)*v];
  const mid=move(center,n,.119+noise(seed+23)*.116);
  const angle=(k,t)=>t*(.51+noise(seed+k));
  const pts=[
    at(.115,0), at(.87,-.031), at(1.033,.41,angle(3,.091)),
    at(.89,.944), at(.53,1.061,.087), at(.112,.944), at(-.05,.42,angle(1,.062))
  ];
  const highlight=tintBy(base,1.132);
  for(let i=0;i<7;i++){
    const A=pts[i],B=pts[(i+1)%7],h=i<2?-.545:i===2?.235:i<5?.56:i===5?.16:-.285;
    const l=.8+noise(seed*31+i)*.27+.33*h;
    const norm=[n[0],n[1],h];
    const col=tintBy(base,l);
    m.vert(...A,norm,tintBy(col,wet&&i<2?.65:1));
    m.vert(...B,norm,col);
    m.vert(mid,half,norm,highlight);
  }
}

// Sasa and low vegetation occur in patches, mainly on the shaded side.
// Leave holes between the shoots for separate water and stone silhouettes.
function foliage(m,p,z,seed,scale,c) {
  for(let j=0;j<5;j++){
    const k=seed*61+j;
    const a=noise(k)*Math.PI*2,u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]];
    const span=(.197+noise(k+6)*.258)*scale;
    const stem=move(p,u,.213*noise(k+1));
    const end=move(stem,u,span);
    const h=z+scale*(.282+noise(k+14)*.46);
    const shade=tintBy(c(.246,.344,.134),.65+noise(k+5)*.54);
    const top=tintBy(shade,1.53);
    const n=[u[0],u[1],.54];
    m.vert(move(stem,v,.017),z,n,shade);m.vert(move(stem,v,-.017),z,n,shade);
    m.vert(end,h,up,top);
    for(let i=0;i<4;i++){
      const f=.47+.148*i;
      const sign=i%2?1:-1;
      const root=mix(stem,end,f),base=z+(h-z)*f;
      const tip=move(move(root,u,.18*scale),v,sign*span*.63);
      const high=base+(.129+.059*noise(i+7*k))*scale;
      const rib=mix(root,tip,.59),r=.054*scale;
      const col=tintBy(top,.79+.367*noise(i+k));
      m.quadColors([[root,base],[move(rib,u,r),high],[tip,high-.038],[move(rib,u,-r),high]],
        [u[0]*.375,v[1]*.46,.826],[shade,col,top,shade]);
    }
  }
}
const middle=(a,b,s)=>({
  p:mix(a.p,b.p,s),lip:mix(a.lip,b.lip,s),out:mix(a.out,b.out,s)
});
function wall(m,a,b,z,i,c) {
  const n=[-a.out[0],-a.out[1],.32];
  const earth=c(.364,.315,.224);
  const shade=tintBy(earth,.693);
  m.quadColors([[a.p,z-.15],[b.p,z-.15],[b.lip,b.high],[a.lip,a.high]],n,[shade,shade,earth,earth]);
  const moss=c(.342,.406,.19);
  const ridge=(k,j)=>[mix(k.lip,k.bank,.485),.572*k.high+.428*k.land+.057*noise(j)];
  const A=ridge(a,i),B=ridge(b,(i+1)%92);
  m.quadColors([[a.lip,a.high],[b.lip,b.high],B,A],up,
    [earth,tintBy(moss,.889),tintBy(earth,.836),moss]);
  m.quadColors([A,B,[b.bank,b.land],[a.bank,a.land]],up,
    [moss,tintBy(earth,.838),moss,tintBy(moss,.838)]);
  if(noise(i+131)>.24)foliage(m,A[0],A[1]-.121,i+77,.534+noise(i+152)*.482,c);
  const L=Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]);
  const H=(a.high+b.high)*.5-z;
  const count=H<.84?2:3;
  const toe=z-.072;
  for(let j=0;j<count;j++){
    const lo=j/count,hi=(j+1)/count;
    const layer=p=>({...p,p:mix(p.p,p.lip,lo),lip:mix(p.p,p.lip,hi)});
    const A=layer(a),B=layer(b);
    const N=Math.max(1,Math.round(L/(.454+noise(j+i)*.357)));
    let t=0;
    for(let k=0;k<N;k++){
      const seed=561*i+97*j+k*11;
      const s=k===N-1?1:(k+.816+.368*noise(seed))/N;
      const top=a.high+(s+t)*.5*(b.high-a.high);
      stone(m,middle(A,B,t),middle(A,B,s),toe+(top-toe)*lo-.043,
        toe+(top-toe)*hi+.043+noise(seed+18)*.086,seed,j===0,c);
      t=s;
    }
  }
}

export function pondBank(m,ring,z,g,c) {
  if(ring.length!==bankHeights.length*4)return false;
  const dir=ringDirection(ring);
  const rim=ring.map((_,i)=>edge(ring,i,z,g,dir));
  m.polygon([ring],z,up,c(.31,.342,.204,WATER));
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    wall(m,a,b,z,i,c);
    const cover=Math.sin(i*1.024)+Math.cos(i*.354);
    if(cover>-.55 || i>59&&i<81) {
      for(let j=0;j<3;j++) {
        const t=(j+noise(i+j))*.333;
        const p=mix(a.lip,b.lip,t),u=mix(a.out,b.out,t);
        const wild=.465+.537*noise(i*3+j);
        foliage(m,move(p,u,.217*noise(i+j)),a.high+(b.high-a.high)*t-.133,i*9+j,wild,c);
      }
    }
    for(let j=0;j<2;j++){
      const k=23*i+7*j,d=noise(k);
      if(d<.345)continue;
      const p=move(mix(a.p,b.p,noise(k+1)),a.out,-.375-d*.977);
      const u=[Math.sin(k),Math.cos(k)],v=[-u[1],u[0]];
      const leaf=tintBy(c(.525,.451,.177),.64+noise(k+22)*.64);
      const f=(s,t)=>[move(move(p,u,s),v,t),z+.006];
      m.quad([f(-.067,0),f(.017,.025),f(.065,0),f(.019,-.029)],up,leaf);
    }
  }
  return true;
}
