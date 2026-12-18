// Run the actual Next application without competing with the editor's
// .next cache, service worker or another local build in this workspace.
import {cpSync, mkdirSync, existsSync, readFileSync, writeFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {join} from "node:path";
import {createRequire} from "node:module";

const root=fileURLToPath(new URL("../../../",import.meta.url));
const require=createRequire(import.meta.url);
function run(cwd,args) {
  const result=spawnSync(process.execPath,args,{cwd,stdio:"inherit",env:{...process.env,NEXT_TELEMETRY_DISABLED:"1"}});
  if(result.error)throw result.error;
  process.exitCode=result.status??1;
}
const task=process.argv[2];
if(task==="test") {
  const names=["main-building","foyer","honkan-class","70th-hall","auditorium-interior","public-rooms","room-terrain","wayfinding","ookayama-materials"];
  run(root,["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON","--test","--test-concurrency=1",...names.map(n=>"scripts/test-campus-"+n+".mjs")]);
} else if(task==="build" || task==="start"){
  const out=join(root,"out","ookayama-study"),last=join(out,"rooms-last-build.txt");
  // Never overwrite a snapshot which may still be serving a browser.
  // Record the new one only when Next has completed successfully.
  const revision=process.env.ROOMS_STAGE ||
    (task==="build"?"audit"+Date.now():readFileSync(last,"utf8").trim());
  if(!/^(?:live|verify|audit[0-9]*)$/.test(revision))throw new Error("Invalid room build name");
  const stage=join(out,"rooms-"+revision);
  if(task==="build") {
    mkdirSync(out,{recursive:true});
    mkdirSync(stage);
    for(const name of ["app","campus-sns","data","lib","public","middleware.js","next.config.mjs","package.json"]) {
      const source=join(root,name);
      if(existsSync(source))cpSync(source,join(stage,name),{recursive:true,filter:p=>!/[\\/](sw\.js|workbox-[a-f0-9]+\.js|fallback-[a-f0-9]+\.js)$/.test(p)});
    }
  }
  if(task==="build"){
    run(stage,["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
      fileURLToPath(new URL("./check-shaders.mjs",import.meta.url)),stage]);
    if(process.exitCode!==0)throw new Error("WebGL room verification failed in "+revision);
    // Limit Next's parallel page generation here on a shared workstation.
    // Keep an existing worker budget and leave the app's own config alone.
    process.env.CIRCLE_NODE_TOTAL||="4";
  }
  require("@next/env").loadEnvConfig(root,false);
  run(stage,[require.resolve("next/dist/bin/next"),task,...(task==="start"?["-H","127.0.0.1","-p",process.env.PORT||"3193"]:[])]);
  if(task==="build" && process.exitCode===0)writeFileSync(last,revision+"\n");
} else throw new Error("Expected test, build or start");
