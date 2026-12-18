// South 2, north approach and the passage along the store. Reuse the
// surveyed S2 floor datum even though the outside pavement is 1.22 m up.
// The function is given the local coordinate helpers by SouthStorePlan.
export const machineSpans=[[97.057,98.217],[98.267,99.404]];
export const machineFront=-169.694,boardX=100.506,boardY=-169.538;
export const wallLight=[95.93,-169.686,4.854];

export function northApproach(groups,changes,added,key,ll,rect){
  const match=(id,checksum)=>{
    const f=groups.get("s2-"+id);
    return f&&key(f)===checksum?f:null;
  };
  const flight=match("stair-n",4095679702);
  if(flight)changes.set(flight,{...flight,southSteps:true});
  const host=match("main",2350507710);
  if(!host)return;
  // The 750 mm recess is shallower than reachOut's 800 mm search
  // radius. Its back corners must remain on the surveyed inner line.
  const carves=host.carves.slice();
  carves[1]={...carves[1],bottom:1.193,top:3.577,southNiche:true};
  changes.set(host,{...host,carves,southNorthFace:true});

  const blue=match("vend-1",1815629592),white=match("vend-2",3106192950);
  if(blue&&white){
    for(const [i,f] of [blue,white].entries()){
      const [l,r]=machineSpans[i];
      changes.set(f,{...f,indoor:false,northPiece:i?"white":"blue",
        coords:rect(l,r,-170.394,machineFront),height:3.097});
    }
    if(!groups.has("s2-north-recycle"))added.push({...blue,indoor:false,id:"s2-north-recycle",
      name:"自動販売機横の回収箱",northPiece:"bin",height:2.143,coords:rect(96.621,97.027,-170.19,-169.793)});
  }
  const sign=match("sign-name",4276624880);
  if(sign)changes.set(sign,{...sign,bearing:7.7,coords:[ll(boardX,boardY)],southDirectory:true,
    width:.812,thickness:.152,height:1.554,z:0,face:"#aaa699",style:"steel",lines:[],
    panels:[[0,0,.812,.343,"#38393e"],[0,1.378,.153,.176,"#243b83"],
      [.153,1.378,.659,.176,"#252427"],[.064,1.249,.705,.006,"#676760"],
      [.064,1.068,.705,.005,"#676760"]],
    texts:[{t:"South Bldg. 2",x:.187,y:1.47,h:.061,c:"#eeeedd",b:600},
      {t:"大岡山南２号館",x:.187,y:1.39,h:.061,c:"#eeeedd",b:600},
      {t:"2F",x:.081,y:1.161,h:.048,c:"#333338",b:600},
      {t:"Lecture Room",x:.181,y:1.177,h:.032,c:"#363438",b:500},
      {t:"講 義 室",x:.181,y:1.111,h:.045,c:"#262429",b:600}]});
  const tile=match("north-entry-tile",3156418518);
  if(tile&&flight){
    changes.set(tile,{...tile,northTiles:true});
    if(!groups.has("s2-north-cheek"))added.push({id:"s2-north-cheek",name:"外階段の脇の立ち上がり",
      type:"building",base:3.568,height:5.058,groundRef:host.groundRef,
      coords:rect(89.065,93.339,-170.196,-169.672),northPiece:"cheek"});
  }
  for(const [id,checksum,northPiece] of [["canopy-n",3611620485,"canopy"],
    ["north-entry-pier",1177240025,"pier"],["landing-n",2701629664,"landing"]]){
    const part=match(id,checksum);
    if(part)changes.set(part,{...part,northPiece});
  }
  const rail=match("landing-rail-w",1863107781);
  if(rail)changes.set(rail,{...rail,northGuard:true});
  const front=match("north-entry-paving",4234355638);
  const back=match("north-service-paving",13839);
  if(flight&&front&&back){
    // Half steps in the contact channel distinguish these from the nine
    // shop groups, even at the seam with the forecourt.
    changes.set(front,{...front,storeContact:.5});
    changes.set(back,{...back,storeContact:1.5});
  }
}

// South 2 north entrance. IMG_1138 0.81–1.71 and IMG_1392 18.88–19.91.
// The jambs hide the leaves from the bottom of the steps. Their relative
// widths and the high fixed lights follow the university's s2ent2-3.jpg.
export const landingDoor={mid:87.01,half:.853,face:-170.203,left:85.516,right:88.504,head:2.057};

export function northLobby(groups,changes,added,key,ll,bounds){
  const at=k=>groups.get("s2-"+k),src=at("main"),floor=at("int-2f");
  const shell=changes.get(src),portal=at("north-entry-pier"),pier=changes.get(portal);
  if(!shell?.southNorthFace||!pier?.northPiece||!changes.get(at("landing-n"))?.northPiece)return;
  if(!floor||key(floor.walls)!==128942930||key(floor.coords)!==4132983643||floor.z!==5.05)return;
  const {mid,half,face,left,right}=landingDoor;
  // The opening in the shell includes both sidelights. Only the space
  // between the two hinge posts is passable in the walk mesh.
  const a=ll(left,face),b=ll(right,face);
  const windows=shell.windows.slice();
  windows[44]={kind:"opening",bottom:5.047,top:7.589,recess:.001,coords:[a,b]};
  changes.set(src,{...shell,windows});
  changes.set(portal,{...pier,landingEntry:true});
  const walls=floor.walls.slice(),outer=walls[4];
  const [u,v]=outer.coords;
  walls[4]={...outer,doors:[],coords:[u,b]};
  walls.push({...outer,doors:[],coords:[a,v]},
    {kind:"ext",t:.103,coords:[a,b],landingScreen:true,doors:[[mid-half-left,mid+half-left]]},
    {kind:"wall",t:.187,coords:[ll(85.421,-174.331),ll(85.421,-169.031)],landingScreen:true});
  const items=floor.items.slice();
  if(key(floor.items)===298398741){
    // One mat, a run of refuse cabinets and a low rack in the view
    // through the doors. The depths and the rear ends are estimates.
    const add=(part,l,r,s,t,h)=>items.push({kind:"grey",landingPart:part,
      coords:bounds(l,r,s,t),z0:0,z1:h,landingPose:[l,r,s,t]});
    add("bins",85.498,86.002,-173.784,-171.183,1.11);
    add("rack",85.496,87.515,-177.898,-177.443,.942);
    add("mat",86.203,87.776,-171.971,-170.518,.008);
  }
  changes.set(floor,{...floor,walls,items,northVestibule:true});
  if(!at("north-no-smoking"))added.push({id:"s2-north-no-smoking",type:"sign",style:"steel",
    name:"南2号館 玄関2の禁煙表示",coords:[ll(85.533,-169.647)],bearing:97.7,elev:35.60,z:1.529,
    width:.53,height:.314,legs:0,thickness:.012,face:"#9c2928",lines:[],rules:[],panels:[],
    texts:[{t:"建物内禁煙",h:.078,w:.445,x:.265,y:.181,c:"#fffdf7",a:"c",b:600},
      {t:"NO SMOKING",h:.043,w:.29,x:.265,y:.108,c:"#fffdf7",a:"c",b:600},
      {t:"IN THIS BUILDING",h:.042,w:.416,x:.265,y:.041,c:"#fffdf7",a:"c",b:600}]});
}

