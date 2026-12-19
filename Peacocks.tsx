import * as T from 'three'

// Coordinates follow the two birds on the 800-unit reference illustration.
export function flock(scene:T.Scene){
 const root=new T.Group()
 scene.add(root)
 const parts:T.Mesh[]=[]
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
 function mesh(geometry:T.BufferGeometry,order:number){
   const obj=new T.Mesh(geometry,material)
   obj.renderOrder=17+order*.1
   obj.frustumCulled=false
   root.add(obj);parts.push(obj)
   return obj
 }
 function silhouette(coords:number[][],x:number,y:number,z:number,order:number){
   const shape=new T.Shape(coords.map(([u,v])=>new T.Vector2(u-x,y-v)))
   const g=new T.ShapeGeometry(shape),p=g.attributes.position
   for(let i=0;i<p.count;i++)g.attributes.uv.setXY(i,(p.getX(i)+x)/800,1-(y-p.getY(i))/800)
   const obj=mesh(g,order)
   obj.position.set(x-400,480-y,z)
   return obj
 }
 function bird(right:boolean){
   const x=right?564:112,y=right?531:527,dir=right?1:-1
   const edge=right?[[584,478],[605,466],[642,456],[678,454],[705,463],[724,479],[733,503],[729,532],[716,554],[695,573],[667,582],[632,581],[601,574],[574,558]]:
   [[103,479],[93,461],[75,447],[53,439],[35,444],[18,457],[8,479],[4,503],[10,528],[25,548],[46,559],[67,561],[88,556],[104,547]]
   // Individual overlapping feather sections pivot from the train, with a slight convex bow.
   const segments=edge.length-1
   const train=edge.slice(1).map(([u,v],i)=>{
     const [a,b]=edge[i]
     const g=new T.PlaneGeometry(1,1,2,5),p=g.attributes.position,uv=g.attributes.uv
     for(let k=0;k<p.count;k++){
       const f=uv.getX(k)*1.18-.09,r=uv.getY(k)
       const dx=(a+(u-a)*f-x)*r,dy=(y-b-(v-b)*f)*r
       p.setXYZ(k,dx,dy,8*r*(1-r))
       uv.setXY(k,(x+dx)/800,1-(y-dy)/800)
     }
     const m=mesh(g,1)
     m.position.set(x-400,480-y,1)
     return m
   })
   const feet=right?[[574,547],[584,561],[586,587],[594,591],[567,593],[581,587],[580,565],[568,553]]:[[95,550],[100,568],[111,575],[91,574],[97,570],[91,553]]
   silhouette(feet,x,y,3,2)
   const leg=silhouette(right?[[566,546],[567,558],[549,556],[543,573],[550,572],[552,562],[568,564],[576,551]]:[[106,546],[118,559],[119,570],[125,573],[114,572],[114,561],[103,553]],right?569:105,550,4,2)
   const body=silhouette(right?[[554,502],[566,504],[563,522],[595,529],[631,571],[600,563],[584,568],[577,558],[559,554],[548,543],[546,525]]:
   [[117,504],[128,504],[136,518],[135,540],[122,549],[112,554],[96,558],[68,559],[85,531],[113,523]],x,y,6,3)
   const head=silhouette(right?[[549,516],[552,506],[563,497],[570,492],[558,488],[571,481],[577,483],[579,471],[590,475],[591,483],[582,480],[579,495],[567,510],[563,525]]:
   [[119,524],[120,511],[110,497],[104,489],[99,490],[99,479],[109,478],[110,488],[119,487],[129,494],[118,498],[131,511],[134,523]],right?557:126,516,8,4)
   return (time:number)=>{
     const t=time+(right?0:1.19),beat=t*3.65
     const opening=.5-.5*Math.cos(t*1.94)
     const lean=dir*Math.sin(beat)*.105
     const lift=3*Math.sin(beat*2)
     body.rotation.z=lean
     body.position.y=480-y+lift
     head.position.x=(right?557:126)-400-lean*14
     head.position.y=480-516+lift
     head.rotation.z=lean+.19*Math.sin(beat+.54)
     leg.rotation.z=dir*.38*Math.max(0,Math.sin(beat))
     train.forEach((m,i)=>{
       const fraction=(i+.5)/segments
       m.rotation.order='ZYX'
       m.rotation.z=dir*((fraction-.5)*(.94*(1-opening)-.07)+.08*Math.sin(beat)+.014*Math.sin(t*18+i*.7))
       m.rotation.y=-dir*(.49*(1-opening)+.12*Math.sin(beat+i*.18))
       m.position.y=480-y+lift
     })
   }
 }
 const left=bird(false),right=bird(true)
 return {
   draw(texture:T.Texture|undefined,visible:boolean,width:number,height:number,x:number,time:number){
     root.visible=visible&&!!texture
     if(!root.visible)return
     if(!material.map){material.map=texture!;material.needsUpdate=true}
     root.scale.set(width/800,height/800,.003)
     root.position.set(x,1.48,-48.994)
     left(time);right(time)
   },
   dispose(){parts.forEach(p=>p.geometry.dispose());material.dispose();scene.remove(root)}
 }
}

