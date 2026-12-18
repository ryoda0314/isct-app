// The southeast end of the Global Lounge. The glazed wall faces the
// double-height court. The continuation of the plaster lintel spans the
// passage on the east side of the glazing (1462, 182.2 and 203.9 s).
import { ALLOY, BULB, paint } from "./campus3dTakiSpace.js";
import { white, steel, rubber, runTube } from "./campus3dTakiJoinery.js";
import { printTop } from "./campus3dTakiPrints.js";

const plaster=paint(0xebe9e2),frame=paint(0xe8e7e0),seal=paint(0x646667,ALLOY);
const stainless=paint(0xbcbcb8,ALLOY),stone=paint(0xb9b7ac),fire=paint(0x984a40);
const lens=paint(0xfbfaf3,BULB),rim=paint(0x8d8372,ALLOY);
const theta=Math.atan2(2.91,4.57);

export function loungeEnd(g){
  // The wall height above the TV is not constrained by a storey. Follow
  // the underside of the sloping roof up to the end of the light court.
  const east=g.at(26.85,40.273,0,Math.PI/2);
  const roof=[[0,6.952],[.738,6.744],[1.753,6.487],[2.818,6.201],[3.767,5.943],
    [4.767,5.68],[5.784,5.415],[6.795,5.162],[7.743,4.913],[8.692,4.659]];
  for(let i=1;i<roof.length;i++){
    const [u,v]=roof[i-1],[a,b]=roof[i];
    east.face([u,0,4.24],[a,0,4.24],[a,0,b],[u,0,v],[0,1,0],plaster);
    east.face([u,0,v],[a,0,b],[a,-.101,b],[u,-.101,v],[0,.06,.998],plaster);
  }
  east.box(-.037,.052,-.249,.002,4.215,6.915,plaster);
  const p=g.at(20.948,36.298,0,theta);
  p.box(0,5.463,.023,.211,3.212,3.776,frame);
  p.box(0,5.463,.046,.154,3.184,3.213,plaster);
  p.box(.001,5.437,.03,.113,5.061,5.815,frame);
  p.box(.001,5.437,.046,.128,5.022,5.061,plaster);
  p.box(0,.127,.01,.14,.024,5.287,plaster);
  p.box(5.295,5.488,-.092,.146,.022,5.82,plaster);
  for(const s of [.135,1.153,2.212,3.245,4.31,5.281]){
    p.box(s-.015,s+.015,.021,.066,3.772,5.024,seal);
  }
  // There is no solid drop panel across the cold return above the
  // opening. Carry the band across at the same angle as the transom.
  p.box(5.404,7.14,-.012,.212,3.192,5.69,plaster);
  p.box(5.271,7.162,.014,.179,5.622,6.969,frame);
  p.box(5.399,5.854,-.192,.148,3.076,3.27,frame);
  g.box(25.646,25.956,39.016,39.227,.003,3.216,plaster);
  g.box(25.636,25.965,39.209,39.234,.004,.054,stone);
  g.box(25.904,25.985,38.021,39.247,3.075,3.307,frame);
  g.box(25.963,27.203,38.926,39.202,3.075,3.288,frame);
  const u=[25.926,39.155,3.182],v=[27.197,39.155,3.182];
  const w=[27.197,40.335,3.182],q=[25.926,39.526,3.182];
  g.face(u,q,w,v,g.down,plaster);
  // On the overhang by the automatic door the plaster finishes at
  // the lowest rib. Keep the light rail suspended from its soffit.
  g.box(16.183,20.331,43.313,43.577,3.304,3.578,plaster);
  g.box(20.351,20.504,43.36,43.627,3.188,3.436,white);
  g.box(16.275,20.327,43.268,43.313,3.305,3.319,stainless);
}

// View from the passage in 0723, 385.84. A short cable loop on the
// return, a flush floor sign, and an aluminium edge at the glazed door.
export function loungeApproach(M,g){
  const p=g.at(26.021,38.866,0,Math.PI/2);
  p.box(-.105,.109,-.01,.003,.114,.217,white);
  p.plane(-.078,-.052,-.012,.137,.171,seal);
  p.box(.021,.079,-.025,-.004,.121,.185,stainless);
  runTube(p,[[.05,-.031,.157],[.086,-.039,.095],[.133,-.11,.021],[.113,-.179,.008],
    [.186,-.193,.005],[.235,-.127,.006],[.234,-.04,.006],[.231,.058,.023]],.005,white,5);
  const s=g.at(26.375,40.474);
  s.box(-.146,.146,-.103,.103,.001,.005,rim);
  s.box(-.106,.106,-.087,.087,.005,.006,lens);
  printTop(M,s,"exit",-.081,.081,-.081,.081,.007);
  for(const x of [-.126,.126])s.tube([x,.036,.005],[x,.036,.006],.008,rubber,steel,6);
  const entry=g.at(16.184,43.452);
  for(let j=0;j<3;j++){
    const y=-.047+.021*j;
    entry.box(.017,4.063,y,y+.016,.001,.006,steel);
    entry.box(.017,4.063,y+.004,y+.009,.006,.008,seal);
  }
  const e=entry.at(.018,-.293,0,-Math.PI/2);
  e.plane(-.073,.084,-.002,1.315,1.557,fire);
  for(const z of [1.364,1.397,1.48])e.plane(-.068,.079,-.003,z,z+.01,white);
}
