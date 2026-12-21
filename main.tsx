import '@fontsource/noto-serif-devanagari/devanagari-600.css'
import {Scratch} from './Scratch'
import {useCallback,useLayoutEffect,useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion as m,views,sync,unit} from './motion'
const groomSide=document.documentElement.dataset.side==='groom'
const bride={name:'Riya',family:'Agrawal',parents:'Priti & Satyanarayan Agrawal',grandparents:'Savitri Devi & Late Lakhi Prasad Agrawal',child:'Daughter of',grandchild:'Granddaughter of'}
const groom={name:'Rishab',family:'Agarwal',parents:'Nirmala Devi & Pawan Kumar Agarwal',grandparents:'Late Naulakhi Devi & Late Dayachand Agarwal',child:'Son of',grandchild:'Grandson of'}
const [first,second]=groomSide?[groom,bride]:[bride,groom]
const couple=first.name+' & '+second.name
const spokenCouple=first.name+' and '+second.name
const contacts=groomSide
 ? [{name:'Pawan Agarwal',number:'919304106385',display:'+91 93041 06385'}]
 : [{name:'SN Agrawal',number:'919831012502',display:'+91 98310 12502'},
    {name:'Pankaj Tibrewal',number:'919903332121',display:'+91 99033 32121'}]
const logo=groomSide?'groom-crest.webp':'crest.webp'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/great-vibes/latin-400.css'
import './style.css'
const names=['Welcome','Invitation','Carnival','Sangeet and Tilak','Haldi','Wedding','Reception']
const titles=[couple,'You’re invited','Jalsa Under the Sun','Lights, Camera, Dance!','Rang Rasiya','The Beginning of Forever',couple]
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

