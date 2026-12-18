// IMG_1077. The shaft projects to the same axis on both levels. Fitting
// the two silhouette edges in 24 views per storey puts its outside radius
// at 98 mm. The diagonal overhead track ends *inside* the glass corner.
import { learning as L, northAisle as A } from "./campus3dLibraryGrid.js";

const endKeys={
  "2f":[3591699618,771501859,881291760,801863248,3886693708],
  "3f":[1950297701,3391707873,3995798055,2717679056,3886693708],
};

function returnWall(items,id,h) {
  // A blind equipment bay. The plan has open gaps between short returns.
  // 710–713 s shows a double grille. The return trip, 802–807 s, instead
  // shows a continuous row of flush doors upstairs. Use the observed faces
  // for the collision line, including the narrow turn at the end.
  const second=id==="2f";
  const l=second?30.544:30.636,r=35.554;
  const flat=L.place("white","readingCabinet",(l+r)/2,2.555,r-l,.104,h);
  items.push({...flat,grille:second});
  // The white enclosure returns along the angled passage towards the
  // lift. End at the existing cast walls before the elevator recess.
  const head=L.place("white","readingSplay",35.514,2.708,.098,.326,h);
  items.push(head);
}

// Keep the same polygon for collision and the top-down plan. The renderer
// uses additional facets and a shallow vertical joint on the upper level.
function upright(items,h,id) {
  const x=37.442,y=2.687,r=.098;
  const coords=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8;
    return L.coord([x+r*Math.cos(a),y+r*Math.sin(a)]);
  });
  items.push({kind:"column",style:"readingPost",z0:0,z1:h,coords,joint:id==="3f"});
  const [a,b]=L.plan(A.coord([3.39,23.352]));
  const run=Math.hypot(a-x,b-y);
  items.push(L.place("white","readingReveal",(x+a)/2,(y+b)/2,run,.066,h,Math.atan2(b-y,a-x),h-.019));
  items.push(A.place("white","readingRebate",3.39,23.76,.136,.829,h));
  items.push(L.place("white","readingHatch",37.997,3.027,.438,.438,h,0,h-.013));
}

export function upperReturns(items,walls,id,h,original) {
  if(items.some(q=>q.style==="readingPost") || !walls.some(w=>w.wingFrame))return items;
  const out=items.slice();
  upright(out,h,id);
  const keys=new Set(walls.filter(w=>w.kind==="conc").map(w=>original([w])));
  if(endKeys[id].every(k=>keys.has(k)))returnWall(out,id,h);
  return out;
}

// Lift side of the white enclosure. The washroom is closer to the lift
// on 2F (833.60). One structural bay over on 3F (811.70), a warm narrow
// light and a lever are visible in the door, under the projecting blade.
const landings={
  "2f":{piers:[4166932967,3595241222,4177606922,771501859,1145144375],
    lo:-4.743,hi:-3.645,left:-5.765,right:.714,height:2.55},
  "3f":{piers:[1268727489,2560115796,3391707873,1538750827,4081698765,
      3419865238,2042433538,3012307366,3328274255,2261532413,636584274],
    lo:-3.491,hi:-2.38,left:-5.766,right:.714,height:2.5},
};

export function returnLanding(f,id,original) {
  const third=id==="3f",k=landings[id];
  if(!k || f.readingLanding || !f.items.some(q=>q.style==="readingPost"))return f;
  const {lo,hi,left,right,height}=k;
  const piers=new Set(f.walls.filter(w=>w.kind==="conc" && w.h===height).map(w=>original([w])));
  if(!k.piers.every(n=>piers.has(n)))return f;
  if(third && !f.items.some(q=>q.kind==="lift" && q.hall===.33 && original([q])===1113631014))return f;
  const items=f.items.slice();
  const face=(style,l,r,b,d,h,z=0)=>{
    const item=A.place("white",style,(l+r)/2,b,r-l,d,h,Math.PI,z);
    items.push(item);
    return item;
  };
  face("landingLining",left,lo,19.876,.042,height);
  face("landingLining",hi,right,19.876,.042,height);
  face("landingDoor",lo,hi,19.784,.17,height).upper=third;
  face("landingBlade",lo-.181,lo-.142,20.06,.363,2.316,2.078).upper=third;
  for(const x of [-7.997,-6.774])items.push(A.place("dlight","readingSpot",x,20.914,.126,.126,height,0,height-.014));
  const placed={...f,items,readingLanding:id};
  if(!third)return placed;
  // 812.67 / 813.77 / 814.27. The fan stands beyond the separate notice,
  // clear of the call strip. The black case sits against the glass rail.
  items.push(A.place("white","studyFan",-8.956,20.226,.284,.243,.358,1.766));
  face("landingNotice",-8.531,-8.241,20.072,.253,1.321);
  items.push(A.place("white","landingCase",-4.281,22.177,.247,.211,.581,.083));
  // Casters at (-7.78,23.40), (-7.98,23.66) in five views 767.30–768.83.
  // The board bisects the tread and the window rather than lining up
  // with either. Keep its wheels outside the last row of warning studs.
  if(f.walls.some(q=>q.wingStay?.dir===2 && q.wingStay.rows[0][2]<-6)){
    // The swept space between the two 74 mm high feet is open. The
    // obstacle at torso height is the 36 mm thick panel and uprights.
    items.push(A.place("white","landingRules",-7.704,23.669,.461,.036,1.356,.653));
  }
  const walls=f.walls.slice();
  for(const [a,b] of [[-8.907,-8.569],[-5.996,-5.648]])walls.push({
    kind:"conc",t:.161,h:2.5,coords:[[a,19.761],[b,19.761]].map(A.coord)});
  return {...placed,walls,liftFace:"3f"};
}
