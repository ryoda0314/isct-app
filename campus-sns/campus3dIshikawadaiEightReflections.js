// Local metre grid of EightPlan and FourSouth. These planes are used
// only for the specular component. Both directions still see the rooms
// and the real, walkable steel stair through the glass.
export const EIGHT_LANE=`
// The west end of I4, its outside flight and the equipment screen are
// at different depths. Reproject the sight line before sampling each.
vec3 eightLane(vec2 p,vec2 ray,float paneD,vec3 sky,float day,float e){
  vec2 wall=p+(10.201-paneD)*ray;
  float x=wall.x,y=wall.y;
  float hit=courtBand(x,34.92,54.91,e)*courtBand(y,-.4,18.11,e);
  float floorZ=mod(y-.338,3.391);
  float stairDoor=courtBand(x,41.56,43.21,e)*courtBand(floorZ,.02,2.36,e);
  float narrow=courtBand(x,44.05,44.95,e)*courtBand(floorZ,.8,2.27,e);
  float window=courtBand(x,50.88,53.66,e)*courtBand(floorZ,.82,2.29,e)*step(3.71,y);
  float panel=step(.069,mod(x-35.41,4.737));
  vec3 white=vec3(.696,.672,.657)*(.845+.081*panel+.057*smoothstep(.0,.147,floorZ));
  white*=.69+.31*smoothstep(.33,5.51,y);
  vec3 inset=vec3(.157,.17,.188);
  vec3 result=mix(sky,mix(white,inset,max(.67*stairDoor,max(narrow,window)))*(.152+.848*day),hit);
  vec2 st=p+(7.35-paneD)*ray;
  float run=clamp((st.x-38.364)/2.782,0.,1.);
  float t=mod(st.y-.338,3.39);
  float outer=abs(t-1.695*(1.+run));
  float inner=abs(t-1.695*(1.-run));
  float landing=(1.-smoothstep(.071,.18+e,min(outer,inner)));
  float beams=(1.-smoothstep(.039,.098+e,min(abs(st.x-36.49),abs(st.x-38.29))));
  beams=max(beams,1.-smoothstep(.041,.102+e,min(abs(st.x-41.27),abs(st.x-45.85))));
  float rail=courtBand(outer,1.025,1.105,e);
  float iron=max(max(landing,beams),.817*rail)*courtBand(st.x,36.43,45.95,e)*courtBand(st.y,.302,14.99,e);
  result=mix(result,vec3(.219,.213,.207)*(.256+.744*day),iron);
  vec2 screen=p+(7.968-paneD)*ray;
  float side=courtBand(screen.x,45.936,50.287,e)*courtBand(screen.y,.0,17.18,e);
  vec2 joint=abs(fract((screen-vec2(45.936,.35))/vec2(1.088,1.114))-.5);
  float rim=smoothstep(.39,.51,max(joint.x,joint.y));
  vec3 steel=vec3(.358,.373,.405)+vec3(.203,.215,.223)*rim;
  result=mix(result,steel*(.406+.594*day),side);
  // I1 ends at x = 28.63. Its stair tower returns another two metres
  // to the east. Halfway up the gap the lamppost is visible against I4.
  vec2 endWall=p+(12.93-paneD)*ray;
  float tower=courtBand(endWall.x,28.63,30.74,e)*courtBand(endWall.y,.0,27.85,e);
  result=mix(result,vec3(.447,.428,.415)*(.126+.874*day),tower);
  vec2 pole=p+(6.77-paneD)*ray;
  float shaft=courtBand(pole.x,53.684,53.796,e)*courtBand(pole.y,.0,6.07,e);
  result=mix(result,vec3(.251,.251,.244)*(.25+.75*day),shaft);
  float shine=length(pole-vec2(53.74,6.076));
  result+=(1.-day)*vec3(.957,.872,.728)/(1.+16.*shine*shine);
  return result;
}
`;