const options=['Carnival — 17 January 2027','Sangeet — 17 January 2027','Haldi — 18 January 2027','Wedding — 18 January 2027','All of the above']
function Reply(){
 const [chosen,check]=useState<number[]>([])
 const [status,setStatus]=useState<'ready'|'sending'|'done'|'error'>('ready')
 if(status==='done')return <div className="reply" role="status"><h2>Thank you!</h2><p>Your RSVP has been recorded.</p></div>
 return <form className="reply" onSubmit={async e=>{
   e.preventDefault()
   if(status==='sending')return
   const entries=Array.from(new FormData(e.currentTarget).entries())
   setStatus('sending')
   try{
     const response=await fetch('/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entries)})
     const confirmed=response.ok && (await response.json()).confirmed===true
     setStatus(confirmed?'done':'error')
   }catch{setStatus('error')}
 }}>
 <h2>RSVP</h2><p>We’d love to celebrate with you!<br/>Please let us know which events you’ll join.</p>
 <div className="rule">◆</div>
 <fieldset><legend>Guest information</legend>
 <label>Your name *<input name="entry.1593201429" autoComplete="name" required pattern=".*\S.*" /></label>
 <label>Phone number *<input required pattern=".*\S.*" name="entry.1840693560" type="tel" autoComplete="tel"/></label>
 <label>Number of family members attending (including yourself) *<input required name="entry.1453319428" inputMode="numeric" pattern="[0-9]+" title="Enter a whole number, or 0 if nobody will attend."/></label>
 </fieldset>
 <fieldset><legend>Which events will you attend? *</legend>
 <p>Select at least one event.</p>
 {options.map((title,j)=><label key={j} className="choice"><input type="checkbox" required={j===0 && chosen.length===0} name="entry.1125689193" value={title} checked={chosen.includes(j)} onChange={e=>check(e.target.checked?(j===4?[4]:[...chosen.filter(k=>k!==4),j]):chosen.filter(k=>k!==j))}/>{j===4?title:names[j+2]+" — "+date(j+2)}</label>)}
 </fieldset>
 <button type="submit" disabled={status==='sending'}>{status==='sending'?'Sending RSVP...':'Submit RSVP'}</button>
 {status==='error'&&<p role="alert">We couldn't confirm your RSVP. Please contact Pawan Agarwal at +91 93041 06385.</p>}
 </form>
}
const times=['','','11:30 a.m. onwards','5 p.m. onwards','9:30 a.m. onwards','5:00 p.m. onwards']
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
 const [flat,setFlat]=useState(false)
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
 function travel(j:number){m.dragging=false;if(i===8&&j>3)copy.current.classList.add("leavingCouple");if(m.auto&&m.goal===j)return;close();intro(false);m.goal=j;m.auto=true;m.wake()}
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
 const a=cardStop&&m.p>=2&&m.p<=3?1:edge*edge*(3-2*edge)
 const label=m.p<1?'Through the gates':''
 const here=j===7?'Invitation':j===8?'Meet the Couple':j===6?'Reception':j===9?'Blessings':j===10?'RSVP':events.includes(j)?'0'+(j-1)+' / 04 · '+names[j]:['Entrance','Save the dates'][j]||'#RISHtagotRIYAL'
 if(previous!==here){footer.textContent=here;previous=here}
 if(routeName.textContent!==label)routeName.textContent=label
 routeName.style.opacity=String(direct?0:Math.min(1,Math.max(0,(distance-.30)*10)))
 const openAmount=Math.max(0,Math.min(1,(m.p-1.5)*2))
 const lift=Math.max(0,Math.min(1,(m.p-1.08)/.62))
 const sheet=openAmount*openAmount*(3-2*openAmount)
 const root=copy.current.parentElement!
 const stageOpacity=Math.min(1,Math.max(0,(m.p-4)/.22),Math.max(0,(5.65-m.p)/.35))
 root.style.setProperty('--sleeve-alpha',String(stageOpacity))
 root.style.setProperty('--set-visibility',stageOpacity>0?'visible':'hidden')
 if(m.p<=3.5){
 root.style.setProperty('--sheet',String(sheet))
 root.style.setProperty('--lift',String(lift*lift*(3-2*lift)))
 const turn=Math.max(0,Math.min(1,m.p-2))
 root.style.setProperty('--page',String(turn*turn*(3-2*turn)))
 }
 copy.current.style.opacity=String(a)
 copy.current.style.setProperty("--approach",String((m.p-stop)*(cardStop?0:.075)))
 if(copy.current.inert!==(a<.3))copy.current.inert=a<.3
 progress.current.style.transform='scaleX('+m.p/last+')'
 }
 let dispose:(()=>void)|undefined
 let active=true
 let frameId=0
 if(flat){
   let previousTime=0
   function animate(now:number){
     frameId=0
     if(!active||m.paused||document.hidden){previousTime=0;return}
     if(!m.unlocked)m.goal=Math.min(m.goal,1)
     const dt=previousTime?Math.min((now-previousTime)/1000,.1):1/60
     previousTime=now
     const gap=m.goal-m.p
     m.p=Math.abs(gap)<.001?m.goal:m.p+gap*(1-Math.exp(-6*dt))
     stage.current.style.setProperty('--travel-scale',String(1+(m.p-Math.round(m.p))*.18))
     update(Math.round(m.p))
     if(m.p!==m.goal)m.wake()
     else{previousTime=0;if(m.auto&&!m.dragging){m.auto=false;sync()}}
   }
   m.wake=()=>{if(!frameId&&active&&!m.paused&&!document.hidden)frameId=requestAnimationFrame(animate)}
   document.addEventListener('visibilitychange',m.wake)
   const wake=m.wake
   dispose=()=>{cancelAnimationFrame(frameId);document.removeEventListener('visibilitychange',wake)}
   m.wake()
 }else{
   const fallback=()=>{if(active)setFlat(true)}
   import('./venue').then(({mount})=>{if(active)dispose=mount(stage.current,update,fallback)}).catch(fallback)
 }
 let scrollIdle=0
 function settleScroll(){
   if(m.paused||m.auto)return
   m.goal=Math.round(m.goal);m.auto=true;m.wake()
 }
 function scroll(){
 if(m.paused||m.dragging||m.auto||Math.abs(scrollY-m.written)<.8)return
 m.auto=false;m.written=-1;m.goal=Math.min(last,Math.max(0,scrollY/unit));m.wake()
 window.clearTimeout(scrollIdle)
 scrollIdle=window.setTimeout(settleScroll,180)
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
 m.wake()
 }
 function release(e:PointerEvent){
 if(!gesture||gesture.id!==e.pointerId||(e.type==="lostpointercapture" && e.target!==frame))return
 const g=gesture;gesture=null;m.dragging=false
 if(!g?.moved||m.paused)return
 const travel=m.goal-g.from
 m.goal=Math.max(0,Math.min(last,Math.abs(travel)>.26?(travel>0?Math.floor(g.from+.02)+1:Math.ceil(g.from-.02)-1):Math.round(m.goal)))
 m.auto=true;m.wake()
 }
 addEventListener('pointerdown',begin,{passive:true})
 addEventListener('pointermove',drag,{passive:false})
 addEventListener('pointerup',release)
 addEventListener('pointercancel',release);frame.addEventListener('lostpointercapture',release)
 addEventListener('scroll',scroll,{passive:true})
 return ()=>{active=false;window.clearTimeout(scrollIdle);dispose?.();removeEventListener('wheel',stop);removeEventListener('pointerdown',begin);removeEventListener('pointermove',drag);removeEventListener('pointerup',release);removeEventListener('pointercancel',release);frame.removeEventListener('lostpointercapture',release);m.dragging=false;removeEventListener('scroll',scroll)}
 },[flat])
 const opening=cover&&requested&&ready
 useEffect(()=>{
   if(!opening)return
   const id=window.setTimeout(()=>intro(false),320)
   return ()=>clearTimeout(id)
 },[opening])
 
 const nextTouch=useRef<number|null>(null)
 function forward(){if(i===1&&!revealed)reveal();else if(i===10)entrance();else travel(Math.min(last,sequence.indexOf(i)+1))}
 const buttons=['Itinerary','Venue','Guest information','RSVP']
 const badge=<span className="badge"><img src={logo} alt={spokenCouple}/></span>
 return <main className={'c'+i+(flat?' projected':'')}>
 <div className="stage" ref={stage}>{flat&&<><img className="flat" src={'v'+views[i===7||i===8?1:Math.min(i,6)]+'.webp'}/>{!i&&<div className="flatGate"><img src="gate.webp"/><img src="left.webp"/><img src="right.webp"/></div>}</>}</div>
 {delivered&&(i===1||i===7)&&<Delivery open={()=>travel(2)}/>}
 <div aria-hidden="true" className="sangeetWindow"><div className="sangeetSet">
 <StageLights/><div className="roseCounter"><div className="crystalGlass"/></div>
 <div className="djDesk"><GoldenMusic/>
 <div className="performer"><i/><i/></div>
 <div className="turntables"/>
 <div className="performer wrists"><i/><i/></div>
 <div className="stageVinyl"><RecordDisc id="stage"/>
 <svg className="albumJacket" viewBox="0 0 240 240">
 <defs>
 <linearGradient id="wine" x2="1" y2="1"><stop stopColor="#310813"/><stop offset=".46" stopColor="#77142b"/><stop offset="1" stopColor="#260713"/></linearGradient>
 <linearGradient id="foil"><stop stopColor="#b88445"/><stop offset=".48" stopColor="#fff0bc"/><stop offset="1" stopColor="#bf8f57"/></linearGradient>
 </defs>
 <path fill="url(#wine)" d="M0 0H240V240H0Z"/>
 <path fill="#161217" d="M0 0H240L120 80ZM0 240H240L120 160Z"/>
 <g fill="none" stroke="url(#foil)" strokeWidth="2">
 <path d="M7 7H233V233H7Z M14 14H226V226H14Z M7 7L120 83 233 7M7 233L120 157 233 233"/>
 {Array.from({length:13},(_,n)=><path key={n} d={'M120 84L'+(24+n*16)+' 15 M120 156L'+(24+n*16)+' 225'}/>)}
 <path fill="#1a1116" d="M14 83H38V70H92L120 49 148 70H202V83H226V157H202V170H148L120 191 92 170H38V157H14Z"/>
 </g>
 <g fill="url(#foil)" textAnchor="middle">
 <text x="120" y="91" fontSize="15" letterSpacing="3">R&amp;R RECORDS</text>
 <text x="120" y="132" fontFamily="Bodoni Moda" fontSize="39">SANGEET</text>
 <text x="120" y="155" fontSize="17" letterSpacing="5">✦ NIGHT ✦</text>
 </g></svg></div></div></div></div>
 <div id="route" aria-hidden="true"/><div className="copy" ref={copy} aria-live="polite">
 {i===1&&<Scratch done={revealed} reveal={reveal}/>}
 {(i===1||i===7||i===8)?<div className="station invitationPages" aria-hidden={i===1} inert={i===1}><div className="familyPage" inert={i!==7}><Letter/></div><div className="couplePage" inert={i!==8}><div className="pair"><label>Meet the Couple</label><div className="script">{couple}</div><button className="portraits" aria-label="See the full photograph" onClick={()=>modal('Portrait')}><img src="couple.jpeg" alt={spokenCouple+" walking together"}/></button>{badge}<label>#RISHtagotRIYAL</label></div></div></div>:i===6?<div className="station"><div className="script">Reception</div><em>Join us for an evening of laughter, music and dinner as we celebrate our first moments as husband and wife.</em></div>:i===9?<div className="station"><em>As our families come together, we look forward to celebrating with you.</em><label>With blessings from</label>{first.parents}<br/>{second.parents}<label>With love</label><div className="script">{couple}</div><label>Awaiting your presence</label>The {first.family} &amp; {second.family} Families</div>:i===10?<div className="station contact"><div>R S V P</div><em>For help with timings or travel, please get in touch.</em>{contacts.map(({name,number,display})=><div className="contactRow" key={number}>{name}<br/>{display}<div><a href={"tel:+"+number}>Call</a><a href={"https://wa.me/"+number} target="_blank" rel="noreferrer">WhatsApp</a></div></div>)}<button onClick={()=>modal('RSVP')}>Confirm attendance</button></div>:<>
 
 {i===3&&<div aria-hidden="true" className="starlight">{Array.from({length:82},(_,k)=><i key={k} style={{left:((k*61.8)%100)+'%',top:((k*31+k*k*13)%103)+'%',width:(k%9===0?3:k%3===0?2:1)+'px',animationDelay:-(k%15)*.33+'s',animationDuration:2.4+k%4+'s'}}/>)}</div>}
 {i===4&&<Garden/>}
 {event?<div key={'time'+i} className="eventSchedule">
 <time dateTime={i<4?'2027-01-17':'2027-01-18'}>{i===3?<Typed value={date(i)}/>:date(i)}</time>
 <span>{i===3?<Typed value={times[i]} delay={260}/>:times[i]}</span>
 </div>:<small className="schedule"><Typed value="Welcome to Kolaghat"/></small>}
 <h1 key={i}><Typed value={event?names[i]:venue}/></h1>
 {event&&<p key={"tag"+i}><Typed value={titles[i]}/></p>}
 {event&&<button className="attire" aria-label="Click for Wardrobe" onClick={()=>modal('Attire')}><Hanger/><span>Click for Wardrobe</span></button>}
 {event&&<button className="ticket" onClick={()=>modal('Event')}>{['Carnival ticket','Your Premiere Pass','Open invitation','Wedding invitation'][i-2]} ✧</button>}
 </>}
 </div>
 {i===2&&<div className="petals" aria-hidden="true">{Array.from({length:8},(_,k)=><i key={k} style={{left:(4+k*12)+"%",animationDelay:-k*1.4+"s",animationDuration:7+k%3+"s"}}/>)}</div>}<header><button className="brand" aria-label="Return to entrance" onClick={()=>go(0)}>{badge}</button><button onClick={()=>modal("Itinerary")}>Events</button><button onClick={()=>modal('Venue')}>Venue</button><button onClick={()=>modal('RSVP')}>RSVP</button><button aria-label="Menu" onClick={()=>modal('Menu')}>☰</button></header>
 <footer><button disabled={!i} aria-label="Previous" onClick={()=>travel(Math.max(0,sequence.indexOf(i)-1))}>↑</button><span id="destination"/><div className="journeyActions"><button className="next" onPointerDown={e=>{nextTouch.current=e.pointerType==='touch'?e.pointerId:null}} onPointerCancel={()=>{nextTouch.current=null}} onPointerUp={e=>{if(nextTouch.current===e.pointerId)forward()}} onClick={e=>{if(nextTouch.current===null||!e.detail)forward();nextTouch.current=null}}>{!i?'Open gates':i===1&&!revealed?'Reveal dates':i===10?'Go back to entrance':i===1?'Open letter':'Continue'} ↓</button><Music/></div></footer><div className="progress" ref={progress}/>
 {cover&&<section className={opening?"opening":""}>{badge}<div className="mantra" lang="sa">॥ श्री गणेशाय नमः ॥</div><h1>{couple}</h1><small>#RISHtagotRIYAL</small><button className="enter" onClick={()=>enter(true)}>{requested&&!ready?"Opening the garden…":"Enter the Celebrations"}</button><button className="direct" onClick={()=>{enter(true);intro(false);modal('Itinerary')}}>View Invitation Directly</button></section>}
 <dialog ref={dialog} aria-label={panel} className={panel==='Event'&&selected===4?'vrindavan':panel==='Event'&&selected===2?'fairDialog':panel==='Event'&&selected===3?'vinyl':panel==='Event'&&selected===5?'weddingScroll':panel==='Portrait'?'photoDialog':panel==='Attire'?'fashion':panel==='RSVP'?'rsvp':''} onClick={e=>{if(panel==='Portrait'&&e.target===e.currentTarget)close()}} onCancel={close}>
 <button className="close" aria-label="Close" onClick={close}>×</button>
 {panel==='Portrait'?<><img className="portraitFull" src="couple.jpeg" alt={spokenCouple+" walking together"}/><button className="photoContinue" onClick={forward}>Continue ↓</button></>:panel==='Menu'?<><h2>Explore</h2>{buttons.map(b=><button className="row" key={b} onClick={()=>modal(b)}>{b}</button>)}</>:panel==='Attire'?<Look i={selected}/>:panel==='RSVP'?<Reply/>:panel==='Itinerary'?<><h2>Our celebrations</h2>{events.map(j=><div key={j} className="entry"><button onClick={()=>go(j)}>{names[j]} ↗</button><p>{titles[j]} · {date(j)} {times[j]}</p>{code[j]}</div>)}<button onClick={()=>modal('Venue')}>Venue</button><button onClick={()=>modal('RSVP')}>RSVP</button></>:panel==='Venue'?<><h2>{venue}</h2><img src="photo30.webp" alt="The resort lawn"/><p>Kolaghat, West Bengal</p><a href={link} target="_blank" rel="noreferrer">Get directions ↗</a></>:panel==='Event'&&selected===4?<HaldiTemple/>:panel==='Event'&&selected===2?<FairPass/>:panel==='Event'&&selected===3?<GoldenRecord/>:panel==='Event'&&selected===5?<WeddingScroll/>:panel==='Event'?<><h2>{titles[selected]}</h2><p>{names[selected]} · {date(selected)}<br/>{times[selected]||'Time to be confirmed'}</p><small>Dress code</small><p>{code[selected]}</p></>:panel==='Guest information'?<><h2>For our guests</h2><p>Join us at {venue}, Kolaghat, on 17 and 18 January 2027. See Events for ceremony times.</p><p>Please include your family size and select each celebration you’ll join when you RSVP.</p><button onClick={()=>modal('RSVP')}>RSVP</button></>:null}
 </dialog></main>
}
history.scrollRestoration='manual';scrollTo(0,0)
createRoot(document.getElementById('root')!).render(<App/>)







