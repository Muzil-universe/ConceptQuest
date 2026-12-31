import React,{useEffect as effect,useState as state} from 'react'
import {createRoot} from 'react-dom/client'
import {Gamepad2,ArrowRight,ArrowUpRight,House,Layers,LayoutDashboard,Swords,BookOpen,GraduationCap,ChartNoAxesCombined,Trophy,Settings,Play,Pause,ChevronLeft,ChevronRight,RotateCcw,BrainCircuit,Zap,Search,LockKeyhole,Star,Flag,UserRound,Shield,TreePalm,Apple,Droplets,Mountain,MapPin,Bot,Volume2,VolumeX,Maximize,Truck,Lightbulb,Medal,Compass,Menu,X} from 'lucide-react'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-600.css'
import {games,subjects,plans,qs,slug} from './data'
import './style.css'
const path=location.pathname,k0=games.findIndex((_,i)=>slug(i)==path),param=new URLSearchParams(location.search)
const colors=['#a388ff','#ff7584','#49deb9','#ffc370','#ff895d','#cb93ff','#59e3cf','#f5c052']
const range=n=>Array.from({length:n},(_,i)=>i)
const random=()=>1+Math.floor(Math.random()*999999)
const username=localStorage.cqName||'Guest'
async function api(action,data){
 const r=await fetch(action=='profile'?'/profile':'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const out=await r.json()
 if(!r.ok)throw Error(JSON.stringify(out.detail))
 return out
}
function Art({i}){return <div className="art" style={{backgroundPosition:(i%2?'100%':'0%')+' '+Math.floor(i/2)*100/3+'%'}}/>}
function Stats({data}){return <div className="stats">{Object.entries(data).map(([a,b]:any)=><div key={a}><small>{a}</small><strong>{b}</strong></div>)}</div>}
function Table({rows}){
 if(!rows.length)return null
 return <div className="scroll"><table><thead><tr>{Object.keys(rows[0]).map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{Object.values(r).map((v:any,j)=><td key={j}>{typeof v=='number'?+v.toFixed(4):v}</td>)}</tr>)}</tbody></table></div>
}
function Lesson({i}){
 return <details className="box"><summary>{games[i][0]} · {games[i][1]}</summary>{games[i].slice(3).map((x,j)=><div key={j}><h4>{['How to play','Concept','Rule','Example','Pseudocode','Costs & limits'][j]}</h4>{j==2||j==4?<code>{x}</code>:<p>{x}</p>}</div>)}<a className="btn" href={slug(i)}>Play challenge <Play/></a></details>
}
function Cards({ids,events}){return <div className="cards">{ids.map(i=><a className="card" key={i} href={slug(i)} style={{'--accent':colors[i]} as any}><Art i={i}/><div className="pad"><small>{games[i][1]}</small><h3>{games[i][0]} <ArrowUpRight/></h3><p>{games[i][2]}</p><div className="row"><span>{events.some(e=>e.k==i&&e.win&&e.key.startsWith('game'))?'Cleared ✓':i==2||i==5?'Beginner':i==4||i==7?'Advanced':'Intermediate'}</span><span className="xp"><Zap/>50 XP</span></div></div></a>)}</div>}
function Arena({fixed=null,initial=null}:any){
 const [k,K]=state(fixed??0),[seed,S]=state(initial?.seed||1),[num,N]=state(1),[rows,R]=state([]),[busy,B]=state(false),[msg,M]=state('')
 async function run(){
 B(true);R([])
 try{
 let results=[]
 for(let i=0;i<num;i++){
 M('Running '+(i+1)+' / '+num)
 const o=await api('compare',{k,seed:seed+i,s:initial||{}})
 results.push(o)
 }
 R(Object.keys(results[0]).map(method=>{const row:any={method};for(const key of Object.keys(results[0][method]))row[key]=results.reduce((a,x)=>a+x[method][key],0)/num;return row}))
 M((num>1?'Mean over '+num+' seeds. ':'')+['Lower cost is better. −1 means unreachable.','Against greedy. Win and draw are fractions. Time includes both sides.','Fewer backtracks may cost extra checks.','Correct is identification rate. Time covers the final inference.','Compare success and reward across slips.','Both directions should agree on proof.','Compare survival and resources.','Exact gives the minimum cost. −1 means disconnected.'][k])
 }catch(e){M(String(e))}finally{B(false)}
 }
 return <div className="box"><h3><Swords/> Algorithm arena</h3><div className="tools">{!initial&&<><select disabled={busy} value={k} onChange={e=>{K(+e.target.value);R([]);M('')}}>{games.map((g,i)=><option key={i} value={i}>{g[0]}</option>)}</select>Seed <input type="number" value={seed} onChange={e=>S(+e.target.value)}/><select value={num} onChange={e=>N(+e.target.value)}>{[1,10,25,50,100].map(x=><option key={x} value={x}>{x} trials</option>)}</select></>}<button disabled={busy} onClick={run}>Compare strategies</button></div><p>{msg}</p><Table rows={rows}/>{!!rows.length&&<><small>Computation · ms</small>{rows.map(r=><div key={r.method}>{r.method}<progress value={r.ms} max={Math.max(.001,...rows.map(x=>x.ms))}/></div>)}<a className="btn" download="comparison.json" href={'data:application/json,'+encodeURIComponent(JSON.stringify({seed,num,k,initial,rows},null,2))}>Export JSON</a></>}</div>
}
const nav=[['/','Home',House],['/dashboard','Dashboard',LayoutDashboard],['/categories','Subjects',Layers],['/ai','AI games',Gamepad2],['/arena','Battle arena',Swords],['/learn','Learning center',BookOpen],['/progress','My progress',ChartNoAxesCombined],['/achievements','Achievements',Medal],['/leaderboard','Leaderboard',Trophy],['/teacher','Teacher mode',GraduationCap],['/benchmarks','Benchmarks',Compass],['/settings','Settings',Settings]]
function Hero(){
 const [trace,T]=state([]),[i,I]=state(0)
 effect(()=>{api('new',{k:0,level:0}).then(({s})=>api('solve',{k:0,s,m:'A*'}).then(o=>T(o.path)));const timer=setInterval(()=>I(i=>i+1),240);return()=>clearInterval(timer)},[])
 return <section className="hero"><Art i={0}/><div className="intro"><small><span className="dot"/> AI LEARNING ARCADE</small><h1>Stop memorizing.<br/><em>Start playing.</em></h1><p>Learn how AI makes decisions. Play a challenge, inspect each move and test your strategy.</p><div className="tools"><a className="btn primary" href="/ai/maze-escape"><Play/> Play Maze Escape</a><a className="btn" href="/categories">Subjects <ArrowRight/></a></div></div><div className="mini" title="A* route on the beginner board">{range(49).map(x=><b key={x} className={trace.slice(0,1+i%(trace.length+3)).includes(x)?'lit':''}/>)}</div></section>
}
function Quiz({record}){
 const [topic,K]=state(0),[num,N]=state(5),[answers,A]=state([]),[items,Q]=state([])
 return <section className="box"><h3>Exam mode</h3><div className="tools"><select onChange={e=>K(+e.target.value)}>{games.map((g,i)=><option value={i} key={i}>{g[1]}</option>)}<option value="8">Mixed</option></select><select onChange={e=>N(+e.target.value)}>{[1,3,5,10,40].map(n=><option key={n}>{n}</option>)}</select><button onClick={()=>{Q(qs.flatMap((a,k)=>a.map((q,j)=>({k,j,t:q.split('|'),swap:Math.random()<.5}))).filter(x=>topic==8||x.k==topic).sort(()=>Math.random()-.5).slice(0,num));A([])}}>Start quiz</button></div>{items.slice(0,answers.length+1).map(({t,k,j,swap},i)=><div key={i}><h4>{i+1}. {t[0]}</h4>{(swap?[2,1]:[1,2]).map(x=><button key={x} disabled={answers.length>i} onClick={()=>{A([...answers,x]);record(k,'quiz-'+k+'-'+j,x==1,false,0)}}>{t[x]}</button>)}{answers[i]&&<p>{answers[i]==1?'Correct':'Answer · '+t[1]} — {games[k][4]} <a href={slug(k)}>Practice ↗</a></p>}</div>)}{items.length>0&&items.length==answers.length&&<h3>Score {answers.filter(x=>x==1).length} / {items.length}</h3>}</section>
}
function App(){
 const [profile,P]=state({events:[],rank:[]}),[q,Q]=state(param.get('q')||''),[open,O]=state(false),[mute,U]=state(localStorage.sound!='yes'),[filter,F]=state('All'),[name,V]=state(username)
 const {events,rank}=profile
 async function record(k,key,win,assisted,seconds){P(await api('profile',{name:username,k,key,win,assisted,seconds}))}
 effect(()=>{api('profile',{name:username}).then(P);document.onclick=()=>{if(localStorage.sound=='yes'){const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();g.gain.value=.025;o.frequency.value=480;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.06);o.onended=()=>c.close()}}},[])
 const xp=events.filter(x=>x.win).length*50,level=1+Math.floor(xp/250)
 const mastery=games.map((g,k)=>{let p=.25;for(const x of events.filter(x=>x.k==k&&!x.assisted)){let z=x.win?.9*p/(.9*p+.2*(1-p)):.1*p/(.1*p+.8*(1-p));p=z+(1-z)*.1}return Math.round(100*p)})
 const rec=mastery.indexOf(Math.min(...mastery))
 const week=range(7).map(i=>events.filter(e=>e.day==new Date(Date.now()-i*86400000).toISOString().slice(0,10)).length)
 const title=nav.find(x=>x[0]==path)?.[1]
 const done=i=>events.some(e=>e.k==i&&e.win&&e.key.startsWith('game'))
 const list=range(8).filter(i=>games[i].join(' ').toLowerCase().includes(q.toLowerCase())&&(filter=='All'||(filter=='Cleared'?done(i):filter=='New'?!done(i):filter==(i==2||i==5?'Beginner':i==4||i==7?'Advanced':'Intermediate'))))
 return <><aside className={open?'open':''}><a className="logo" href="/"><b>Q</b>Concept<span>Quest</span></a>{nav.map(([url,text,Icon]:any,i)=><React.Fragment key={url}>{[0,5,9].includes(i)&&<small>{i==0?'Discover':i==5?'Learning':'Tools'}</small>}<a href={url} className={path==url||k0>=0&&i==3?'active':''}><Icon/>{text}</a></React.Fragment>)}<div className="sidefoot">Level {level} · {xp} XP<progress max="250" value={xp%250}/></div></aside><main><header><button className="mobile" onClick={()=>O(!open)}>{open?<X/>:<Menu/>}</button><form action="/ai"><Search/><input aria-label="Search games" name="q" placeholder="Search games or concepts" value={q} onChange={e=>Q(e.target.value)}/></form><span className="xp"><Zap/>{xp} XP</span><button aria-label="Toggle sound" onClick={()=>{localStorage.sound=mute?'yes':'no';U(!mute)}}>{mute?<VolumeX/>:<Volume2/>}</button><a href="/settings" className="avatar">{username[0].toUpperCase()}</a></header><article>
 {path=='/'&&<Hero/>}
 {k0>=0?<Game k={k0} record={record}/>:!title?<h2>Page missing · <a href="/">Return home</a></h2>:path!='/'&&<><small>ConceptQuest / {title}</small><h1>{path=='/ai'?'Artificial Intelligence':title}</h1></>}
 {['/','/ai','/teacher'].includes(path)&&<><div className="row"><h2>{path=='/'?'Explore AI games':path=='/teacher'?'Choose a live demonstration':'Game library'} <small>{list.length} games</small></h2><select value={filter} onChange={e=>F(e.target.value)}>{['All','Beginner','Intermediate','Advanced','New','Cleared'].map(x=><option key={x}>{x}</option>)}</select></div>{path=='/teacher'&&<p>Open any challenge and select Projector. Use seed 1 for a repeatable example. Change the seed for a fresh input.</p>}<Cards ids={list} events={events}/>{!list.length&&<a href="/ai">Clear search</a>}</>}
 {path=='/categories'&&subjects.map((s,i)=><details className="box" key={s} open={!i}><summary>{s} · {i?'Coming soon':'8 games'}</summary>{i?<p>{plans[i]}</p>:<a href="/ai" className="btn primary">Open arcade</a>}</details>)}
 {['/dashboard','/progress','/achievements'].includes(path)&&<><h2>Welcome, {username}</h2><Stats data={{XP:xp,level,cleared:range(8).filter(done).length,attempts:events.length,'streak (7d)':week.includes(0)?week.indexOf(0):7}}/><h3>QuestGuide recommends {games[rec][0]}</h3><p>Lowest estimated mastery · {mastery[rec]}%. Practice without hints to update this estimate. New topics start at 25%.</p><Cards ids={[...new Set([rec,...events.slice(-3).reverse().map(x=>x.k)])]} events={events}/><h3>Activity · last seven days</h3><div className="tools">{week.reverse().map((x,i)=><div key={i}>{i==6?'Today':6-i+'d ago'} · {x}<progress value={x} max={Math.max(1,...week)}/></div>)}</div>{games.map((g,i)=><a className="box" key={i} href={slug(i)}><div className="row">{done(i)?<Medal/>:<LockKeyhole/>}{g[1]} · {done(i)?'Badge earned':'Win to unlock'}<strong>{mastery[i]}%</strong></div><progress max="100" value={mastery[i]}/></a>)}<Table rows={events.slice(-10)}/></>}
 {path=='/leaderboard'&&<><p>Local profiles · 50 XP per first successful challenge or quiz item.</p><Table rows={rank}/></>}
 {path=='/learn'&&<><Quiz record={record}/>{games.map((g,i)=><Lesson i={i} key={i}/>)}</>}
 {['/benchmarks','/arena'].includes(path)&&<><p>Compare every strategy on identical seeded inputs. Multiple trials advance the seed by one. Territory plays against greedy, alternating sides.</p><Arena/></>}
 {path=='/about'&&<><h2>From move to model</h2><p>Explore how AI works by predicting moves and replaying decisions. Built for the UMT Introduction to AI CCP.</p><Table rows={games.map(g=>({game:g[0],topic:g[1],rule:g[5]}))}/></>}
 {path=='/settings'&&<div className="box"><h3>Local player</h3><input value={name} maxLength={30} onChange={e=>V(e.target.value)}/><button onClick={()=>{localStorage.cqName=name.trim()||'Guest';location.reload()}}>Switch profile</button><button onClick={async()=>{if(confirm('Erase this profile’s progress?'))P(await api('profile',{name:username,reset:true}))}}>Reset progress</button><p>Profiles are shared on this computer. Use a nickname. A display name is not a password.</p></div>}
 <footer>ConceptQuest · Local arcade <a href="/about">About the project ↗</a></footer></article></main></>
}
