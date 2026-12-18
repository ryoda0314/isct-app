// IE1 between the wings of building 2. The two eaves and the console
// on the north are from 09LD4676. Pane counts remain plan estimates.
// The front-door photograph looks WEST, from building 2 towards IE1.
import { approach } from "./campus3dEntrance.js";
import { wallFrame, tintBy, up } from "./campus3dEnvelope.js";
import { LAB_RUBBER, LAB_TERRAZZO } from "./campus3dIshikawadaiLabMaterials.js";
import { IVORY } from "./campus3dSunMaterials.js";

export function labExterior(mesh,f,ring,g,S,api){
  const south=wallFrame(mesh,ring[0],ring[1],1,g);
  const north=wallFrame(mesh,ring[3],ring[2],-1,g);
  const west=wallFrame(mesh,ring[0],ring[3],-1,g);
  const {box,block}=approach(mesh,north,S,api);
  const cement=S.color(0xb7b2a8),trim=S.color(0x92938f),shadow=S.color(0x544f49);
  const eave=(F,a,b,d,h,thick)=>{
    const {box}=approach(mesh,F,S,api);
    box(a,b,.004,d,h-thick,h,cement);
    if(!mesh)return;
    F.band(a-.019,b+.022,h-.049,h+.016,d-.03,d+.023,S.trim);
    F.band(a+.004,b-.003,h-thick-.019,h-thick+.006,d-.091,d-.057,shadow,false);
    F.band(a,b,h,h+.09,0,.05,trim);
    const n=Math.ceil((b-a)/1.486);
    for(let i=1;i<n;i++){
      const u=a+(b-a)*i/n;
      F.band(u-.008,u+.008,h-thick-.002,h+.002,d,d+.003,trim,false);
      F.band(u-.006,u+.006,h-thick-.006,h-thick,.013,d-.076,tintBy(trim,.853));
    }
  };
  // Median top 3.55 m in the unobscured west strip. The southern
  // return at the eastern end is only half as deep.
  eave(west,.539,9.229,1.076,3.557,.157);
  eave(south,20.426,24.978,.553,3.529,.138);
  // Isolated raised rectangle in the northern court. Its function is
  // unknown. Model the two adjacent casings without service labels.
  box(12.541,14.699,.074,1.133,-.125,.242,cement);
  block(12.579,14.66,.114,1.089,.235,2.177);
  if(!mesh)return;
  for(const s of [12.59,13.646]){
    north.band(s,s+1.011,.257,2.167,.157,1.055,tintBy(S.concrete,.912));
    north.band(s-.013,s+1.026,2.133,2.186,.129,1.089,S.trim);
    north.face(s+.087,s+.935,.401,1.721,1.06,tintBy(S.dark,.87));
    for(let i=0;i<15;i++){
      const z=.447+i*.081;
      north.band(s+.081,s+.945,z,z+.041,1.058,1.079,trim,false);
      north.face(s+.081,s+.945,z+.041,z+.053,1.081,S.rim);
    }
    north.band(s+.074,s+.949,1.782,2.046,1.055,1.063,cement,false);
    for(const d of [.214,.954])north.band(s+.03,s+.981,.228,.305,d,d+.069,S.dark);
  }
  for(const side of [west,south,north]){
    const {band,face,length:L}=side;
    band(.013,L-.013,-.137,.754,.005,.043,tintBy(cement,.885));
    band(.011,L-.012,.707,.766,.032,.068,S.trim);
    band(.017,L-.017,.764,.825,.007,.063,S.concrete);
    face(.023,L-.023,.831,.845,.022,shadow);
    // The existing upstand is continuous, with a sheet-metal cap.
    band(.003,L-.003,4.586,4.638,.008,.074,tintBy(S.concrete,.912));
    band(.003,L-.003,4.638,4.674,.004,.041,trim);
    band(.001,L-.001,5.452,5.526,-.357,.056,S.trim);
    band(.001,L-.001,5.512,5.55,-.372,.071,S.rim);
    for(let s=1.465;s<L-.08;s+=1.493)face(s-.007,s+.007,5.459,5.516,.062,S.dark);
    const {line}=approach(mesh,side,S,api);
    for(const x of side===west?[.261,14.95]:[.394,24.627]){
      line([x,.092,.184],[x,.092,4.631],.053,trim,10);
      line([x,.092,4.616],[x,-.019,4.786],.055,trim,10);
      band(x-.133,x+.133,4.507,4.769,.007,.213,tintBy(trim,.883));
      band(x-.144,x+.144,4.744,4.817,.003,.221,S.rim);
      for(const h of [.268,1.609,3.074,4.336]){
        band(x-.038,x+.038,h,h+.037,.002,.071,S.dark);
        line([x,.092,h],[x,.092,h+.045],.067,S.trim,9);
      }
    }
  }
  return S.color(0xdad4c5,IVORY);
}

