// Compile the material variants the map actually sends to the browser.
// The production bundler cannot check GLSL inside JavaScript strings.
import puppeteer from "puppeteer";
import {baseSurfaceProgram, surfaceProgram} from "../campus-sns/campus3dSunMaterials.js";
import {LIBRARY_REST} from "../campus-sns/campus3dSurfaceRuns.js";

const browser = await puppeteer.launch({
  headless:true, protocolTimeout:240000,
  args:["--enable-webgl", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"]
});
try {
  const page = await browser.newPage();
  await page.evaluate(() => {
    window.gl = document.createElement("canvas").getContext("webgl2");
    if (!window.gl) throw Error("WebGL 2 unavailable");
  });
  const capture = (_,vs,fs) => ({vs,fs});
  const api = {drawBuffers:true};
  const jobs = [baseSurfaceProgram(api,capture)];
  for (let i=0; i<=LIBRARY_REST; i++) {
    const plain = surfaceProgram(api,capture,false,true,i);
    const shadow = surfaceProgram(api,capture,true,true,i);
    jobs.push(plain);
    if (plain.fs!==shadow.fs || plain.vs!==shadow.vs) jobs.push(shadow);
  }
  const failures = [];
  for (const sources of jobs) {
    const label = Array.from(sources.vs.matchAll(/^#define (\w+)$/gm), m=>m[1]).join(" ");
    const message = await page.evaluate(({vs,fs}) => {
      const gl = window.gl, program = gl.createProgram();
      try {
        for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
          const shader = gl.createShader(type);
          gl.shaderSource(shader,src);
          gl.compileShader(shader);
          gl.attachShader(program,shader);
          gl.deleteShader(shader);
          if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
            const reason = gl.getShaderInfoLog(shader) || "Shader failed";
            const line = Number(reason.match(/ERROR: \d+:(\d+)/)?.[1]);
            return reason + "\n" + (src.split("\n")[line-1] || "");
          }
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
          return gl.getProgramInfoLog(program) || "Link failed";
        }
        return gl.isContextLost() ? "WebGL context lost" : "";
      } finally {
        gl.deleteProgram(program);
      }
    },sources);
    if (message) failures.push([label,message].join("\n"));
    else console.log("Linked",label);
  }
  if (failures.length) throw Error(failures.join("\n"));
  console.log(jobs.length,"material programs passed in WebGL 2");
} finally {
  await browser.close();
}
