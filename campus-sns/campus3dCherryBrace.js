// S__47104069/70: a very low scaffold branch with two timber cradles.
// Coordinates follow the tree if the survey datum changes. Keep the branch,
// the supports and the walking obstacle on the same centre lines.
const s=Math.sin(7.9*Math.PI/180), c=Math.cos(7.9*Math.PI/180);
export function cherryBrace([x,y],base) {
  const at=(a,o,z)=>[x+(a-50.75)*s+(o-7.15)*c, y+(a-50.75)*c-(o-7.15)*s, base+z];
  const spine=[
    [50.88,7.03,1.31,.322], [50.45,6.61,1.82,.359],
    [50.12,6.51,1.90,.341], [49.32,6.05,1.76,.278],
    [48.26,5.72,1.56,.253], [47.46,5.03,1.43,.266],
    [46.54,4.37,1.53,.227], [46.05,4.11,1.64,.202],
    [45.28,3.92,1.41,.174], [44.92,3.79,1.32,.179],
    [44.44,3.69,1.24,.158], [43.94,3.58,1.20,.168],
    [43.62,3.6,1.28,.111],
  ];
  const limb=spine.map(v=>at(...v)), radii=spine.map(v=>v[3]);
  const timbers=[], cords=[];
  for (const [a,o,h] of [[46.54,4.37,1.27],[43.94,3.58,1.00]]) {
    const beam=(points,r,cut=false)=>timbers.push({points,r,cut});
    // Front and back struts tilt under the same saddle. The rear feet are
    // an estimate. Only the exposed end grain can be seen in both views.
    beam([at(a,o-.29,h),at(a,o+.31,h)],.074,true);
    for (const sign of [-1,1]) {
      const tip=at(a,o+sign*.183,h-.013);
      beam([at(a-.139,o+sign*.242,-.024),tip],.072);
      beam([at(a-.01,o+sign*.192,h-.08),at(a-.008,o+sign*.192,h-.046)],.078);
    }
    beam([at(a-.205,o-.16,0),at(a-.225,o-.17,h-.206)],.027);
    cords.push(at(a-.219,o-.17,h-.233));
  }
  return {limb,radii,timbers,cords,at};
}

export function braceEdges(p,base,add) {
  const {limb,radii,timbers,cords}=cherryBrace(p,base);
  const run=(a,b,r)=>add(a.slice(0,2),b.slice(0,2),r,Math.min(a[2],b[2])-r,Math.max(a[2],b[2])+r);
  for (let i=1;i<limb.length;i++) run(limb[i-1],limb[i],Math.max(radii[i-1],radii[i]));
  for (const {points,r} of timbers) run(points[0],points[1],r);
  run(cords[0],cords[1],.015);
}
