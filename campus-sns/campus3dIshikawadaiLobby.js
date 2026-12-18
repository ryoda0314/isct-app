// West wall of the I2 lobby, seen through the front entrance.
// i2aed1, b95a2938fc9f082ab8cdade16c48d9a0 and DSCN1780.
// All components are emitted only with the streamed ground floor.
import { courtSettee } from "./campus3dIshikawadaiSettee.js";
import { LAB_TERRAZZO } from "./campus3dIshikawadaiLabMaterials.js";
import { twoGlass } from "./campus3dIshikawadaiTwoPlan.js";
import { courtXY } from "./campus3dIshikawadaiCourtPlan.js";
import { exteriorPalette, approach } from "./campus3dEntrance.js";
import { wallFrame, tintBy, up } from "./campus3dEnvelope.js";

export function courtLobby(mesh,f,z,api){
  const S=exteriorPalette(.114);
  const F=wallFrame(mesh,courtXY(0,0),courtXY(32,0),1,z);
  const {face,band,pt}=F,{line,label}=approach(mesh,F,S,api);
  const timber=S.color(0x845333),door=S.color(0xc5b5a5),metal=S.color(0x48413c);
  // Counterpart of the dark rubber slope at Entrance 2. Leave its
  // regularly open right leaf clear and the sliding left half glazed.
  if(f.labCourt){
    for(const x of [24.203,26.143])band(x-.022,x+.022,.01,2.907,-10.074,-9.955,door);
  }else{
    for(const x of [24.791,25.001,26.011,26.192])band(x-.026,x+.026,.01,2.91,-10.074,-9.943,door);
    for(const h of [.02,.98,2.023])band(24.791,24.999,h,h+.064,-10.065,-9.946,door);
  }
  for(const h of [2.116,2.325,2.912])band(f.labCourt?24.18:24.767,f.labCourt?26.17:26.222,h,h+.066,-10.112,-9.944,door);
  // An illuminated exit box hangs below the transom.
  line([25.498,-9.584,2.672],[25.498,-9.584,3.008],.019,S.trim);
  band(25.37,25.625,2.382,2.609,-9.718,-9.44,S.trim);
  face(25.386,25.61,2.404,2.583,-9.436,S.lamp);
  face(25.488,25.588,2.416,2.566,-9.434,S.color(0x328258));
  for(const x of [22.354,27.6]){
    const c=S.color(0xcfc2aa,.5);
    face(x,x+1.193,.944,2.656,-9.868,tintBy(c,.843),c);
    for(const y of [x,x+.578,x+1.162])band(y,y+.04,.938,2.668,-9.874,-9.81,metal);
    for(const h of [.923,1.466,2.143,2.635])band(x,x+1.203,h,h+.052,-9.88,-9.805,metal);
    band(x-.033,x+1.243,.893,.943,-9.89,-9.731,door);
  }
  for(const [i,x] of [26.269,26.917].entries()){
    const h=i?1.413:1.589;
    face(x+.054,x+.423,.505,h+.06,-9.788,S.concrete);
    face(x+.08,x+.392,h-.212,h,-9.777,S.color(i?0xb74139:0x717c84));
    face(x+.097,x+.375,h-.196,h-.015,-9.77,S.ivory);
    for(let j=0;j<7;j++){
      const y=h-.233-.053*j;
      face(x+.097,x+.372-j%3*.028,y-.012,y,-9.771,tintBy(S.trim,.801));
    }
  }
  const board=f.labCourt?-.604:0;
  face(24.193+board,24.463+board,1.19,1.919,-9.918,S.color(0xb5b5ad));
  for(let j=0;j<6;j++)face(24.217+board,24.422+board,1.26+.084*j,1.278+.084*j,-9.912,S.dark);
  for(let j=0;j<3;j++){
    const x=24.537+board;
    const h=1.215+.211*j;
    for(const k of [x,x+.11])face(k,k+.016,h,h+.139,-9.916,door);
    face(x,x+.125,h,h+.019,-9.916,door);
  }
  // AED and dark access window are separate from the lounge chair.
  band(27.735,28.182,.934,1.16,-9.544,-9.511,S.color(0xbf3025));
  label(27.96,-9.499,1.005,"AED",.102,S.rim);
  band(27.824,28.105,.282,.715,-9.543,-9.502,metal);
  face(27.856,28.066,.325,.675,-9.496,S.shadow,S.color(0x4c5d6a));
  face(27.738,28.175,.78,.858,-9.512,S.trim);
  if(f.items[42]?.kind==="seat"){
    const shift=f.labCourt?-.486:0;
    for(const x of [22.498+shift,24.517+shift]){
      for(const d of [-9.868,-9.557])band(x,x+.051,.003,.379,d,d+.05,S.frame);
      band(x,x+.053,.048,.118,-9.845,-9.51,S.frame);
    }
    band(22.456+shift,24.595+shift,.294,.371,-9.658,-9.587,metal);
    for(let i=0;i<10;i++){
      const x=22.455+shift+.216*i;
      band(x,x+.211,.437,.449,-9.909,-9.526,tintBy(timber,.861+.134*Math.sin(i*3.68)));
    }
  }
  // Quiet irregular colour changes across the square ceramic field.
  const tile=S.color(0x997e61),rand=api.seeded(286);
  if(f.labCourt){
    courtSettee(mesh,F,S,api);
    // The two frosted lights flanking Entrance 2: a continuous upper
    // hopper with framed panes below. Thin vertical conduit to the AED.
    const alum=S.color(0x82766c,.5),white=S.color(0xe2d9ca,.5),pearl=S.color(0xd4cabc,.5);
    for(const x of [22.354,27.6]){
      face(x+.057,x+1.157,2.209,2.631,-9.807,pearl,white);
      for(const t of [x+.051,x+.624])
        face(t,t+.522,1.534,2.134,-9.809,tintBy(pearl,.735),tintBy(white,.935));
      for(const h of [1.449,2.132])band(x+.048,x+1.161,h,h+.023,-9.811,-9.785,alum);
    }
    for(const x of [28.955,29.073]){
      line([x,-9.809,1.775],[x,-9.809,2.472],.013,alum);
      line([x,-9.809,2.472],[x+.064,-9.805,2.761],.014,alum);
      line([x+.064,-9.805,2.761],[x+.064,-9.805,3.002],.013,alum);
    }
    band(28.543,29.136,.619,1.765,-9.84,-9.626,alum);
    face(28.569,29.117,.641,1.741,-9.619,tintBy(pearl,.692),pearl);
    band(28.622,28.646,1.304,1.459,-9.615,-9.603,metal);
    // A single alarm box and the vertical test indicator beside it.
    band(26.286,26.475,2.536,2.758,-9.932,-9.819,alum);
    face(26.301,26.46,2.554,2.739,-9.816,pearl,white);
    line([26.388,-9.872,2.762],[26.388,-9.862,2.973],.012,metal);
    band(24.172,26.162,2.19,2.962,-10.048,-9.937,metal);
    const tint=S.color(0x403933,.5),gleam=S.color(0x918577,.5);
    face(24.187,26.144,2.204,2.931,-9.931,tint,S.color(0x272322,.5));
    face(25.16,26.035,1.824,2.115,-9.983,tint,gleam);
    band(25.159,26.05,1.794,1.844,-10.02,-9.982,alum);
    for(const [x,h] of [[25.922,2.416],[25.83,2.637],[25.75,2.823]]){
      mesh.quad([pt(x,-9.927,h),pt(x+.027,-9.927,h),pt(x-.021,-9.927,h+.115),
        pt(x-.044,-9.927,h+.115)],F.n,gleam);
    }
    // The ceiling in i2aed1 has long thin strips on the existing
    // downlight grid. Use subtle tile joints and the low cross beam.
    const soffit=S.color(0xa39d96,.5);
    for(let i=0;i<17;i++)band(18.78,29.05,2.989,3.003,-9.82+i*.59,-9.815+i*.59,soffit,false);
    for(let i=0;i<18;i++)band(18.8+i*.599,18.805+i*.599,2.989,2.998,-9.781,.017,soffit,false);
    band(18.787,29.061,2.857,3.009,-8.621,-8.353,pearl);
    band(24.338,24.984,2.85,2.874,-8.354,-8.315,alum);
    band(26.011,26.662,2.85,2.874,-8.354,-8.315,alum);
    const p=(x,d)=>pt(x,d,.017);
    const terrazzo=S.color(0x997e61,LAB_TERRAZZO);
    const end=f.twoCourt?twoGlass.depth-.061:.137;
    mesh.quad([p(18.871,-9.91),p(29.502,-9.91),p(29.502,end),p(18.871,end)],up,terrazzo);
    if(f.twoCourt)for(const [x,y] of [[18.871,22.955],[28.962,29.502]])
      mesh.quad([p(x,end),p(y,end),p(y,-.248),p(x,-.248)],up,terrazzo);
  }else for(let i=0;i<24;i++)for(let j=0;j<22;j++){
    const x=18.872+i*.443,d=-9.909+j*.437;
    mesh.quad([pt(x,d,.017),pt(x+.439,d,.017),pt(x+.439,d+.433,.017),pt(x,d+.433,.017)],
      up,tintBy(tile,(.822+.133*rand())*(.95+.08*Math.sin(i*j))));
  }
  // A shallow screen on the north jamb of the main entrance.
  const d=f.twoCourt?twoGlass.depth-.088:0;
  const wall=wallFrame(mesh,courtXY(28.852,d),courtXY(28.852,d-1),-1,z);
  if(f.twoCourt){
    // One monitor inside, behind the north sidelight in i2ent1-1.
    for(const side of [wall,wallFrame(mesh,courtXY(23.536,d),courtXY(23.536,d-1),1,z)]){
      side.band(-.032,1.342,.014,2.724,-.156,.0,S.color(0x986337));
      for(let j=1;j<30;j++)side.face(0,1.336,j*.089,j*.089+.007,.004,S.frame);
      for(let j=1;j<7;j++)side.face(j*.201,j*.201+.007,.014,2.68,.006,S.frame);
    }
    // The top is pitched out toward the aisle. From the stairs the
    // pale left pane is visible past the vertical glazing mullion.
    wall.band(.471,.818,1.479,1.928,0,.194,metal);
    const back=S.color(0x242629,.5),glass=S.color(0x1d2938,.5);
    wall.lip(.277,1.171,1.33,2.199,.159,.344,back);
    wall.lip(.317,1.127,1.371,2.156,.174,.344,glass);
    wall.lip(.696,1.104,1.39,2.138,.182,.341,[.447,.633,.797,.5]);
    for(let i=0;i<6;i++){
      const h=1.583+i*.073,q=.186+(h-1.39)*.212;
      wall.lip(.731,1.058-.038*(i%2),h,h+.014,q,q+.003,[.34,.515,.685,.5]);
    }
    for(const a of [.277,1.171]){
      const corners=[[.159,1.33],[.344,2.199],[.272,2.199],[.082,1.33]];
      mesh.quad(corners.map(([d,z])=>wall.pt(a,d,z)),a===.277?F.n:F.n.map(t=>-t),back);
    }
    wall.band(.298,1.165,.012,.986,.012,.348,S.dark);
    wall.lip(.351,1.093,.984,1.137,.376,.107,S.trim);
    return;
  }
  wall.band(.076,1.18,.006,2.839,-.103,.022,S.color(0x8e704b));
  wall.band(.319,.875,1.271,2.306,.022,.108,S.frame);
  wall.face(.357,.841,1.329,2.256,.113,S.glass,S.pale);
}
