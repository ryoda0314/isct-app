// Exercise the actual production application. Preserve the development
// server, generated service worker and all other campus QA snapshots.
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const work = join(root, "out", "ookayama-study", "south711");
const pointer = join(work, "latest-build.txt");
const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
// Node 24 on Windows can terminate inside cpSync on a non-ASCII path.
function copyInputs(from,to) {
  mkdirSync(to);
  for(const item of readdirSync(from,{withFileTypes:true})){
    const source=join(from,item.name),target=join(to,item.name);
    if(item.isDirectory())copyInputs(source,target);
    else if(item.isFile())copyFileSync(source,target);
  }
}
const run = (dir, ...args) => {
  const result = spawnSync(process.execPath, [next, ...args], {
    cwd:dir, stdio:"inherit", env:{ ...process.env, NEXT_TELEMETRY_DISABLED:"1" }
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
};

if (process.argv[2] === "start") {
  const name = readFileSync(pointer, "utf8").trim();
  if (!/^production-[A-Za-z0-9]+$/.test(name)) throw Error("Invalid preview directory");
  run(join(work,name), "start", "--hostname", "127.0.0.1", "--port", process.argv[3] || "3215");
} else {
  mkdirSync(work, {recursive:true});
  const dir = mkdtempSync(join(work,"production-"));
  console.log("South 4", dir);
  for (const entry of ["app","campus-sns","lib","public"])
    copyInputs(join(root,entry),join(dir,entry));
  for (const entry of ["package.json","middleware.js"])
    copyFileSync(join(root,entry),join(dir,entry));
  copyFileSync(join(root,"next.config.mjs"),join(dir,"site.config.mjs"));
  writeFileSync(join(dir,"next.config.mjs"), `
import config from "./site.config.mjs";
export default { ...config, experimental:{ ...config.experimental, cpus:2 } };
`);
  run(dir,"build");
  writeFileSync(pointer,basename(dir)+"\n");
}
