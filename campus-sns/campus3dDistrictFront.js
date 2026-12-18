// 玄関と屋上の部材。s は平面図の辺に沿った距離、d は外向き、z は各棟の基準からの高さ。
// 歩行判定と描画に同じ枠を渡す。写真のピクセルや写真由来のテクスチャは使わない。
import {down, ringDirection, tintBy, up, wallFrame} from "./campus3dEnvelope.js";
import {finish, ROOF, GLAZING, CLADDING, WHITE_METAL, SOLAR} from "./campus3dSunMaterials.js";

export function frontage(mesh,ring,ground,S,api={}) {
  const dir=ringDirection(ring),frame=i=>wallFrame(mesh,ring[i],ring[(i+1)%ring.length],dir,ground);
  const make=(i)=> {
    const e=frame(i);
    const {face,band,brace,lip,pt,at,n,length:L}=e;
    const rect=(a,b,c,d)=>[at(a,c),at(b,c),at(b,d),at(a,d)];
    const solid=(a,b,c,d,z,h,col)=>{
      if(mesh)band(a,b,z,h,c,d,col);
      if(api.hit)api.hit(rect(a,b,c,d),ground+z,ground+h);
    };
    const rail=(x,y,a,b,z,h,c,w=.043)=>{
      // A sloping rail or kerb with vertical ends.
      const r=w*.5,frame=[pt(x-r,a,z),pt(y-r,b,h),pt(y+r,b,h),pt(x+r,a,z)];
      const next=frame.map(([q,u])=>[q,u+w]);
      const sign=Math.sign(b-a)||1;
      const end=[(e.b[0]-e.a[0])/L,(e.b[1]-e.a[1])/L,0];
      const denom=Math.hypot(b-a,h-z)||1;
      mesh.quad(frame,down,tintBy(c,.71));
      mesh.quad(next,[-n[0]*sign*(h-z)/denom,-n[1]*sign*(h-z)/denom,Math.abs(b-a)/denom],c);
      mesh.quad([frame[0],frame[1],next[1],next[0]],end.map(t=>-t),c);
      mesh.quad([frame[2],frame[3],next[3],next[2]],end,c);
    };
    const ink=(x,d,z,text,size,col,scale=.88)=>{
      if(!api.planeText||!api.textWidth)return;
      const opt={kx:scale,d0:0,d1:.004,stroke:.116,gap:.22*size};
      const U=[-n[1],n[0],0],P=(a,b,h)=>pt(x+a*dir,d+h,z+b);
      api.planeText(mesh,{P,N:n,U,V:up},text,-api.textWidth(text,size,opt)/2,0,size,opt,col,col);
    };
    return {...e,L,face,band,brace,lip,solid,ink,rail,rect};
  };
  if(!mesh)return {make,S,ground,dir};
  const chalk=finish(S.sill,WHITE_METAL),ink=tintBy(S.reveal,.57);
  const stone=finish(tintBy(S.sill,.956),CLADDING),metal=finish(S.frame,WHITE_METAL);
  const trim=tintBy(S.frame,.7),pane=finish(tintBy(S.sky,.824),GLAZING);
  const lamp=S.night>.37?[1,.886,.712,.5]:S.light;
  const P={...S,chalk,ink,metal,cast:stone,trim,pane,lamp};
  return {mesh,make,S:P,ground,dir};
}

// 深い縦枠、引違いの横桟、ガラスの奥のブラインド。外に張り出す部材は実体で描く。
export function glazing(e,S,a,b,z,h,n=3,offset=.093,pattern=1,head=.46) {
  const {face,band}=e;
  const w=(b-a)/n;
  if(w<.135||h<=z+.18)return;
  const o=offset;
  face(a-.052,b+.052,z-.081,h+.044,o-.051,S.ink);
  for(let i=0;i<n;i++){
    const l=a+i*w,r=l+w,f=Math.sin((l+h*.11)*273.41);
    const lit=S.night>.4&&pattern>0&&f>.52;
    const g=lit?S.amber:tintBy(S.glass,.81+f*.117);
    const t=lit?tintBy(S.amber,.76):tintBy(S.sky,.85+f*.094);
    face(l+.024,r-.024,z+.024,h-.029,o,g,t);
    if(!lit&&pattern>0&&f>.51&&h-z>1.1) {
      const y=h-(h-z)*(.26+.57*(f-.51));
      face(l+.026,r-.026,y,h-.042,o+.011,tintBy(S.frame,.896),S.sill);
      face(l+.026,r-.026,y,y+.028,o+.014,S.trim);
    }
  }
  for(let i=0;i<=n;i++){
    const x=a+i*w;
    band(x-.023,x+.023,z-.022,h+.025,o-.023,o+.071,S.metal);
  }
  if(head>0&&h-z>head+.38)band(a,b,h-head-.025,h-head+.023,o+.009,o+.054,S.metal,false);
  band(a-.071,b+.071,z-.089,z+.025,o-.082,o+.149,S.sill);
  band(a-.052,b+.052,h-.033,h+.05,o-.052,o+.092,S.metal);
  face(a,b,h-.104,h-.036,o+.017,S.joint);
}

