// Moving parts only. The fixed side lights share the screen-print shader
// with these two sliding panes. All safety marks travel with the leaf.
import { textCells } from "./campus3dSignText.js";

const bead=[.619,.607,.578,.5], steel=[.524,.503,.495,.5];
const white=[.969,.963,.949,.5], blue=[.453,.645,.918,.5];
const dark=[.116,.092,.073,.5], red=[.657,.188,.162,.5];

// Two sliding panes on the stair side. The paired decals (614.63 s)
// are on the glass, about one palm from the meeting edges. Both faces
// read correctly as the panel slides either way.
export function porchPane(solid,glass,point,beam,n,a,b,z,h,right){
  const chrome=[.695,.688,.662,.5],cold=[.328,.367,.374,.5];
  const navy=[.146,.493,.723,.5],cyan=[.306,.676,.813,.5];
  for(const x of [a+.022,b-.022]){
    beam(x-.021,x+.021,z+.005,h,0,.045,chrome);
    beam(x-.022,x-.018,z+.019,h,0,.046,cold);
    beam(x+.012,x+.017,z+.022,h,0,.046,white);
  }
  beam(a,b,z+.013,z+.049,0,.049,chrome);
  beam(a,b,z+.049,z+.054,0,.037,cold);
  beam(a,b,h-.054,h,0,.047,bead);
  const u=point(a+.043,0),v=point(b-.043,0);
  glass.quad([[u,z+.052],[v,z+.052],[v,h-.051],[u,h-.051]],
    [...n,0],[.634,.686,.674,.098]);
  const x=right?a+.157:b-.157;
  for(const side of [-1,1]) {
    const sign=right?-side:side;
    const mark=(p,q,r,s,d,col)=>{
      const at=([u,y])=>[point(x-side*u,side*d),z+y];
      solid.quad([at(p),at(q),at(r),at(s)],[side*n[0],side*n[1],0],col);
    };
    const box=(l,y,w,k,d,col)=>mark([l,y],[l+w,y],[l+w,y+k],[l,y+k],d,col);
    for(const [s,d,c] of [[.064,.006,white],[.056,.007,cyan],[.048,.008,white]])
      mark([-s,1.278-s*.81],[s,1.278-s*.81],[0,1.278+s],[0,1.278+s],d,c);
    box(-.006,1.272,.012,.04,.009,red);
    box(-.006,1.256,.012,.011,.009,red);
    box(-.057,1.146,.114,.044,.006,navy);
    box(-.052,1.151,.104,.034,.007,white);
    mark([.057*sign,1.146],[.076*sign,1.168],[.057*sign,1.19],[.057*sign,1.168],.006,navy);
    const label=textCells("自 動",.022);
    if(label)for(const [x,y,w,k] of label.rects)box(x-label.w/2,1.157+y,w,k,.008,navy);
    for(const d of [-1,1])
      mark([.039*sign,1.168],[.029*sign,1.168+.008*d],[.032*sign,1.168+.012*d],[.046*sign,1.168],.009,cyan);
    // A small round warning on the outer edge, just below the latch.
    for(let k=0;k<12;k++){
      const u=(b-a-.239)*sign,pt=i=>[u+.025*Math.cos(i*Math.PI/6),.864+.025*Math.sin(i*Math.PI/6)];
      mark([u,.864],pt(k),pt(k+1),[u,.864],.006,white);
    }
    box((b-a-.239)*sign-.004,.846,.008,.035,.007,red);
  }
}

