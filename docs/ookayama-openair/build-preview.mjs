// Build the real navigation app in a separate workspace. Development
// servers, environment files, private footage and other previews stay put.
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync} from "node:fs";
import {createRequire} from "node:module";
import {spawnSync} from "node:child_process";
import {basename, join} from "node:path";
import {fileURLToPath} from "node:url";

const root=fileURLToPath(new URL("../../",import.meta.url));
const qa=join(root,"out","ookayama-study","openair");
const latest=join(qa,"last-preview.txt");
const next=createRequire(import.meta.url).resolve("next/dist/bin/next");

function run(cwd,...args) {
  const result=spawnSync(process.execPath,[next,...args],{
    cwd,stdio:"inherit",windowsHide:true,
    env:{...process.env,NODE_ENV:"production",NEXT_TELEMETRY_DISABLED:"1"},
  });
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status||1);
}

function copyTree(src,dst){
  mkdirSync(dst);
  for(const entry of readdirSync(src,{withFileTypes:true})){
    const a=join(src,entry.name), b=join(dst,entry.name);
    if(entry.isDirectory())copyTree(a,b);
    else if(entry.isFile())copyFileSync(a,b);
  }
}

if(process.argv[2]==="start"){
  const name=readFileSync(latest,"utf8").trim();
  if(!/^production-[a-zA-Z0-9]+$/.test(name))throw Error("Invalid preview name");
  run(join(qa,name),"start","-H","127.0.0.1","-p",process.env.PORT||"3266");
} else {
  mkdirSync(qa,{recursive:true});
  const preview=mkdtempSync(join(qa,"production-"));
  for(const dir of ["app","campus-sns","lib","public"])copyTree(join(root,dir),join(preview,dir));
  for(const file of ["package.json","middleware.js"])copyFileSync(join(root,file),join(preview,file));
  copyFileSync(join(root,"next.config.mjs"),join(preview,"site.config.mjs"));
  writeFileSync(join(preview,"next.config.mjs"),`
import config from "./site.config.mjs";
export default {...config, experimental:{...config.experimental,cpus:2}};
`);
  console.log("Preview",preview);
  run(preview,"build");
  writeFileSync(latest,basename(preview)+"\n");
}
