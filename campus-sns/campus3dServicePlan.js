// 銀杏並木の東、北地区、運動場脇の付属棟。番号は大学施設配置図
// （2023年5月）に合わせ、元の棟と扉が一致するものだけに適用する。
import { toXY,toLngLat } from "./campusCoordinates.js";
import { wallFrame,ringDirection } from "./campus3dEnvelope.js";

// 元の平面ハッシュ、元の高さ、長辺、軒の基準高、棟の上端、棟の位置、奥行き。
// 軒・棟は東京都の09LD4655ほかの地面と上面の横断を参考にしたもの。
const profiles={
  mono:[4288321615,4.65,2,4.094,5.373,2.849,6.257],
  "aux-98":[3333770391,4.1,0,3.379,4.452,3.027,7.044],
  "aux-17":[3562771223,13.12,3,13.037,13.347,9.631,19.343],
  intl:[2903755295,5.3,2],
  "aux-70":[1858999919,3.92,3],
  "aux-89":[348733833,4.38,0],
  "aux-104":[1862740415,4.38,1],
  "aux-107":[2365456335,2.96,1],
  "aux-109":[719548255,3.2,2],
  "aux-110":[425669053,2.13,0],
  "aux-114":[4243718533,2.6,3],
};
export function serviceBlock(f,hash,add) {
  if(f.type!=="building"||f.base||f.serviceBlock||f.carves?.length||f.cuts?.length||f.slope||
     f.boards?.length||f.panels?.length||f.members?.length)return f;
  if(f.id==="ave-east-workshop"&&f.height===3.24&&hash(f.coords)===3495668152&&
     f.windows?.length===5&&hash(f.windows.flatMap(q=>q.coords))===4069866906){
    const p=f.coords.map(toXY);
    const w=wallFrame(null,p[2],p[3],ringDirection(p),0);
    const shape=(key,name,kind,pts,more={})=>add({
      id:"east-post-"+key,type:"surface",name,kind,coords:pts.map(q=>toLngLat(w.at(...q))),...more
    });
    shape("slab","郵便仕分室の玄関","tile",[[2.22,.01],[3.83,.01],[3.83,2.18],[2.22,2.18]]);
    shape("gutter","玄関の排水溝","groove",[[1.961,1.706],[4.222,1.706]],{type:"marking",width:.108});
    for(const [i,x,y] of [[1,.158,2.002],[2,4.096,9.047]]){
      shape("hedge"+i,"郵便仕分室前の低い植込み","hedge",[[x,.738],[y,.738]],{type:"wall",thickness:1.016,height:.835});
    }
    add({type:"sign",id:"east-post-name",name:"郵便仕分室の表札",style:"dark",face:"#eeebe2",
      width:.177,height:.71,thickness:.023,z:1.381,legs:0,coords:[toLngLat(w.at(3.609,.051))],
      bearing:Math.atan2(w.n[0],w.n[1])*180/Math.PI,lines:[],panels:[],
      texts:[..."郵便仕分室"].map((t,i)=>({t,x:.088,y:.55-i*.123,h:.106,w:.133,a:"c",c:"#272924",b:640}))});
    return {...f,name:"郵便仕分室",serviceBlock:"post",eastOffice:"post"};
  }
  if(!f.id?.startsWith("oky-b-")||f.windows?.length)return f;
  const k=f.id.slice(6),v=profiles[k];
  if(!v||f.height!==v[1]||hash(f.coords)!==v[0])return f;
  const out={...f,serviceBlock:k,serviceEdge:v[2]};
  if(k==="mono"&&f.name==="ものつくり教育研究支援センター")out.name="印刷室";
  if(k==="aux-98"&&f.name==="付属建物 98")out.name="大岡山東3号倉庫";
  if(k==="intl"&&f.name==="国際交流ハウス")out.name="ひょうたん池北側の低層棟";
  if(v.length>3){
    const [,,side,low,height,ridge,depth]=v;
    const p=f.coords.map(toXY);
    const e=wallFrame(null,p[side],p[(side+1)%4],ringDirection(p),0);
    const point=d=>toLngLat(e.at(e.length*.5,-d));
    const high=point(ridge);
    out.serviceRoof={low,ridge,depth};
    out.height=height;
    out.cuts=[
      {slope:[point(0),high],low},
      {slope:[point(depth),high],low:low-(k==="aux-17"?0:.131)}
    ];
  }
  return out;
}
