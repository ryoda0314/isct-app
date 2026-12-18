// S__47104061–64. Fifteen separate lengths of timber, including the
// five that wrap over the heel of the frame. The flat middle is the
// height reported to the sitting and walking code. No backrest.
const slopes=[24,18,11,4,1,0,0,0,0,2,16,35,54,73,89].map(n=>n*Math.PI/180);
const centres=slopes.map((t,i)=>{
  const a=(t+(slopes[i-1]??t))*.5;
  return {t,x:.06*Math.cos(a),y:-.06*Math.sin(a)};
});
for(let i=1;i<centres.length;i++){
  centres[i].x+=centres[i-1].x;
  centres[i].y+=centres[i-1].y;
}
const mid=(centres[0].x+centres.at(-1).x)*.5, level=centres[6].y;
const r=.026, bevel=.0024;
const section=[
  [-r,-r],[r,-r],[r,r-bevel],[r-bevel,r],[-r+bevel,r],[-r,r-bevel],
];

export function lawnBench(m,xy,z0,height,c,finishes) {
  const [[x,y],[x1,y1]]=xy;
  const len=Math.hypot(x1-x,y1-y);
  if(!Number.isFinite(z0) || len<.32)return;
  const u=(x1-x)/len, v=(y1-y)/len;
  const point=(s,b,z)=>[[x+s*u-b*v,y+s*v+b*u],z+z0];
  const tint=k=>[c[0]*k,c[1]*k,c[2]*k,c[3]];
  const face=[u,v,0],back=[-u,-v,0];

  // End profile in lateral / vertical metres. Split convex ends into
  // a fan, giving the cross-cut grain a darker colour than the top.
  function extrude(uv,lo,hi,color,end,top) {
    const points=s=>uv.map(q=>point(s,...q));
    const a=points(lo),b=points(hi);
    for(let i=0;i<uv.length;i++){
      const j=(i+1)%uv.length;
      const dx=uv[j][0]-uv[i][0],dz=uv[j][1]-uv[i][1],d=Math.hypot(dx,dz);
      const q=[a[i],a[j],b[j],b[i]];
      const n=[-v*dz/d,u*dz/d,-dx/d];
      if(i===3 && top && finishes)top(q,n);
      else m.quad(q,n,color);
      if(i>0 && j) {
        for(const p of [a[0],a[j],a[i]])m.vert(p[0],p[1],back,end);
        for(const p of [b[0],b[i],b[j]])m.vert(p[0],p[1],face,end);
      }
    }
  }

  for(const [i,slat] of centres.entries()){
    const cs=Math.cos(slat.t),sn=Math.sin(slat.t);
    const x=slat.x-mid, y=slat.y-level+height-r;
    const ring=section.map(([a,b])=>[x+a*cs+b*sn,y-a*sn+b*cs]);
    const k=.664+.126*((i*4+1)%7)/6;
    extrude(ring,0,len,tint(k),tint(k*.65),(q,n)=>{
      // Use a continuous length of grain between the screw rows of
      // the shared timber material. The actual gaps are open geometry.
      if(!finishes.has("deckTimber"))finishes.set("deckTimber",[]);
      const a0=.021+(i%4)*.25,a1=a0+.208,b0=(i%12+.11)/12,b1=(i%12+.89)/12;
      finishes.get("deckTimber").push({face:q,normal:n,highlight:tint(k),
        uvCorners:[[a0,b1],[a0,b0],[a1,b0],[a1,b1]]});
      if(i>11)return;
      const board=(i,x,y)=>[...q[i][0],q[i][1],x/3.12,y/12,.06,2];
      const a=board(0,0,.9),b=board(1,0,.1),d=board(2,len,.1),e=board(3,len,.9);
      (finishes.seatTops ||= []).push(...a,...b,...d,...a,...d,...e);
    });
  }

  const iron=tint(.258),edge=tint(.407);
  for(const s of [.118,len-.118]) {
    // A very low, flat foot with a fastening on the side nearest the
    // deck. Keep the opening between the sole and the seat clear.
    extrude([[-.334,-.018],[.303,-.018],[.303,.017],[-.334,.032]],s-.059,s+.059,iron,edge);
    extrude([[-.292,.029],[-.270,.029],[-.270,.043],[-.292,.043]],s-.011,s+.011,tint(1.09),edge);
    // Bend the steel under the measured profile. A generic quarter
    // circle here leaves daylight between the steel and the end boards.
    const frame=centres.map(({x,y,t})=>[x-mid-.035*Math.sin(t),y-level+height-r-.035*Math.cos(t)]);
    frame.push([.325,.102],[.317,.061],[.300,.032],[.256,.018]);
    const strip=frame.map(([x,b],i)=>{
      const a=frame[Math.max(0,i-1)],d=frame[Math.min(frame.length-1,i+1)];
      const t=Math.atan2(d[1]-a[1],d[0]-a[0]);
      return [-1,1].map(k=>[x-.011*k*Math.sin(t),b+.011*k*Math.cos(t)]);
    });
    for(let i=1;i<strip.length;i++) {
      const [a,b]=strip[i-1],[d,e]=strip[i];
      extrude([a,d,e,b],s-.047,s+.047,iron,edge);
    }
  }
}
