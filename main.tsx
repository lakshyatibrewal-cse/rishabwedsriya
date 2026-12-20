import '@fontsource/noto-serif-devanagari/devanagari-600.css'
import {Scratch} from './Scratch'
import {useCallback,useLayoutEffect,useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion as m,views,sync,unit} from './motion'
const logo='crest.webp'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/great-vibes/latin-400.css'
import './style.css'
const names=['Welcome','Invitation','Carnival','Sangeet and Tilak','Haldi','Wedding','Reception']
const titles=['Riya & Rishab','You’re invited','Jalsa Under the Sun','Lights, Camera, Dance!','Rang Rasiya','The Beginning of Forever','Riya & Rishab']
const code=['17 – 18 January 2027','Join us for two days of music, colour and celebration.','Pastels, Florals, Fun Prints.','Sequins, Shimmery, Bollywood Glam.','Bandhej, Lehariya, Desi prints.','Go full traditional!','We can’t wait to celebrate with you.']
const date=(i:number)=>i<4?'Sunday, 17 January 2027':'Monday, 18 January 2027'
let audio:AudioContext|undefined
function Music(){
 const track=useRef<HTMLAudioElement>(null!)
 const enabled=useRef(true)
 const [on,set]=useState(false)
 function start(){
   const song=track.current
   song.volume=.62
   if(song.paused)void song.play().catch(()=>set(false))
   if(navigator.userActivation?.isActive&&window.AudioContext){
     audio??=new AudioContext()
     if(audio.state==='suspended')void audio.resume()
   }
 }
 useEffect(()=>{
   const song=track.current
   start()
   const unlock=(e:Event)=>{
     if(enabled.current&&!(e.target as Element)?.closest?.('[aria-label="Music"]'))start()
   }
   document.addEventListener('click',unlock,true)
   document.addEventListener('keydown',unlock,true)
   return ()=>{document.removeEventListener('click',unlock,true);document.removeEventListener('keydown',unlock,true);song.pause();void audio?.close();audio=undefined}
 },[])
 return <><audio ref={track} src="music.mp3?v=tum-prem-ho" loop autoPlay playsInline onPlaying={()=>set(true)} onPause={()=>set(false)}/><button aria-label="Music" aria-pressed={on} className="circle" onClick={()=>{
 enabled.current=track.current.paused
 if(enabled.current)start()
 else{track.current.pause();void audio?.close();audio=undefined}
 }}>{on?'Ⅱ':'♫'}</button></>
}