// Interior reaches the partition faces at s=24.575 and 26.425.
// Keep openings clear in the liner. Each relief follows an existing
// closed door, including the one at the end of the gallery.
function corridor(mesh,F,S,api){
  const {line}=approach(mesh,F,S,api);
  const {pt,face,band}=F, paint=hex=>S.color(hex,.5);
  const ink=paint(0x454039),metal=paint(0x898887),gloss=paint(0xb5b2a9);
  const plaster=paint(0xb8b2ac),trim=paint(0x837e75);
  const runner=(x,d)=>pt(x,d,.81);
  mesh.quad([runner(24.568,-25.069),runner(26.406,-25.069),
    runner(26.406,-12.237),runner(24.568,-12.237)],up,S.color(0x5a584c,LAB_TERRAZZO));
  const base=pt(0,0,0)[1];
  for(const k of [1,-1]){
    const x=k>0?24.585:26.41;
    const side=wallFrame(mesh,F.at(x,0),F.at(x,-1),k,base);
    const wall=(a,b,h=.903)=>{
      const mid=Math.ceil((b-a)/1.42);
      for(let i=0;i<mid;i++){
        const u=a+(b-a)*i/mid,v=a+(b-a)*(i+1)/mid;
        const glow=d=>.77+.138*Math.cos((d-14.65)*2.094)+.115*(d-12.2)/12.86;
        const A=tintBy(plaster,glow(u)),B=tintBy(plaster,glow(v));
        const slab=(z,Z,f,g)=>mesh.quadColors(
          [side.pt(u,.003,z),side.pt(v,.003,z),side.pt(v,.003,Z),side.pt(u,.003,Z)],
          side.n,[tintBy(A,f),tintBy(B,f),tintBy(B,g),tintBy(A,g)]);
        if(h<2)slab(h,2.423,.592,1);
        slab(Math.max(2.423,h),3.714,1,.928);
      }
    };
    wall(12.214,15.243);
    wall(16.164,22.243);
    wall(23.164,25.059);
    side.band(12.208,25.071,.803,.904,.002,.024,ink);
    side.face(12.215,25.068,.899,.914,.025,trim);
    side.face(12.224,25.056,3.648,3.697,.01,metal,plaster);
    for(const a of [15.243,22.243]){
      wall(a,a+.921,2.899);
      for(const t of [a,a+.921])
        side.band(t-.032,t+.032,.814,2.923,.008,.069,trim);
      side.band(a-.032,a+.952,2.887,2.944,.008,.069,trim);
      side.face(a+.027,a+.89,.816,2.892,.051,tintBy(plaster,.72),plaster);
      side.face(a+.036,a+.882,.842,.997,.054,trim,metal);
      for(const z of [1.761,1.931])
        line([x+.053*k,-a-.778,z],[x+.097*k,-a-.778,z],.012,trim);
      line([x+.097*k,-a-.778,1.744],[x+.097*k,-a-.778,1.949],.016,gloss);
    }
  }
  const far=paint(0xd5d1cb);
  for(const [a,b] of [[24.577,25.001],[25.894,26.416]]){
    face(a,b,.812,3.689,-25.058,trim,far);
    band(a,b,.808,.917,-25.056,-25.037,ink,false);
  }
  face(24.996,25.901,2.898,3.694,-25.055,far,plaster);
  for(const x of [24.986,25.901])
    band(x-.038,x+.038,.81,2.927,-25.063,-24.996,metal);
  band(24.949,25.939,2.884,2.933,-25.069,-24.996,metal);
  face(25.019,25.872,.817,2.891,-25.014,plaster,far);
  face(25.026,25.859,.826,1.023,-25.01,trim,metal);
  band(25.039,25.852,1.68,1.701,-25.008,-24.992,metal);
  band(25.062,25.815,1.734,2.575,-25.011,-24.99,gloss);
  face(25.096,25.783,1.779,2.532,-24.985,trim,far);
  for(const z of [1.724,1.925])
    line([25.787,-25.012,z],[25.787,-24.956,z],.014,ink);
  line([25.787,-24.952,1.703],[25.787,-24.952,1.945],.018,gloss);
}

