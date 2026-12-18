// Outdoor spaces in the Ookayama precincts. XY metres east
// and north, heights in T.P. Geometry only. No image is sampled by the app.
import assert from "node:assert/strict";
import {updateGroup} from "./update-group.mjs";
import {normalizeFeature,toLngLat,offsetLine} from "../../campus-sns/campus3dFeatures.js";

const out=[];
function add(id,type,name,p,settings={}) {
  const coords=p.map(q=>toLngLat(q));
  const f=normalizeFeature({id:"oky-land-"+id,type,name,coords,...settings});
  assert(f && coords.length===f.coords.length && f.kind===settings.kind, id);
  out.push(f);
  return f;
}
const fill=(id,name,kind,p,settings)=>add(id,"surface",name,p,{kind,...settings});
const flat=(id,name,elev,p,side=1.15)=>add(id,"terrace",name,p,{elev,side});
const wall=(id,name,kind,p,height,thickness=.09,settings={})=>add(id,"wall",name,p,{kind,height,thickness,...settings});
const stripe=(id,name,p,width=.095,kind="solid")=>add(id,"marking",name,p,{kind,width});
const ribbon=(p,w)=>[...offsetLine(p,w*.5),...offsetLine(p,-w*.5).reverse()];
const path=(id,name,p,w,kind="road",config)=>fill(id,name,kind,ribbon(p,w),config);
const bench=(id,p)=>wall(id,"休憩ベンチ","bench",p,.44,.44);
const blend=(a,b,w)=>a.map((v,j)=>v+(b[j]-v)*w);
function smooth(p) {
  return p.flatMap((a,i)=>[.2,.8].map(t=>blend(a,p[(i+1)%p.length],t)));
}

// Lines are laid out in the court's own frame, so the survey rotation,
// net centres and line widths are independent of raster map resolution.
const court=(x,y)=>[-153.7+x*.93394+y*.35742,277.3+x*.35742-y*.93394];
const rect=(x0,y0,x1,y1)=>[court(x0,y0),court(x1,y0),court(x1,y1),court(x0,y1)];
flat("courts","テニスコートの台地",31.10,rect(-.42,-.42,36.82,72.22),1.6);
fill("apron","テニスコートの周囲","courtApron",rect(-.18,-.18,36.55,71.98));
for(let row=0;row<2;row++)for(let col=0;col<2;col++){
  const origin=[9.1+18.15*col,17.95+35.9*row],id="tennis-"+(row*2+col+1);
  const pt=(x,y)=>court(x+origin[0],y+origin[1]),a=5.485,b=11.885,s=4.115;
  const border=[pt(-a,-b),pt(a,-b),pt(a,b),pt(-a,b)];
  fill(id,"テニスコート","court",border);
  stripe(id+"-line","ダブルスのライン",[...border,border[0]],.068);
  for(const side of [-1,1])stripe(id+"-singles"+side,"シングルスのライン",[pt(side*s,-b),pt(side*s,b)],.058);
  stripe(id+"-service","サービスライン",[pt(-s,-6.4),pt(s,-6.4),pt(0,-6.4),pt(0,6.4),pt(-s,6.4),pt(s,6.4)],.057);
}
for(let i=0;i<3;i++) {
  const y=[0,35.9,71.8][i];
  wall("backstop-"+i,"テニスコートの防球ネット","mesh",[court(0,y),court(36.3,y)],i===1?3.1:4.15,.07,{bay:3.03});
}
wall("side-west","コート脇のフェンス","mesh",[court(0,0),court(0,71.8)],3.64,.06,{bay:3.12});
for(const [i,a,b] of [[1,0,16.5],[2,19,52.65],[3,55.15,71.8]])wall("side-east-"+i,"出入口脇のフェンス","mesh",[court(36.3,a),court(36.3,b)],3.1,.06,{bay:2.96});
for(const y of [11,24.7,47.2,60.7])bench("seat-"+y,[court(35.5,y),court(35.5,y+2.25)]);