function Typed({value,delay=0,letters=Array.from(value)}:{value:string,delay?:number,letters?:string[]}){
 return <span aria-label={value} className="typed">{letters.map((c,k)=><span aria-hidden key={k} style={{animationDelay:delay+k*12+'ms'}}>{c}</span>)}</span>
}
function Letter(){
 const lines=['॥ श्री गणेशाय नमः ॥','We invite you to join us in celebrating the wedding of',first.name,first.grandchild,first.grandparents,first.child,first.parents,'and',second.name,second.grandchild,second.grandparents,second.child,second.parents]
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







function WeddingScroll(){
 const [opened,unseal]=useState(false)
 return <div className={'unrolling '+(opened?'unsealed':'sealed')}>
  <div className="weddingPaper"><small>Wedding invitation</small><h2>{couple}</h2><em>{titles[5]}</em><p>{date(5)}<br/>{times[5]}</p><p>{venue}<br/>Kolaghat, West Bengal</p><small>Dress code</small><p>{code[5]}</p></div><i className="roller topRoll"/><i className="roller bottomRoll"/>
  <button className="sealedRoll" aria-label="Tap to unroll the wedding invitation" disabled={opened} aria-hidden={opened} onClick={()=>unseal(true)}>
   <span className="parchmentRoll"><span className="silkBand"/><span className="waxSeal">R&amp;R</span></span>
   <span className="sealHint">Tap to unroll</span>
  </button>
 </div>
}

function RecordDisc({id}:{id:string}){
 return <div className="platter"><svg viewBox="0 0 400 400" role="img" aria-label={"R&R Records presents "+spokenCouple+", Sangeet Night and Tilak. Special Wedding Edition."}>
 <defs>
 <path id={id+"topArc"} d="M 88 200 A112 112 0 0 1 312 200"/>
 <path id={id+"lowerArc"} d="M 78 200 A122 122 0 0 0 322 200"/>
 <filter id={id+"grain"}><feTurbulence baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <circle cx="200" cy="200" r="138" fill="#fff0cc" stroke="#683816" strokeWidth="4"/>
 <circle cx="200" cy="200" r="130" stroke="currentColor" fill="none"/>
 <circle cx="200" cy="200" r="127" stroke="currentColor" strokeWidth=".7" fill="none"/>
 <g textAnchor="middle" fill="currentColor">
 <text fontSize="17" letterSpacing="3"><textPath href={"#"+id+"topArc"} startOffset="50%">♫  R&amp;R RECORDS  ♫</textPath></text>
 <text y="148" x="200" fontFamily="Fraunces" fontSize="31" letterSpacing=".6">SANGEET</text>
 <text y="180" x="200" fontFamily="Fraunces" fontSize="31" letterSpacing="1">NIGHT</text>
 <path d="M88 190h68m88 0h68M88 213h68m88 0h68" stroke="currentColor"/>
 <text x="122" y="208" fontSize="16">SIDE A</text>
 <text x="278" y="208" fontSize="15">33⅓ RPM</text>
 <circle cx="200" cy="200" r="8" fill="#291407" stroke="#c68f39" strokeWidth="3"/>
 <text x="200" y="246" fontFamily="Bodoni Moda" fontSize="28">{couple}</text>
 <text x="200" y="270" fill="#923b20" fontSize="16" fontFamily="Lobster">Lights, Camera, Dance!</text>
 <text fontSize="14" letterSpacing="2"><textPath href={"#"+id+"lowerArc"} startOffset="50%">★ SPECIAL WEDDING EDITION ★</textPath></text>
 </g>
 <circle cx="200" cy="200" r="135" filter={"url(#"+id+"grain)"} opacity=".18"/>
 </svg></div>
}
function GoldenRecord(){
 useLayoutEffect(()=>{
 const source=document.querySelector('.stageVinyl .platter')
 const disc=document.querySelector('.vinyl .platter')
 if(!source||!disc)return
 // Measure the handoff in viewport coordinates, after the disc clears the sleeve.
 const slide=source.animate([{transform:'translateY(0)'},{transform:'translateY(-73%)'}],{duration:800,delay:220,easing:'cubic-bezier(.55,0,.25,1)',fill:'both'})
 slide.finish()
 const from=source.getBoundingClientRect(),to=disc.getBoundingClientRect()
 slide.currentTime=0
 slide.play()
 const dx=from.left+from.width/2-to.left-to.width/2
 const dy=from.top+from.height/2-to.top-to.height/2
 const handoff=source.animate([{opacity:0},{opacity:0}],{duration:1,delay:1020,fill:'forwards'})
 const flight=disc.animate([
 {transform:'translate('+dx+'px,'+dy+'px) scale('+source.clientWidth/to.width+') rotate(4deg) rotateY(-14deg) rotateX(-12deg)',visibility:'visible'},
 {transform:'translate(0,0) scale(1) rotate(360deg) rotateY(0deg) rotateX(0deg)',visibility:'visible'}
 ],{delay:1020,duration:1810,easing:'cubic-bezier(.23,.05,.14,1)',fill:'forwards'})
 return ()=>{slide.cancel();handoff.cancel();flight.cancel()}
 },[])

 return <div className="album">
 <RecordDisc id="pass"/>
 <div className="liner">
 <div><Typed value="✦　SANGEET AND TILAK　✦" delay={2850}/></div>
 <strong><Typed value={date(3)+" · "+times[3]} delay={3130}/></strong>
 <div><Typed value={venue+" · Kolaghat"} delay={3620}/></div>
 <div className="recordDress"><span><Typed value="DRESS CODE" delay={4020}/></span><Typed value={code[3]} delay={4160}/></div>
 </div></div>
}

function FairPass(){
 const k=2
 const holes=(n:number)=>Array.from({length:n},(_,j)=>j)
 return <div className="fairPass">
 <div className="fairMachine" aria-hidden="true"><b>✦　R &amp; R　·　TICKET OFFICE　✦</b></div>
 <div className="fairFeed">
 <svg viewBox="0 0 900 300" role="img" aria-label={names[k]+', '+titles[k]+', '+date(k)+', '+times[k]+'. Dress code: '+code[k]}>
 <defs>
 <mask id="cutPaper">
 <rect width="900" height="300" fill="white"/>
 {[0,900,700].map(x=><g key={x}>{[0,300].map(y=><circle key={y} cx={x} cy={y} r="22"/>)}{holes(17).map(j=><circle key={j} cx={x} cy={30+15*j} r={x===700?3:4}/>)}</g>)}
 {holes(55).map(j=><circle key={j} cx={24+j*16} cy="0" r="3"/>)}
 </mask>
 <pattern id="awning" width="26" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
 <path fill="#992820" d="M0 0h13v30H0z"/>
 </pattern>
 <pattern id="rosette" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0" fill="#a56a19"/></pattern>
 <filter id="press"><feTurbulence baseFrequency=".53" numOctaves="3" stitchTiles="stitch"/></filter>
 <radialGradient id="stock"><stop stopColor="#fff2ce"/><stop offset=".83" stopColor="#f7e2b4"/><stop offset="1" stopColor="#dab47a"/></radialGradient>
 <path id="jalsa" d="M95 94 Q350 28 605 94"/>
 <g id="fan"><path d="M0 0h100l-26 11 7 12-27-6 7 15-24-8 5 17-19-9 8 28-17-13L0 83Z" fill="#992820"/><path d="M3 3L68 9 28 13 44 24 13 18 16 37Z" fill="#dda22c"/><circle cx="11" cy="10" r="6" fill="#fcf1ce"/></g>
 </defs>
 <g mask="url(#cutPaper)" textAnchor="middle" fill="#193e32">
 <rect width="900" height="300" fill="url(#stock)"/>
 <rect width="900" height="300" fill="url(#awning)" opacity=".63"/>
 <rect x="16" y="15" width="668" height="270" fill="url(#stock)" stroke="#193e32" strokeWidth="5"/>
 <rect x="24" y="23" width="652" height="254" fill="none" stroke="#992820" strokeWidth="2"/>
 <use href="#fan" x="24" y="23"/><use href="#fan" transform="translate(676 23) scale(-1 1)"/>
 <use href="#fan" transform="translate(24 277) scale(1 -1)"/><use href="#fan" transform="translate(676 277) scale(-1)"/>
 <text fontSize="33" letterSpacing="2"><textPath href="#jalsa" startOffset="50%">✦　{titles[k].toUpperCase()}　✦</textPath></text>
 <g fontFamily="Rye" fontSize="90" letterSpacing="2">
 <text x="353" y="158" fill="#d59925">{names[k].toUpperCase()}</text>
 <text x="350" y="154" fill="#93211f">{names[k].toUpperCase()}</text>
 </g>
 <path d="M65 164H635M97 219H603" stroke="#99601f" strokeWidth="2"/>
 <text x="350" y="204" fontSize="36">{date(k)} · {times[k]}</text>
 <text x="350" y="257" fontSize="33" fill="#852620">{code[k]}</text>
 <rect x="694" width="12" height="300" fill="#edd19a"/>
 <rect x="715" y="15" width="169" height="270" fill="#e3ae40" stroke="#193e32" strokeWidth="5"/>
 <rect x="720" y="20" width="159" height="260" fill="url(#rosette)" opacity=".42"/>
 <text x="800" y="58" fontSize="25" letterSpacing="2">★ R &amp; R ★</text>
 <g transform="rotate(-10 800 144)" fill="#922923">
 <circle cx="800" cy="144" r="71" fill="#fae7b9" stroke="currentColor" strokeWidth="4"/>
 <circle cx="800" cy="144" r="64" fill="none" stroke="#922923" strokeDasharray="4 3" strokeWidth="3"/>
 <text x="800" y="126" fontSize="24">JAN</text><text x="800" y="171" fontFamily="Rye" fontSize="53">17</text><text x="800" y="196" fontSize="22">2027</text></g>
 <text x="800" y="258" fontSize="27" letterSpacing="2">Nº 170127</text>
 <rect width="900" height="300" filter="url(#press)" opacity=".26" style={{mixBlendMode:'multiply'}}/>
 </g></svg></div></div>
}

function HaldiTemple(){
 const [open,reveal]=useState(false)
 return <div className={'mandir'+(open?' revealed':'')}>
 <div className="haldiWords" aria-hidden={!open} aria-live="polite">
 <div>{names[4]}</div><em>{titles[4]}</em>
 <span>— ✥ —</span>
 <div>{date(4)}</div><div>{times[4]}</div>
 <small>Dress code</small><div>{code[4]}</div>
 </div>
 <div className="templeLeaves" aria-hidden="true"><i/><i/></div>
 {['Dahi','Tel','Mehendi','Haldi'].map((label,j)=><div className={'offering dish'+j} key={label} role="img" aria-label={label}/>)}
 <button className="templeDoor" aria-expanded={open} disabled={open} onClick={()=>reveal(true)}><span>Tap to open</span></button>
 </div>
}
function StageLights(){
 return <>
 <svg className="festoon" viewBox="0 0 400 100" preserveAspectRatio="none">
 {['M-10 62Q90 75 157 -10 M243 -10Q310 75 410 62','M-10 100Q80 98 141 -10 M259 -10Q320 98 410 100'].map(d=><g key={d} fill="none" strokeLinecap="round"><path d={d} stroke="#ac7130" strokeWidth=".6"/><path d={d} stroke="#ffd98a" strokeWidth="2.4" strokeDasharray=".1 9"/></g>)}
 </svg>
 {['left','right'].map(side=><div key={side} className={'crystalWing '+side}><i/><b/><span/></div>)}
 </>
}
function GoldenMusic(){
 return <svg className="goldMelody" viewBox="0 0 600 160" preserveAspectRatio="none" fill="none">
 <defs><linearGradient id="musicInk"><stop stopColor="#ffac37" stopOpacity="0"/><stop offset=".25" stopColor="#ffd884"/><stop offset=".8" stopColor="#f7a62f"/><stop offset="1" stopColor="#ffdf8a"/></linearGradient>
 <path id="phrase" d="M598 154 C521 162 537 9 420 41 S276 131 173 71 Q80 15 0 96" pathLength="100"/></defs>
 <g stroke="url(#musicInk)"><use href="#phrase" strokeWidth="12" opacity=".12"/>
 {[-5,0,5].map(n=><use key={n} href="#phrase" y={n} strokeWidth="1.6" opacity=".7"/>)}
 <use href="#phrase" strokeWidth="4" strokeLinecap="round" strokeDasharray=".1 2.4" className="melodyGlint"/></g>
 {['♪','♫','♬','♪','♫'].map((note,n)=><text key={n} fill="#ffdf8f" fontFamily="Georgia,serif" fontSize="41" style={{animationDelay:-n*1.8+'s'}}>{note}</text>)}
 </svg>
}
