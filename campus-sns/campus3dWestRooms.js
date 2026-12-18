// Interior loading on the west approaches. At the W8E apron the
// default 45 m search covers several tall buildings. Rebuilding all
// their rooms while crossing the first doorway hides the moving leaves.
// Keep a small group together, including the far side of glazed links.
// The original floor view, seat list, walk mesh and map mode are unchanged.
const corridors = [
  // start, optional floor used by prepareRoom, hosts
  ["westTwo","w3-4f",["w3-main","w2-4f"]],
  ["westThree",null,["w3-main","w2-4f"]],
  ["westFour","w4-3f",["w4-main"]],
  ["westSeven","w7-3f",["w7-main"]],
  ["westLecture","wl1-3f-lobby",["wl1-main","wl2-main","wl1-tower"]],
  ["westOne",null,["w1-main","w1-tower"]],
  ["westSteps",null,["w1-main","w8e-base","w8e-main"]],
  ["westPassage",null,["w8e-base","w8e-main","w8w-base"]],
  ["westEightHall",null,["w8e-base","w8e-main"]],
  ["westEightW",null,["w8w-base","w8e-base"]],
  ["westCourt",null,["gym-arena","gym-vestibule"]],
  ["westSix",null,["w6-main"]],
  ["westClubs",null,["cr3-1f","cr3-up"]],
  ["westClubTwo",null,["cr2-main"]],
  ["westEight",null,["w8e-main","w8e-base"]],
  ["westNine",null,["w9-north-vestibule","w9-north-glass-bridge","w9-e2"]],
];

export function westInteriors(rings,point,walker,current,distance,stops){
  if(!walker || walker.fly || walker.auto || walker.veh?.ride || walker.noclip)return null;
  // While the player waits for a different floor there is no scenicStop
  // yet. Resolve the very same set before and after the jump.
  const match=corridors.find(([id,floor])=>walker.scenicStop===id ||
    (!walker.scenicStop && floor && walker.interiorStop===floor));
  if(!match)return null;
  const [id,floor,hosts]=match;
  if(walker.interiorStop && walker.interiorStop!==floor)return null;
  if(walker.host && !hosts.includes(walker.host))return null;
  const stop=stops.find(s=>s?.id===id);
  if(!stop || !rings.has(hosts[0]))return null;
  const from=Math.hypot(point[0]-stop.walk[0],point[1]-stop.walk[1]);
  if(!(from<=26))return null;
  const near=(id,radius)=>rings.get(id)?.some(r=>distance(r,point)<radius);
  if(!near(hosts[0],20))return null;
  const next=new Set(hosts.filter(k=>rings.has(k)));
  // A second building may overlap a stop in the editor. Include it
  // and start preparing nearby floors before the player reaches them.
  // Hysteresis keeps a step back from triggering another room build.
  for(const id of rings.keys()){
    if(!next.has(id) && near(id,current?.has(id)?6.4:4.8))next.add(id);
  }
  return next;
}
