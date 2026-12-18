// node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/ookayama-tokyu/generate.mjs [--write | --preview OUTPUT]
// Preserve every record outside the store, including current edits to neighbouring buildings.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { forecourt } from "./forecourt.mjs";
import { envelope } from "./building.mjs";
import { sales, rear } from "./sales.mjs";

export const featureFile = fileURLToPath(new URL("../../public/map-3d/features.json", import.meta.url));
const inScope = id => /^(?:ts-|tsf-(?:g-park$|park-|fence-|banner$|flag-|pay|stand-|carstop-|channels-|fore-lamp$|bench$)|walkfilm-(?:market-(?:cycle-|drive-channel$)|store-front-fence$))/.test(id);

export function survey() {
  const {outer,interior,coords}=envelope(rear);
  const {floor, signs}=sales(coords,interior);
  const result=[...outer,floor,...signs,...forecourt()];
  const ids=new Set();
  for(const f of result) {
    if(!inScope(f.id) || ids.has(f.id)) throw new Error("Bad survey id " + f.id);
    ids.add(f.id);
  }
  return result;
}

export function updated(features) {
  const revised=survey();
  const byId=new Map(revised.map(f=>[f.id,f]));
  const old=new Set(features.map(f=>f.id));
  if(!old.has("ts-sales-1f") || !old.has("tsf-g-park")) throw new Error("Missing store anchors");
  const extra=revised.filter(f=>!old.has(f.id));
  const out=[];
  for(const f of features) {
    if(!inScope(f.id)) out.push(f);
    else if (byId.has(f.id)) out.push(byId.get(f.id));
    if(f.id==="ts-sales-1f") out.push(...extra.filter(g=>g.id.startsWith("ts-")));
    if(f.id==="tsf-g-park") out.push(...extra.filter(g=>!g.id.startsWith("ts-")));
  }
  return out;
}
function run() {
  const raw=fs.readFileSync(featureFile,"utf8");
  const data=JSON.parse(raw);
  const before=data.features;
  data.features=updated(before);
  const output=JSON.stringify(data,null,1);
  const index=process.argv.indexOf("--preview");
  const floor=data.features.find(f=>f.id==="ts-sales-1f");
  console.log("Tokyu Store",floor.items.length,"items",floor.rooms.length,"rooms",
    before.length,"→",data.features.length,"features");
  if(index!==-1) {
    const target=path.resolve(process.argv[index+1]);
    if(target===featureFile) throw new Error("Use --write to update public features");
    fs.writeFileSync(target,output);
  } else if(process.argv.includes("--write")) {
    const ending=raw.includes("\r\n")?"\r\n":"\n";
    const format = s=>s.replaceAll("\n",ending)+(raw.endsWith("\n")?ending:"");
    if(format(JSON.stringify({...data,features:before},null,1))!==raw)
      throw new Error("Source format has changed");
    if(fs.readFileSync(featureFile,"utf8")!==raw) throw new Error("Concurrent edit, repeat the command");
    fs.writeFileSync(featureFile,format(output));
  } else if (JSON.stringify(before)!==JSON.stringify(data.features)) {
    throw new Error("Refresh the store with --write");
  }
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) run();