// Shoreline softened between the open water returns. The two basins
// narrow near the short path beneath the monument.
const pond=smooth(smooth([[-189,303.2],[-195.5,300.6],[-197.2,293.6],[-195.6,287.3],[-194.1,280.6],
  [-187.7,276.2],[-186.4,268.6],[-185.4,263.1],[-186.1,256.3],[-190.2,249.9],[-189.2,242.1],
  [-186.9,236.7],[-181.4,234.9],[-176.3,236.3],[-174,242.2],[-175,253.5],[-179.8,259.9],
  [-181.7,266.6],[-181.5,272.7],[-183.6,279.2],[-181.6,285],[-179.8,292.5],[-181.5,300.3]]));
flat("pool","ひょうたん池の水面",19,pond,.98);
fill("hyotan","ひょうたん池","pond",pond);
const steps=[[-186.1,230.4],[-171.4,233.8],[-166.8,241.8],[-165.3,249.1],[-168.3,258.7]];
flat("wagner","ワグネル記念碑前",23.96,[[-166.6,245.6],[-166.3,252.2],[-161.2,253.4],[-159.6,251.7],[-160.3,244.1]],2);
fill("wagner-plaza","ワグネル記念碑前の広場","gravel",[[-166.6,245.6],[-166.3,252.2],[-161.2,253.4],[-159.6,251.7],[-160.3,244.1]]);
fill("grove","ひょうたん池周辺の斜面林","grove",smooth([[-207,306],[-200,240],[-194,229],[-185,215],[-181,192],[-150,192],[-83,215],[-57,278],[-62,298],[-122,323],[-174,320]]));
path("pond-south","記念碑への園路",steps,1.85,"gravel");
path("pond-north","池の東岸の園路",[steps.at(-1),[-172,271],[-174,288],[-175.5,302],[-180,307.2],[-190.5,309],[-207.7,302]],1.54,"gravel");
path("pond-west","ひょうたん池・西岸の小径",[[-193.5,229.2],[-191.5,239],[-192.4,251],[-188.9,264.9],[-190.3,272.4],[-197,277.7],[-200.3,290],[-198.5,297],[-202.5,302.7],[-208.6,303]],1.65,"gravel");
bench("pond-seat1",[[-194.2,250],[-194.6,252.25]]);
bench("pond-seat2",[[-202,291.1],[-202.1,293.35]]);
bench("pond-seat3",[[-183.6,231.4],[-181.6,231.1]]);
const write=()=>{updateGroup("oky-land-",out);console.log(out.length,"campus landscape records");};

// The greenway runs underneath the footbridge. The upper road follows
// the terrace west of the greenway, not its bed, and is a separate route.
const greenway=[[-297.2,158],[-299.9,172.7],[-306,213],[-312.05,251],[-315.68,274],[-320.1,304],[-325.24,335.7],[-331.7,376],[-338.25,415.7],[-343.51,447.3],[-347.82,474],[-354.1,512]];
const greenH=[18.55,18.79,19.48,20.45,20.58,20.66,20.79,20.93,21.25,21.48,21.79,22.2];
const grade=(id,name,pts,width,h,blend=1)=>fill(id,name,"road",ribbon(pts,width),{groundBlend:blend,sections:true,terrainOnly:true,grade:[...h,...h.slice().reverse()]});
grade("nomi-grade","呑川緑道の地盤",greenway,6.65,greenH,1.17);
path("nomi-grove","呑川緑道の桜並木",greenway,13.7,"grove");
path("nomi-edges","緑道の縁石",greenway,5.92,"tile");
path("nomi","呑川緑道",greenway,5.19,"redbrick");
for(const side of [-1,1]) {
  stripe("nomi-mark"+side,"縁石に沿った帯",offsetLine(greenway,side*2.27),.14);
  const run=greenway.slice(2,10);
  wall("nomi-rail"+side,"緑道の転落防止柵","rail",offsetLine(run,side*3.41),1.06,.08,{bars:3});
}
const bridgeRef=toLngLat([-190,50]); // Same level as the 20.50 m field.
function span(id,name,a,b,h,k,w,steps){
  return add(id,"bridge",name,[a,b],{width:w,surface:"walk",railing:true,handrail:"pickets",piers:false,steps,
    groundRef:bridgeRef,z:[h-20.5,k-20.5],thickness:steps?.33:.54});
}
const mw=[-340.31,335.07],me=[-304.11,341.73];
const bridgeA=blend(mw,me,.109),bridgeB=blend(mw,me,.697);
span("bridge-rise","連絡橋の緑が丘側の階段",blend(mw,me,.061),bridgeA,25.33,25.78,3.34,4);
span("nomi-bridge","呑川緑道をまたぐ連絡橋",bridgeA,bridgeB,25.78,25.78,3.34);
span("bridge-down-1","連絡橋の北地区側の上段",bridgeB,blend(mw,me,.824),25.78,23.26,3.34,15);
span("bridge-rest","連絡橋の踊り場",blend(mw,me,.824),blend(mw,me,.867),23.26,23.26,3.34);
span("bridge-down-2","連絡橋の北地区側の下段",blend(mw,me,.867),me,23.26,20.63,3.34,16);

