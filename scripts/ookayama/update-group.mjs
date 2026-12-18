// Preserve the spelling, precision and line endings of every unrelated editor entry.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
export function updateGroup(prefix, records) {
  const target = new URL("../../public/map-3d/features.json", import.meta.url);
  const src = readFileSync(target, "utf8");
  const before = JSON.parse(src).features;
  const eol = src.includes("\r\n") ? "\r\n" : "\n";
  const start = src.indexOf("  {");
  const end = src.lastIndexOf(eol + " ]");
  const rows = src.slice(start,end).split(/,\r?\n(?=  \{)/);
  assert(rows.length === before.length && start > 0 && end > start, "unexpected editor file format");
  const ids = new Set();
  for (const f of records) {
    assert(f?.id?.startsWith(prefix) && !ids.has(f.id), "bad feature id: "+f?.id);
    ids.add(f.id);
  }
  const block = records.map(f=>JSON.stringify(f,null,1).split("\n").map(line=>"  "+line).join(eol));
  const all = [];
  let added = false;
  for (let i=0; i<rows.length; i++) {
    if (!before[i].id.startsWith(prefix)) all.push(rows[i]);
    else if (!added) { all.push(...block); added = true; }
  }
  if (!added) all.push(...block);
  const output = src.slice(0,start)+all.join(","+eol)+src.slice(end);
  const check = JSON.parse(output).features;
  assert(check.length === all.length);
  assert(JSON.stringify(check.filter(q=>!q.id.startsWith(prefix))) === JSON.stringify(before.filter(q=>!q.id.startsWith(prefix))));
  if (output!==src) writeFileSync(target,output);
}
