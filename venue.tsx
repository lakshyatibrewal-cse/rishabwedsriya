import {flock} from './Peacocks'
import * as T from 'three'
import {motion as m,sync} from './motion'

// Measured along the same axis throughout. The final stop stays inside the mandap court.
const stops=[0,9.7,11.3,11.95,21,31,41,51,53.8,54.65,55.5]
const route=[0,1,2,3,4]
// Monotone cubic interpolation preserves the exact chapter positions and smooths joins.
function distance(p:number){
 const i=Math.min(stops.length-2,Math.floor(p)),t=p-i
 const span=stops[i+1]-stops[i]
 const tangent=(j:number)=>{
   if(j===0||j===stops.length-1)return span
   const a=stops[j]-stops[j-1],b=stops[j+1]-stops[j]
   return 2*a*b/(a+b)
 }
 return stops[i]+span*t*t*(3-2*t)+t*(1-t)*((1-t)*tangent(i)-t*tangent(i+1))
}
function xAt(z:number){
 const bend=1.85*T.MathUtils.smoothstep(z,12,17.6)*(1-T.MathUtils.smoothstep(z,23.2,29))
 return bend+(z<29||z>81?0:.28*Math.sin((z-29)*Math.PI/26)**3)
}
const smooth=T.MathUtils.smoothstep

