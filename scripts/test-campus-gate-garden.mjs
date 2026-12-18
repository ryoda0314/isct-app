import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { detailView, featuresAt, parseFeatures, pointInRing, roofBoards, toLngLat, toXY } from "../campus-sns/campus3dFeatures.js";
import { mainGate } from "../campus-sns/campus3dGatePlan.js";
import { terraceRails } from "../campus-sns/campus3dTakiRails.js";
import { gardenEnds } from "../campus-sns/campus3dTakiGardenSteps.js";
import { buildVeg } from "../campus-sns/campus3dVeg.js";
import { canopyInput } from "../campus-sns/campus3dCanopyClient.js";
import { groundAt, walkingWorld } from "./campus-test-walking-world.mjs";

const raw=parseFeatures(JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url))));
const now=detailView(featuresAt(raw,"2026-11-02"));
const controls=raw.filter(f=>/^(ent-|gate-|film-ent-|taki-forecourt-guides)/.test(f.id));
const get=(id,list=now)=>list.find(f=>f.id===id);
const path=id=>get(id).coords.map(toXY);
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const close=(p,q,tolerance=.01)=>assert.ok(dist(p,q)<tolerance,`${p} vs ${q}`);

test("The cafe planting, zelkova and ginkgo pits do not replace edited features or earlier streets",()=>{
  const old=mainGate(featuresAt(controls,"2024-02-28"),toXY,toLngLat);
  assert.ok(!old.some(f=>f.cafeGarden || f.avenuePit || f.id.startsWith("ent-guide-cafe")));
  assert.equal(mainGate(now,toXY,toLngLat),now);
  const edit=structuredClone(controls);
  get("ent-hedge1",edit).height=.73;
  get("ent-ginkgo1",edit).crown=4;
  get("ent-zelkova",edit).coords[0]=toLngLat([124.8,194.02]);
  get("film-ent-plaza-joint-a",edit).coords[1]=toLngLat([141.08,218.7]);
  get("taki-forecourt-guides",edit).width=.5;
  const changed=mainGate(edit,toXY,toLngLat);
  for(const id of ["ent-hedge1","ent-ginkgo1","ent-zelkova","film-ent-plaza-joint-a","taki-forecourt-guides"])
    assert.deepEqual(get(id,changed),get(id,edit));
  assert.equal(get("ent-guide-cafe-link",changed),undefined);
  get("taki-forecourt-guides",edit).width=.3;
  get("taki-forecourt-guides",edit).coords[2]=toLngLat([121.9,162.9]);
  assert.equal(get("ent-guide-cafe-entry",mainGate(edit,toXY,toLngLat)),undefined);
});

test("Three avenue pits, the root bed and the clipped bed remain separate in the canopy worker",()=>{
  assert.deepEqual(now.filter(f=>f.avenuePit).map(f=>f.id).sort(),["ent-ginkgo3","ent-ginkgo4","ent-ginkgo5"]);
  for(const f of now.filter(f=>f.avenuePit)){
    const pit=get(f.id+"-pit");
    assert.ok(pointInRing(...toXY(f.coords[0]),pit.coords.map(toXY)));
    assert.equal(pit.paving,"rootBed");
  }
  assert.equal(get("ent-bed").kind,"soil");
  const hedge=get("ent-hedge1");
  assert.ok(hedge.cafeGarden && canopyInput(hedge));
  const outline=path(hedge.id);
  for(const p of [[120.3,173.4],[120.5,181],[121.9,184.23]])assert.ok(pointInRing(...p,outline));
  for(const p of [[123.8,171.4],[124.9,181.5],[122.64,184.54]])assert.ok(!pointInRing(...p,outline));
  const plants=buildVeg([hedge],()=>33.91);
  assert.ok(plants.shoots.count>1000 && plants.solid.count>4500);
  assert.ok(plants.solid.ranges.every(r=>r.bounds.every(Number.isFinite)));
});

test("Tactile junctions meet the original routes and clear the full width of the steel frame",()=>{
  const [fork,,turn]=path("ent-guide-cafe-link");
  const [start,end]=path("ent-guide-cafe-side");
  const [resume,entry]=path("ent-guide-cafe-entry");
  close(fork,path("ent-plaza-tactile").at(-2));
  close(start,turn);
  close(entry,path("taki-forecourt-guides")[2]);
  for(const id of ["cafe-turn","avenue-fork"])assert.equal(get("ent-guide-"+id).kind,"tactileWarning");
  const grate=path("taki-paving-grate-3");
  for(let i=-15;i<=15;i++){
    const x=i*.01;
    for(const p of [end,resume])assert.equal(pointInRing(p[0]+x,p[1]-.11*x,grate),false);
    assert.ok(pointInRing((end[0]+resume[0])/2+x,(end[1]+resume[1])/2-.11*x,grate));
  }
  for(const id of ["a","b"]){
    const [a,b,c]=path("film-ent-plaza-joint-"+id);
    assert.ok(Math.abs(dist(b,c)-.066)<.001);
    assert.ok(Math.abs((b[0]-a[0])/(b[1]-a[1])-.14)<.005);
  }
});

