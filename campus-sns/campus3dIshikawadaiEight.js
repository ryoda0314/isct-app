// 石川台8号館 1階東ラウンジ。IMG_1391.MOV 16.02、47.53～49.01 秒。
// detailView だけで変換し、描画・歩行・着席で同じ家具を使う。
export function ishikawadaiLounge(f,toXY,toLngLat) {
  const src=f.items;
  if(f.id!=="i8-int-1f-e" || f.coords?.length!==6 || !src ||
    src[7]?.kind!=="cabinet" || ![8,9,10,11,12].every(i=>src[i]?.kind==="white") ||
    src[23]?.kind!=="table" || src[23].z0!==0 ||
    ![24,25,26,27].every(i=>src[i]?.kind==="stool") ||
    ![15,17,19,21].every(i=>src[i]?.kind==="white" && src[i+1]?.z0===.62))return f;

  // 北西隅から東へ x、南へ y。角が移動した編集や別の家具には適用しない。
  const [ox,oy]=toXY(f.coords[3]),[ex,ey]=toXY(f.coords[2]);
  const l=Math.hypot(ex-ox,ey-oy);
  if(Math.abs(l-20.2)>.06)return f;
  const u=(ex-ox)/l,v=(ey-oy)/l;
  const at=(x,y)=>[ox+u*x+v*y,oy+v*x-u*y];
  for(const [i,x,y] of [[7,.8,.5],[9,.16,.95],[10,.25,1.95],[11,.22,3.05],[12,.26,.9],
    [15,-.14,4.75],[17,-.14,5.23],[19,-.14,5.71],[21,-.14,6.19],[23,1.7,1.45],[25,3,2.67],[27,3,4.28]]){
    const p=at(x,y),q=toXY(src[i].coords[0]);
    if(Math.hypot(p[0]-q[0],p[1]-q[1])>.05)return f;
  }
  const rect=(x,y,X,Y)=>[at(X,y),at(X,Y),at(x,Y),at(x,y)].map(toLngLat);
  const items=src.slice();
  const box=(x,y,X,Y,z0,z1,color)=>({kind:"white",coords:rect(x,y,X,Y),z0,z1,color});
  const place=(...a)=>items.push(box(...a));

  // 集成材の高卓。既存の天板外形を維持し、四隅の脚を切欠きのある板脚と通し貫に替える。
  items[23]={...src[23],z0:.894,color:"#ecc469",i8Timber:"top"};
  const board=(part,...a)=>items.push({...box(...a),i8Timber:part});
  for(const y of [1.62,4.58]){
    board("leg",1.775,y-.034,2.435,y+.034,.064,.894,"#bf934f");
    for(const x of [1.775,2.32])place(x,y-.034,x+.115,y+.034,0,.064,"#b68746");
    const end=y<3 ? y-.12 : y+.034;
    place(2.064,end,2.146,end+.086,.578,.764,"#a67239");
  }
  board("rail",2.064,1.654,2.146,4.546,.578,.764,"#be924e");
  // 南端の箱。北端にもう一つは置かない。
  place(1.837,4.37,1.973,4.55,.95,1.024,"#cba35e");
  place(1.829,4.362,1.981,4.558,1.024,1.046,"#436fae");
  place(1.866,4.397,1.943,4.524,1.046,1.053,"#7198c4");

  // 西の流し下は北端だけが戸棚。天板下を抜いて分別箱を本棚側から戻す。
  items[7]={...src[7],coords:rect(.152,.5,.804,1.16),n:2,z1:.844};
  board("counter",.149,.5,.835,4.35,.844,.9,"#e0bd60");
  // 卓と分別箱を基準に、47.53・48.41・48.72秒で流しと黒い機器の順を照合。
  items[8]={...src[8],z1:1.16};
  items[9]=box(.163,.95,.204,3.95,1.16,2.6,"#686562");
  for(const y of [.95,1.97,3.04,3.92])place(.204,y,.231,y+.03,1.16,2.6,"#292724");
  place(.205,.95,.233,3.95,1.145,1.181,"#292724");
  items[10]=box(.317,2.982,.743,3.541,.9,.914,"#c2c4c0");
  place(.34,3.008,.72,3.515,.914,.921,"#676e70");
  place(.271,3.227,.303,3.26,.9,1.1,"#a8adac");
  place(.271,3.227,.489,3.26,1.095,1.119,"#cad0cc");
  place(.45,3.225,.489,3.262,1.042,1.095,"#a2aaa9");
  items[11]=box(.18,3.048,.485,3.44,0,.41,"#dfdfd9");
  items[12]=box(.273,2.477,.496,2.685,.9,1.19,"#302d29");
  place(.496,2.496,.581,2.666,.931,1.051,"#857d70");
  place(.496,2.477,.565,2.685,1.077,1.19,"#302d29");
  const rims=["#dda5b0","#afcce2","#d2dfbd","#bfd4a9"];
  function bin(i,y,width,rim,large){
    const x=large ? .34 : .365, X=large ? .928 : .822, h=large ? .64 : .556;
    const body=box(x,y,X,y+width,0,h,"#e4e3dd");
    const lid=box(x-.012,y-.012,X+.012,y+width+.012,h,h+.04,rim);
    if(large)items.push(body,lid);
    else {items[i]=body;items[i+1]=lid;}
    place(x,y,X,y+width,h+.04,h+.071,"#f5f4ed");
    place(x+.114,y+.046,X-.078,y+width-.046,h+.071,h+.078,large?"#acc6d6":"#838581");
    place(X+.012,y+.024,X+.046,y+width-.024,h-.014,h+.025,"#f5f5ef");
  }
  rims.forEach((rim,i)=>bin(15+2*i,2.05-i*.289,.253,rim,false));
  bin(null,2.368,.41,"#e2bec2",true);
  // 48.41 秒の東側は両端寄りの2脚。西側は卓で遮られ、数が判読できない。
  return {...f,items:items.filter((_,i)=>i!==25 && i!==27)};
}

