// ロマンス坂。s は北地区の分岐から坂を上る距離、d は右側（線路側）。
// 80年記念館前の細い褐色の帯と坂下の白舗装は線路側でつながる。
import {toXY,toLngLat} from "./campusCoordinates.js";

const boundaries={
  "romance":2737884642, "romance-grade":2944190138, "romance-side":2526319108,
  "romance-rail":351783061, "romance-stripe":3480661303
};

function chain(ring){
  const p=ring.map(toXY);
  const axis=p.slice(0,9).map(([x,y],i)=>[(x+p[17-i][0])*.5,(y+p[17-i][1])*.5]);
  const s=[0],right=[];
  for(let i=1;i<axis.length;i++){
    const a=axis[i-1],b=axis[i],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);
    right.push([y/l,-x/l]);
    s.push(s[i-1]+l);
  }
  // A proper offset at each bend prevents cracks between the two types
  // of paving. All curbs, markings and rails reuse the edge positions.
  const normal=axis.map((_,i)=>{
    const a=right[Math.max(0,i-1)],b=right[Math.min(i,right.length-1)];
    const t=1+a[0]*b[0]+a[1]*b[1];
    return [(a[0]+b[0])/t,(a[1]+b[1])/t];
  });
  const at=(x,d)=>{
    let i=1;
    while(i<s.length-1&&s[i]<x)i++;
    const t=(x-s[i-1])/(s[i]-s[i-1]);
    return axis[i].map((b,j)=>(axis[i-1][j]+d*normal[i-1][j])*(1-t)+(b+d*normal[i][j])*t);
  };
  const pt=(x,d)=>toLngLat(at(x,d));
  const line=(a,b,d)=>[a,...s.filter(x=>x>a+.012&&x<b-.012),b].map(x=>pt(x,d));
  const band=(a,b,d,v)=>[...line(a,b,d),...line(a,b,v).reverse()];
  return {at,pt,line,band,L:s.at(-1)};
}

// The red cap, grey blades and coloured district tips correspond to
// the north-area sign, as viewed from the railway underpass.
function directionPost(put) {
  const xy=[-181.344,195.737],base=toLngLat(xy);
  const item=(id,h,d,w,H,colour,legend,sub,tip=null,b=172)=>{
    const a=b*Math.PI/180;
    const coords=[toLngLat([xy[0]-Math.cos(a)*d,xy[1]+Math.sin(a)*d])];
    const left=d<0,x=left?w*.551:w*.435,ink=tip?"#343735":"#f4f4ed";
    const T=(t,x,y,h,w,c=ink)=>({t,x,y,h,w,c,a:"c",b:600});
    const panels=[],texts=[];
    if(d){
      const m=left?.095:w-.095;
      if(tip)panels.push([left?0:w-.18,0,.18,H,tip]);
      texts.push(T(left?"←":"→",m,.025,.131,.163,"#ffffff"));
      texts.push(T(legend,x,.072,.072,w-.224));
      texts.push(T(sub,x,.019,.04,w-.228));
    }else{
      texts.push(T(legend,w/2,.099,.092,w-.108,"#fffff2"),T(sub,w/2,.034,.051,w-.118));
    }
    put({type:"sign",id:"north-hill-direction-"+id,name:legend,style:"dark",face:colour,
      coords,romancePost:base,bearing:b,width:w,height:H,thickness:.045,z:h,legs:0,
      lines:[],panels,texts});
  };
  item("area",2.567,0,.969,.228,"#a44232","大岡山北地区","Ookayama North Area");
  const gray="#777973";
  for(const [i,l,s,r,t] of [
    [0,"北1・2号館","North 1 & 2","80年記念会議室","80th Anniversary Hall"],
    [1,"北実験棟 1・2・3・4・6","North Laboratories","保健管理センター","Health Service Center"],
    [2,"バンデグラフ実験棟","Van de Graaff Lab.","東工大蔵前会館","Tokyo Tech Front"]
  ]){
    item("w"+i,2.289-i*.181,-.581,1.086,.173,gray,l,s);
    item("e"+i,2.289-i*.181,.581,1.086,.173,i===2?"#524d49":gray,r,t);
  }
  item("green",1.398,-.581,1.086,.173,"#e2e2dd","緑が丘地区","Midorigaoka Area","#619657");
  for(const [i,l,s,tip] of [[0,"大岡山東地区","Ookayama East","#923e6c"],[1,"大岡山西地区","Ookayama West","#dda739"],[2,"大岡山南地区","Ookayama South","#3d78a6"],[3,"石川台地区","Ishikawadai","#57b1c8"]])
    item("zone"+i,1.398-i*.181,.581,1.086,.173,"#e2e2dd",l,s,tip,134);
  return base;
}

