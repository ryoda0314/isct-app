// South 3. Both landing leaves carry a small yellow caution label
// next to the leading edge (s3ev1-1 and s3ev2). These quads share the
// translation of their parent leaf, including while it is closing.
const paper=[.88,.842,.763,.5],black=[.162,.154,.143,.5];
const yellow=[.814,.635,.249,.5],red=[.729,.254,.159,.5];
const silver=(q,u)=>[q+u,q+u*.65+.003,q+.026,.5];

export function landingLeaf(mesh,P,n,z,dx,sign,w,H,east,plain=null){
  const N=[...n,0];
  const vertex=(x,h,t=.011)=>[P(dx+sign*x,t),z+h];
  const quad=(x,a,y,b,t,c)=>{
    const points=[vertex(x,a,t),vertex(y,a,t),vertex(y,b,t),vertex(x,b,t)];
    // u points towards the west in the South 3 lift frame.
    if(sign<0){points.reverse();c.reverse();}
    mesh.quadColors(points,N,c);
  };
  const mark=(x,a,y,b,t,c)=>quad(x,a,y,b,t,[c,c,c,c]);
  const shade=plain==="s8"?.068:plain==="s9"?.044:plain==="s1-east"?.027:plain==="s1-west"?.046:plain==="s7"?0:east ? .012 : -.096;
  const heights=[.001,.069,.6,1.177,1.666,H-.123,H-.003];
  const light=[.405,.508,.553,.619,.615,.58,.397];
  for(let j=1;j<heights.length;j++){
    const q=light[j-1]+shade,b=light[j]+shade;
    quad(.004,heights[j-1],w+.009,heights[j],.012,[
      silver(q,.006),silver(q-.048,.014),silver(b-.048,.014),silver(b,.006)]);
  }
  mark(.003,.002,plain?.012:.008,H-.002,.009,black);
  mark(plain?.012:.009,.002,plain?.019:.012,H-.002,.009,paper);
  if(plain)return; // no S3 warning sticker in the S7, S8 and S9 photos
  mark(.049,1.289,.129,1.399,.008,paper);
  mark(.055,1.324,.123,1.389,.007,yellow);
  mark(.056,1.382,.122,1.393,.006,red);
  mark(.074,1.335,.11,1.368,.006,black);
  mark(.066,1.305,.113,1.311,.006,black);
  mark(.075,1.297,.105,1.302,.006,black);
}

// Painted, centre-opening leaves of the piloti lift. In the university
// view the light pool is strongest on the upper right leaf.
export function circleLeaf(mesh,P,n,z,dx,sign,w,H){
  const N=[...n,0],v=(x,h)=>[P(dx+sign*x,.011),z+h];
  const amber=(u,hot)=>[.757*u+.147*hot,.391*u+.219*hot,.231*u+.248*hot,.5];
  const h=[.001,.17,.97,1.38,1.657,1.844,H-.004];
  const exposure=[.681,.924,1.,1.08,1.07,1.,.639];
  const light=[0,0,.093,.281,.671,.302,.011];
  const xs=[.002,.01,.125,.252,.39,w+.014];
  for(let i=1;i<h.length;i++)for(let j=1;j<xs.length;j++){
    const tone=(k,l)=>{
      if(l===0)return amber(.25,0);
      const hot=light[k]*(sign===1?.256:1.)*([0,.315,.844,1.,.443,.233][l]);
      return amber(exposure[k]*(l===5?.83:1.),hot);
    };
    const pts=[v(xs[j-1],h[i-1]),v(xs[j],h[i-1]),v(xs[j],h[i]),v(xs[j-1],h[i])];
    const colors=[tone(i-1,j-1),tone(i-1,j),tone(i,j),tone(i,j-1)];
    if(sign<0){pts.reverse();colors.reverse();}
    mesh.quadColors(pts,N,colors);
  }
}
