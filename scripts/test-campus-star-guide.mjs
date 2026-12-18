import assert from "node:assert/strict";
import test from "node:test";
import {envAt,previewWeather} from "../campus-sns/campus3dEnv.js";
import {guideChoices,guideGeometry,guidePoint,stellarAir} from "../campus-sns/campus3dStarGuide.js";
import {BRIGHT_STARS} from "../campus-sns/campus3dStarCatalog.js";
import {equatorialDirection} from "../campus-sns/campus3dStars.js";

const sky=(stamp,w="clear")=>envAt(new Date("2026-"+stamp+":00+09:00"),previewWeather(w));
const get=(e,key)=>guideChoices(e,key)[0];
const close=(a,b,eps=2e-6)=>assert.ok(Math.abs(a-b)<eps, a+" vs "+b);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

test("the winter guide uses the same apparent stars as the field",()=>{
  const e=sky("01-15T21:00"),orion=get(e,"Orion"),triangle=get(e,"Winter");
  assert.ok(orion && triangle && get(e,"Jupiter"));
  assert.equal(orion.points.length,7);
  assert.deepEqual(orion.points.slice(2,5).map(a=>a.id),[1852,1903,1948]);
  assert.deepEqual(triangle.points[0].dir,orion.points[0].dir);
  close(get(e,"Polaris").azimuth,359.633,.03);
  close(get(e,"Polaris").elevation,36.18,.04);
  // The apparent altitude includes ~0.03 degrees of refraction.
  close(Math.asin(triangle.points[1].dir[2])*180/Math.PI,31.79,.04);
  for(const p of orion.points){
    const [,ra,dec,magnitude]=BRIGHT_STARS.find(row=>row[0]===p.id);
    const v=equatorialDirection(ra,dec);
    close(Math.hypot(...p.dir),1);
    assert.ok(p.dir[2]>dot(e.stars.map(a=>a[2]),v));
    assert.deepEqual(p,guidePoint({direction:v,magnitude,hr:p.id},e,stellarAir(e)));
  }
});

test("seasonal suggestions do not list targets below the horizon or behind a dense cloud deck",()=>{
  for(const [date,key] of [["03-21T22:00","Spring"],["08-12T20:30","Summer"],["10-12T21:00","Square"],["01-15T21:00","Winter"]]){
    const e=sky(date);
    assert.ok(get(e,key));
    assert.ok(get(e,"Polaris"));
    for(const w of ["fog","rain","heavy","snow"]) assert.deepEqual(guideChoices(sky(date,w)),[]);
  }
  assert.equal(get(sky("08-12T20:30"),"Orion"),undefined);
  assert.deepEqual(guideChoices(sky("01-15T12:00")),[]);
  assert.deepEqual(guideChoices(null),[]);
  assert.equal(guideGeometry(undefined),null);
});

test("projected arc normals and bounds meet at the guide's own apparent star positions",()=>{
  const seen=new Set();
  for(let month=1;month<=12;month++){
    const e=sky(String(month).padStart(2,"0")+"-15T21:00");
    for(const g of guideChoices(e)){
      seen.add(g.key);
      const {pins,arcs,focus}=guideGeometry(g);
      assert.equal(pins.length,g.points.length*4);
      assert.ok(pins.length<=7*4 && arcs.length<=8*8);
      let n=0;
      for(const path of g.paths)for(let i=1;i<path.length;i++){
        const a=g.points[path[i-1]].dir,b=g.points[path[i]].dir;
        const normal=arcs.slice(n,n+4),mid=arcs.slice(n+4,n+8);
        close(dot(a,normal),0);close(dot(b,normal),0);
        close(dot(a,mid),mid[3]);close(dot(b,mid),mid[3]);
        assert.ok(mid[3]>.9 && mid[3]<1);
        assert.ok(dot(a,focus)>focus[3] && dot(b,focus)>focus[3]);
        n+=8;
      }
      assert.equal(n,arcs.length);
      assert.ok(g.elevation>0 && g.azimuth>=0 && g.azimuth<360);
    }
  }
  for(const k of ["Dipper","Cassiopeia","Orion","Square","Winter","Spring","Summer","Polaris","Jupiter","Saturn"])assert.ok(seen.has(k),k);
});

test("Mars and Jupiter rise in the east on the December 27 conjunction nights",()=>{
  // NAOJ gives Mars about 20 degrees at 23:00 JST, and Jupiter close
  // to the Moon on Dec 27. https://www.nao.ac.jp/astro/sky/2026/12-topics05.html
  const e=sky("12-27T23:00"),mars=get(e,"Mars"),jupiter=get(e,"Jupiter");
  close(mars.azimuth,90,8);close(mars.elevation,20,3);
  assert.ok(jupiter.azimuth>78 && jupiter.azimuth<110);
  assert.ok(dot(e.moon.dir,jupiter.centre)>Math.cos(9*Math.PI/180));
  assert.equal(guideGeometry(mars).arcs.length,0);
});