// Coordinates are north and east in the I2 frame. There is a single
// ramp. Disconnect the previous two artificial risers in the floor plan.
export function labConnector(mesh,F,S,api){
  const {box,block,line,slab}=approach(mesh,F,S,api);
  const {band,face}=F;
  const metal=S.color(0x78726d,.5),outer=S.color(0xcfc4bc,.5),dark=S.color(0x433e39,.5);
  const pale=S.color(0xb3a9a1,.5),shelf=S.color(0x856342,.5),ink=S.color(0x625a55,.5);
  const rubber=S.color(0x977868,LAB_RUBBER);
  const head=-10.238, foot=-12.117;
  const height=d=>.805+(d-foot)*.25/(head-foot);
  // Keep the two floors continuous, also at the two shell openings.
  slab(24.684,26.299,foot,head,.805,1.055,rubber,{step:0,under:.526,face:dark});
  slab(24.675,26.305,head,-10.118,1.055,1.055,rubber,{step:0,under:.528});
  slab(24.66,26.32,-12.254,foot,.805,.805,rubber,{step:0,under:.519});
  // The right-hand service leaf faces across the ramp. Both side
  // panels are closed. The smaller aperture behind them leads straight
  // to the laboratory corridor and stays clear over its full height.
  for(const [a,b] of [[24.227,24.731],[26.287,26.758]])box(a,b,-11.978,-10.252,.592,3.69,pale);
  for(const [a,b] of [[24.516,24.89],[25.96,26.463]])box(a,b,-12.264,-11.967,.736,3.238,outer);
  block(25.814,26.116,-13.395,-12.982,.804,1.49);
  block(25.823,26.37,-14.054,-13.485,.803,2.212);
  block(26.193,26.353,-24.842,-24.678,.803,1.324);
  if(!mesh)return;
  const warm=S.color(0xeee5dc,.5),white=S.color(0xeeeae7,.5),gloss=S.color(0x8e9091,.5);
  corridor(mesh,F,S,api);
  // A shallow metal guide, two grooves, then the studded floor. The open
  // stile stands on the I2 side of this rail and clears the ramp.
  const alloy=S.color(0x77716b,.5),trim=S.color(0xb9b4ac,.5);
  band(24.211,26.166,1.046,1.063,-10.122,-9.974,alloy);
  for(const d of [-10.09,-10.016]){
    band(24.211,26.166,1.061,1.066,d-.008,d+.008,dark);
    band(24.21,26.169,1.065,1.069,d-.006,d-.002,trim);
  }
  const warmPost=S.color(0xd4c3b3,.5);
  const doorFace=[.692,.586,.508,.5];
  band(24.211,25.148,1.058,1.238,-10.126,-10.004,warmPost);
  band(24.204,24.301,1.059,3.362,-10.119,-10.018,warmPost);
  band(24.29,25.039,1.228,1.244,-10.105,-10.011,ink);
  band(24.293,25.037,1.243,1.26,-10.098,-10.006,trim);
  band(24.28,25.045,2.067,2.153,-10.101,-10.016,warmPost);
  band(24.28,25.051,3.032,3.183,-10.112,-10.007,warmPost);
  band(25.034,25.149,1.053,3.322,-10.124,-9.999,warmPost);
  face(24.212,25.148,1.068,1.229,-10.001,doorFace,warmPost);
  face(25.034,25.149,1.063,3.321,-9.997,doorFace,warmPost);
  for(const x of [24.227,25.056]){
    band(x,x+.065,1.933,2.132,-10.003,-9.989,metal);
    face(x+.006,x+.058,1.963,2.108,-9.986,gloss);
    for(const h of [1.941,2.117])face(x+.027,x+.038,h,h+.009,-9.983,dark);
  }
  band(26.035,26.076,1.057,3.324,-10.119,-9.988,warmPost);
  band(26.078,26.102,1.058,3.312,-10.218,-9.957,dark);
  line([26.055,-9.989,1.229],[26.055,-9.98,1.229],.013,metal,10);
  face(26.051,26.06,1.225,1.23,-9.978,dark);
  // The wire and reflected light are computed in the door coordinate
  // system. Only these two panes use the vertical face of the finish.
  face(24.299,25.036,1.256,2.068,-10.033,rubber);
  face(24.299,25.036,2.138,3.047,-10.033,rubber);
  // Meet the square floor tile one side and the ribbed rubber the other.
  band(24.236,26.108,1.051,1.068,-9.986,-9.898,S.color(0x735441,.5));
  band(25.145,26.106,1.066,1.071,-9.983,-9.97,gloss);
  // Shallow wall joints and the closed white service door seen to the
  // right of the photograph. There is no route through this panel.
  const wall=(x,k)=>{
    const panels=wallFrame(mesh,F.at(x,-10.247),F.at(x,-11.968),k,F.pt(0,0,0)[1]);
    const draw=(a,b,z,Z,d,col)=>{
      panels.face(a,b,z,Z,d,tintBy(col,.816),col);
    };
    const lineZ=d=>height(-10.247-d);
    const h=1.043;
    const A=panels.pt(.006,.005,h),B=panels.pt(1.721,.005,lineZ(1.721));
    mesh.quadColors([A,B,panels.pt(1.721,.005,3.626),panels.pt(.006,.005,3.626)],
      panels.n,[tintBy(pale,.674),tintBy(pale,.813),pale,tintBy(pale,.869)]);
    for(const z of [1.184,1.692,2.2,2.708,3.216]){
      panels.face(.009,1.714,z,z+.021,.009,metal,ink);
      panels.face(.009,1.714,z+.022,z+.026,.009,tintBy(pale,1.181));
    }
    if(x<25)return;
    panels.band(.747,1.719,.83,3.25,.006,.023,metal);
    draw(.779,1.693,.913,3.215,.028,warm);
    draw(.812,1.629,1.009,3.153,.034,outer);
    for(const u of [.791,1.632])panels.band(u,u+.027,.992,3.223,.037,.054,warm);
    const {line:screw}=approach(mesh,panels,S,api);
    screw([.861,.031,1.932],[.861,.081,1.932],.026,gloss,9);
    screw([.861,.082,1.932],[.861,.09,1.932],.017,dark,9);
  };
  wall(26.287,-1);
  wall(24.731,1);
  for(const v of [-12.255,-11.973])band(24.765,26.229,3.157,3.412,v-.019,v+.011,ink);
  band(24.748,26.245,3.17,3.533,-12.269,-11.967,outer);
  for(const u of [24.854,25.953])band(u,u+.048,.809,3.186,-12.269,-11.951,tintBy(warm,.83));
  // Two shelves on a tube frame. Only the top carries a pump bottle.
  const rack=tintBy(gloss,.827);
  for(const x of [25.829,26.102])for(const d of [-13.372,-13.001])
    band(x-.009,x+.009,.809,1.474,d-.01,d+.01,rack);
  for(const h of [.82,1.027,1.447]){
    for(const d of [-13.373,-13.001])band(25.82,26.112,h,h+.017,d-.01,d+.01,rack);
    for(const x of [25.829,26.102])band(x-.009,x+.009,h,h+.017,-13.376,-12.996,rack);
  }
  for(const h of [1.046,1.461]){
    band(25.814,26.115,h,h+.026,-13.395,-12.983,shelf);
    band(25.814,26.116,h+.024,h+.029,-13.395,-12.982,tintBy(shelf,1.114));
  }
  const pump=tintBy(white,.823);
  band(25.916,26.011,1.494,1.662,-13.243,-13.141,pump);
  face(25.924,25.985,1.527,1.606,-13.139,S.color(0x9b4847,.5));
  face(25.928,25.996,1.581,1.609,-13.136,pump);
  line([25.965,-13.193,1.656],[25.965,-13.193,1.684],.024,rack,9);
  line([25.965,-13.193,1.677],[25.965,-13.193,1.731],.01,white);
  line([25.896,-13.193,1.732],[25.98,-13.193,1.732],.012,white);
  line([25.897,-13.193,1.735],[25.889,-13.193,1.708],.008,pump);
  band(26.174,26.196,1.059,2.178,-14.054,-13.485,gloss);
  for(const d of [-14.009,-13.531]){
    band(26.167,26.209,.836,2.212,d-.012,d+.013,gloss);
    band(25.823,26.369,.821,.851,d-.012,d+.013,metal);
  }
  band(26.171,26.183,1.124,2.092,-14.018,-13.531,tintBy(white,.682));
  // A small red cylinder on the far right of the original photo.
  line([26.272,-24.761,.815],[26.272,-24.761,1.241],.078,S.color(0xa52b20,.5),10);
  line([26.272,-24.76,1.233],[26.272,-24.76,1.324],.023,dark);
}
