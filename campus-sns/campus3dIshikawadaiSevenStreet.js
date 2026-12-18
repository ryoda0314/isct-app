// Three high groups connected by suspended lines west of ELSI-1.
// 09LD4676. The central concrete pole is also visible from across
// the public road in IMG_0729 43.40 and 43.97. Arm shapes and wire
// count are estimates. Heights are absolute, independent of the DEM.
import { wallFrame,tintBy } from "./campus3dEnvelope.js";
import { approach } from "./campus3dEntrance.js";

const poles=[
  [-10.614,.11,28.977,40.51,38.715],
  [-5.194,23.092,29.696,41.753,39.323],
  [-3.497,38.763,30.46,39.997,38.632]
];
function overhead(mesh,F,S,api){
  const {block,line}=approach(mesh,F,S,api);
  for(const [i,[x,t,g,h,z]] of poles.entries()){
    block(x-.137,x+.137,t-.137,t+.137,g-.39,h);
    if(!mesh)continue;
    const metal=S.color(0x596166),body=S.color(0xa29d94),base=S.color(0x797671);
    const pipe=(l,r,d,c)=>line([x,t,l],[x,t,r],d,c,12);
    pipe(g-.283,g+.678,.175,base);
    pipe(g+.678,z,.156,body);
    pipe(z,h,.122,base);
    for(const a of [g+1.145,g+1.857,z-.211,z+.041,h-.62])
      pipe(a,a+.047,.168,metal);
    pipe(g+.721,g+1.121,.167,tintBy(body,1.158));
    for(let n=1.82;n<z-g-.419;n+=.494){
      const side=Math.floor(n*2)%2?-1:1;
      line([x,t,n+g],[x+side*.256,t,n+g+.012],.012,metal,4);
    }
    line([x-.61,t+.079,z],[x+.61,t-.079,z],.031,metal);
    line([x-.59,t+.074,z],[x,t,z-.466],.021,metal);
    if(i===1){
      // High crosshead and drums.
      line([x-1.183,t+.159,h-.111],[x+1.236,t-.16,h-.111],.047,base);
      for(const u of [-.812,-.344,.357,.82])line([x+u,t-.14*u,h-.11],
        [x+u,t-.14*u,h+.104],.063,S.trim,8);
      for(const sign of [-1,1]){
        const u=x+.398*sign;
        line([u,t,z-1.095],[u,t,z-.234],.244,base,12);
        line([u,t,z-.302],[u,t,z-.254],.264,metal,12);
        line([u,t,z-.234],[u,t,z-.086],.055,metal,6);
        line([u,t,z-.91],[x,t,z-.91],.048,metal,5);
      }
    }
  }
  if(!mesh)return;
  for(let i=1;i<poles.length;i++){
    const [x,t,,,h]=poles[i-1],[a,b,,,z]=poles[i];
    for(const u of [-.088,.064]){
      const sag=(i===1?.66:.48)+u*.45;
      const at=f=>[x+(a-x)*f+u,t+(b-t)*f-u*.126,h+(z-h)*f-4*f*(1-f)*sag];
      for(let j=0;j<12;j++)line(at(j/12),at((j+1)/12),.013,S.frame,4);
    }
  }
}