// Sloping lane on the high side of the cherry trees.
const ridge=[[-309,189.7],[-314.97,206.37],[-322.21,242.98],[-324.02,251.86],[-328.55,275.16],[-330.36,281.81],[-335.79,305.11],mw,[-346.65,377.23],[-358.42,459.33],[-360.23,462.66]];
grade("ridge-grade","緑が丘側の坂道",ridge,5.08,[21.67,21.24,23.1,23.64,24.71,24.85,25.09,25.31,25.31,26.11,26.36],1.73);
path("ridge","緑が丘通用門からの坂道",ridge,4.78);
for(const [i,a] of [[1,1],[2,6]]){
  const arr=i===1?ridge.slice(a,6):[ridge[a],blend(ridge[a],mw,.91)];
  wall("ridge-rail"+i,"緑が丘の坂道のガードパイプ","rail",offsetLine(arr,-2.47),1.08,.08);
}
for(const idx of [3,4,5]){
  const p=offsetLine(ridge,3.78)[idx];
  const pt=(dx,dy)=>[p[0]+dx,p[1]+dy];
  fill("rest"+idx,"緑道沿いの休憩所","tile",smooth([pt(-3,-4),pt(3,-4),pt(3,4),pt(-3,4)]));
  bench("ridge-seat"+idx,[pt(-.13,-1.06),pt(-.53,1.06)]);
}
wall("ridge-rail3","緑が丘の桜並木沿いの柵","rail",offsetLine([blend(mw,ridge[8],.09),...ridge.slice(8,10)],-2.5),1.1,.08);
const gate=[[-314.97,206.37],[-329,195],[-340.31,177.52]];
path("gate-m","緑が丘通用門の広場",gate,6.21,"tile");