// IMG_1391.MOV 47.53–48.72 s. Model the staggered finger-jointed strips
// on the original surfaces. Adjacent lengths share endpoints, no decals.
export function loungeTimber(m,it,r,z0,z1,T) {
  const top=it.i8Timber==="top", counter=it.i8Timber==="counter";
  const c=T(it.color);
  const tint=k=>[c[0]*k,c[1]*k,c[2]*k,c[3]];
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const point=(x,y)=>[mix(mix(r[0],r[1],x),mix(r[3],r[2],x),y),z1];
  const quad=(a,b,c,d,n,k)=>m.quad([a,b,c,d],n,tint(k));
  const strips=(pt,n,rows,count,gain)=>{
    for(let i=0;i<rows;i++){
      const y=i/rows,Y=(i+1)/rows;
      const offset=.48*Math.sin(i*9.43+2.1*i);
      let x=0;
      for(let j=1;j<=count;j++) {
        const X=j===count ? 1 : (j+offset)/count;
        const k=gain*(1+.066*Math.sin((7*i+3*j)*7.392)+.041*Math.cos(i*1.92));
        const a=tint(.956*k), b=tint(1.035*k);
        m.quadColors([pt(x,y),pt(X,y),pt(X,Y),pt(x,Y)],n,[a,b,b,a]);
        x=X;
      }
    }
  };
  if(top)strips((x,y)=>point(y,x),[0,0,1],17,6,1.036);
  else if(counter)strips(point,[0,0,1],10,4,1.029);
  else quad([r[0],z1],[r[1],z1],[r[2],z1],[r[3],z1],[0,0,1],1);
  quad([r[0],z0],[r[3],z0],[r[2],z0],[r[1],z0],[0,0,-1],.64);
  for(let i=0;i<4;i++){
    const a=r[i],b=r[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
    const n=[-dy/l,dx/l,0], gain=.79+.081*n[0]+.043*n[1];
    if(!top && !counter && l>.4){
      const rail=it.i8Timber==="rail";
      strips((x,y)=>[mix(a,b,x),z0+y*(z1-z0)],n,rail?4:14,rail?5:2,gain);
    } else quad([a,z0],[b,z0],[b,z1],[a,z1],n,gain);
  }
}

