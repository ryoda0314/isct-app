// 呑川本流緑道。写真とレーザ測量から別々の構造を組み立てる。
// 橋面と高欄の当たりは prepareBridge に任せ、ここは桁下と外観を補う。
import {toXY,toLngLat} from "./campusCoordinates.js";
import {wallFrame,up,down,tintBy} from "./campus3dEnvelope.js";

const signs=[-1,1];

function timber(m,e,c,tube,half) {
  const {band,pt,length:L}=e;
  const wood=c(.314,.224,.186),edge=c(.217,.164,.148),rim=c(.405,.319,.249);
  const dark=c(.154,.122,.113),pin=c(.614,.62,.59);
  // Longitudinal boards on the soffit, cross-laid anti-slip deck above.
  band(0,L,-.555,.003,-half-.223,half+.223,edge);
  const n=120;
  for(let i=0;i<n;i++){
    const s=i*L/n,t=(i+1)*L/n-.007;
    const shade=tintBy(rim,.922+((19*i)%13)*.011);
    m.quad([pt(s,-half,.008),pt(t,-half,.008),pt(t,half,.008),pt(s,half,.008)],up,shade);
  }
  for(let j=-13;j<13;j++){
    const a=j*(half+.22)/13,b=a+(half+.22)/13-.011;
    m.quad([pt(0,a,-.56),pt(0,b,-.56),pt(L,b,-.56),pt(L,a,-.56)],down,
      tintBy(wood,.91+((j+13)*31%9)*.021));
  }
  for(const sign of signs){
    const d=sign*(half-.044),q=sign*(half+.227);
    band(0,L,-.19,.041,d-.15,d+.15,edge);
    band(0,L,-.405,-.211,q-.027,q+.027,wood);
    band(0,L,-.52,-.439,q-.034,q+.034,dark);
    band(0,L,.073,.193,d-.072,d+.072,edge);
    band(0,L,1.048,1.184,d-.093,d+.093,edge);
    band(0,L,1.184,1.2,d-.091,d+.091,rim);
    for(let j=0;j<=10;j++){
      const s=.083+(L-.166)*j/10;
      band(s-.081,s+.081,-.363,1.081,d-.083,d+.083,wood);
      band(s-.101,s+.101,-.422,.146,q-.042,q+.042,edge);
      for(const h of [-.306,-.035])
        tube(m,pt(s,q,h),pt(s,q+sign*.056,h),.027,pin);
      if(j===10)continue;
      for(let i=1;i<=10;i++){
        const t=s+(L-.166)*i/110;
        band(t-.036,t+.036,.183,1.057,d-.039,d+.039,tintBy(wood,.89+(i%4)*.04));
      }
    }
  }
}

// The peak is offset from the centre. The two white pipes join over
// the deck while the narrow hangers finish outside the timber fascia.
function truss(m,e,c,tube) {
  const {band,pt}=e,x=11.725,h=3.897,d=2.69;
  const enamel=c(.899,.891,.856),plate=c(.703,.729,.726),cap=c(.54,.591,.595);
  const wire=c(.268,.301,.277);
  tube(m,pt(x,-d,h),pt(x,d,h),.161,enamel,12);
  band(x-.164,x+.164,-.938,-.896,-d-.087,d+.087,plate);
  band(x-.029,x+.029,-.897,-.587,-d-.087,d+.087,enamel);
  band(x-.224,x+.224,-.592,-.549,-d-.12,d+.12,plate);
  for(let j=-5;j<=5;j++){
    const v=d*j/5;
    band(x-.159,x+.159,-.899,-.585,v-.014,v+.014,plate);
  }
  for(const sign of signs){
    const v=d*sign;
    tube(m,pt(x,v,-.71),pt(x,v,h),.0198,wire,8);
    tube(m,pt(x,v,-.64),pt(x,v,-.363),.045,cap);
    tube(m,pt(x,v,h-.31),pt(x,v,h-.094),.045,cap);
    tube(m,pt(x,v,h-.19),pt(x,v,h+.17),.18,enamel,12);
    for(const foot of [3.88,19.61]){
      const joint=t=>pt(foot+(x-foot)*t,v,-.16+(h+.16)*t);
      tube(m,joint(0),joint(1),.147,enamel,12);
      for(const f of [.022,.35,.942])tube(m,joint(f-.004),joint(f+.004),.165,plate,10);
      if(sign>0)band(foot-.34,foot+.34,-.517,-.287,-d-.18,d+.18,cap);
      band(foot-.238,foot+.238,-.293,-.06,v-.218,v+.218,plate);
      band(foot-.144,foot+.144,-.062,.062,v-.158,v+.158,wire);
    }
    for(const y of [-.1,.1])band(x+y-.018,x+y+.018,-.964,-.544,v-.153,v+.154,plate);
  }
}