function upperSigns(put,path) {
  const yellow="#edcf42",ink="#2b2923";
  const warn=(id,name,coords,w,h,colour,z,texts,panels=[])=>put({
    id:"north-hill-sign-"+id,type:"sign",style:"dark",face:colour,
    name,coords:[coords],width:w,height:h,thickness:.027,z,legs:0,bearing:70.8,
    lines:[],texts,panels
  });
  const notice=path.pt(177.12,3.141);
  warn("cars","対向車あり",notice,.293,1.498,yellow,.128,
    [..."対向車あり"].map((t,i)=>({t,x:.146,y:1.182-i*.279,h:.212,w:.25,c:ink,b:700,a:"c"})),
    [[.012,.008,.008,1.473,ink],[.271,.008,.008,1.473,ink]]);
  return notice;
}

export function romancePlan(features,hash) {
  const fixed=new Map(),ids=new Set(features.map(f=>f.id));
  for(const f of features){
    if(!f.id?.startsWith("oky-land-romance"))continue;
    const key=f.id.slice(9);
    if(boundaries[key]===hash(f.coords))fixed.set(key,f);
  }
  if(fixed.size!==5||fixed.get("romance").paving||fixed.get("romance-side").kind!=="tile"||
    fixed.get("romance-rail").height!==1.07||fixed.get("romance-stripe").width!==.11)return features;
  const out=features.slice();
  const patch=(id,more)=>{
    const f=fixed.get(id);
    out[features.indexOf(f)]={...f,...more};
  };
  const add=f=>{if(!ids.has(f.id)){ids.add(f.id);out.push(f)}};
  const road=chain(fixed.get("romance").coords);
  const {band,line,pt}=road;
  const shape=(id,name,a,b,d,v,kind,extra={})=>add({
    type:"surface",id:"north-hill-"+id,kind,name,coords:band(a,b,d,v),...extra
  });
  const stroke=(id,name,coords,kind="thin",width=.092,extra={})=>add({
    type:"marking",id:"north-hill-"+id,kind,name,coords,width,...extra
  });
  const bedding=(id,a,b,d,t,h)=>add({
    type:"wall",kind:"hedge",id:"north-hill-bed-"+id,name:"坂沿いの低木",coords:line(a,b,d),height:h,thickness:t
  });
  patch("romance-side",{name:"ロマンス坂 線路側の歩道",kind:"walk",paving:"apronConcrete",coords:band(3.51,80.117,1.162,2.771)});
  patch("romance-stripe",{name:"坂の歩道と車道の境界",width:.137,coords:line(4.01,80.102,1.189)});
  // The bare-earth grid mixes the railway cutting into the outer
  // 40 cm of the footpath. Interpolate that shoulder alone from the
  // intact surface. Leave the rail formation and all entrances alone.
  const shoulder=[[90.31,31.25],[96,31.67],[108,32.432],[117,32.978],[129.6,33.788],
    [138,34.226],[153,34.942],[162,35.409],[166.9,35.643],[177,36.118],[186,36.568],[190.2,36.61]];
  const track=d=>shoulder.map(([s])=>pt(s,d)),height=shoulder.map(([s,z])=>z);
  add({id:"north-hill-shoulder",name:"掘割上の歩道の縁",type:"surface",kind:"road",
    coords:[...track(1.379),...track(3.265).reverse()],grade:[...height,...height.toReversed()],
    terrainOnly:true,sections:true,groundBlend:.38});
  const mount=[...line(5.15,154.9,2.94),pt(161.72,3.45),pt(166.9,3.61),pt(188.378,3.61)];
  const coping=[...line(5.15,154.9,2.48),pt(161.72,2.48),pt(166.9,2.48),pt(188.378,2.48)];
  patch("romance-rail",{name:"ロマンス坂の線路沿いの柵",coords:mount,rim:true,bars:3,thickness:.063});
  const post=directionPost(add),notice=upperSigns(add,road);
  shape("upper-side","80年記念館前の赤褐色の歩道",80.122,187.55,1.826,2.708,"walk",{
    paving:"asphalt",nomiTint:{light:"#80544a",dark:"#492f26"}
  });
  shape("bank","線路沿いの草地",15,186.661,2.743,3.576,"green");
  shape("lip","坂道南の縁石",3.412,187.54,2.71,2.863,"slab",{paving:"apronConcrete"});
  shape("kerb","赤い帯と車道の縁石",80.12,187.54,1.688,1.826,"slab",{paving:"apronConcrete"});
  stroke("drain","坂道の山側の排水溝",line(5.1,154.53,-2.586),"groove",.117);
  stroke("line","最上部の停止線",[pt(187.86,-2.46),pt(187.86,1.776)],"stop",.282,{finish:"faded"});
  stroke("stop","坂の上り方向の停止表示",[pt(181.51,-.56),pt(187.111,-.56)],"text",.101,{size:.932,text:"止まれ",finish:"faded"});
  for(let i=0;i<6;i++){
    const x=189.06+i*.641;
    stroke("cross-"+i,"上端の横断帯",[pt(x,-2.61),pt(x,2.67)],"solid",.341,{finish:"faded"});
  }
  for(let j=0;j<11;j++){
    const s=13.77+j*6.101;
    stroke("cut-"+j,"コンクリート歩道の目地",[pt(s,1.268),pt(s,2.745)],"groove",.017);
  }
  for(const [a,b,d,t,h] of [[6,12.6,-3.86,1.104,1.412],[17.76,34.25,-3.78,1.186,1.645],
    [35.43,51.13,-3.622,.93,1.568],[65.1,77.66,-3.77,1.093,1.307],
    [99.52,120.06,-3.831,.915,1.583],[122,141.95,-3.64,.816,1.217],
    [152,160.34,3.406,.74,1.426],[164.82,175.53,3.414,.79,1.516]]){
    bedding(a,a,b,d,t,h);
  }
  // Leave gaps at the court entry and the hall's landing.
  const lamps=[14.74,42.74,74.36,104.177,129.921,150.229].map(s=>({
    foot:pt(s,-3.135),heads:[pt(s,-1.751)],h:4.847
  }));
  patch("romance",{
    name:"ロマンス坂",kind:"road",paving:"campusAsphalt",
    slopeGarden:{post,notice,diamond:pt(183.536,3.109),rail:mount,edge:coping},
    hillLamps:lamps
  });
  // The centre stripe is orange on the university road as well as the
  // bridge. The shoulder along the solar-panel building remains yellow.
  const lane=out.find(f=>f.id==="oky-land-n-lane");
  if(lane && hash(lane.coords)===3298271171){
    const r=lane.coords.map(toXY);
    const centers=r.slice(0,6).map(([x,y],i)=>toLngLat([(x+r[11-i][0])/2,(y+r[11-i][1])/2]));
    stroke("centre","北地区 轟橋までの中央線",centers,"orange",.106,{finish:"faded"});
    stroke("yield","轟橋手前の徐行表示",[toLngLat([-269.12,190.15]),toLngLat([-275.194,190.022])],"text",.121,{size:1.19,text:"徐行",finish:"faded"});
  }
  return out;
}