const ringM=[[-335.79,305.11],[-364.75,300.67],[-377.42,299.57],[-391,304],[-398.24,307.33],[-408.2,312.88],[-417.25,323.97],[-428.11,341.73],[-444.4,371.68],[-448.92,393.87],[-449.83,401.64],[-454.35,450.46],[-454.35,456],[-463.1,463]];
fill("m-grove","緑が丘の樹林","grove",[[-370,294],[-395,296],[-422,319],[-451,373],[-466,402],[-471,431],[-452,464],[-359,469],[-341,393],[-335,311]]);
fill("m-lawn","緑が丘1号館前の中庭","lawn",smooth([[-435,407],[-427,367],[-391,377],[-394,429],[-442,422]]));
fill("m-square","緑が丘2号館前","yard",[[-388,377],[-350,379],[-357,468],[-400,461]]);
path("m-ring","緑が丘地区の構内道路",ringM,5.75);
stripe("m-ring-mark","構内道路の中央線",ringM.slice(1,9),.115,"yellow");
const mFront=[[-449.83,401.64],[-445.3,408.3],[-438.06,413.84],[-429.01,418.28],[-392.81,420.5],[-381.95,420.5]];
path("m-front","緑が丘1号館前",mFront,4.93);
path("m-rear","緑が丘1号館裏",[[-454.35,456],[-360.23,462.66],ridge[9]],5.31);
path("m-house","緑が丘ハウス前",[[-471,446],ringM[11]],2.96,"tile");
path("m2","緑が丘2号館前の歩道",[[-383,421],[-391,415],[-390.1,373.9],[-385,373],ridge[8]],3.36,"tile");
path("m3","3号館と6号館の間の通路",[[-390,373.9],[-387.4,368.35],[-385.57,347.27],[-385.57,333.96],[-386.03,329.6],[-386.35,324.7],[-397,323.7]],2.42,"tile");
const cross=[[-385.57,333.96],[-357.1,337.1],[-347.55,338.4],mw];
path("m6","緑が丘4号館と倉庫の間",cross,2.65,"tile");
path("m4","緑が丘4号館の東側",[[ -357.1,337.1],[-356.1,351.7],[-347.7,352],[-343.2,355]],2.08,"gravel");
path("m5","緑が丘6号館の低層部の前",[[-424,335],[-419,340],[-412,344],[-403.6,346]],4.6,"tile");
path("gate-w","西門からの小径",[[-487,455],[-480.6,458.22],ringM.at(-1)],2.92,"tile");
// 創造プロジェクト館。案内図の玄関1は西側の公道に開く。
// The west wall is raised above the public street. Grade the opening and
// keep both the door apron and the stepped walk south of this lot clear.
const toWest=arr=>arr.map(([x,y])=>[-487.39+.9585*x-.285*y,457.78+.285*x+.9585*y]);
fill("m5-drive","緑が丘5号館・搬入口前","slab",toWest([[-3.51,-.15],[.3,-.15],[.3,17.52],[3.99,17.52],[4.74,35.79],[-3.88,35.77],[-4.75,27.54],[-4.64,20.18],[-4.61,16.01],[-3.61,15.12]]));
const apron=toWest([[-4.81,19.08],[-2.74,19.08],[-1.55,15.32],[-.18,15.32]]);
add("m5-ramp","slope","緑が丘5号館・道路側の玄関",apron,{width:1.82,z:[0,-.27,.128,.002],side:.59,corner:false,walls:false});
path("m5-walk","緑が丘5号館・玄関前",apron,1.88,"tile");
wall("m5-rail","玄関スロープ脇の手すり","rail",toWest([[-4.18,18.139],[-3.337,18.139],[-2.306,14.414],[-.75,14.414]]),.81,.04,{bars:2});
fill("m5-plant","緑が丘5号館前の緑地","shrubs",toWest([[-3.33,.8],[-1.07,.8],[-.87,11.92],[-3.32,12.15]]));
const westRoad=toWest([[-6.91,-33.6],[-7.66,-5.24],[-8.41,28.89],[-8.29,33.72],[-7.56,39.05],[-3.59,55.24],[6.33,79.72]]);
stripe("m5-line","緑が丘西側道路の中央線",westRoad,.15,"orange");
stripe("m5-edge","緑が丘西側道路の外側線",offsetLine(westRoad,-2.75),.135);
const stair=(id,name,p,width,opts={})=>add(id,"stairs",name,p,{width,riser:.161,rails:[0,1],material:"nonslip",side:.78,walkTreads:true,...opts});
stair("m6-stair","緑が丘6号館・南の階段",[[-406.38,314.63],[-402.48,318.45],[-401.17,319.68],[-397,323.7]],2.37,{flat:[false,true,false],steps:[15,null,16],corner:false});
stair("m3-stair","緑が丘3号館から連絡橋へ",[[ -351.38,337.8],[-347.55,338.4],[-344.44,336.96]],2.24,{corner:false});
stair("gate-w-stair","西門から緑が丘1号館へ",[[-475.5,459.48],[-472.32,460.25],[-471.1,460.55],[-467.82,461.36],[-466.59,461.66],[-463.03,462.53]],2.64,{flat:[false,true,false,true,false],corner:false});
wall("m1-front","緑が丘1号館前の生け垣","hedge",offsetLine(mFront.slice(1,-1),-3.18),.69,.78);
wall("m2-hedge","緑が丘地区南側の緑地","hedge",offsetLine(ringM.slice(1,5),-3.62),.84,.82);
bench("m1-seat1",[[-413,415.5],[-410.5,415.7]]);
bench("m1-seat2",[[-405,415.9],[-402.5,416.1]]);
bench("m6-seat",[[-396.3,376.4],[-398.55,376.2]]);