export function portal(e,S,x,z,{width=2.86,height=2.655,at=.106,depth=.29,frame,leaf=false,lamp=true}={}) {
  const {face,band}=e, a=x-width*.5,b=x+width*.5,d=at;
  const f=frame||S.metal,top=z+height,bar=z+Math.min(2.134,height-.177);
  const glass=tintBy(S.glass,S.night>.36?.62:.675);
  face(a-.186,b+.186,z-.151,top+.121,d-.023,S.ink);
  face(a,b,z+.031,top,d,glass,tintBy(S.sky,.742));
  const c=Math.min(.836,width*.28),p=[a,x-c,x,x+c,b];
  for(const t of p)band(t-.031,t+.031,z-.033,t===x?bar:top,d-.018,d+.062,f);
  for(const t of [z+.103,bar,top])band(a,b,t-.048,t+.043,d-.014,d+.063,f);
  for(const t of [a,b])band(t-.138,t+.062,z-.163,top+.154,d-.091,d+depth,S.cast);
  band(a-.14,b+.065,top+.032,top+.184,d-.053,d+depth,S.cast);
  face(a+.031,b-.041,z+.906,z+.954,d+.016,S.sill);
  band(a,b,z-.065,z+.021,d-.093,d+.26,S.trim);
  for(const s of [-1,1]){
    const t=x+s*(leaf?.139:.389);
    if(leaf) {
      band(t-.016,t+.016,z+.794,z+1.464,d+.085,d+.117,S.metal);
      for(const j of [.858,1.411])band(t-.016,t+.016,z+j,z+j+.031,d+.008,d+.107,S.metal);
    }else{
      face(t-.082,t+.082,z+1.118,z+1.203,d+.017,S.light);
      face(t-.052,t+.052,z+1.148,z+1.178,d+.023,S.shade);
    }
  }
  if(!leaf)band(x-.152,x+.152,bar+.035,bar+.111,d+.033,d+.13,S.ink);
  if(lamp)band(x-.492,x+.492,top+.01,top+.039,d+.137,d+Math.max(depth,.215),S.lamp);
}

export function panelSign(e,S,x,z,d,n,w=.87) {
  e.band(x-w/2,x+w/2,z,z+.285,d-.043,d,S.ink);
  e.face(x-w/2+.014,x+w/2-.014,z+.012,z+.273,d+.002,S.sill);
  e.face(x-w/2+.022,x-w/2+.217,z+.023,z+.262,d+.005,[.287,.467,.387,1]);
  e.ink(x+.085,d+.006,z+.075,n,.128,S.ink);
}

// A tilted panel, exposed lower clip and horizontal channel share the roof frame.
export function array(e,S,x,y,w,rows,cols,z,{pitch=2.46,rise=.426,depth=1.63}={}) {
  const step=w/cols,shade=finish(tintBy(S.dark,.79),ROOF);
  const pv=finish(S.pv,SOLAR);
  for(let j=0;j<rows;j++) {
    const r=y+pitch*j;
    e.face(x,x+w,z+.134,z+.19,r+depth+.008,S.metal);
    e.band(x,x+w,z+rise+.041,z+rise+.183,r+.02,r+.096,S.joint,false);
    e.band(x,x+w,z+.049,z+.178,r+depth-.108,r+depth-.046,S.trim,false);
    e.lip(x,x+w,z+.17,z+.17+rise,r+depth,r,shade);
    for(let k=0;k<cols;k++){
      const a=x+k*step,b=a+step;
      e.lip(a+.019,b-.019,z+.185,z+.185+rise,r+depth,r,pv);
      if(k%4===0||k===cols-1){
        e.band(a,a+.043,z+.007,z+.164+rise,r+.093,r+.154,S.metal);
        e.band(a,a+.043,z+.007,z+.151,r+depth-.157,r+depth-.095,S.metal);
      }
    }
  }
}

export function cap(mesh,ring,g,h,S,make) {
  mesh.polygon([ring],g+h+.021,up,finish(tintBy(S.dark,.896),ROOF));
  for(let i=0;i<ring.length;i++) {
    const {L,band,face}=make(i);
    band(-.024,L+.024,h-.111,h+.224,-.156,.052,S.cast);
    band(-.046,L+.046,h+.224,h+.274,-.185,.089,S.metal);
    face(.01,L-.01,h-.249,h-.112,.026,S.trim);
  }
}
