// Link each of the room variants in a clean browser and read transformed
// vertices back from the actual hall vertex shader before rasterization.
import puppeteer from "puppeteer";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";

// During a production build link the copied revision. Checking just
// the working tree can give a false pass if a shader changes mid-build.
const src=process.argv[2] ? pathToFileURL(resolve(process.argv[2],"campus-sns")+"/") :
  new URL("../../../campus-sns/",import.meta.url);
const {surfaceProgram}=await import(new URL("campus3dSunMaterials.js",src));
const {roomPrograms}=await import(new URL("campus3dPublicRooms.js",src));
const {PAN_LIFT,PAN_MATERIAL,panSection}=await import(new URL("campus3dSeatPan.js",src));

const programs=Object.fromEntries(Object.entries(roomPrograms).map(([id,family])=>
  [id,surfaceProgram({drawBuffers:true},(_,v,f)=>[v,f],true,true,family)]));
const browser=await puppeteer.launch({headless:true,timeout:120000,protocolTimeout:360000,
  args:["--enable-webgl","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]});
try{
  const page=await browser.newPage();
  const [y,z]=panSection(.2,.033);
  const rows=await page.evaluate(({programs,y,z,lift,material})=>{
    const gl=document.createElement("canvas").getContext("webgl2");
    const points=[];
    for(const [id,[v,f]] of Object.entries(programs)){
      const program=gl.createProgram();
      const shader=(type,source)=>{
        const obj=gl.createShader(type);
        gl.shaderSource(obj,source);
        gl.compileShader(obj);
        if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(id+" "+gl.getShaderInfoLog(obj));
        gl.attachShader(program,obj);
      };
      shader(gl.VERTEX_SHADER,v);
      shader(gl.FRAGMENT_SHADER,f);
      if(id==="hall")gl.transformFeedbackVaryings(program,["gl_Position"],gl.INTERLEAVED_ATTRIBS);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(id+" "+gl.getProgramInfoLog(program));
      const loc=name=>gl.getUniformLocation(program,name);
      if((loc("u_pan")!==null)!==(id==="hall"))throw Error(id+" has unexpected seat uniforms");
      if(id!=="hall")continue;
      gl.useProgram(program);
      gl.uniformMatrix4fv(loc("u_matrix"),false,new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]));
      gl.uniform4f(loc("u_metalEye"),0,0,33,1);
      gl.uniform4f(loc("u_pan"),-9,123,30,.242);
      gl.uniform4f(loc("u_turn"),1,0,Math.cos(lift),Math.sin(lift));
      const position=gl.getAttribLocation(program,"a_pos"),color=gl.getAttribLocation(program,"a_color");
      const output=gl.createBuffer();
      gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,output);
      gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,16,gl.DYNAMIC_READ);
      gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,output);
      gl.enable(gl.RASTERIZER_DISCARD);
      for(const [tag,row,across] of [[material,0,0],[material,0,.56],[material,.87,0],[73,0,0]]){
        gl.vertexAttrib3f(position,-9+y+row,-(123+across)/.9966762,30+z);
        gl.vertexAttrib4f(color,1,1,1,tag/255);
        gl.beginTransformFeedback(gl.POINTS);
        gl.drawArrays(gl.POINTS,0,1);
        gl.endTransformFeedback();
        const p=new Float32Array(4);
        gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,p);
        if(gl.getError())throw Error("feedback failed");
        points.push([p[0]+9-row,-p[1]*.9966762-123-across,p[2]-30]);
      }
    }
    return points;
  },{programs,y,z,lift:PAN_LIFT,material:PAN_MATERIAL});
  assert.equal(rows.length,4);
  for(const [i,p] of rows.entries()){
    const [along,dz]=i?[y,z]:[.2,.033];
    assert.ok(Math.hypot(p[0]-along,p[1],p[2]-dz)<.0001,JSON.stringify(p));
  }
  console.log("Linked",Object.keys(programs).join(", "),". One cushion lowered. Neighbours and fixed detail unchanged.",rows);
}finally{await browser.close();}