// Short arches echo the opening through the eastern concrete abutment.
// A box per side keeps the opening clear on the lower walkway.
function banks(m,e,g,c,solid,z,half) {
  const {band,at,pt,length:L}=e;
  const concrete=c(.641,.628,.581),shadow=c(.48,.468,.398);
  for(const s of [2.02,L-2.52]){
    const a=s-.49,b=s+.49,lo=g(...at(s,0))-z-.71,top=-.575,w=half+.62;
    if(!Number.isFinite(lo)||lo>top-.18)continue;
    const r=Math.min(1.338,Math.max(.08,(top-lo)*.406));
    const shape=(x,y,h1,h2,d1,d2,col)=>{
      if(solid)solid([at(x,d1),at(y,d1),at(y,d2),at(x,d2)],h1+z,h2+z);
      else band(x,y,h1,h2,d1,d2,col);
    };
    shape(a-.123,b+.123,top-.48,top+.024,-w,w,concrete);
    if(top-lo<1.08){
      shape(a,b,lo,top-.41,-w,w,concrete);
      continue;
    }
    for(const sign of signs){
      const d=sign*(w+r)*.5,D=(w-r)*.5;
      shape(a,b,lo,top-.448,d-D,d+D,concrete);
    }
    if(solid)continue;
    const curve=i=>[r*Math.cos(Math.PI*i/16),top-.51-r*(1-Math.sin(Math.PI*i/16))];
    for(let i=0;i<16;i++){
      const [d,h]=curve(i),[v,k]=curve(i+1);
      for(const x of [a,b])m.quad([pt(x,d,h),pt(x,v,k),pt(x,v,top-.478),pt(x,d,top-.478)],null,concrete);
      m.quad([pt(a,d,h),pt(a,v,k),pt(b,v,k),pt(b,d,h)],null,shadow);
    }
  }
}

