// 東地区。大学アクセシビリティマップの玄関写真と東京都の正射画像を照合。
// 表示だけを補う。編集された外形と別の高さには元の描画を使用する。
import { serviceBlock } from "./campus3dServicePlan.js";
import { toLngLat, toXY } from "./campusCoordinates.js";
import { wallFrame, ringDirection } from "./campus3dEnvelope.js";

const officeShapes={
  "jm1-w":[1670433733,6.69,1],"jm1-box":[3319543544,11.69,7],
  "jm2-main":[1724577290,7.94,2],
  "jm2-annex":[3319347725,3.69,1],"jm3-main":[656304906,8.45,0],
  "jm4-main":[2236768131,8.24,5],"jm5-n":[3841695420,8.24,0],
  "joho-main":[3801582806,12.56,1],"hyaku-main":[4269166469,19,17],
};

function court(add,f,edge){
  const ring=f.coords.map(toXY);
  const e=wallFrame(null,ring[edge],ring[(edge+1)%ring.length],ringDirection(ring),0);
  const local=(s,d)=>toLngLat(e.at(s,d));
  const place=(k,name,kind,c,extra={})=>add({
    id:"campus-east-"+f.id+"-"+k,name,type:"surface",kind,coords:c.map(p=>local(...p)),...extra
  });
  const rect=(k,name,kind,a,b,u,v)=>place(k,name,kind,[[a,u],[b,u],[b,v],[a,v]]);
  const line=(k,name,kind,p,width=.102)=>place(k,name,kind,p,{type:"marking",width});
  const doorPost=(no,s,d,arrow)=>{
    const title="事務局"+no+"号館";
    const text=(t,x,y,h,w)=>({t,x,y,h,w,a:"c",c:"#faf8f2",b:600});
    add({type:"sign",id:"campus-east-jm"+no+"-post",name:title+"の案内柱",style:"dark",face:"#46434a",
      width:.34,height:1.55,thickness:.064,z:.011,legs:0,coords:[local(s,d)],
      bearing:Math.atan2(e.n[0],e.n[1])*180/Math.PI,lines:[],
      panels:[[.01,1.229,.32,.3,"#ac4782"]],
      texts:[text(arrow,.17,1.287,.173,.269),...[...title].map((t,i)=>text(t,.22,1.061-.136*i,.096,.143))]});
  };
  switch (f.id) {
    case "jm1-w": {
      doorPost(1,.74,3.411,"←");
      // 車道の方向は外壁に対し直角。歩道を横切る部分だけ色を分ける。
      rect("entry","軒下の床","tile",-.47,7.77,.07,4.41);
      rect("footway","西側の歩道","walk",-3.86,.04,-5.15,4.41);
      rect("porch","雨がかりの歩道","walk",-.47,16.47,4.41,6.317);
      rect("side","東側玄関脇","walk",7.75,16.47,4.27,4.46);
      line("channel","石の見切り","groove",[[-3.86,4.41],[16.41,4.41]],.111);
      line("strip","玄関の誘導帯","tactile",[[3.561,.53],[3.561,2.666],[-3.33,2.666]],.3);
      line("warning","誘導帯の分岐","tactileWarning",[[3.266,2.666],[3.86,2.666]],.546);
      add({type:"crosswalk",id:"campus-east-jm1-cross",name:"事務局1号館前の横断帯",
        coords:[local(-3.716,4.791),local(1.849,4.791)],width:1.42,finish:"weathered"});
      break;
    }
    case "jm2-annex":
      rect("tiles","事務局2号館玄関床","tile",-.041,2.534,.034,1.5);
      line("strip","東側の玄関の誘導帯","tactile",[[1.133,.622],[1.133,2.064],[3.553,2.064]],.3);
      line("dot","扉の前の警告帯","tactileWarning",[[.687,.579],[1.58,.579]],.51);
      break;
    case "jm3-main":
      doorPost(3,10.782,.849,"←");
      rect("yard","事務局3号館の西側歩道","walk",.154,18.762,.026,3.137);
      rect("entry","奥まった玄関のアプローチ","slab",10.844,15.113,.064,5.826);
      line("gutter","芝生際の見切り","groove",[[.225,3.127],[10.743,3.127]],.121);
      line("channel","入口の排水溝","groove",[[11.211,.993],[15.063,.993]],.156);
      break;
    case "jm5-n":
      rect("apron","外階段の下の舗装","tile",.109,6.596,.051,6.75);
      rect("walk","事務局4・5号館のレンガ敷き","redbrick",6.596,20.921,.044,6.746);
      line("channel","歩道沿いの見切り","groove",[[.121,6.677],[21,6.677]],.133);
      for(let i=0;i<4;i++)line("joint-"+i,"横断目地","groove",[[6.595+i*3.59,.24],[6.595+i*3.59,6.678]],.031);
      break;
    case "joho-main":
      rect("path","事務局6号館スロープ下","walk",2.086,24.974,.047,3.118);
      line("curb","スロープ前の縁石","groove",[[2.056,3.011],[24.983,3.011]],.106);
      break;
  }
}

export function officePlan(features,hash) {
  const added=[],ids=new Set(features.map(f=>f.id));
  const add=f=>{if(!ids.has(f.id)){added.push(f);ids.add(f.id)}};
  let changed=false;
  const list=features.map(f=>{
    if(f.id==="ave-gsic-marker" && hash(f.coords)===3804281 &&
       f.texts?.slice(1).map(q=>q.t).join("")==="学術国際情報センター"){
      changed=true;
      return {...f,name:"事務局6号館の玄関案内",texts:[f.texts[0],
        ...[..."事務局６号館"].map((t,i)=>({...f.texts[1],t,y:1.03-.138*i}))]};
    }
    const service=serviceBlock(f,hash,add);
    if(service!==f){changed=true;return service;}
    if(f.type!=="building"||f.eastOffice)return f;
    const fit=officeShapes[f.id];
    if(!fit || fit[1]!==f.height || hash(f.coords)!==fit[0])return f;
    const next={...f,eastOffice:f.id};
    // The existing bridge and barrier still define the walking surface
    // and collision. The four opaque panels are open metal guard rails.
    if(f.id==="jm5-n" && f.panels?.length===13){
      next.panels=f.panels.map(p=>p.kind==="white" && p.zs?.join(",")==="3.94,3.94,5.04,5.04" ?
        {...p,kind:"pickets"}:p);
    }
    if(f.id==="joho-main" && f.name?.startsWith("情報基盤センター（旧"))
      next.name="事務局6号館（情報基盤センター・旧GSIC）";
    court(add,f,fit[2]);changed=true;
    return next;
  });
  return changed ? [...list,...added] : features;
}
