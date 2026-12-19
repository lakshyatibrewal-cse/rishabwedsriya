import {useEffect,useRef,useState} from 'react'
export function Scratch({done,reveal}:{done:boolean,reveal:()=>void}){
 const foil=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
 const canvas=foil.current
 if(!canvas||done)return
 const ctx=canvas.getContext('2d')!
 ctx.scale(2,2)
 const gold=ctx.createLinearGradient(0,0,300,90)
 ;['#b67e38','#efcd8c','#fff1c4','#dcae62','#edcd88'].forEach((c,i)=>gold.addColorStop(i/4,c))
 ctx.fillStyle=gold;ctx.fillRect(0,0,300,90)
 ctx.strokeStyle='#8c542744'
 for(let x=-100;x<310;x+=9){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+90,90);ctx.stroke()}
 for(let k=0;k<4600;k++){ctx.fillStyle=k%2?'#fffb':'#78491255';ctx.fillRect(Math.random()*300,Math.random()*90,.7,.7)}
 ctx.fillStyle='#592b20';ctx.textAlign='center';ctx.font='italic 22px Georgia';ctx.fillText('Scratch to reveal',150,42)
 ctx.font='12px Georgia';ctx.fillText('T H E   W E D D I N G   D A T E S',150,65)
 let previous:number[]|undefined,rect:DOMRect
 const patches=new Set<number>()
 function paint(e:PointerEvent){
 if(!canvas!.hasPointerCapture(e.pointerId))return
 const x=(e.clientX-rect.left)*300/rect.width,y=(e.clientY-rect.top)*90/rect.height
 const [a,b]=previous||[x,y]
 ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.strokeStyle="#000";ctx.lineWidth=16
 ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x+.01,y);ctx.stroke()
 ctx.lineWidth=1.6
 for(let k=0;k<12;k++){
 const d=(8+Math.random()*6)*(k%2?1:-1)
 ctx.beginPath();ctx.moveTo(a+d*.4,b+d);ctx.lineTo(x+d*.4,y+d+Math.random()*3);ctx.stroke()
 }
 previous=[x,y]
 const count=Math.ceil(Math.hypot(x-a,y-b)/8)+1
 for(let i=0;i<=count;i++){
 const u=a+(x-a)*i/count,v=b+(y-b)*i/count
 for(let j=0;j<18;j++)for(let k=0;k<60;k++)if((j*5-v)**2+(k*5-u)**2<95)patches.add(j*60+k)
 }
 if(patches.size>505)ctx.clearRect(0,0,300,90)
 }
 canvas.onpointerdown=e=>{rect=canvas.getBoundingClientRect();previous=undefined;canvas.setPointerCapture(e.pointerId);paint(e)}
 canvas.onpointermove=paint;canvas.onpointerup=canvas.onpointercancel=()=>{if(patches.size>505)reveal()}
 return ()=>{canvas.onpointerdown=null;canvas.onpointermove=null;canvas.onpointerup=canvas.onpointercancel=null}
 },[done,reveal])
 return <div className="scratch">
 <h1>Save the dates</h1>
 <div className="foil" aria-live="polite">
 <strong aria-hidden={!done}>17 &amp; 18 January 2027</strong>
 <canvas hidden={done} width="600" height="180" ref={foil} aria-hidden="true"/>
 </div>
 {done&&<Countdown/>}
 </div>
}



function Countdown(){
 const [now,setNow]=useState(Date.now)
 useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return ()=>clearInterval(id)},[])
 const left=Math.max(0,Math.ceil((Date.parse('2027-01-18T17:00:00+05:30')-now)/1000))
 return <div className="countdown" role="timer" aria-label="Time until the wedding">{left?[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60].map((v,i)=><span key={i}>{String(v).padStart(2,'0')}<small>{['Days','Hours','Minutes','Seconds'][i]}</small></span>):'The wedding day is here!'}</div>
}
