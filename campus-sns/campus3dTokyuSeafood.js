import { paint } from "./campus3dTokyuIllustration.js";

// Slats and the two different schools of fish at the corner are built in
// local metres. The fins, eyes and foam are painted with triangles.
function tuna(m, x, y, z, length, tilt, detailed, color = "#263951") {
  const c = Math.cos(tilt) * length, s = Math.sin(tilt) * length;
  const at = ([a,b]) => [x+c*a-s*b, z+c*b+s*a];
  const art = paint(m,y);
  const patch = (pts,col) => art.polygon(pts.map(at),col);
  const bone = detailed ? "#193149" : color;
  const flank = detailed ? "#62829a" : color;
  const belly = detailed ? "#dddfd9" : color;
  const line = (pts,r,col) => art.stroke(pts.map(at),r*length,col);
  patch([[.29,.008],[.441,.064],[.533,.179],[.471,.026],[.46,-.022]],bone);
  patch([[.297,.015],[.45,.016],[.51,-.141],[.41,-.061]],bone);
  patch([[-.213,.095],[-.146,.275],[-.118,.199],[.028,.103]],bone);
  patch([[.134,.055],[.191,.157],[.214,.046]],flank);
  patch([[.023,-.06],[.216,-.157],[.161,-.022]],bone);
  patch([[-.5,-.006],[-.412,.092],[-.248,.144],[-.106,.16],[.043,.135],[.179,.092],[.36,.016],
    [.237,-.039],[-.074,-.128],[-.241,-.135],[-.402,-.096]],bone);
  if(!detailed)return;
  patch([[-.495,-.006],[-.376,.084],[-.195,.124],[.033,.108],[.253,.057],[.385,.013],
    [.089,-.056],[-.241,-.116],[-.401,-.077]],flank);
  patch([[-.475,-.018],[-.291,.036],[-.117,.071],[.128,.057],[.329,.01],[.075,-.068],
    [-.111,-.121],[-.279,-.123],[-.403,-.088]],"#b9cbd3");
  patch([[-.462,-.021],[-.22,.03],[.024,.024],[.194,.003],[-.053,-.09],
    [-.208,-.114],[-.371,-.087]],belly);
  patch([[-.406,-.027],[-.18,.011],[.068,.003],[-.144,-.048],[-.342,-.059]],"#efede9");
  patch([[-.196,-.028],[-.069,-.09],[.039,-.221],[-.139,-.127]],"#1e374e");
  patch([[-.232,.016],[-.048,.024],[.137,-.057],[-.055,-.017]],"#73909f");
  line([[-.498,-.007],[-.426,-.024],[-.309,-.018]],.005,bone);
  line([[-.298,-.061],[-.247,-.013],[-.24,.043],[-.263,.087]],.0042,flank);
  for(let j=0;j<4;j++){
    const u=.17+j*.041,v=.079-j*.016;
    patch([[u,v],[u+.027,v+.023],[u+.023,v-.011]],bone);
  }
  const [a,b]=at([-.398,.03]);
  art.spot(a,b,.024*length,.024*length,"#dfd7ba");
  art.spot(a,b,.017*length,.017*length,bone);
  art.spot(a-.008*length,b+.009*length,.005*length,.005*length,"#ffffff");
}
function waves(m) {
  m.box(0,.018,0,3.54,.054,2.035,"stucco:#d1c8b9");
  const shades=["#65b5d7","#b9d1d6","#778ebd","#445590","#293a73","#3570a2","#81b9cb"];
  const art=paint(m,-.015);
  function sweep(start,mid,finish,radius,mat) {
    const coords=Array.from({length:25},(_,j)=>{
      const t=j/24,u=1-t;
      return [0,1].map(k=>start[k]*u*u+mid[k]*2*t*u+finish[k]*t*t);
    });
    art.stroke(coords,radius,mat);
  }
  for(let k=0;k<7;k++) {
    const h=.026*k;
    sweep([-1.72,1.1-h],[.97,-.73+h],[1.594,.636+h],.077,shades[k]);
    sweep([-1.73,.821-h],[-1.457,1.481-h],[-.283,.561-h*.47],.044,shades[k]);
  }
  sweep([-1.72,.259],[-1.07,1.71],[.048,.64],.047,"#e7eef0");
  art.ribbon([-.982,.977],[.347,.61],.419,.07,"#85bedd");
  art.ribbon([-1.27,1.53],[-.364,1.3],-.358,.078,"#f1ede8");
  if(m.detail)for(let j=0;j<34;j++){
    const x=-1.633+(j*29%57)*.037;
    const r=.012+.025*Math.cos(j*32)**2;
    art.spot(x,1.055+Math.sin(j*5)*.266,r,r*1.14,j%5?"#eeeae0":"#91c5e1");
  }
  tuna(m,.616,-.032,1.292,1.618,-.606,true);
  tuna(m,.024,-.039,1.143,.782,-.788,true);
  tuna(m,-1.024,-.042,1.611,.774,.266,true);
}
function quality(m) {
  m.box(0,.021,0,2.204,.06,2.036,"#6e4c37");
  for(let j=0;j<23;j++){
    const x=(j-11)*.096;
    m.box(x,-.029,0,.066,.059,2.036,"timber:"+["#b78a62","#bf9a70","#ab7e57","#c89d72"][j%4]);
    if(m.detail)m.box(x-.029,-.061,0,.009,.006,2.036,"#dcc197");
  }
  // Individual raised zigzags stand away from the ribs.
  for(const [z,inverse] of [[.235,-1],[1.634,1]])for(let j=0;j<3;j++){
    const h=z+(j-1)*.099,art=paint(m,-.08-j*.002);
    art.stroke(Array.from({length:11},(_,k)=>[-.491+k*.0982,h+(k%2)*inverse*.057]),
      .038,j===1?"#5574a6":"#f5f0e0");
  }
  m.text("HIGH QUALITY",0,-.069,1.269,.973,.133,"lit:#faf3d7",.021);
  m.text("FISH",0,-.07,.533,.956,.576,"lit:#fff7eb",.022);
  m.text("FISH",0,-.094,.554,.866,.526,"#415e94",.005);
}
function shoal(m) {
  // Four distinct depths and a pale diagonal patch of underwater light
  // behind dark silhouettes. Horizontal and vertical joints follow the
  // transoms of the viewing window in the back wall.
  const L=4.049,H=1.328;
  m.box(0,.036,0,L,.031,H,"#283c5c");
  const d=m.v.length;
  m.face([[-2.019,.018,.01],[2.019,.018,.01],[2.019,.018,H-.008],[-2.019,.018,H-.008]],"#1b2852",[0,-1,0]);
  for(const [i,r,g,b]of [[1,.39,.51,.54],[2,.69,.75,.69],[3,.19,.26,.431]])
    m.v.splice(d+10*i+6,3,r,g,b);
  for(let j=0;j<38;j++){
    const l=.171+(j%4)*.091;
    const x=-1.516+(j*43%67)*.048;
    const z=.151+(j*17%41)*.023+Math.max(0,x)*.091;
    tuna(m,x,.012-.0014*j,z,l,.176+.09*Math.sin(j*3.7),false,["#46566b","#2a3952","#162641","#253545"][j%4]);
  }
  for(const x of [-2.013,-1.299,-.347,1.071,2.013])m.box(x,-.047,0,.017,.045,H,"#282b32");
  for(const z of [.02,.977,1.312])m.box(0,-.062,z,L,.039,.026,"#c8c8b9");
  for(const x of [-2.016,-1.31,-.046,1.094,2.013])m.box(x,-.062,.982,.028,.037,.344,"#c6c4b9");
  for(const x of [-1.995,1.994])m.box(x,-.066,.084,.016,.021,1.2,"lit:#fff2d6");
}
function brickwork(m) {
  m.box(0,.023,0,3,.05,2,"#eae4d9");
  for(let j=0;j<18;j++){
    const dy=j*.111;
    for(let k=0;k<11;k++){
      const a=-1.5+k*.3-.15*(j%2),b=Math.min(1.5,a+.295),lo=Math.max(a,-1.5);
      if(lo>b)continue;
      const col=["#9c9284","#aaa394","#b8ac97","#aa9e8f","#b2a996"][(j*7+k*11+Math.floor(k/3))%5];
      m.box((lo+b)/2,-.005,dy,b-lo,.02,.106,col);
      if(m.detail)m.box((lo+b)/2,-.016,dy+.098,b-lo,.003,.006,"#d0c6b6");
    }
  }
}
function staffDoor(m) {
  m.box(0,.021,0,1.722,.081,2.136,"#212326");
  for(const s of [-1,1]) {
    const x=s*.422;
    m.box(x,-.025,.019,.816,.047,2.084,"#484746");
    m.box(x,-.053,.043,.715,.034,.359,"#373636");
    m.box(x,-.056,.868,.821,.042,.082,"#212123");
    m.box(x,-.081,.878,.341,.041,.042,"#18191b");
    m.box(x,-.057,.659,.461,.026,.156,"#f0ede5");
    m.text("STAFF ONLY",x,-.073,.697,.407,.071,"#4b4a46",.002);
    for(const [w,h,mat] of [[.327,.397,"#adaea5"],[.301,.368,"#d1cfc5"],[.271,.338,"#35444b"]]){
      const n=(.329-w)*.195;
      m.box(x,-.058-n,1.409-h/2,w,.02,h,mat);
    }
    if(m.detail){
      const p=paint(m,-.081,x,1.406);
      p.polygon([[-.126,-.095],[-.126,.012],[.128,.147],[.128,.048]],"#768189");
      p.polygon([[-.126,-.139],[-.126,-.113],[.128,.023],[.128,-.013]],"#bac3be");
      for(const a of [-.32,.32])for(const z of [.09,.323])
        m.turned(x+a,-.066,[[z,.011],[z+.021,.011]],"#a5aaa3",6);
    }
  }
  m.box(-.422,-.055,1.657,.469,.023,.133,"#e9e5d5");
  m.text("関係者以外",-.422,-.073,1.692,.396,.062,"#9d4137",0);
}
export const seafoodModels = {
  fishWaves: {size:[3.54,.09,2.035],draw:waves},
  fishBadge: {size:[2.204,.127,2.036],draw:quality},
  fishShoal: {size:[4.049,.161,1.328],draw:shoal},
  fishBrick: {size:[3,.067,2],draw:brickwork},
  staffDoor: {size:[1.722,.21,2.136],draw:staffDoor}
};
