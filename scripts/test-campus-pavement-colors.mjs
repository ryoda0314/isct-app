import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import clip from "polygon-clipping";
import { detailView, parseFeatures } from "../campus-sns/campus3dFeatures.js";
import { paintFeatures } from "../campus-sns/campus3dPaint.js";
import { mountPavement } from "../campus-sns/campus3dPavementColors.js";
import { lookFor } from "../campus-sns/campus3dSky.js";
import { WEATHER_CHOICES, previewWeather } from "../campus-sns/campus3dEnv.js";
import { buildVeg } from "../campus-sns/campus3dVeg.js";

const raw=parseFeatures(JSON.parse(readFileSync(new URL("../public/map-3d/features.json",import.meta.url))));
const layout=detailView(raw);

test("changing weather recolours the full road network without resending any geometry",()=>{
  const states=new Map(),sent=new Map();
  const sources={surfaces:"cbPaveSurf",paint:"cbPaveMark",fine:"cbPaveFine"};
  let count=0,changes=0;
  const map={
    getSource:source=>({setData:fc=>{count++;sent.set(source,fc);}}),
    removeFeatureState:({source})=>states.set(source,new Map()),
    setFeatureState:({source,id},state)=>{changes++;states.get(source).set(id,state);},
  };
  const scene=mountPavement(map,layout,false,clip);
  assert.equal(count,3);
  assert.equal(scene.surfaces,sent.get("cbPaveSurf"));
  const verify=(features,look)=>{
    const expected=paintFeatures(features,look,clip);
    for(const [k,name] of Object.entries(sources)){
      const fc=sent.get(name);
      assert.equal(fc.features.length,expected[k].features.length);
      for(const [i,{id,properties}] of fc.features.entries()) {
        const original=expected[k].features[i].properties;
        const state=states.get(name).get(id) ?? properties;
        assert.equal(original.id,properties.id);
        assert.equal(state.color,original.color);
        assert.equal(state.curb,original.curb);
      }
    }
  };
  verify(layout,false);
  for(const key of [...WEATHER_CHOICES,"night","winter","clear"]){
    const time=key==="night"?"2026-11-06T21:00":key==="winter"?"2026-01-15T11:00":"2026-11-06T13:00";
    const look=lookFor("auto",{date:new Date(time+"+09:00"),weather:previewWeather(key)});
    changes=0;
    scene.update(look);
    assert.ok(changes<layout.length/10);
    verify(layout,look);
    assert.equal(count,3);
    changes=0;
    scene.update(look);
    assert.equal(changes,0);
  }
  // Reusing the same identifiers after editing must not retain yesterday's tint.
  const small=layout.filter(f=>f.id.startsWith("deck-"));
  mountPavement(map,small,true,clip);
  assert.equal(count,6);
  verify(small,true);
});

test("the four conical crowns behind the west lawn keep the original tree bases",()=>{
  const trees=layout.filter(t=>t.skylineCedar);
  assert.deepEqual(trees.map(t=>t.id).sort(),["w1-tree-1","w1-tree-2","w9-tree-1","w9-tree-2"]);
  for(const t of trees){
    assert.deepEqual(t.coords,raw.find(f=>f.id===t.id).coords);
    assert.equal(t.kind,"cedar");
    assert.ok(t.height>23 && t.height<27);
  }
  const {shadows,shoots}=buildVeg(trees,()=>23.65);
  assert.equal(shadows.length,4);
  assert.ok(shadows.every(t=>t.species==="cedar" && t.crowns.length>20));
  assert.ok(shoots.groups.some(g=>g.kind==="deodar" && g.effect==="cover"));
  assert.ok(shoots.groups.some(g=>g.kind==="deodar" && g.effect==="crown"));
  const edited=raw.map(f=>f.id==="w1-tree-1"?{...f,height:18}:f);
  assert.equal(detailView(edited).find(f=>f.id==="w1-tree-1").height,18);
});