test("the garden screen rests on 21 supports, with a suspended end beside the cafe",()=>{
  const roof=get("bmvj4e1wfjq0s"),boards=roofBoards(roof);
  const rails=terraceRails(roof,boards,0);
  const {points}=rails.find(f=>f.net);
  assert.equal(points.length,22);
  assert.ok(points[0].bottom>1.2 && points[0].bottom<1.25);
  for(const [i,foot] of points.entries()){
    if(!i)continue;
    const board=boards.at(foot.p);
    assert.equal(board.kind,"deck");
    assert.ok(Math.abs(board.zAt(foot.p)-1.08)<.003);
    assert.ok(Math.abs(foot.top-foot.bottom-1.26)<.01);
    assert.ok(Math.abs(dist(points[i-1].p,foot.p)-(i===1?.615:.992))<.012);
  }
  close(points[1].p,[117.98,180.18],.02);
  close(points.at(-1).p,[101.8,168.69],.02);
});

test("recesses retain common edges and area, leaving edited junctions untouched",()=>{
  const source=get("bmvj4e1wfjq0s",raw),updated=gardenEnds(source);
  const old=roofBoards(source).list,model=roofBoards(updated).list;
  assert.equal(model.length,old.length+1);
  assert.equal(model.filter(b=>b.kind==="green").length,31);
  assert.equal(gardenEnds(updated),updated);
  const area=b=>Math.abs(b.ring.reduce((sum,[x,y],j,r)=>{
    const [u,v]=r[(j+1)%r.length];
    return sum+x*v-y*u;
  },0))/2;
  const shift=old.reduce((total,b,i)=>total+area(model[i])-area(b),0);
  assert.ok(Math.abs(shift)<.025,"lost or duplicated area "+shift);
  const revised=old.map((b,i)=>b.kind==="green" && area(model[i])-area(b)>.1 ? i : -1).filter(i=>i>=0);
  assert.equal(revised.length,5);
  for(const i of revised){
    const [a,b]=model[i].ring.slice(1,3);
    for(const p of [a,b])assert.equal(model.filter(q=>q.ring.some(x=>dist(x,p)<.001)).length,2);
  }
  const edit=structuredClone(source),i=revised.at(-1);
  edit.boards[i].coords[1][0]+=.000001;
  assert.equal(gardenEnds(edit).boards[i],edit.boards[i]);
  assert.equal(source.boards.length,old.length);
});

test("the five handrail posts are three risers apart, and the two nets meet the corner posts",()=>{
  const roof=get("bmvj4e1wfjq0s"),boards=roofBoards(roof);
  const rails=terraceRails(roof,boards,0),nets=rails.filter(r=>r.net);
  assert.deepEqual(nets.map(r=>r.points.length),[22,7,7,8]);
  close(nets[0].points.at(-1).p,nets[1].points[0].p);
  close(nets[2].points[0].p,nets[3].points[0].p);
  close(nets[3].points.at(-1).p,path("lw-fence-taki-keepout").at(-1));
  const hand=rails.find(r=>r.handrail);
  assert.deepEqual(hand.points.map(q=>q.bottom),[1.08,1.54,2,2.46,2.93]);
  for(const {points} of [...nets.slice(1),hand]){
    for(const {p,top,bottom} of points){
      assert.equal(boards.at(p).kind,"deck");
      assert.equal(boards.topAt(p),bottom);
      assert.ok(top-bottom>.91 && top-bottom<1.3);
    }
  }
  const refined=nets.flatMap(r=>r.panels||[]);
  assert.equal(new Set(refined).size,16);
  const edit={...roof,panels:roof.panels.filter(p=>p!==refined[2])};
  assert.equal(terraceRails(edit,boards,0).filter(r=>r.panels).length,0);
});

test("climb and descend seven treads in front of the garden, including the narrow stair end",async()=>{
  const w=await walkingWorld(now);
  for(const j of [1.5,4,6.5,9,10,13,15,18,19,20]){
    const at=d=>[117.981-.80923*j+.57884*d,180.181-.57474*j-.81544*d];
    let [x,y]=at(-3.12);
    // At the light well the bare terrain is at B1. Start on the ground-floor bridge.
    let floor=w.floorBelow(x,y,34.39);
    const start=floor.z,up=[],down=[];
    let stop=false;
    for(const dir of [1,-1]){
      for(let n=0;n<78;n++){
        const next=w.move(x,y,floor.z,.57884*.04*dir,-.81544*.04*dir,{deck:floor.deck});
        assert.ok(next.floor);
        if(next.hit){
          assert.ok(dir>0 && !stop,"unexpected obstruction by post "+j);
          assert.ok(Math.abs(dist([x,y],at(0))-.34)<.04);
          stop=true;
          break;
        }
        const rise=next.floor.z-floor.z;
        if(Math.abs(rise)>.10)(dir>0?up:down).push(rise);
        x=next.x;y=next.y;floor=next.floor;
        if(dir<0 && dist([x,y],at(-3.12))<.035)break;
      }
    }
    assert.ok(stop);
    assert.equal(up.length,7,"post "+j+" risers "+up.map(z=>z.toFixed(3)));
    assert.deepEqual(down.map(z=>Math.round(-z*100)),up.map(z=>Math.round(z*100)).reverse());
    assert.ok(up.every(z=>z>.13 && z<.185));
    assert.ok(Math.abs(floor.z-start)<.03);
    close([x,y],at(-3.12),.045);
  }
});