// The single ground-floor leaf travels behind the return cabinet.
// Its direction sign is near the closing stile on both sides.
export function southPane(solid,glass,point,beam,n,a,b,z,h,terrace=false){
  const paper=[.983,.976,.919,.5],silver=[.825,.797,.739,.5];
  const trim=[.362,.358,.354,.5];
  for(const x of [a+.017,b-.017]){
    beam(x-.017,x+.017,z+.011,h,0,.043,silver);
    beam(x-.017,x-.014,z+.01,h,0,.044,trim);
    beam(x+.008,x+.012,z+.015,h,0,.045,white);
  }
  beam(a,b,z+.009,z+.085,0,.049,bead);
  beam(a,b,z+.083,z+.089,0,.047,white);
  beam(a,b,h-.049,h-.002,0,.044,silver);
  const u=point(a+.032,0),v=point(b-.032,0);
  const pane=[[u,z+.086],[v,z+.086],[v,h-.048],[u,h-.048]];
  if(terrace) {
    const r=b-a-.032;
    const tex=(x,y)=>[x/2.55,y/2.55,1,3/255];
    glass.quadColors(pane,[...n,0],[tex(r,.086),tex(.032,.086),tex(.032,h-z-.048),tex(r,h-z-.048)]);
  }else glass.quad(pane,[...n,0],[1,0,1,4/255]);
  for(const side of [-1,1]){
    const mark=(px,py,u,v,w,t,d,col)=>{
      const at=(x,y)=>[point(x,side*d),y+z];
      solid.quad([at(px,py),at(u,v),at(w,t),at(w,t)],[side*n[0],side*n[1],0],col);
    };
    const rect=(x,y,w,k,d,col)=>{
      const at=(x,y)=>[point(x,side*d),y+z];
      solid.quad([at(x,y),at(x+w,y),at(x+w,y+k),at(x,y+k)],[side*n[0],side*n[1],0],col);
    };
    const x=b-.149,ink=[.373,.559,.612,.5];
    if(terrace){
      // Camera notice high up on the glass and the black touch strip
      // beside the closing edge. See the reverse through shot at 849.57.
      const center=(a+b)/2;
      rect(b-.067,.965,.043,.201,.004,dark);
      rect(b-.06,.976,.029,.177,.005,paper);
      for(let k=0;k<5;k++)rect(b-.053,1.041+k*.019,.014,.007,.006,trim);
      rect(center-.114,1.645,.228,.207,.004,side>0?[1,.847,.172,.5]:paper);
      if(side>0){
        mark(center-.069,1.801,center+.046,1.769,center+.069,1.813,.005,dark);
        mark(center-.069,1.801,center-.057,1.748,center+.046,1.769,.005,dark);
        rect(center+.03,1.724,.014,.046,.005,dark);
        rect(center+.022,1.718,.044,.011,.005,dark);
        const title=textCells("防犯カメラ作動中",.026);
        if(title)for(const [u,y,w,h] of title.rects)
          rect(center+title.w/2-u-w,1.667+y,w,h,.006,dark);
      }else for(let k=0;k<6;k++)rect(center-.09,1.706+.018*k,.167,.006,.006,trim);
    }
    for(const [s,d,c] of [[.059,.004,paper],[.053,.0048,ink],[.047,.0056,paper]])
      mark(x-s,1.189-s*.87,x+s,1.189-s*.87,x,1.189+s,d,c);
    rect(x-.005,1.187,.01,.03,.006,ink);
    rect(x-.005,1.171,.01,.01,.006,red);
    mark(x-.069,1.091,x-.043,1.113,x-.043,1.069,.005,paper);
    rect(x-.046,1.069,.106,.044,.005,paper);
    const label=textCells("自動",.025);
    if(label)for(const [px,y,w,k] of label.rects)
      rect(x+.003+(side<0?px-label.w/2:label.w/2-px-w),1.079+y,w,k,.006,ink);
    // Short opal collision marks at the meeting edge, below the labels.
    for(const u of [a+.094,b-.091]){
      rect(u-.023,.813,.046,.094,.005,paper);
      rect(u-.017,.862,.034,.038,.006,ink);
      rect(u-.012,.867,.023,.026,.007,paper);
      rect(u-.004,.871,.008,.018,.008,red);
      rect(u-.016,.836,.031,.006,.006,bead);
    }
  }
}

export function gatePane(solid,glass,point,beam,n,a,b,z,h,right){
  const bot=z+.068,top=h-.039;
  const l=a+.019,r=b-.019;
  const u=right?b-a:0;
  const tint=(x,v)=>[(u+x-a)/2.55,(v-z)/2.55,1,3/255];
  glass.quadColors([[point(l,0),bot],[point(r,0),bot],[point(r,0),top],[point(l,0),top]],
    [...n,0],[tint(l,bot),tint(r,bot),tint(r,top),tint(l,top)]);
  for(const x of [a+.01,b-.01])beam(x-.01,x+.01,z+.007,h,0,.049,steel);
  beam(l,r,z+.006,bot,0,.046,bead);
  beam(l,r,top,h,0,.05,bead);
  const x=right?a+.116:b-.116;
  const mark=(p,q,r,s,d,col)=>{
    const at=([u,y])=>[point(x+u,-d),z+y];
    solid.quad([at(p),at(q),at(r),at(s)],[-n[0],-n[1],0],col);
  };
  const box=(x,y,w,k,d,col)=>mark([x,y],[x+w,y],[x+w,y+k],[x,y+k],d,col);
  const stroke=(x,y,b,c,w,d,col)=>{
    const v=w*.5/(Math.hypot(c-y,b-x)||1),i=(c-y)*v,j=(x-b)*v;
    mark([x+i,y+j],[b+i,c+j],[b-i,c-j],[x-i,y-j],d,col);
  };
  // White and blue sliding-door warning, arrows and pinch label.
  for(const [d,c,s] of [[.005,blue,.062],[.0055,white,.054]]) {
    mark([-s,1.251-s*.86],[s,1.251-s*.86],[0,1.251+s],[0,1.251+s],d,c);
  }
  box(-.005,1.244,.01,.039,.006,blue);
  box(-.006,1.226,.012,.012,.006,red);
  box(-.058,1.122,.116,.036,.005,blue);
  box(-.046,1.128,.092,.024,.0055,white);
  for(let i=0;i<4;i++)box(i*.012-.023,1.134,.009,.009,.006,blue);
  const side=right?1:-1;
  for(const k of [-1,1])stroke(side*.043,1.14,side*.027,1.14+k*.011,.005,.006,blue);
  const e=.159*side;
  box(e-.025,.797,.05,.085,.004,white);
  stroke(e-.017,.873,e+.016,.834,.004,.005,red);
  for(let i=0;i<3;i++)box(e-.017,.807+.007*i,.033,.002,.005,dark);
  if(right) {
    box(.114,1.485,.172,.337,.004,white);
    for(let i=0;i<6;i++)box(.143,1.75-.024*i,.109,.002,.005,bead);
    return;
  }
  // 604.77 s: yellow panel just left of the centre stiles.
  box(-.398,1.591,.294,.265,.004,[1,.831,.08,.5]);
  mark([-.268,1.736],[-.157,1.78],[-.157,1.827],[-.299,1.784],.005,dark);
  stroke(-.304,1.766,-.284,1.717,.012,.005,dark);
  const title=textCells("防犯カメラ作動中",.033);
  if(title)for(const [px,py,w,h] of title.rects)
    box(-.25-title.w/2+px,1.616+py,w,h,.006,dark);
}