// The road between the gym and W8 slopes down from the W1 landing.
// The 2023 laser profile reads 23.2 / 22.7 / 22.3 m near y=36/29/22.
// Blend into both surveyed terraces, without changing their footprints.
const gymRoad=[[-84.76,39.5],[-85.72,30.35],[-86.88,22.19],[-89.82,1.54]];
add("gym-ramp","slope","体育館前から西8号館W棟への坂",gymRoad,{width:5.58,side:2.14,corner:false,walls:false});
path("gym-road","体育館前の舗装",gymRoad,5.12,"road");
stair("w9-west","西9号館の西端からロマンス坂に下りる段",[[-127.8,125.8],[-130.77,134.9]],2.27,{corner:false,side:1.04});

// North precinct. Broad service lanes, small cement courts and the
// narrow perimeter path occupy different parts of the original white base.
fill("n-forecourt","北地区の構内広場","yard",[[-307,190],[-270,187],[-192,185],[-180,192],[-189,215],[-196,229],[-210,301],[-225,318],[-244,337],[-325,332]]);
fill("n-screen","北地区の外周緑地","grove",[[-332,340],[-233,364],[-185,320],[-212,307],[-245,329],[-309,325],[-308,263],[-295,196],[-305,192]]);
fill("n-grove","北3号館と線路の間の法面","grove",[[-303,187],[-295,150],[-275,138],[-250,134],[-166,165],[-186,185],[-228,182]]);
fill("n-square","北1・2号館前の植栽帯","lawn",[[-289,194],[-283.6,214],[-217,209],[-205,211],[-194.3,204.8],[-192.4,192]]);
fill("n-hill","ロマンス坂の桜並木","grove",[[-160,184],[-118,195],[-80,211],[-10,232],[11,246],[-8,258],[-123,207],[-163,195]]);
fill("n-clubs","サークル棟の前庭","yard",[[-104,304],[-77,310],[-62,288],[-82,217],[-92,220],[-115,290]]);
const downhill=[[-172,191],[-158,192.8],[-142,195],[-127,197],[-106,205],[-85,213]];
grade("romance-grade","北地区への坂道",downhill,5.68,[20.68,22.01,24.57,26.78,29.48,31.25],2.3);
path("romance","北地区への坂道",[...downhill,[-48,226],[-13,239],[12,247]],5.76);
path("romance-side","坂の北側の歩道",offsetLine(downhill,3.53),1.34,"tile");
stripe("romance-stripe","坂道に沿う白線",offsetLine(downhill,-2.38),.105);
wall("romance-rail","坂道脇の柵","rail",offsetLine(downhill.slice(1,5),-2.9),1.07,.08);
const nGate=[[-157.5,182],[-159,184],[-162,185],[-172,186],[-176,189],[-172,191],[-176,192],[-179,194],[-185,193],[-184,188],[-176,189]];
fill("n-entry","北地区・高架下の分岐","road",smooth([[-161,179.2],[-154.5,184],[-164.4,190.2],[-170,194],[-181,196.7],[-190,193.1],[-182.5,184.1],[-171,183.3]]));
path("portal-fork","北地区側の分岐",nGate,4.8);
// The second crossing near the railway is visible on the ortho and in the
// first returns (T.P. 21.9 m). The bare-earth DEM follows the greenway
// below it (18.9 m). Keep the two walking surfaces independent.
add("south-crossing","bridge","北2・3号館から緑が丘側へ渡る橋",[[-292.05,188.36],[-299.93,189.04],[-308.59,189.74]],
  {width:6.42,surface:"street",railing:true,handrail:"pickets",piers:false,groundRef:bridgeRef,
   z:[1.36,1.41,1.25],thickness:.49});
