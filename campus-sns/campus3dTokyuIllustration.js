// Vector shapes used by the shop's relief panels, price cards and ceiling.
// The drawing plane is local X / Z, facing the shopper. No image or network dependency.
export function rotateFrom(m,start,a,x=0,y=0) {
  const s=Math.sin(a), c=Math.cos(a);
  for(let j=start;j<m.v.length;j+=10) {
    const dx=m.v[j],dy=m.v[j+1],nx=m.v[j+3],ny=m.v[j+4];
    m.v[j]=x+c*dx-s*dy;
    m.v[j+1]=y+s*dx+c*dy;
    m.v[j+3]=c*nx-s*ny;
    m.v[j+4]=s*nx+c*ny;
  }
}
export function paint(m,y0,x=0,z=0,scale=1) {
  let level=0;
  const depth=()=>y0-(level++)*.00014;
  const paintAt=(ps,mat,y=depth())=>m.face(ps.map(([u,v])=>[x+u*scale,y,z+v*scale]),mat,[0,-1,0]);
  const spot=(u,v,rx,rz,mat,rot=0,n=m.detail?22:12)=>{
    const c=Math.cos(rot),s=Math.sin(rot);
    paintAt(Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n,dx=rx*Math.cos(a),dz=rz*Math.sin(a);
      return [u+dx*c-dz*s,v+dx*s+dz*c];
    }),mat);
  };
  const stroke=(p,r,mat)=>{
    const y=depth();
    for(let j=1;j<p.length;j++) {
      const [u,v]=p[j-1],[a,b]=p[j],l=Math.hypot(a-u,b-v);
      if(l<1e-6)continue;
      const dx=r*(b-v)/l,dz=r*(u-a)/l;
      paintAt([[u+dx,v+dz],[a+dx,b+dz],[a-dx,b-dz],[u-dx,v-dz]],mat,y);
    }
  };
  const ribbon=(a,b,bulge,width,mat,n=m.detail?14:9)=>{
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const y=depth();
    let p=a,q=a;
    for(let j=1;j<=n;j++) {
      const t=j/n,d=4*t*(1-t);
      const bend=h=>[a[0]+t*dx-dz/l*h*d,a[1]+t*dz+dx/l*h*d];
      const A=bend(bulge+width), B=bend(bulge-width);
      paintAt(j===1?[a,A,B]:j===n?[p,b,q]:[p,A,B,q],mat,y);
      p=A;q=B;
    }
  };
  return {spot,stroke,ribbon,polygon:paintAt};
}
export function fruitPrint(m,y,x,z,scale,type=0,lit="") {
  const {spot,ribbon,stroke,polygon}=paint(m,y,x,z,scale);
  const dark=lit+"#295739", leaf=lit+"#599245", lime=lit+"#85aa42";
  if(type===0) {
    // Bunch on the fruit column. Each curved blade has its own skin and tip.
    ribbon([-.32,-.25],[.38,.46],-.08,.23,dark);
    ribbon([-.42,-.33],[.47,.02],.01,.15,lime);
    for(let j=0;j<3;j++){
      const t=j*.078;
      ribbon([-.39+t,.17+t],[.33,.38-t],-.27,.084,lit+["#f3bc22","#f9d544","#ffe372"][j]);
      spot(-.38+t,.164+t,.023,.021,lit+"#724d26");
    }
    stroke([[.31,.19],[.37,.28],[.389,.343]],.029,lit+"#7c9a36");
  } else if(type===1) {
    const red=lit+"#d24c35";
    spot(-.09,-.045,.31,.311,red,.34);
    spot(.122,-.052,.264,.31,lit+"#d84b31",-.49);
    spot(-.196,.085,.047,.087,lit+"#f79758",-.39);
    stroke([[.007,.139],[.041,.274],[.013,.385]],.017,lit+"#75512a");
    ribbon([.021,.278],[.372,.433],.027,.089,leaf);
  } else if(type===2) {
    for(let j=0;j<7;j++) {
      const u=Math.cos(j*2.4)*.22,v=Math.sin(j*2.4)*.19;
      spot(u,v,.145,.184,lit+["#316e42","#96b545","#5f9c3f"][j%3],j*1.27);
      ribbon([u*.33,v*.33],[u*1.48,v*1.51],-.021,.025,lit+"#d7d878");
    }
    spot(0,0,.133,.117,lime);
  } else if(type===3) {
    spot(-.026,-.037,.375,.36,lit+"#e88a22");
    spot(-.049,-.011,.316,.312,lit+"#fff2ce");
    const center=[-.047,-.012];
    for(let j=0;j<8;j++) {
      const p=a=>[center[0]+Math.cos(a)*.286,center[1]+Math.sin(a)*.286];
      polygon([center,p(.041+j*.785),p(.39+j*.785),p(.745+j*.785)],lit+(j%2?"#faae36":"#f99a18"));
    }
    ribbon([.035,.31],[.391,.416],-.051,.07,dark);
  } else {
    ribbon([-.31,-.457],[.108,.21],-.02,.146,lit+"#e98131");
    for(let j=-1;j<=1;j++)ribbon([.059,.16],[.2+.176*j,.399-.048*j*j],-.016,.077,j?leaf:dark);
    for(let i=0;i<4;i++)stroke([[-.16+.042*i,-.267+.103*i],[-.05+.064*i,-.22+.096*i]],.008,lit+"#fdb459");
  }
}