const guestForm='https://docs.google.com/forms/d/e/1FAIpQLSfi-VVlyd_LZt3CSEWe2WW5VYOldA0552UajIWRhNPjB9Y0kw/viewform'
const options=['Carnival — 17 January 2027','Sangeet — 17 January 2027','Haldi — 18 January 2027','Wedding — 18 January 2027','All of the above']
function Reply(){
 const [chosen,check]=useState<number[]>([])
 const [sent,pending]=useState(false)
 return <form className="reply" action={guestForm.replace('/viewform','/formResponse')} method="post" target="_blank" rel="noopener noreferrer" onSubmit={()=>pending(true)} onChange={()=>pending(false)}>
 <h2>RSVP</h2><p>We’d love to celebrate with you!<br/>Please let us know which events you’ll join.</p>
 <div className="rule">◆</div>
 <fieldset><legend>Guest information</legend>
 <label>Your name *<input name="entry.1593201429" autoComplete="name" required pattern=".*\S.*" /></label>
 <label>Phone number<input name="entry.1840693560" type="tel" autoComplete="tel"/></label>
 <label>Number of family members attending (including yourself)<input name="entry.1453319428" inputMode="numeric" pattern="[0-9]+" title="Enter a whole number, or 0 if nobody will attend."/></label>
 </fieldset>
 <fieldset><legend>Which events will you attend?</legend>
 <p>Select all that apply.</p>
 {options.map((title,j)=><label key={j} className="choice"><input type="checkbox" name="entry.1125689193" value={title} checked={chosen.includes(j)} onChange={e=>check(e.target.checked?(j===4?[4]:[...chosen.filter(k=>k!==4),j]):chosen.filter(k=>k!==j))}/>{j===4?title:names[j+2]+" — "+date(j+2)}</label>)}
 </fieldset>
 <button type="submit" disabled={sent}>Submit RSVP</button>
 {sent&&<div role="status">Check the Google Forms tab for confirmation. <button type="button" onClick={()=>pending(false)}>Enable retry</button></div>}
 <a href={guestForm} target="_blank" rel="noopener noreferrer">Open in Google Forms ↗</a>
 </form>
}
const times=['','','1 p.m. onwards','5 p.m. onwards','9:30 a.m. onwards','5:00 p.m. onwards']
const venue='Rupasi Rupnarayan Kuthi'
const events=[2,3,4,5]
const link='https://maps.app.goo.gl/EtJ4a8N6BcumxEgM7?g_st=aw'
function Hanger(){return <svg aria-hidden="true" viewBox="0 0 42 28" width="32" height="24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round"><path d="M17 7a4 4 0 1 1 4 4v3L2 24q-1 1 1 1h36q2 0 1-1L21 14"/></svg>}
const palettes=['','','#e9b9c8 #b3d6e3 #f4e1a5 #c9b8de #a5ba91','#88162b #4b1020 #be9445 #efd4a6 #2c1920','#f0b533 #eb89b2 #eee4c2 #70864d #26837e','#b28a43 #fff2d6 #d6b998 #174838 #761a2d']
function Look({i}:{i:number}){
 return <article className={'outfit look'+i}><Hanger/><h2>{names[i]}</h2><small>{date(i)} · {times[i]}</small>
 <img src={'look'+i+'.webp'} alt={names[i]+' outfit inspiration'}/>
 <p>{code[i]}</p><small>Colour inspiration</small><div className="chips">{palettes[i].split(' ').map(c=><span key={c} style={{background:c}}/>)}</div></article>
}
const sequence=[0,1,7,8,2,3,4,5,6,9,10]
const last=sequence.length-1
function App(){
 const [revealed,setRevealed]=useState(false)
 const [delivered,drop]=useState(false)
 const reveal=useCallback(()=>{m.unlocked=true;setRevealed(true);drop(true)},[])
 const [ready,show]=useState(false),[requested,enter]=useState(false)
 const [lite,setLite]=useState(location.hash==='#lite')
 const [i,set]=useState(0),[cover,intro]=useState(true),[panel,open]=useState(''),[selected,select]=useState(2)
 const stage=useRef<HTMLDivElement>(null!),dialog=useRef<HTMLDialogElement>(null!),copy=useRef<HTMLDivElement>(null!),progress=useRef<HTMLDivElement>(null!)
 function entrance(){
   close()
   m.auto=false;m.p=0;m.goal=0;sync()
   m.wake();enter(false);intro(true)
 }
 useLayoutEffect(()=>{
   const root=stage.current.parentElement!
   const header=root.querySelector('header')!,footer=root.querySelector('footer')!
   const measure=()=>{
     const frame=root.getBoundingClientRect()
     root.style.setProperty('--content-top',(header.getBoundingClientRect().bottom-frame.top+8)+'px')
     root.style.setProperty('--content-bottom',(frame.bottom-footer.getBoundingClientRect().top+8)+'px')
   }
   const observer=new ResizeObserver(measure)
   for(const element of [root,header,footer])observer.observe(element)
   measure()
   return ()=>observer.disconnect()
 },[])
 const event=events.includes(i)
 function modal(name:string,j=event?i:2){m.paused=true;m.auto=false;m.goal=m.p;sync();select(j);open(name);if(!dialog.current.open)dialog.current.showModal()}
 function close(){dialog.current.close();open('');m.paused=false;m.wake()}
 function go(eventIndex:number){if(eventIndex>1){m.unlocked=true;setRevealed(true)}travel(sequence.indexOf(eventIndex))}
 function travel(j:number){m.dragging=false;if(i===8&&j>3)copy.current.classList.add("leavingCouple");if(m.auto&&m.goal===j)return;close();intro(false);m.goal=j;m.auto=!lite;if(lite){m.p=j;sync()}m.wake()}
 useEffect(()=>{
 document.body.style.setProperty('--walk-length',last*unit+'px')
 let old=-1,previous=''
 const routeName=document.getElementById('route')!,footer=document.getElementById('destination')!
 const update=(stop:number)=>{
 const j=sequence[stop]
 if(j!==8||m.goal<=3)copy.current.classList.remove("leavingCouple")
 if(j!==old){old=j;set(j);show(true)}
 const distance=Math.abs(m.p-stop)
 const direct=m.auto&&Math.abs(m.goal-m.p)>.78
 const cardStop=stop===2||stop===3
 const edge=Math.max(0,Math.min(1,(.5-distance)/.35))
 const a=lite||cardStop&&m.p>=2&&m.p<=3?1:edge*edge*(3-2*edge)
 const label=m.p<1?'Through the gates':''
 const here=j===7?'Invitation':j===8?'Meet the Couple':j===6?'Reception':j===9?'Blessings':j===10?'RSVP':events.includes(j)?'0'+(j-1)+' / 04 · '+names[j]:['Entrance','Save the dates'][j]||'#RISHtagotRIYAL'
 if(previous!==here){footer.textContent=here;previous=here}
 if(routeName.textContent!==label)routeName.textContent=label
 routeName.style.opacity=String(lite||direct?0:Math.min(1,Math.max(0,(distance-.30)*10)))
 const openAmount=lite?1:Math.max(0,Math.min(1,(m.p-1.5)*2))
 const lift=lite?1:Math.max(0,Math.min(1,(m.p-1.08)/.62))
 const sheet=openAmount*openAmount*(3-2*openAmount)
 const root=copy.current.parentElement!
 if(m.p<=3.5){
 root.style.setProperty('--sheet',String(sheet))
 root.style.setProperty('--lift',String(lift*lift*(3-2*lift)))
 const turn=Math.max(0,Math.min(1,lite?stop-2:m.p-2))
 root.style.setProperty('--page',String(turn*turn*(3-2*turn)))
 }
 copy.current.style.opacity=String(a)
 copy.current.style.setProperty("--approach",String((m.p-stop)*(cardStop?0:.075)))
 if(copy.current.inert!==(a<.3))copy.current.inert=a<.3
 progress.current.style.transform='scaleX('+m.p/last+')'
 }
 let dispose:(()=>void)|undefined
 let active=true
 const mountScene=()=>import('./venue').then(({mount})=>{if(active)dispose=mount(stage.current,update,()=>setLite(true))}).catch(()=>setLite(true))
 const startScene=()=>{if(!lite&&active)void mountScene()}
 const timer=lite?0:window.setTimeout(startScene,300)
 if(lite)m.wake=()=>{if(!m.paused){if(!m.unlocked && m.goal>1){m.goal=1;m.p=1;sync()}m.p=m.goal;update(Math.round(m.p))}}
 let scrollIdle=0
 function settleScroll(){
   if(m.paused||m.auto||lite)return
   m.goal=Math.round(m.goal);m.auto=true;m.wake()
 }
 function scroll(){
 if(m.paused||m.dragging||m.auto||Math.abs(scrollY-m.written)<.8)return
 m.auto=false;m.written=-1;m.goal=Math.min(last,Math.max(0,scrollY/unit));m.wake()
 window.clearTimeout(scrollIdle)
 if(!lite)scrollIdle=window.setTimeout(settleScroll,180)
 }
 function stop(e:Event){if(!m.auto)return
 m.auto=false;m.goal=m.p
 if(e instanceof WheelEvent&&e.cancelable){
 e.preventDefault()
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?unit:1)
 m.goal=Math.min(last,Math.max(0,m.p+delta/unit))
 m.written=Math.round(m.goal*unit);scrollTo(0,m.written);m.wake()
 }else scroll()
 }
 addEventListener('wheel',stop,{passive:false});const frame=stage.current.parentElement!;let gesture:{id:number,x:number,y:number,from:number,span:number,moved:boolean}|null=null
 function begin(e:PointerEvent){
 if(!e.isPrimary||e.pointerType==="mouse")return
 gesture=null
 window.clearTimeout(scrollIdle)
 if(m.paused||(e.target as Element).closest('dialog,section,.foil canvas'))return
 const t=e
 gesture={id:e.pointerId,x:t.clientX,y:t.clientY,from:m.p,span:Math.max(1,stage.current.clientHeight*.38),moved:false}
 }
 function drag(e:PointerEvent){
 const g=gesture
 if(!g||g.id!==e.pointerId||m.paused)return
 const t=e,dy=g.y-t.clientY
 if(!g.moved){
 if(Math.abs(dy)<7||Math.abs(dy)<Math.abs(t.clientX-g.x))return
 frame.setPointerCapture(g.id);g.from=m.p;g.moved=true;m.dragging=true
 }
 if(e.cancelable)e.preventDefault()
 const lo=Math.max(0,Math.ceil(g.from-.02)-1),hi=Math.min(last,Math.floor(g.from+.02)+1)
 m.auto=true
 m.goal=Math.max(lo,Math.min(hi,g.from+dy/g.span))
 if(lite){m.goal=Math.min(m.unlocked?last:1,Math.round(m.goal));m.p=m.goal;m.auto=false;sync()}
 m.wake()
 }
 function release(e:PointerEvent){
 if(!gesture||gesture.id!==e.pointerId||(e.type==="lostpointercapture" && e.target!==frame))return
 const g=gesture;gesture=null;m.dragging=false
 if(!g?.moved||m.paused||lite)return
 const travel=m.goal-g.from
 m.goal=Math.max(0,Math.min(last,Math.abs(travel)>.26?(travel>0?Math.floor(g.from+.02)+1:Math.ceil(g.from-.02)-1):Math.round(m.goal)))
 m.auto=true;m.wake()
 }
 addEventListener('pointerdown',begin,{passive:true})
 addEventListener('pointermove',drag,{passive:false})
 addEventListener('pointerup',release)
 addEventListener('pointercancel',release);frame.addEventListener('lostpointercapture',release)
 if(lite){m.goal=Math.round(m.goal);m.auto=false;m.wake();sync()}
 addEventListener('scroll',scroll,{passive:true})
 return ()=>{active=false;window.clearTimeout(timer);window.clearTimeout(scrollIdle);dispose?.();removeEventListener('wheel',stop);removeEventListener('pointerdown',begin);removeEventListener('pointermove',drag);removeEventListener('pointerup',release);removeEventListener('pointercancel',release);frame.removeEventListener('lostpointercapture',release);m.dragging=false;removeEventListener('scroll',scroll)}
 },[lite])
 const opening=cover&&requested&&(ready||lite)
 useEffect(()=>{
   if(!opening)return
   const id=window.setTimeout(()=>intro(false),matchMedia('(prefers-reduced-motion: reduce)').matches?0:320)
   return ()=>clearTimeout(id)
 },[opening])
 
 const nextTouch=useRef<number|null>(null)
 function forward(){if(i===1&&!revealed)reveal();else if(i===10)entrance();else travel(Math.min(last,sequence.indexOf(i)+1))}
 const buttons=['Itinerary','Venue','Guest information','RSVP']
 const badge=<span className="badge"><img src={logo} alt="Riya and Rishab"/></span>
 return <main className={'c'+i+(lite?' lite':'')}>
 <div className="stage" ref={stage}>{lite&&<><img className="flat" src={'v'+views[i===7||i===8?1:Math.min(i,6)]+'.webp'}/>{!i&&<div className="flatGate"><img src="gate.webp"/><img src="left.webp"/><img src="right.webp"/></div>}</>}</div>
 {delivered&&(i===1||i===7)&&!lite&&<Delivery open={()=>travel(2)}/>}
 <div id="route" aria-hidden="true"/><div className="copy" ref={copy} aria-live="polite">
 {i===1&&<Scratch done={revealed} reveal={reveal}/>}
 {(i===1||i===7||i===8)?<div className="station invitationPages" aria-hidden={i===1} inert={i===1}><div className="familyPage" inert={i!==7}><Letter/></div><div className="couplePage" inert={i!==8}><div className="pair"><label>Meet the Couple</label><div className="script">Riya &amp; Rishab</div><button className="portraits" aria-label="See the full photograph" onClick={()=>modal('Portrait')}><img src="couple.jpeg" alt="Riya and Rishab walking together"/></button>{badge}<label>#RISHtagotRIYAL</label></div></div></div>:i===6?<div className="station"><div className="script">Reception</div><em>Join us for an evening of laughter, music and dinner as we celebrate our first moments as husband and wife.</em></div>:i===9?<div className="station"><em>As our families come together, we look forward to celebrating with you.</em><label>With blessings from</label>Priti &amp; Satyanarayan Agrawal<br/>Nirmala Devi &amp; Pawan Kumar Agarwal<label>With love</label><div className="script">Riya &amp; Rishab</div><label>Awaiting your presence</label>The Agrawal &amp; Agarwal Families</div>:i===10?<div className="station contact"><div>R S V P</div><em>For help with timings or travel, please get in touch.</em><div className="contactRow">SN Agrawal<br/>+91 98310 12502<div><a href="tel:+919831012502">Call</a><a href="https://wa.me/919831012502" target="_blank" rel="noreferrer">WhatsApp</a></div></div><div className="contactRow">Pankaj Tibrewal<br/>+91 99033 32121<div><a href="tel:+919903332121">Call</a><a href="https://wa.me/919903332121" target="_blank" rel="noreferrer">WhatsApp</a></div></div><button onClick={()=>modal('RSVP')}>Confirm attendance</button></div>:<>
 
 {i===3&&!lite&&<div className="smokeBubbles" aria-hidden="true">{Array.from({length:18},(_,k)=><i key={k} style={{left:5+(k*37)%88+'%',width:1.9+(k*17)%6+'vmin',animationDelay:-(k*1.79)+'s',animationDuration:6+(k*13)%5+'s'}}/>)}</div>}
 {i===4&&<Garden/>}
 {event?<div key={'time'+i} className="eventSchedule">
 <time dateTime={i<4?'2027-01-17':'2027-01-18'}>{date(i)}</time>
 <span>{times[i]}</span>
 </div>:<small className="schedule"><Typed value="Welcome to Kolaghat"/></small>}
 <h1 key={i}><Typed value={event?names[i]:venue}/></h1>
 {event&&<p key={"tag"+i}><Typed value={titles[i]}/></p>}
 {event&&<button className="attire" aria-label="Click for Wardrobe" onClick={()=>modal('Attire')}><Hanger/><span>Click for Wardrobe</span></button>}
 {event&&<button className="ticket" onClick={()=>modal('Event')}>{['Carnival ticket','View invitation','Open invitation','Unroll invitation'][i-2]} ✧</button>}
 </>}
 </div>
 {i===2&&!lite&&<div className="petals" aria-hidden="true">{Array.from({length:8},(_,k)=><i key={k} style={{left:(4+k*12)+"%",animationDelay:-k*1.4+"s",animationDuration:7+k%3+"s"}}/>)}</div>}<header><button className="brand" aria-label="Return to entrance" onClick={()=>go(0)}>{badge}</button><button onClick={()=>modal("Itinerary")}>Events</button><button onClick={()=>modal('Venue')}>Venue</button><button onClick={()=>modal('RSVP')}>RSVP</button><button aria-label="Menu" onClick={()=>modal('Menu')}>☰</button></header>
 <footer><button disabled={!i} aria-label="Previous" onClick={()=>travel(Math.max(0,sequence.indexOf(i)-1))}>↑</button><span id="destination"/><div className="journeyActions"><button className="next" onPointerDown={e=>{nextTouch.current=e.pointerType==='touch'?e.pointerId:null}} onPointerCancel={()=>{nextTouch.current=null}} onPointerUp={e=>{if(nextTouch.current===e.pointerId)forward()}} onClick={e=>{if(nextTouch.current===null||!e.detail)forward();nextTouch.current=null}}>{!i?'Open gates':i===1&&!revealed?'Reveal dates':i===10?'Go back to entrance':i===1?'Open letter':'Continue'} ↓</button><Music/></div></footer><div className="progress" ref={progress}/>
 {cover&&<section className={opening?"opening":""}>{badge}<div className="mantra" lang="sa">॥ श्री गणेशाय नमः ॥</div><h1>Riya &amp; Rishab</h1><small>#RISHtagotRIYAL</small><button className="enter" onClick={()=>enter(true)}>{requested&&!ready&&!lite?"Opening the garden…":"Enter the Celebrations"}</button><button className="direct" onClick={()=>{setLite(true);enter(true);intro(false);modal('Itinerary')}}>View Invitation Directly</button></section>}
 <dialog ref={dialog} aria-label={panel} className={panel==='Portrait'?'photoDialog':panel==='Attire'?'fashion':panel==='RSVP'?'rsvp':''} onClick={e=>{if(panel==='Portrait'&&e.target===e.currentTarget)close()}} onCancel={close}>
 <button className="close" aria-label="Close" onClick={close}>×</button>
 {panel==='Portrait'?<><img className="portraitFull" src="couple.jpeg" alt="Riya and Rishab walking together"/><button className="photoContinue" onClick={forward}>Continue ↓</button></>:panel==='Menu'?<><h2>Explore</h2>{buttons.map(b=><button className="row" key={b} onClick={()=>modal(b)}>{b}</button>)}<button className="row" onClick={()=>{setLite(!lite);close()}}>{lite?'Enable motion':'Reduce motion'}</button></>:panel==='Attire'?<Look i={selected}/>:panel==='RSVP'?<Reply/>:panel==='Itinerary'?<><h2>Our celebrations</h2>{events.map(j=><div key={j} className="entry"><button onClick={()=>go(j)}>{names[j]} ↗</button><p>{titles[j]} · {date(j)} {times[j]}</p>{code[j]}</div>)}<button onClick={()=>modal('Venue')}>Venue</button><button onClick={()=>modal('RSVP')}>RSVP</button></>:panel==='Venue'?<><h2>{venue}</h2><img src="photo30.webp" alt="The resort lawn"/><p>Kolaghat, West Bengal</p><a href={link} target="_blank" rel="noreferrer">Get directions ↗</a></>:panel==='Event'?<><h2>{titles[selected]}</h2><p>{names[selected]} · {date(selected)}<br/>{times[selected]||'Time to be confirmed'}</p><small>Dress code</small><p>{code[selected]}</p><button onClick={()=>modal('Attire',selected)}>View outfits</button></>:panel==='Guest information'?<><h2>For our guests</h2><p>Join us at {venue}, Kolaghat, on 17 and 18 January 2027. See Events for ceremony times.</p><p>Please include your family size and select each celebration you’ll join when you RSVP.</p><button onClick={()=>modal('RSVP')}>RSVP</button></>:null}
 </dialog></main>
}
history.scrollRestoration='manual';scrollTo(0,0)
createRoot(document.getElementById('root')!).render(<App/>)