// At 45.99 s the concrete curb returns past the white sign. It ends
// well short of the zebra and stands ABOVE the lower street tunnel.
function roadside(mesh,S,api,pos,edgeFit){
  const edge=wallFrame(mesh,pos(8.698,31.314),pos(18.022,31.545),-1,30.46);
  const {block}=approach(mesh,edge,S,api);
  const l=edge.length;
  block(0,l,-.195,.054,-.109,.387);
  if(!mesh)return;
  const sand=S.color(0xc3bbab),shade=S.color(0x767465,.5),top=S.color(0xd4cebc);
  edge.band(0,l,-.073,.337,-.177,.031,sand);
  edge.band(-.014,l+.014,.337,.387,-.195,.054,top);
  edge.face(.002,l-.002,.004,.306,.033,tintBy(shade,.654),tintBy(shade,1.24));
  for(let k=.582;k<l;k+=.613)edge.face(k-.004,k+.004,.017,.333,.035,shade);
  const low=wallFrame(mesh,pos(0,33.147),pos(1,33.13),-1,30.455);
  const high=edgeFit?wallFrame(mesh,pos(0,33.434),pos(1,33.326),-1,30.455):low;
  const grey=S.color(0x93928c,.5);
  for(let i=-6;i<17;i++){
    const a=i*.549,b=a+.548,lip=i<3?low:high;
    const crossing=i<3, h=crossing?.021:i===3?.044:.061;
    const concrete=tintBy(sand,.84+.078*Math.cos(i*2.109));
    lip.band(a,b,.001,h,-.113,-.004,concrete);
    lip.face(a,b,.013,h,-.003,tintBy(grey,.53),tintBy(grey,.779));
    if(i!==3 && i!==4 && i!==-5 && i!==-1){
      lip.band(a,b,.005,.024,0,.347,tintBy(grey,.827+.093*Math.cos(i*.796)),false);
    }
  }
  // Thin dirt and leaf line under the curb. Keep the lowered edge
  // at the marked crossing passable for the walking route.
  high.band(1.656,9.321,.016,.023,-.004,.014,S.shadow,false);
  // A small asphalt lid on the carriageway before the metal post.
  const roundCover=(x,t,r)=>{
    const U=wallFrame(mesh,pos(x,t),pos(x+1,t),-1,30.46);
    const {line}=approach(mesh,U,S,api);
    const iron=S.color(0x636573,.5);
    line([0,0,-.022],[0,0,.029],r,S.dark,22);
    line([0,0,.029],[0,0,.034],r*.917,iron,22);
    for(let i=-3;i<=3;i++){
      const d=i*.218*r,w=Math.sqrt(.628*r*r-d*d);
      U.band(-w,w,.034,.037,d-.006,d+.006,S.frame,false);
    }
    for(const a of [-1,1])line([a*r*.476,.012,.037],[a*r*.476,.012,.039],r*.113,S.frame,7);
  };
  if(edgeFit){
    roundCover(4.439,35.065,.147);
    roundCover(.59,34.816,.183);
  }else roundCover(6.683,34.28,.134);
}

export function gateStreet(mesh,S,api,pos,edgeFit){
  roadside(mesh,S,api,pos,edgeFit);
  const F=wallFrame(mesh,pos(0,0),pos(1,0),-1,0);
  overhead(mesh,F,S,api);
  const {block,line}=approach(mesh,F,S,api);
  for(const [x,t] of [edgeFit?[6.688,33.208]:[7.212,32.338],[-3.158,32.573]]){
    block(x-.044,x+.044,t-.044,t+.044,30.271,33.641);
    if(!mesh)continue;
    const stem=S.color(0xe2e0d8,.5);
    line([x,t,30.367],[x,t,33.823],.039,stem,10);
    line([x,t,30.353],[x,t,30.535],.063,S.trim,10);
    line([x,t,33.823],[x,t,33.847],.043,S.trim,8);
    if(x>0)continue;
    const sign=wallFrame(mesh,pos(x,t),pos(x+.974,t+.226),-1,30.46);
    const {face,band,brace}=sign;
    const red=S.color(0xbf4142,.5),blue=S.color(0x3f6194,.5),light=S.color(0xe2e0d5,.5);
    const disc=(h,d,r,c)=>api.addTube(mesh,sign.pt(0,d,h),sign.pt(0,d+.008,h),r,c,24);
    // The pair of round traffic signs, white plate and pedestrian
    // crossing triangle are visible on the west corner (43.40).
    for(const h of [2.322,3.141]){
      disc(h,.037,.212,light);
      disc(h,.046,.203,red);
      disc(h,.055,.163,h<2.4?blue:light);
      brace(-.131,h+.131,.131,h-.131,.068,.032,.009,red);
    }
    band(-.168,.168,2.559,2.904,.039,.051,light);
    for(let j=0;j<4;j++)face(-.119,.129,2.624+j*.067,2.639+j*.067,.054,S.dark);
    for(const [w,d,c] of [[.253,.056,light],[.219,.062,blue]]){
      for(const u of [-w,w,0]){
        const [p,z]=sign.pt(u,d,u===0?1.876+w:1.876-w*.821);
        mesh.vert(p,z,sign.n,c);
      }
    }
    brace(-.091,1.739,.027,1.897,.071,.027,.006,light);
    brace(.027,1.897,.067,1.743,.071,.027,.006,light);
    disc(1.954,.069,.031,light);
  }
}
