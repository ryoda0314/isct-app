// The blue satin running around the ivory sleeve in Model 90.
// Draw a continuous ribbon, two folded loops, cut tails and a central knot.
import * as T from 'three'
const sky=new T.MeshStandardMaterial({color:'#88c9ea',metalness:.052,roughness:.365,side:T.DoubleSide})
const piped=new T.MeshStandardMaterial({color:'#c6eaff',metalness:.03,roughness:.4,side:T.DoubleSide})
const seam=new T.MeshStandardMaterial({color:'#437fa5',roughness:.751,side:T.DoubleSide})
const V=(...a)=>new T.Vector3(...a)
function solid(parent,geo,mat){
 const m=new T.Mesh(geo,mat)
 parent.add(m);m.castShadow=m.receiveShadow=true
 return m
}
function band(parent,path,widths,pivot,material=sky){
 const curve=new T.CatmullRomCurve3(path.map(p=>V(...p))),positions=[],index=[],top=[],bottom=[]
 const N=32,U=V(...pivot)
 for(let i=0;i<=N;i++){
  const t=i/N,p=curve.getPoint(t),D=curve.getTangent(t),s=(widths.length-1)*t,j=Math.min(widths.length-2,Math.floor(s))
  const u=U.clone().addScaledVector(D,-U.dot(D)).normalize().multiplyScalar(widths[j]+(s-j)*(widths[j+1]-widths[j]))
  const n=D.clone().cross(u).normalize().multiplyScalar(.373)
  const a=p.clone().sub(u),b=p.clone().add(u)
  top.push(a);bottom.push(b);positions.push(...a.toArray(),...p.add(n).toArray(),...b.toArray())
  if(i)for(let l=0;l<2;l++){
    const s=(i-1)*3+l;index.push(s,s+1,s+3,s+3,s+1,s+4)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(index);g.computeVertexNormals();solid(parent,g,material)
 for(let [i,list] of [top,bottom].entries())solid(parent,new T.TubeGeometry(new T.CatmullRomCurve3(list),32,.356,5,false),i?seam:piped)
}
export function satin(parent){
 const root=new T.Group();parent.add(root)
 const bow=new T.Group();root.add(bow)
 const tie=new T.Group();bow.add(tie)
 for(const [i,r] of [[0,1],[1,.925],[2,1.012]]){
  const edge=i>0
  const geo=edge?new T.TorusGeometry(1,.013,7,72):new T.CylinderGeometry(1,1,11,72,1,true)
  if(!edge)geo.rotateX(Math.PI*.5)
  const m=solid(root,geo,i===0?sky:i===1?seam:piped)
  m.scale.set(41.86,35.174,edge?39:1)
  if(edge)m.position.z=i===1?-5.5:5.5
 }
 const knot=solid(bow,new T.SphereGeometry(1,22,12),sky);knot.scale.set(5.64,4.88,5.01)
 band(bow,[[0,0,1],[3,8,-2],[4,16,-5],[2,23,-4],[-1,21,-2],[-4,12,0],[-1,1,1]],[2.2,4,5.6,4.7,4.3,2.8,2],[0,0,1])
 band(bow,[[1,-1,0],[7,-4,-3],[13,-11,-5],[15,-18,-4],[9,-19,-2],[4,-10,0],[0,-1,0]],[1.9,3.4,4.7,5.44,4.2,3.2,2],[0,0,1])
 band(tie,[[1,1,0],[3,-4,-11],[2,-6,-22],[.47,-12,-34],[-4,-13,-42]],[2,3.37,3.8,3.97,3.6],[.27,1,0])
 band(tie,[[2,1,-1],[9,-2,-11],[16,-2,-19],[19,-6,-26],[19,-11,-34]],[1.4,3.43,3.8,3.94,3.71],[0,1,0])
 return (position,across,up,side,angle,scale=1)=>{
  const a=across.clone().normalize(),v=up.clone().normalize(),b=a.clone().cross(v).normalize()
  root.position.copy(position)
  root.setRotationFromMatrix(new T.Matrix4().makeBasis(a,b.clone().cross(a),b))
  root.scale.setScalar(scale)
  bow.position.set(side*39.85,12.83,.1);bow.scale.x=side
  bow.rotation.z=.12*side
  tie.rotation.y=angle*side
 }
}
