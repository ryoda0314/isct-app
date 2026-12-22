// One small, locally drawn sheet for the paper under the red canopy,
// the door notice and the lit menu panels inside. No media is fetched.
// The two patties, cheese folds, diagonal red blocks and top rail can
// be seen from both ends of the frontage in S__47104028, 29 and 33.
// Small print, food details and the indoor menus are illustrative.
export const POINT_A_PAPER="ookayamaPointAPaper";
const cells={
  poster:[5,5,324,500],door:[340,5,166,89],
  menu0:[340,104,166,77],menu1:[340,191,166,77],
  menu2:[340,278,166,77],menu3:[340,365,166,77],
  hours:[340,452,166,52]
};

// Looking at the north front from the plaza, east is on the left.
export function shopPaper(finishes,n,key,x0,x1,z0,z1,offset){
  if(!finishes)return;
  if(!finishes.has(POINT_A_PAPER))finishes.set(POINT_A_PAPER,[]);
  const [x,y,w,h]=cells[key];
  const face=[[x1,z0],[x0,z0],[x0,z1],[x1,z1]].map(([s,z])=>n.pt(s,offset,z));
  finishes.get(POINT_A_PAPER).push({face,normal:n.n,highlight:[0,0,0,0],
    uvRect:[x/512,y/512,(x+w)/512,(y+h)/512]});
}

export function pointALettering(g,size){
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  const oval=(x,y,r,h,c)=>{
    g.beginPath();g.ellipse(x,y,r,h,0,0,Math.PI*2);g.fillStyle=c;g.fill();
  };
  const type=(s,x,y,w,h,c)=>{
    g.save();
    g.font='900 '+h+'px "Yu Mincho", "MS Mincho", serif';
    g.textAlign="center";g.textBaseline="middle";
    g.translate(x,y);g.scale(w/Math.max(1,g.measureText(s).width),1);
    g.fillStyle=c;g.fillText(s,0,0);g.restore();
  };
  // Deterministic print grain. Use it only on the large sandwich.
  let seed=3329;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function sandwich(detail){
    const shape=(path,y,h,a,b,c,n=0)=>{
      const ramp=g.createLinearGradient(0,y,0,y+h);
      ramp.addColorStop(0,a);ramp.addColorStop(.53,b);ramp.addColorStop(1,c);
      g.fillStyle=ramp;g.fill(path);
      if(!detail || !n)return;
      g.save();g.clip(path);
      for(let i=0;i<n;i++){
        oval(242*rnd()-121,y+h*rnd(),.5+rnd()*2.7,.42+rnd()*1.75,rnd()<.5?"#54200548":"#fff3c647");
      }
      g.restore();
    };
    const bun=new Path2D("M-120 52Q-123 84 -104 94Q-10 112 104 94Q123 88 120 50Q0 29 -120 52");
    shape(bun,46,59,"#a44a19","#ffe1a6","#bb682e",585);
    for(const y of [25,-23]){
      g.save();g.translate(0,y);
      const patty=new Path2D("M-127 17Q-126 -4 -108 -9C-95 -26 86 -25 109 -13Q132 -9 127 21C90 40 -99 39 -127 19");
      shape(patty,-18,53,"#341516","#925238","#301310",570);
      for(const flip of [1,-1]){
        g.save();g.scale(flip,1);
        const cheese=new Path2D("M-128 5L-91 -19Q14 -23 103 -17L124 6L86 -3L65 24L26 -7L-30 -8L-59 19L-93 -4Z");
        const warm=(y<0)===(flip===1);
        shape(cheese,-23,49,warm?"#ffe98f":"#f9cd91",warm?"#ffaf18":"#ffe5aa",warm?"#d66400":"#e7a160");
        g.restore();g.translate(-5,-6);g.scale(.96,.96);
      }
      g.restore();
    }
    oval(-48,-50,47,12,"#778137");
    oval(44,-50,55,11,"#596128");
    oval(4,-57,54,15,"#8e1820");
    oval(1,-61,43,10,"#d62d20");
    const top=new Path2D("M-121 -54Q-129 -110 -51 -119Q66 -132 105 -96Q123 -85 120 -52Q8 -83 -121 -54");
    shape(top,-124,73,"#c77c33","#ffe5ac","#96420c",840);
  }
  const red="#c71925",black="#24131b",paper="#fcf8ee";
  function print(key,draw){
    const [x,y,w,h]=cells[key];
    g.save();g.translate(x,y);g.beginPath();g.rect(-1,-1,w+2,h+2);g.clip();
    box(-1,-1,w+2,h+2,paper);draw();g.restore();
  }
  g.save();g.scale(size/512,size/512);
  print("poster",()=>{
    g.save();g.translate(155,228);
    const c="#f9ad09";
    for(let j=0;j<36;j++){
      g.rotate(Math.PI/18);
      oval(0,154+rnd()*47,2+10*rnd(),17+43*rnd(),c);
      oval(0,204+rnd()*45,1+4*rnd(),3+6*rnd(),c);
    }
    oval(0,10,145,168,c);
    g.rotate(.23);g.scale(1.13,1.06);sandwich(true);g.restore();
    const strip=(x,y,w,h,r,s)=>{
      g.save();g.translate(x,y);g.rotate(r);
      box(0,0,w,h,red);
      type(s,w/2,h*.55,w*.93,h*.76,black);g.restore();
    };
    strip(10,15,303,40,-.018,"伝説の3週間");
    box(139,70,108,20,red);
    for(let i=0;i<9;i++)box(146+i*11,77,7,4+rnd()*3,black);
    strip(167,90,143,22,.02,"ソーセージマフィン");
    strip(15,353,247,54,-.085,"朝チーチー");
    strip(169,399,143,57,-.12,"降臨");
    box(6,466,310,1,"#a1907b");box(281,457,30,30,red);
    type("M",296,473,19,23,"#ffc51b");
    for(let i=0;i<27;i++)box(13+3*i,473,2,3+rnd()*2,"#796e65");
  });
  print("door",()=>{
    box(0,0,166,18,"#583838");
    oval(34,48,20,20,red);
    type("M",34,49,25,29,"#ffc527");
    for(const [y,w,c] of [[32,77,"#37633d"],[48,63,"#423434"],[71,85,red]])box(69,y,w,6,c);
  });
  print("hours",()=>{
    box(0,0,166,52,"#452e24");box(5,4,156,44,"#faf4db");
    for(let i=0;i<3;i++)box(17,12+i*11,110+(i%2)*28,3,"#604435");
  });
  for(let i=0;i<4;i++)print("menu"+i,()=>{
    box(-1,-1,169,79,i===1?"#efb746":i===3?"#f2dabc":"#fff7e9");
    box(0,0,166,11,i===1?"#aa3021":"#592b20");
    for(let k=0;k<3;k++){
      const x=29+k*54;
      box(x-14,3,28,4,paper);
      g.save();g.translate(x,38);g.scale(.165,.168);sandwich(false);g.restore();
      box(x-18,62,36,3,black);box(x-12,68,24,2,red);
    }
  });
  g.restore();
}