path("ridge-landing","緑が丘側橋詰めの舗装",[[-308.43,189.75],[-315,188]],6.47);
const nLane=[[-177,187.7],[-192,186],[-224,188],[-252,188],[-261,189],[-292.05,188.36]];
path("n-lane","北3号館と北1・2号館の間",nLane,6.38);
path("n-lane-s","北3号館前の歩道",offsetLine(nLane,3.78),1.49,"tile");
stripe("n-lane-mark","北3号館前の路肩",offsetLine(nLane,2.9));
path("n3","北3号館のピロティ",[[-192,187],[-191,179],[-200,176],[-224,176],[-224,195]],3.82,"tile");
path("n2","北2号館の正面",[[-252,188],[-252,196]],4.88,"tile");
path("n1","北1号館前の広場",[[-253,220],[-193,220]],3.9,"tile");
path("n-lane-central","北実験棟の中央通り",[[-261,189],[-260,214],[-259,276],[-258,308],[-258,321],[-258,327],[-255,331],[-252,333],[-247,333]],6.18);
path("n-pond","北1号館から池へ",[[-260,214],[-256,220],[-252,224],[-246,227],[-236,229],[-194,229]],4.92);
const pondRoute=[[-179,194],[-183,199],[-185,204],[-186,215],[-194,229],[-199,236],[-208,298],[-209,303],[-213,308],[-216,314],[-219,318],[-240,330],[-247,333]];
path("n-garden","池の脇から北地区奥へ",pondRoute,3.69);
const outer=[me,[-296.87,342.84],[-279.67,350.6],[-275.15,349.49],[-247.99,339.51],[-246.18,337.29],[-247,333]];
path("n-bridge","連絡橋から北実験棟へ",outer,2.89,"tile");
path("n-back","北実験棟の外周路",[[-258,327],[-303,328],[-307,325],[-308,294],[-308,282],[-285,281],[-280,277],[-259,276]],4.1);
path("n-passage","北実験棟の中庭",[[-258,321],[-248,327],[-240,323],[-233,318],[-233,314],[-227,314],[-216,314]],3.33,"tile");
path("n-path","北実験棟の通路",[[-308,282],[-313,281],[-303,191]],2.7,"tile");
path("n-alley","北実験棟の路地",[[-258,315],[-233,314],[-227,314],[-227,307],[-258,308]],3.16,"tile");
path("n-alley2","北実験棟脇の路地",[[-227,307],[-213,308]],3.6);
path("n-court","テニスコートの外周路",[[-85,213],[-89,217],[-101,252],[-115.6,291.6]],3.26,"tile");
wall("n-shrub","北1号館前の生け垣","hedge",[[-217,193.3],[-197.4,192.1]],.73,.82);
wall("n-shrub2","北2号館の植え込み","hedge",[[-294,193],[-267,193]],.62,.8);
wall("n-bridge-rail","連絡橋への手すり","rail",offsetLine(outer.slice(1,-1),1.46),1.06,.09);
bench("n1-seat1",[[-200.1,218.5],[-202.35,218.6]]);
bench("n1-seat2",[[-207,218.7],[-209.25,218.8]]);
const parking=(id,base,length,wide,count)=>{
  const at=(i,k)=>[base[0]+length[0]*i+wide[0]*k,base[1]+length[1]*i+wide[1]*k];
  fill(id,"駐車スペース","road",[at(-.08,0),at(count+.08,0),at(count+.08,1),at(-.08,1)]);
  stripe(id+"-stop","駐車枠の白線",[at(0,1),at(count,1)],.105);
  for(let i=0;i<=count;i++)stripe(id+"-"+i,"駐車区画線",[at(i,0),at(i,1)],.092);
};
parking("n-cars",[-256.15,231.9],[.045,2.54],[5.02,-.09],8);
parking("n-cars2",[-256.07,285.1],[.045,2.54],[5.02,-.09],7);
parking("n-cars3",[-236.1,192.6],[2.55,-.04],[.075,5.03],4);
parking("m-cars",[-418.5,341.4],[2.59,.26],[.52,-5.1],4);
// Street planting below the large ginkgo crowns on South Lab 2's west
// wall. Low domes in the laser returns, differentiated from the high trees.
const theta=-7.7*Math.PI/180, u=Math.cos(theta),v=Math.sin(theta);
const lab=(s,d)=>[u*(114.1-d)-v*(s-189.3),v*(114.1-d)+u*(s-189.3)];
for(const [i,[s,h,w]] of [[8.58,3.72,2.48],[14.61,3.84,2.73],[21.97,3.48,1.79],
  [34.62,3.61,3.07],[44.54,4.15,3.01],[50.36,4.12,3.07]].entries()) {
  add("lab2-tree-"+i,"tree","南実験棟2に沿った刈り込み",[lab(s,1.12)],{kind:"round",height:h,crown:w,trunkDiameter:.12});
}
write();