// The road bridge is two gentle gradients. Keep the kerb and each
// railing panel on the same gradient as the road below it.
function todoroki(m,f,b,c,tube,sign) {
  const silver=c(.69,.717,.728),shaft=c(.478,.491,.49),zinc=c(.533,.561,.588);
  const foot=c(.473,.437,.394),slab=c(.497,.462,.426),pipe=c(.155,.172,.209);
  const ochre=c(.891,.588,.245),lead=c(.241,.259,.267),joint=c(.74,.712,.655);
  const width=f.width/2;
  for(let i=1;i<b.xy.length;i++){
    const a=b.xy[i-1],p=b.xy[i],base=b.elev[i-1];
    const {pt,at,band,brace,length:L,n}=wallFrame(m,a,p,-1,base);
    const z=s=>s/L*(b.elev[i]-base);
    const run=(s,v,l,h,d,w,col)=>brace(s,z(s)+(l+h)/2,v,z(v)+(l+h)/2,d,h-l,w,col);
    const paint=(s,v,w,col,h=.012)=>m.quad([pt(s,-w,z(s)+h),pt(v,-w,z(v)+h),
      pt(v,w,z(v)+h),pt(s,w,z(s)+h)],up,col);
    const offset=i===1?.44:0, end=i===1?0:.44;
    for(const hand of signs){
      const d=hand*(width-.151);
      run(0,L,-.073,.171,d,.347,foot);
      run(0,L,1.178,1.287,d,.108,silver);
      run(0,L,.258,.288,d,.049,zinc);
      run(0,L,1.027,1.061,d,.039,zinc);
      for(let j=0;j<=4;j++){
        const s=.075+(L-.15)*j/4,h=z(s);
        band(s-.086,s+.086,h+.168,h+.213,d-.093,d+.093,shaft);
        band(s-.043,s+.043,h+.199,h+1.209,d-.065,d+.065,silver);
        for(const dir of signs){
          brace(s+dir*.076,h+.206,s+dir*.033,h+.482,d,.022,.125,silver);
          brace(s+dir*.034,h+1.073,s+dir*.098,h+1.177,d,.023,.124,silver);
        }
        if(j===4)continue;
        for(let k=1;k<=12;k++){
          const q=s+k*(L-.15)/52,low=z(q);
          band(q-.014,q+.014,low+.281,low+1.035,d-.021,d+.021,zinc);
        }
      }
      const edge=hand*(width+.044);
      for(const h of [-.013,-.105,-.197,-.399])
        tube(m,pt(0,edge,h),pt(L,edge,z(L)+h),h<-.33?.031:.044,h<-.33?zinc:pipe);
      for(let j=0;j<5;j++){
        const q=L*(j+.5)/5;
        band(q-.034,q+.034,z(q)-.246,z(q)+.061,edge-.054,edge+.054,shaft);
      }
    }
    for(let j=-5;j<=5;j++)run(0,L,-.53,-.48,j*.59,.18,slab);
    paint(offset,L-end,.063,ochre);
    const t=i===1?.2:L-.2;
    paint(t-.123,t+.123,width-.327,joint,.018);
    paint(t-.012,t+.012,width-.322,lead,.021);
    if(i!==1)continue;
    const lid=at(1.56,-.248),h=base+z(1.56);
    tube(m,[lid,h-.013],[lid,h+.026],.318,lead,24);
    tube(m,[lid,h+.024],[lid,h+.027],.286,shaft,24);
    for(const r of [.217,.126,.054]){
      for(let j=0;j<20;j++){
        const p=(k,v)=>pt(1.56+v*Math.sin(k),-.248+v*Math.cos(k),z(1.56)+.029);
        const a=j*Math.PI/10,b=a+.268;
        m.quad([p(a,r),p(b,r),p(b,r+.024),p(a,r+.024)],up,lead);
      }
    }

    const bearing=Math.atan2(-n[0],-n[1])*180/Math.PI;
    const face=(x,d,z0,w,h,colour,texts,panels=[])=>sign({coords:[toLngLat(at(x,d))],elev:base+z(x)+z0,
      bearing,width:w,height:h,thickness:.028,style:"dark",legs:0,z:0,face:colour,lines:[],texts,panels});
    const brass="#c5a16b",black="#443a30";
    face(1.076,width-.223,.502,.632,.187,black,["轟","橋"].map((t,j)=>({
      t,h:.129,x:.181+.268*j,y:.026,c:brass,b:600,a:"c"})),
      [[0,0,.632,.009,brass],[0,.178,.632,.009,brass],[0,0,.009,.187,brass],[.623,0,.009,.187,brass]]);
    const d=-width-.138;
    tube(m,pt(5.786,d+.053,z(5.786)-.116),pt(5.786,d,z(5.786)-.116),.302,c(.788,.183,.133),30);
    tube(m,pt(5.786,d,z(5.786)-.116),pt(5.786,d-.009,z(5.786)-.116),.23,c(.973,.975,.974),30);
    face(5.786,d-.013,-.227,.342,.217,"#f8f9f9",
      [{t:"2.4",x:.135,y:.033,h:.152,a:"c",c:"#1d3472",w:.248},{t:"m",x:.276,y:.068,h:.077,c:"#1d3472"}]);
    face(4.787,d+.056,-.405,.896,.182,"#dcd7bf",
      [{t:"国立大学法人東京工業大学",x:.448,y:.047,h:.085,a:"c",w:.822,c:"#31312e"}]);
  }
}

export function nomiBridge(m,f,b,tint,tube,sign) {
  const c=(r,g,b)=>tint([r,g,b,1]);
  if(f.nomiRail==="road")return todoroki(m,f,b,c,tube,sign);
  const e=wallFrame(m,b.xy[0],b.xy[1],-1,b.elev[0]);
  timber(m,e,c,tube,f.width/2);
  truss(m,e,c,tube);
}

