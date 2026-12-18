import { placed, market, item } from "./frame.mjs";

// Orthogonal projection of the available ceiling observations. Units are
// store metres. Measured lines and the reflected light share this geometry.
export function overhead() {
  const out=[market("detail","plaster",[2.697,.092,63.123,17.036],3.075,3.054)];
  const panels=[
    [8.79,2.02,10.92,6.32,"entry"],[13.39,1.863,17.595,3.696,"right"],
    [14.492,5.275,18.721,6.94,"left"],[20.223,1.87,22.117,5.12,"back"],
    [24.073,1.88,27.55,3.302,"left"],[24.053,4.636,25.476,7.342,"entry"]
  ];
  for(const [i,coords] of panels.entries())
    out.push(market("detail",i%2?"panelVegetable":"panelFruit",coords,3.075,3.014));
  const spot=(u,v,kind="recessedLight")=>{
    const base=panels.some(([a,b,c,d])=>u>a&&u<c&&v>b&&v<d)?3.039:3.075;
    const [r,h]=kind==="ceilingCamera"?[.089,.155]:kind==="circularVent"?[.117,.05]:[.077,.057];
    out.push(market("detail",kind,[u-r,v-r,u+r,v+r],base,base-h));
  };
  // Turn the lamp's long axis towards (u1,v1). The first edge of an
  // unrotated fixture is parallel to V, not U.
  const line=(u0,v0,u1,v1)=>{
    const len=Math.hypot(u1-u0,v1-v0);
    const angle=Math.atan2(u0-u1,v1-v0)*180/Math.PI;
    const r=placed((u0+u1)/2,(v0+v1)/2,len,.064,angle);
    out.push(item("market",r,3.004,3.074,{style:"detail",stock:"lineLight"}));
  };
  function loop(u,v,r,s){
    line(u,v,r,v);line(u,s,r,s);
    line(u,v+.032,u,s-.032);line(r,v+.032,r,s-.032);
  }
  // The downlights do not lie on a single lattice. In particular the
  // row through the two cameras above the vegetable table starts at 2.54 m.
  for(const [v,...run] of [
    [2.541,9.2,11.8,14.36,16.85,19.24,21.749,24.23,26.603,29.06,31.57],
    [3.333,9.117,12.238,13.065,15.405,16.268],
    [3.541,19.35,20.38,21.415,24.902,25.966,28.525,29.76,30.985],
    [3.826,18.328,22.395,23.899,26.926],
    [4.024,8.745,10.431,11.736,13.722,14.831,16.863],
    [4.918,8.772,10.442,11.736,13.73,14.839,16.888,22.411,23.895],
    [5.474,19.342,20.357,21.352,24.902,25.982,28.538,29.756,30.981],
    [5.819,8.736,10.495,11.736,13.731,14.843,16.895],
    [6.403,9.141,9.965,12.244,13.061,15.399,16.29,20.846,21.66,24.22,26.601],
    [7.222,8.69,9.578,10.463,11.937,12.849,13.739,14.638,15.586]
  ]) for(const u of run)spot(u,v);
  for(const [u,v] of [[18.32,2.54],[20.084,2.54],[23.67,2.54],[20.064,5.721],
    [30.33,2.55],[40.64,2.57],[45.051,2.58],[49.757,5.661],[60.313,4.043]])
    spot(u,v,"circularVent");
  for(const [u,v] of [[22.44,2.541],[23.31,2.541],[26.446,5.928],[20.307,14.654],
      [25.249,13.256],[36.391,2.54],[38.875,2.54],[41.334,2.54],[44.349,2.54],
      [47.149,2.54],[53.342,2.54],[43.603,14.792],[47.186,15.796]])
    spot(u,v,"ceilingCamera");
  for(const v of [1.24,3.08,4.94,6.815])
    for(const u of [3.594,5.544])out.push(market("detail","recessedLight",
      [u-.072,v-.072,u+.072,v+.072],3.046,3.004));
  for(const v of [8.55,10.58,12.32])for(const u of [3.48,5.51,7.68])spot(u,v);
  // Rectangular ceiling lights over cashiers are visible from both
  // directions. The corner over the self checkout triangulates to
  // (16.443, 15.831, 3.009). The next run starts at (19.366,15.562).
  loop(8.95,9.684,10.776,12.523);
  loop(11.729,9.498,14.071,10.96);
  loop(14.524,9.53,16.443,12.612);
  loop(8.937,13.332,10.819,15.404);
  loop(11.753,13.67,16.443,15.831);
  // Six diagonal strips at 15–16 degrees to V. The measured end points
  // come from both walks past the tills and from the household aisle.
  for (const u of [19.366,22.141,24.973,27.701,30.509,33.388])
    line(u,15.562,u+2.014,8.292);
  // Over the cross aisles the LEDs run perpendicular to the long wall.
  for (const u of [38.56,41.417,44.202,47.067,49.869]) {
    const v0=u>48?6.94:3.551;
    line(u,v0,u,13.622);
  }
  for (let i=0;i<5;i++)spot(34.123+i*.488,3.836);
  // Extra light on the double queue and the wall at the meat cases.
  for (const u of [17.12,18.28])for(const v of [8.25,9.29,13.47,15.16])spot(u,v);
  for (const v of [2.58,2.926])for(const u of [36.714,37.93,40.083,42.83,45.649,48.39,51.216])
    spot(u,v);
  // Seafood and deli lighting, inside the arc of the fascia.
  for(const [v,u0,u1,s] of [[1.182,51.362,60.26,1.047],[2.448,54.21,60.254,1.04],
      [3.728,49.44,60.253,1.043],[5.113,49.447,60.251,1.047],[6.823,48.32,58.06,1.612],
      [7.21,55.39,60.4,.955],[9.951,54.05,60.411,1.044],[11.678,53.131,60.4,1.049],
      [13.854,53.205,60.41,1.043],[15.014,50.93,60.112,1.05],[15.856,51.357,60.04,1.044]])
    for (let u=u0;u<=u1;u+=s)spot(+u.toFixed(3),v);
  for (const [u,v] of [[13.272,5.958],[22.503,5.891],[13.18,11.721],[31.75,8.17],
      [40.703,5.87],[48.436,5.793],[60.252,9.982]])
    out.push(market("detail","cassetteAC",[u-.451,v-.451,u+.451,v+.451],3.074,2.99));
  for(const [u,v] of [[9.13,5.843],[14.069,5.413],[18.465,7.548],[23.382,5.849],
      [24.482,2.16],[31.752,2.25],[26.463,15.387],[34.894,4.683],[42.854,2.135],
      [50.408,2.1],[50.947,5.628],[57.031,5.841],[60.27,5.793],[60.311,11.812],
      [59.741,2.042],[48.183,15.451],[41.066,15.94]])
    out.push(market("detail","servicePanel",[u-.236,v-.236,u+.236,v+.236],3.068,3.04));
  for (const [u,v] of [[9.06,6.714],[12.471,7.967],[16.029,7.967],[21.342,5.856]])
    out.push(market("detail","airReturn",[u-.266,v-.114,u+.266,v+.114,"left"],3.068,3.023));
  return out;
}