function Typed({value,delay=0,letters=Array.from(value)}:{value:string,delay?:number,letters?:string[]}){
 return <span aria-label={value} className="typed">{letters.map((c,k)=><span aria-hidden key={k} style={{animationDelay:delay+k*12+'ms'}}>{c}</span>)}</span>
}
function Letter(){
 const lines=['॥ श्री गणेशाय नमः ॥','We invite you to join us in celebrating the wedding of','Riya','Granddaughter of','Savitri Devi & Late Lakhi Prasad Agrawal','Daughter of','Priti & Satyanarayan Agrawal','and','Rishab','Grandson of','Late Naulakhi Devi & Late Dayachand Agarwal','Son of','Nirmala Devi & Pawan Kumar Agarwal']
 let delay=190
 return <div className="invitation">{lines.map((value,i)=>{
   const letters=i===0?['॥',' ','श्री',' ','ग','णे','शा','य',' ','न','मः',' ','॥']:Array.from(value)
   const start=delay
   delay+=letters.length*8+32
   return <div key={value} className={[2,8].includes(i)?'script':[3,5,9,11].includes(i)?'relation':''} lang={i===0?'sa':undefined}>
     {i===0&&<img className="invitationGanesh" src="ganesh-line.svg" alt="Shri Ganesh"/>}
     <span className="letterLine" style={{animationDelay:start+"ms",animationDuration:letters.length*8+"ms",animationTimingFunction:"steps("+letters.length+",end)"}}>{value}</span>
   </div>
 })}</div>
}
function Delivery({open}:{open:()=>void}){
 const layer=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{
   const card=document.querySelector('.scratch')
   if(!card||!layer.current)return
   const element=layer.current
   const position=()=>{if(card.isConnected)element.style.top=Math.ceil(card.getBoundingClientRect().bottom+10)+'px'}
   position()
   const observer=new ResizeObserver(position)
   observer.observe(card)
   window.addEventListener('resize',position)
   return ()=>{observer.disconnect();window.removeEventListener('resize',position)}
 },[])
 return <div className="delivery" ref={layer}>{Array.from({length:46},(_,k)=><i key={k} style={{left:k*37%100+'%',animationDelay:k*.076+'s'}}/>)}{[1,2,3,4].map(k=><img key={k} src="dove.webp" alt="" style={{top:36+k%3*7+'%',animationDelay:k*.24+'s'}}/>)}<div className="carrier"><img className="leadPigeon" src="dove.webp" alt=""/><div className="fallingLetter"><b><button aria-label="Open the invitation letter" onClick={open}/></b></div></div></div>
}
function Garden(){
 useEffect(()=>{
 function chime(){
 const ctx=audio
 if(!ctx||document.hidden||m.paused||Math.abs(m.p-6)>.2)return
 ;[834,1674,2258,3480].forEach((f,i)=>{
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.frequency.value=f;g.gain.setValueAtTime(.045/(1+i),t);g.gain.exponentialRampToValueAtTime(.0001,t+2)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+2.1)
 })
 }
 const id=setInterval(chime,2400);return ()=>clearInterval(id)
 },[])
 return null
}