test("cross above the handrail and reach the landing in 25 rises from both sides",async()=>{
  const w=await walkingWorld(now),roof=get("bmvj4e1wfjq0s"),boards=roofBoards(roof);
  const base=groundAt(roof.groundRef);
  const c=.832969880533043,s=.553318333443569;
  const site=([u,v])=>[117.59+c*u+s*v,178.42+s*u-c*v];
  for(const rail of terraceRails(roof,boards,base).filter(r=>r.handrail||r.panels)){
    for(let i=1;i<rail.points.length;i++){
      const [a,b]=rail.points.slice(i-1,i+1);
      const mid=a.p.map((v,j)=>(v+b.p[j])/2);
      assert.ok(w.blocked(...mid,base+boards.topAt(mid)+.015));
    }
  }
  for(const [u,first,...path] of [
    [-19.92,-.84,[-27.37,2.84],[-31.9,2.5],[-32.04,3.32]],
    [-20.81,-.81,[-27.9,2.84],[-30.94,2.545],[-31.9,2.5],[-32.2,3.41]],
    [-21.54,-.82,[-27.77,2.71],[-28.38,2.88],[-31.7,2.51],[-32.27,3.38]],
    [-22.21,-.82,[-26.9,2.42],[-27.5,2.87],[-31.71,2.51],[-32.24,3.48]],
    [-24.20,-.82,[-31.68,2.51],[-32.51,3.48]],
    [-25.40,-.82,[-31.85,2.53],[-32.1,3.32]],
    [-26.30,-.84,[-32.43,3.48]],
    [-27.31,-.84,[-32.88,3.38]]
  ]){
    const nodes=[[u,-3.25],[u,first],...path].map(site);
    let [x,y]=nodes[0],floor=w.floorBelow(x,y,base+.5);
    const start=floor.z;
    for(const dir of [1,-1]){
      let changes=0;
      for(const [a,b] of (dir>0?nodes:nodes.slice().reverse()).slice(1)){
        const n=Math.ceil(Math.hypot(a-x,b-y)/.04),dx=(a-x)/n,dy=(b-y)/n;
        for(let i=0;i<n;i++){
          const out=w.move(x,y,floor.z,dx,dy,{deck:floor.deck});
          assert.ok(out.floor && !out.hit,"blocked from "+u+" at "+[x,y]);
          const rise=out.floor.z-floor.z;
          assert.ok(Math.abs(rise)<.18 && rise*dir>-.04);
          if(Math.abs(rise)>.1)changes++;
          x=out.x;y=out.y;floor=out.floor;
        }
      }
      assert.equal(changes,25);
      assert.ok(Math.abs(floor.z-(dir>0?base+3.85:start))<.02);
      close([x,y],dir>0?nodes.at(-1):nodes[0]);
    }
  }
});

test("Follow both directions on the actual terrain and stop at each end and side of the bed",async()=>{
  const w=await walkingWorld(now);
  const walk=(nodes,limit=0)=>{
    let [x,y]=nodes[0],floor=w.floorBelow(x,y,groundAt(toLngLat([x,y]))+.56);
    for(const [u,v] of nodes.slice(1)){
      const n=Math.ceil(Math.hypot(x-u,y-v)/.04),dx=(u-x)/n,dy=(v-y)/n;
      for(let i=0;i<n;i++){
        const next=w.move(x,y,floor.z,dx,dy,{deck:floor.deck});
        assert.ok(next.floor && Math.abs(next.floor.z-floor.z)<=.081,`floor at ${x},${y}`);
        if(next.hit){
          assert.ok(limit,`unexpected obstacle at ${x},${y}`);
          close([x,y],limit,.095);
          return;
        }
        x=next.x; y=next.y; floor=next.floor;
      }
    }
    assert.ok(!limit,"walked through the planted edge");
    close([x,y],nodes.at(-1));
  };
  const link=[...path("ent-guide-cafe-link"),path("ent-guide-cafe-side")[1],...path("ent-guide-cafe-entry")];
  for(const route of [
    link, [[137,207],[135,203],[133.85,195.45],[127.3,179.1],[124,162]],
    [[131.8,195.5],[125.7,186],[119,185.5],[111.1,179.95]],
    [[124,166.5],[123.8,175],[124.2,181.5],[125.5,185.5]],
    [[123.8,166.2],[121,168],[117,169]],
    [[139.15,202],[132,198.32],[127,195],[122.57,189.42],[119,186.3]],
    [[125,173],[124.35,167],[120,166.75]]
  ]){
    walk(route);
    walk([...route].reverse());
  }
  walk([[125,174],[118,174]],[121.52,174]);
  walk([[124,181],[117,181]],[122.4,181]);
  walk([[121.8,188],[121.8,181]],[121.8,184.8]);
  walk([[119,166.8],[119,174]],[119,170.08]);
});