export function mount(el:HTMLElement,update:(i:number)=>void,fail:()=>void){
 const gl=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'low-power'})
 const world=new T.Scene(),camera=new T.PerspectiveCamera(53.13,1,.03, 60)
 
 world.background=new T.Color(0xf4deb4)
 el.appendChild(gl.domElement)
 const loader=new T.TextureLoader(),maps=new Map<string,T.Texture>(),loading=new Set<string>()
 const quad=new T.PlaneGeometry()
 let lastScene=0,last=0,id=0,dead=false,initialized=false,slow=0
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
 const clock={value:0},lights={value:0}
 const birds=flock(world)
 const disco=`
 uniform float lightTime;
 vec3 illuminate(vec2 uv,vec3 base){
 float t=lightTime;
 vec2 p=vec2(uv.x,1.-uv.y);
 // Mirror the moving heads around the centreline of the rose wall.
 float along=(p.y-.128)/.363;
 float spread=.008+.076*clamp(along,0.,1.7);
 float sweep=.121*sin(.97*t);
 float energy=0.,glow=0.;
 for(int side=0;side<2;side++){
   float x=side==0?p.x:1.-p.x;
   float target=.5+sweep;
   float axis=mix(.17,target,along);
   float r=(x-axis)/spread;
   float beam=(.49*exp(-1.8*r*r)+.13*exp(-.44*r*r))*smoothstep(-.015,.055,along)*(1.-smoothstep(1.47,1.79,along));
   vec2 hit=vec2(x-target,p.y-.491)/vec2(.115,.07);
   glow+=exp(-dot(hit,hit)*1.25);
   float lens=exp(-length(vec2(x-.17,p.y-.128))*62.);
   float pool=exp(-r*r*1.3-pow(abs(p.y-.76)*28.,2.));
   energy+=.032*beam+.48*lens+.05*pool;
 }
 float lettering=1.-smoothstep(.026,.073,abs(p.y-.491));
 float exposure=energy/(1.+.48*energy);
 base=base*(1.+0.6*min(1.,glow))+vec3(1.,.84,.57)*(exposure*(1.-.87*lettering)+.024*min(1.,glow));
 return base;
 }
 `
 const weak=navigator.hardwareConcurrency<=4
 let maxPixels=mobile?(weak?510000:880000):weak?1050000:2650000
 function wake(){if(!id&&!dead&&!document.hidden&&!m.paused)id=requestAnimationFrame(draw)}
 m.wake=wake
 function request(key:string){
 if(maps.has(key))return true
 if(!loading.has(key)){
 loading.add(key)

 const src=key+'.webp'
 loader.load((window as any).localArt?.[src]||src,t=>{
 if(dead){t.dispose();return}
 t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping
 t.anisotropy=key.startsWith('road')||key.startsWith('v')?Math.min(mobile?2:8,gl.capabilities.getMaxAnisotropy()):1
 maps.set(key,t);loading.delete(key);wake()
 },undefined,()=>{if(!dead)fail()})
 }
 return false
 }
 const placements:{obj:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>,key:string,z:number,span:number}[]=[]
 function place(key:string,x:number,y:number,z:number,w:number,h:number,span=0){
 const mat=new T.MeshBasicMaterial({alphaTest:.35,side:T.DoubleSide})
 const obj=new T.Mesh(quad,mat)
 obj.position.set(x,y,-z);obj.scale.set(w,h,1)
 world.add(obj);placements.push({obj,key,z,span});return obj
 }
 // Each scenic wall has a fixed walk-through opening. The next garden is visible
 // through that opening long before the current wall passes behind the viewer.
 const horizons=[.59,.43,.326,.40,.36]
 const walls=route.map((key,i)=>{
 const z=19+i*10
 const wall=place(i===3?'grove':'v'+key,i===0?0:i===1?1.85:i===2?xAt(31):i===3?xAt(41):xAt(z),1.48,z,92,44,0)
 
 const scale={value:new T.Vector2()}
 const portal=i!==4
 wall.material.transparent=portal
 wall.material.alphaTest=0
 wall.material.forceSinglePass=true
 wall.renderOrder=20-i
 const r=i<2?.75:.56
 const reach="7.8"
 wall.material.customProgramCacheKey=()=>String(i)
 wall.material.onBeforeCompile=shader=>{
 shader.uniforms.uvScale=scale
 if(i===2){shader.uniforms.lightTime=lights;shader.fragmentShader=disco+shader.fragmentShader}
 shader.uniforms.gardenTime=clock
 if(i===3)shader.fragmentShader=`uniform float gardenTime;
 vec2 swingBell(vec2 st,vec2 anchor,float size,float phase){
   vec2 d=(st-anchor)/size;
   float band=(1.-smoothstep(.38,.64,abs(d.x)))*smoothstep(-1.23,-1.02,d.y)*(1.-smoothstep(-.12,0.,d.y));
   float a=band*.105*(sin(gardenTime*2.618+phase)-sin(phase));
   return anchor+size*mat2(cos(a),sin(a),-sin(a),cos(a))*d;
 }
 `+shader.fragmentShader
 shader.fragmentShader='uniform vec2 uvScale;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 vec2 local=(vMapUv-.5)*vec2(92.,44.);
 vec2 st=local*uvScale+vec2(.5,${horizons[i]});
 ${i===3?`
 st=swingBell(st,vec2(.689,.775),.089,.14);
 st=swingBell(st,vec2(.761,.789),.125,0.);
 st=swingBell(st,vec2(.829,.775),.089,-.14);
 `:''}
 ${i===1||i===2||i===3?"st.x=clamp(st.x,.001,.999);":""}
 if(st.y>1.)st.y=1.-.16*abs(mod((st.y-1.)/.16+1.,2.)-1.);
 vec4 paint=texture2D(map,st);
  ${i===1||i===2?"paint.rgb=mix(paint.rgb,"+(i===1?"vec3(.4,.64,.90)":"vec3(.003,.009,.035)")+",smoothstep(.95,1.065,local.y*uvScale.y+"+horizons[i]+"));":""}
 ${i===2?'paint.rgb=illuminate(st,paint.rgb);':''}
 float sun=smoothstep(0.7,1.,st.y);
 paint.rgb=mix(paint.rgb,vec3(.88,.74,.57),sun*.08);
 float edge=abs(local.x-${i===0?"1.85":i===1?"(-1.85)":"0."});
 float arch=length(vec2(edge,max(0.,local.y+.05)))-${r.toFixed(2)};
 ${portal?`if(arch<0.){
 float depth=1./gl_FragCoord.w;
 if(depth<4.8)discard;
 diffuseColor.a=smoothstep(4.8,${reach},depth);
 }
 float rim=(1.-smoothstep(.0,.22,abs(arch)))*(1.-smoothstep(4.8,${reach},1./gl_FragCoord.w));
 paint.rgb*=1.-.36*rim;
 if(arch>=0. && (arch<.026 || (arch>.06 && arch<.074)))paint.rgb=mix(paint.rgb,vec3(.82,.53,.19),rim);`:''}
 diffuseColor*=paint;`)
 }
 return {scale,wall}
 })
 place('gate',74/1536*5.35,454*.00415,8,5.35,1024*.00415)
 const doors=[-1,1].map(s=>{
 const w=(s<0?372:362)*5.35/1536
 const pivot=new T.Group()
 pivot.position.set(s*w,0,-8);world.add(pivot)
 const leaf=place(s<0?'left':'right',-s*w/2,245.5*.00415,0,w,487*.00415,12)
 pivot.add(leaf)
 return pivot
 })
 // Bend each painting onto the floor. Both surfaces sample exactly the same
 // texel at the footing. The first metre of the next bay continues the previous
 // ground texture through the doorway. All coordinates are in world units.
 const floors=walls.map(({wall,scale},i)=>{
 const previous=walls[Math.max(0,i-1)]
 const run=i===0?23:10
 const material=new T.ShaderMaterial({
 uniforms:{
 lightTime:lights,site:{value:null},paver:{value:null},cloth:{value:null},painting:{value:null},before:{value:null},scale,oldScale:previous.scale,
 center:{value:wall.position.x},oldCenter:{value:previous.wall.position.x},
 horizon:{value:horizons[i]},oldHorizon:{value:horizons[Math.max(0,i-1)]},
 endZ:{value:-wall.position.z},join:{value:i?1:0}
 },
 vertexShader:`
 varying vec3 world;
 void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
 fragmentShader:`
 ${i===2?disco:''}
 uniform sampler2D painting,before,paver,cloth,site;uniform vec2 scale,oldScale;
 // The visible edge of the lawn in photo30. Sample the entire brick arc,
 // then continue the paving past the photograph's bottom edge in world units.
 vec3 courtyard(vec2 ground){
 float x=ground.x;
 float z=-ground.y;
 float u=.51+x*max(.277,scale.x*1.33);
 float v=.049+(z-17.05)*.078;
 float U=clamp(u,.008,.968);
 vec3 original=texture2D(site,vec2(U,clamp(v,.002,.302))).rgb;
 vec2 repeats=abs(mod(vec2(x*1.02,z*2.2),2.)-1.);
 vec3 blocks=texture2D(site,vec2(.816+.132*repeats.x,.004+.050*repeats.y)).rgb;
 float edge=smoothstep(.006,.035,u)*(1.-smoothstep(.944,.97,u));
 float grass=smoothstep(.11,.23,v);
 vec3 lawn=texture2D(site,vec2(.35+.17*repeats.x,.15+.055*repeats.y)).rgb;
 vec3 surround=mix(blocks,lawn,grass*(1.-smoothstep(.88,1.,u)));
 vec3 result=mix(surround,original,edge*smoothstep(.002,.019,v));
 return mix(result,blocks,smoothstep(1.24,1.70,x)*smoothstep(17.,18.2,z))*vec3(1.16,1.16,1.03);
 }
 uniform float horizon,oldHorizon,center,oldCenter,endZ,join;
 
 varying vec3 world;
 vec2 projectGround(float h,vec2 ratio,float axis,float t){
 float bottom=h-1.48*ratio.y;
 float offset=1.-exp(-max(t,0.)*.43);
 float horizontal=1.-.30*offset;
 float v=bottom*(1.-.93*offset);
 return vec2(clamp(.5+(world.x-axis)*ratio.x*horizontal,.001,.999),v);
 }
 void main(){
 float t=endZ+world.z;
 vec2 uv=projectGround(horizon,scale,center,t);
 vec3 ground=texture2D(painting,uv).rgb;

 vec2 stoneUV=world.xz*vec2(.37,.45);
 float z=-world.z;
 float red=smoothstep(37.,43.,z)*(1.-smoothstep(51.,57.,z))+smoothstep(77.,82.,z);
 vec3 finish=mix(texture2D(paver,stoneUV).rgb,texture2D(cloth,stoneUV).rgb,red);
 ground=mix(ground,finish,smoothstep(1.35,4.35,t));
 if(endZ>20. && endZ<30.)ground=mix(ground,courtyard(vec2(world.x,world.z+14.0)),smoothstep(1.7,4.8,t));
 if(endZ<20.)ground=mix(ground,courtyard(world.xz),max(smoothstep(.0,.62,t),smoothstep(1.24,1.70,world.x)));
 if(join>.5 && t>7.8){
 vec3 prior=texture2D(before,projectGround(oldHorizon,oldScale,oldCenter,max(0.,10.-t))).rgb;
 if(endZ<30.)prior=courtyard(vec2(world.x,-19.+(10.-t)));ground=mix(ground,prior,smoothstep(7.8,10.,t));
 }
 ${i===2?'ground=mix(ground,illuminate(uv,ground),1.-smoothstep(2.6,6.5,t));':''}
 gl_FragColor=vec4(ground,1.);
 #include <colorspace_fragment>
 }`})
 const surface=new T.Mesh(new T.PlaneGeometry(92,run),material)
 surface.rotation.x=-Math.PI/2
 surface.position.set(0,0,wall.position.z+run/2)
 world.add(surface)
 return surface
 })
 // Stations are built once, including the objects framing every bend.
 function side(n:number,z:number,sign:number,offset:number,h:number,width=h){
 const obj=place('f'+n,xAt(z)+sign*offset,h/2,z,width,h)
 if(sign>0)obj.scale.x*=-1
 }
 side(0,8.75,-1,4.72,4.5);side(0,8.75,1,4.72,4.5)
 side(0,15,-1,3.15,3.15)
 side(1,25,1,3.75,2.6)
 
 
 function resize(){
 const w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 const density=Math.min(devicePixelRatio,Math.sqrt(maxPixels/(w*h)),2)
 gl.setDrawingBufferSize(w,h,density);camera.aspect=w/h
 camera.setViewOffset(w,h,0,-.095*h,w,h)
 walls.forEach(({scale},index)=>{
 const ratio=w/h
 const width=index===2||index===3?ratio*8.12:Math.max(4.35,ratio*8.3)
 const height=index===2?Math.max(5.65,Math.min(7.85,ratio*7.9)):Math.min(9,Math.max(5.25,ratio*8.65))
 
 scale.value.set(1/width,1/height)
 })
 wake()
 }
 const portalPoint=new T.Vector3()
 function draw(time:number){
 id=0;if(dead||m.paused||document.hidden)return
 const dt=last?Math.min(.1,(time-last)*.001):.016;last=time
 if(!m.unlocked&&m.goal>1){m.goal=1;m.auto=true}
 const gap=m.goal-m.p
 const gatePace=1-smooth(Math.abs(m.p-4),1.0,1.27)
 const rate=m.dragging?10:mobile?2.2-.78*gatePace:m.auto?Math.min(1.42,.84+Math.max(0,Math.abs(gap)-1)*.23):.86
 const step=m.dragging?Math.abs(gap)*(1-Math.exp(-38*dt)):rate*dt*Math.tanh(Math.abs(gap)*(mobile?21:m.auto?11:13)/rate)
 let p=Math.abs(gap)<.00012?m.goal:m.p+Math.sign(gap)*Math.min(step,Math.abs(gap))
 const z=distance(p)
 const turn=.195*smooth(z,11.5,14)*(xAt(z+2)-xAt(z))
 // Fit the next bay to both edges of the frustum through each bend.
 // Floor and backdrop share a UV scale so the seam stays registered.
 const half=camera.aspect*.5
 for(const i of [1,2]){
   const {wall,scale}=walls[i],d=-wall.position.z-z
   const offset=xAt(z)-wall.position.x
   const left=offset+d*(turn-half)/Math.max(.1,1+half*turn)
   const right=offset+d*(turn+half)/Math.max(.1,1-half*turn)
   const nominal=i===1?Math.max(4.35,camera.aspect*8.3):camera.aspect*8.12
   const fit=2.015*Math.max(Math.abs(left),Math.abs(right))
   const width=Math.max(nominal,fit)
   scale.value.x=1/width
 }
 const night=smooth(p,4.22,4.85)*(1-smooth(p,5.2,5.83))
 el.style.setProperty('--night',String(night))
 const nearest=19+10*Math.max(0,Math.floor((z-19)/10)+1)
 const farWall=nearest+(nearest-z<8.2?10:0)
 let ok=request('road0');if(!request('photo30'))ok=false;if(!request('road1'))ok=false
 if(z>21&&z<51&&!request('v3')&&farWall>=49)ok=false
 for(const a of placements){
 const d=a.z-z
 if(d> -11-a.span&&d<(initialized?30:21)){
 if(!request(a.key)&&a.z<=farWall)ok=false
 }
 }
 if(!ok){last=0;return}
 for(const {obj,key,z:at,span} of placements){
 obj.visible=at+span>z-.1&&at<=farWall&&maps.has(key)
 if(obj.visible&&!obj.material.map){obj.material.map=maps.get(key)!;obj.material.needsUpdate=true}
 }
 floors.forEach((surface,i)=>{
 const d=19+i*10-z
 surface.visible=d>0&&19+i*10<=farWall
 if(surface.visible){
 surface.material.uniforms.site.value=maps.get('photo30');surface.material.uniforms.paver.value=maps.get('road0');surface.material.uniforms.cloth.value=maps.get('road1');surface.material.uniforms.painting.value=maps.get(i===3?'grove':'v'+route[i])
 surface.material.uniforms.before.value=maps.get(i===4?'grove':'v'+route[Math.max(0,i-1)])
 }
 })
 const angle=smooth(z,.7,6.6)*Math.PI/2
 doors[0].rotation.y=angle;doors[1].rotation.y=-angle
 const garden=1-smooth(Math.abs(p-6),.02,.48)
 clock.value=garden>0?clock.value+dt*garden:0
 const stageLight=1-smooth(Math.abs(p-5),.04,.65)
 lights.value=stageLight?lights.value+dt*stageLight:0
 const {wall,scale}=walls[3]
 birds.draw(maps.get('v3'),wall.visible,1/scale.value.x,1/scale.value.y,wall.position.x,clock.value)
 const drift=garden*.021*Math.sin(clock.value*.61)
 camera.position.set(xAt(z)+drift,1.48,-z-.06*garden*(1-Math.cos(clock.value*.68)))
 camera.lookAt(xAt(z)+drift+.39*smooth(z,11.5,14)*(xAt(z+2)-xAt(z)),1.48,-z-2)
 // Both pieces share the same depth relative to the Sangeet wall.
 if(p>=4 && p<5.65){
   const depth=1.1
   const scale=(8-depth)/(-walls[2].wall.position.z-z-depth)
   const root=el.parentElement!
   root.style.setProperty('--scene-scale',String(scale))
   const gateDepth=29-z
   if(gateDepth>.12){
     camera.updateMatrixWorld()
     portalPoint.set(0,1.43,-29).project(camera)
     const radius=.56*el.clientHeight/gateDepth
     const x=(portalPoint.x+1)*el.clientWidth/2
     const y=(1-portalPoint.y)*el.clientHeight/2
     root.style.setProperty('--portal-clip','inset('+(y-radius)+'px '+(el.clientWidth-x-radius)+'px -100% '+(x-radius)+'px round '+radius+'px '+radius+'px 0 0)')
   }else root.style.setProperty('--portal-clip','none')
 }
 // Keep the invitation responsive while the camera covers the short letter passage.
 if(!mobile||p<=1||p>=3||time-lastScene>=32||p===m.goal||!initialized){
   gl.render(world,camera);lastScene=time
 }
 m.p=p
 if(!m.dragging&&m.auto&&m.goal===p){m.auto=false;sync()}
 if(!initialized){el.classList.add('ready');initialized=true;for(const key of ['v2','grove','v3','f1'])request(key)}
 if(!(garden||stageLight)||gap!==0||!last)update(Math.round(p))
 if(dt>.034&&gap!==0)slow++;else slow=Math.max(0,slow-1)
 if(slow>24&&maxPixels>550000){maxPixels=Math.max(550000,Math.round(maxPixels*.72));slow=0;resize()}
 if(m.goal!==p||garden>0||stageLight>0)wake();else last=0
 }
 resize()
 const observer=new ResizeObserver(resize)
 observer.observe(el)
 document.addEventListener('visibilitychange',wake)
 gl.domElement.addEventListener('webglcontextlost',fail)
 return ()=>{dead=true;cancelAnimationFrame(id);observer.disconnect();document.removeEventListener('visibilitychange',wake);placements.forEach(a=>a.obj.material.dispose());birds.dispose();quad.dispose();floors.forEach(o=>{o.geometry.dispose();o.material.dispose()});maps.forEach(t=>t.dispose());gl.dispose();gl.domElement.remove();el.classList.remove('ready')}
}