// Highest crowns from the point cloud. Their adjacent leaves often
// merge in the aerial photo. Keep the approach to the tennis gate open.
export function romanceTrees(){
  const centre=[[-172,191],[-158,192.8],[-142,195],[-127,197],[-106,205],
    [-85,213],[-48,226],[-13,239],[12,247]];
  const road=chain([...centre,...centre.toReversed()].map(toLngLat));
  return [
    [9.74,-5.73,14.63,5.283,21.99],[19.11,-4.83,12.312,5.133,22.98],
    [27.63,-4.91,14.561,6.323,24.62],[38.18,-5.19,13.91,5.731,26.15],
    [46.86,-5.162,12.584,5.546,27.52],[63.12,-4.56,8.58,4.515,29.22],
    [72.61,-4.97,8.896,4.743,30.38],[97.92,-5.172,10.161,4.238,31.93],
    [115.942,-6.46,14.361,6.586,33.20],[125.319,-5.43,12.321,5.31,34.07],
    [135.427,-5.031,11.336,5.521,34.31],[144.95,-4.779,12.541,5.719,35.04]
  ].map(([s,d,h,r,ground],i)=>{
    const [x,y]=road.at(s,d);
    return {x,y,h,r,ground,kind:s>95?"broad":"cherry",full:true,seed:74716+i*3827};
  });
}