// Tapered banks either side of the unbroken lower path. The survey
// has no road-height terrain between the abutments.
export function todorokiBanks(m,f,g,c,solid) {
  const [a,,b]=f.coords.map(toXY);
  const {at,band}=wallFrame(m,a,b,-1,0),w=f.width/2;
  const z=g(...toXY(f.groundRef));
  if(!Number.isFinite(z))return;
  const tone=c(.584,.556,.494),dark=c(.388,.376,.331);
  for(const [s,t,top] of [[4.21,5.78,z+.919],[14.63,15.74,z+.83]]){
    const floor=Math.min(g(...at(s,0)),g(...at(t,0)),z-2.15)-.22;
    if(!Number.isFinite(floor)||top<=floor)continue;
    if(solid){
      solid([at(s,-w),at(t,-w),at(t,w),at(s,w)],floor,top);
      continue;
    }
    band(s,t,floor,top,-w,w,dark);
    for(let j=0;j<5;j++){
      const h=floor+(top-floor)*j/5;
      band(s-.032,t+.032,h,h+(top-floor)/5-.013,-w-.018,w+.018,tintBy(tone,1+.036*(j%2)));
    }
    band(s-.072,t+.072,top-.31,top+.033,-w-.11,w+.11,tone);
    band(s-.18,t+.18,top-.17,top+.061,-w-.28,-w+.331,dark);
  }
}

export function nomiBanks(m,f,g,c,solid) {
  const z=g(...toXY(f.groundRef))+f.z[0];
  if(!Number.isFinite(z))return;
  const [a,b]=f.coords.map(toXY);
  const e=wallFrame(m,a,b,-1,z);
  banks(m,e,g,c,solid,z,f.width*.5);
  if(solid){
    const {at}=e;
    solid([at(11.5,-2.81),at(11.95,-2.81),at(11.95,2.81),at(11.5,2.81)],z-.945,z-.528);
  }
}

// Dark square stems with one opal trapezoid over each path. The low
// border follows the same hedge vertices used by the walking model.
export function greenwayLights(m,f,g,c,tube) {
  const stem=c(.197,.178,.161),cap=c(.29,.259,.239);
  for(const {foot,heads} of f.nomiLights){
    const a=toXY(foot),z=g(...a);
    if(!Number.isFinite(z))continue;
    const e=wallFrame(m,a,toXY(heads[0]),-1,z);
    const L=e.length,lo=heads.length===2?-L:.04;
    e.band(-.078,.078,-.19,4.202,-.078,.078,stem);
    e.band(-.115,.115,-.09,.693,-.115,.115,cap);
    e.band(lo,.973*L,4.027,4.109,-.063,.063,stem);
    for(const h of heads){
      const b=toXY(h),l=wallFrame(m,a,b,-1,z);
      const shade=(s,d,q)=>l.pt(l.length+s,d,q);
      const corners=(r,q)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([s,d])=>shade(s,d,q));
      const A=corners(.171,3.925),B=corners(.326,4.223),frost=[.951,.921,.815,.5];
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        m.quad([A[i],A[j],B[j],B[i]],null,frost);
        tube(m,A[i],B[i],.024,stem,5);
      }
      l.band(l.length-.341,l.length+.341,4.217,4.265,-.341,.341,cap);
      l.band(l.length-.189,l.length+.189,3.901,3.927,-.189,.189,stem);
    }
  }
  if(!f.nomiBed)return;
  const p=f.coords.map(toXY);
  for(let j=1;j<p.length;j++){
    const {at,pt,brace,length:L}=wallFrame(m,p[j-1],p[j],1,0);
    const a=g(...p[j-1]),b=g(...p[j]);
    if(!Number.isFinite(a+b))continue;
    for(const d of [-.349,.349])brace(0,a+.021,L,b+.021,d,.176,.087,c(.651,.623,.586));
    for(const h of [.242,.46,.684])brace(0,a+h,L,b+h,.362,h>.6?.037:.013,.023,stem);
    const n=Math.ceil(L/1.9);
    for(let i=0;i<n;i++){
      const v=L*i/n,z=g(...at(v,.363));
      if(Number.isFinite(z))tube(m,pt(v,.363,z-.04),pt(v,.363,z+.708),.029,cap,6);
    }
  }
}
