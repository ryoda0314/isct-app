// IMG_1393.MOV. Three groups across the room and four down. Table
// centres and radii come from fitting a ring to the top edge in 14–19
// registered views per table. The legs are distinct at 10.60 and 11.93.
// Numbers correspond to table-check.jpg in the South 4 survey.
export const cafeTables=[
  [92.354,-153.573,.405,-.084],[93.905,-153.812,.404,.584],[96.04,-153.533,.403,.198],
  [91.896,-156.328,.405,.427],[94.309,-156.325,.398,.096],[96.003,-156.12,.403,.404],
  [92.305,-158.508,.402,-.112],[94.15,-158.496,.402,.104],[96.054,-158.092,.402,.148],
  [92.324,-161.246,.41,-.02],[94.221,-161.067,.411,.591],[95.993,-160.95,.405,.441]
];

// s, t and a small deviation from radial. Mark occluded seats as
// estimates (last field). Leave room to pull a chair from under the table.
// A visible back and seat on two different frames count as one position.
export const hoopGroups=[
  // 9.80, 10.433, 10.60, 11.667, 11.933, 12.167.
  [[92.391,-152.824,-.042],[91.671,-153.515,.174],[92.189,-154.35,-.036],[92.803,-153.343,.147]],
  [[93.531,-153.592,.036],[94.286,-153.548,.275],[94.182,-154.21,.005],[93.6,-154.145,-.04,true]],
  [[95.796,-153.096,-.138],[95.498,-153.561,-.254],[96.272,-154.267,-.068],[96.669,-153.425,.152]],
  // 9.42, 10.60, 12.80, 13.133, 40.81, 40.93, 41.05.
  [[91.254,-156.373,.153],[91.657,-155.957,.049],[92.232,-156.028,.026],[92.09,-156.87,-.014]],
  [[93.534,-156.431,-.081],[94.029,-155.802,.123],[94.805,-156.347,.012,true],[94.411,-156.818,.041,true]],
  [[96.354,-155.456,-.092],[95.681,-155.378,-.162],[95.633,-156.415,.057],[96.114,-156.691,.073,true]],
  // 9.8, 13.133, 35.30, 40.70, 40.93, 41.17 and 58.40.
  [[91.575,-158.49,-.11],[92.411,-157.911,.202],[92.911,-158.682,.147],[92.225,-159.055,-.118]],
  [[93.971,-158.059,.143],[93.724,-158.701,.096],[94.215,-158.92,.117],[94.667,-158.413,.176]],
  [[96.186,-157.471,-.214],[95.952,-158.657,-.129],[95.593,-158.101,.021,true],[96.509,-158.047,.082,true]],
  // 35.30, 35.867, 40.50, 49.30, 58.467, 59.90 and 61.30.
  [[91.631,-161.012,.215],[92.3,-160.462,.06],[92.906,-161.222,-.184],[92.347,-161.616,-.19]],
  [[93.981,-161.339,-.166],[94.525,-161.295,.148],[94.461,-160.616,-.119],[93.834,-160.695,.068]],
  [[95.655,-161.109,.104],[96.146,-161.292,-.173],[96.315,-160.698,.174],[95.646,-160.676,-.166]]
];

// The white table is independent of the round tables. Two blue seats
// face the glazed wall. A third, at right angles, is seen in profile.
export const blueChairs=[[97.635,-153.747,3.043],[97.236,-154.623,-1.48],[97.346,-155.091,-1.508]];

export function roundTables(put){
  for(const [i,[s,t,r,spin]] of cafeTables.entries()){
    put("table","round",s,t,r*2,r*2,0,.659,spin,{tableNo:i+1});
    for(const [x,y,angle,guess] of hoopGroups[i]){
      const a=Math.atan2(x-s,t-y)+angle;
      put("woodchair","hoop",x,y,.352,.367,0,.622,a,{
        tableNo:i+1,style:"cafeHoop",seatSurface:.389,
        pullOut:Math.max(.018,.60-Math.hypot(x-s,y-t)),estimated:!!guess});
    }
  }
  put("table","foldingTable",97.6,-154.627,1.119,.49,0,.654,1.524);
  for(const [x,y,a] of blueChairs)
    put("woodchair","blueChair",x,y,.351,.39,0,.734,a,{seatSurface:.397,pullOut:.117});
}
