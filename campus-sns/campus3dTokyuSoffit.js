// Coordinates fitted to the dark rim of the soffit at 65.25, 67, 68,
// 70, 73.75, 75 and 81.125 s. The lettering follows the same curve as
// the edge. Its depth is independent of the solid fascia behind it.
const half = 8.565;
const radius = 20.27;
const uAt = v => 41.506 + Math.sqrt(radius ** 2 - (v - 9.37) ** 2);
function soffit(m) {
  const p = (v,z,d=0) => [v - half,uAt(v)-61.35+d,z];
  const n = m.detail ? 84 : 44;
  const white = "#f8f6f3", dark = "#302d36";
  for(let i=0;i<n;i++){
    const a=.27+i*16.59/n,b=.27+(i+1)*16.59/n;
    const front=(z,Z,c,d=0)=>m.face([p(a,z,d),p(b,z,d),p(b,Z,d),p(a,Z,d)],c,[0,-1,0]);
    front(0,.092,dark);
    front(.092,.1,"#24222b");
    front(.1,.595,white);
    m.face([p(a,0),p(b,0),[b-half,1.71,0],[a-half,1.71,0]],"#d9d5cd",[0,0,-1]);
    m.face([p(a,-.006),p(b,-.006),p(b,-.006,.056),p(a,-.006,.056)],"#3a3436",[0,0,-1]);
    // A narrow light near the tiled and glazed back walls.
    m.face([[a-half,1.565,-.009],[b-half,1.565,-.009],[b-half,1.662,-.009],[a-half,1.662,-.009]],"lit:#fff4d8",[0,0,-1]);
  }
  for(const v of [.27,16.86])m.face([p(v,0),[v-half,1.71,0],[v-half,1.71,.593],p(v,.593)],white,[v-half,0,0]);
  for(const [word,start,end,height,col]of [["FISH",3.165,4.379,.406,"#343139"],
    ["DELICATESSEN",10.99,14.726,.373,"#be8d54"]]) {
    const lo=m.v.length;
    m.text(word,(start+end)*.5-half,-.008,.104,end-start,height,col,.022);
    for(let i=lo;i<m.v.length;i+=10){
      const x=m.v[i]+half, u=uAt(x);
      m.v[i+1]+=u-61.35;
      const nx=m.v[i+3]+m.v[i+4]*(x-9.37)/(u-41.506),ny=m.v[i+4],nz=m.v[i+5];
      const inv=1/(Math.hypot(nx,ny,nz)||1);
      m.v[i+3]=nx*inv;m.v[i+4]=ny*inv;m.v[i+5]=nz*inv;
    }
  }
  for(let j=0;j<19;j++){
    const v=.86+j*.855,x=v-half,y=Math.min(1.20,uAt(v)-61.35+.468);
    m.turned(x,y,[[-.017,.071],[-.004,.076]],"#514d4b",16);
    m.turned(x,y,[[-.018,.054],[-.012,.061]],"lit:#fffbe8",16);
    if(j%5===0) {
      m.turned(x+.21,y+.184,[[-.03,.06],[.003,.061]],"#272527",9);
      m.tube([[x+.21,y+.184,-.016],[x+.21,y+.177,-.087],[x+.216,y+.207,-.15]],.036,"#353133",10);
    }
  }
  for(const v of [1.978,9.131,15.609]){
    const x=v-half,y=1.015,k=m.v.length;
    m.box(x,y,.0,.049,.046,.07,"#d9d2c7");
    m.box(x,y,.061,.314,.082,.247,"#efeee9");
    for(const s of [-1,1]){
      m.box(x,y+.043*s,.091,.274,.009,.187,"lit:#f3fff9");
      m.box(x+.033,y+.05*s,.108,.091,.009,.151,"lit:#55bb93");
      m.box(x-.004,y+.054*s,.189,.071,.004,.042,"lit:#f5fff8");
      m.box(x-.082,y+.054*s,.18,.096,.004,.027,"lit:#57bb8d");
      m.box(x-.1,y+.054*s,.165,.017,.004,.058,"lit:#57bb8d");
    }
    for(let t=k;t<m.v.length;t+=10){
      m.v[t+2]=-m.v[t+2];m.v[t+5]=-m.v[t+5];
      m.v[t]=2*x-m.v[t];m.v[t+3]=-m.v[t+3];
    }
  }
}
export const counterCeiling = { size:[16.59,3.5,.595],draw:soffit };
