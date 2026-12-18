// Keep QA out of the running development server's .next and PWA cache.
// Only copy build inputs. Local credentials and the user's data stay outside.
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const parent = join(root, "out", "ookayama-study", "i1qa");
mkdirSync(parent, { recursive:true });
const preview = mkdtempSync(join(parent, "production-"));
function copyTree(from,to) {
  mkdirSync(to);
  for(const item of readdirSync(from,{withFileTypes:true})){
    const a=join(from,item.name),b=join(to,item.name);
    if(item.isDirectory())copyTree(a,b);
    if(item.isFile())copyFileSync(a,b);
  }
}
for(const name of ["app","campus-sns","lib","public"])copyTree(join(root,name),join(preview,name));
for(const name of ["package.json","middleware.js"])copyFileSync(join(root,name),join(preview,name));
copyFileSync(join(root,"next.config.mjs"),join(preview,"site.config.mjs"));
writeFileSync(join(preview,"next.config.mjs"),`
import config from './site.config.mjs';
export default { ...config, experimental: { ...config.experimental, cpus: 2 } };
`);
console.log("Preview",preview);
const result = spawnSync(process.execPath,[createRequire(import.meta.url).resolve("next/dist/bin/next"),"build"],{
  cwd:preview, stdio:"inherit", env:{ ...process.env, NEXT_TELEMETRY_DISABLED:"1" }
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
