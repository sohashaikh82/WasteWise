import {useState,useMemo} from 'react';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import {motion} from 'framer-motion';
import {Heart,Search,Trash2,Pencil,Flag,Sparkles,Check,X,Send,Recycle,Users,IndianRupee,Scale,Repeat,Package,Upload} from 'lucide-react';
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts';
import {useStore,userOf,ago,impact,CATS,CONDS,TYPES,ICON,EST} from './services/store';
import {findMatches} from './utils/match';

const Card=({children,className=''})=><motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className={`glass rounded-2xl p-4 ${className}`}>{children}</motion.div>;
const Empty=({icon='🌱',title,text,to,cta})=><Card className="py-10 text-center"><div className="text-5xl">{icon}</div><h3 className="mt-2 text-lg font-semibold">{title}</h3><p className="mb-3 text-forest/70">{text}</p>{to&&<Link to={to} className="btn-d">{cta}</Link>}</Card>;
const H=({children,sub})=><div className="mb-4"><h2 className="text-2xl font-bold text-forest">{children}</h2>{sub&&<p className="text-forest/70">{sub}</p>}</div>;
const Tag=({children,c='bg-lime/40'})=><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${c}`}>{children}</span>;
const DemoTag=({x})=>x?.demo?<Tag c="bg-amber-100 text-amber-900">demo</Tag>:null;
const Ring=({v,label,color='#a3e635'})=>{const r=36,c=2*Math.PI*r;return <div className="text-center"><svg width="90" height="90" viewBox="0 0 90 90"><circle cx="45" cy="45" r={r} stroke="#0f3d2e22" strokeWidth="8" fill="none"/><motion.circle cx="45" cy="45" r={r} stroke={color} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={c} initial={{strokeDashoffset:c}} animate={{strokeDashoffset:c*(1-Math.min(v,100)/100)}} transform="rotate(-90 45 45)" transition={{duration:1.2}}/><text x="45" y="50" textAnchor="middle" className="fill-forest text-sm font-bold">{Math.round(v)}%</text></svg><div className="text-xs">{label}</div></div>};
const Stat=({icon:I,label,value})=><Card><I className="text-forest-700"/><div className="mt-1 text-2xl font-bold">{value}</div><div className="text-sm text-forest/70">{label}</div></Card>;
const Thumb=({item,h='h-36'})=>item.images?.[0]?<img src={item.images[0]} alt={item.title} className={`${h} w-full rounded-xl object-cover`}/>:<div className={`${h} grid w-full place-items-center rounded-xl bg-gradient-to-br from-lime/40 to-forest/20 text-5xl`}>{ICON[item.category]}</div>;

function ItemModal({item,onClose}){
  const s=useStore(),o=userOf(s.db,item.ownerId),fav=(s.db.favs[s.me.id]||[]).includes(item.id),[rep,setRep]=useState(false),[why,setWhy]=useState('');
  const req=()=>{const e=s.requestItem(item.id);e?s.toast(e,'err'):(s.toast('Request sent! The owner has been notified.'),onClose())};
  return <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={onClose}><div role="dialog" aria-modal className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-3xl bg-cream p-5" onClick={e=>e.stopPropagation()}>
    <Thumb item={item} h="h-52"/>{item.images.length>1&&<div className="mt-2 flex gap-2">{item.images.slice(1).map((im,i)=><img key={i} src={im} className="h-14 w-14 rounded-lg object-cover" alt=""/>)}</div>}
    <div className="mt-3 flex items-start justify-between"><h3 className="text-xl font-bold">{item.title}</h3><button onClick={onClose} aria-label="Close"><X/></button></div>
    <div className="my-2 flex flex-wrap gap-1"><Tag>{item.type}</Tag><Tag c="bg-forest/10">{item.category}</Tag><Tag c="bg-forest/10">{item.condition}</Tag><DemoTag x={item}/></div>
    <p className="text-sm">{item.desc}</p><p className="mt-2 text-sm">📍 {item.location}</p>
    <p className="text-sm">👤 {o.name} · {o.dept}, Year {o.year} · listed {ago(item.createdAt)}</p>
    {rep?<div className="mt-3 flex gap-2"><input className="inp" placeholder="Why are you reporting this?" value={why} onChange={e=>setWhy(e.target.value)}/><button className="btn-d" onClick={()=>{if(!why.trim())return s.toast('Please add a reason','err');s.report(item.id,why);s.toast('Report sent to admins');setRep(false)}}>Send</button></div>
    :<div className="mt-4 flex flex-wrap gap-2">{item.status==='available'?<button className="btn-p" onClick={req}>Request item</button>:<Tag c="bg-gray-200">{item.status}</Tag>}
      <button className="btn-o" onClick={()=>s.toggleFav(item.id)}><Heart size={16} fill={fav?'#dc2626':'none'}/>{fav?'Saved':'Favourite'}</button>
      <button className="btn-o" onClick={()=>setRep(true)}><Flag size={16}/>Report</button></div>}
  </div></div>;
}
const ItemCard=({item,onOpen})=>{const s=useStore(),o=userOf(s.db,item.ownerId);return <motion.button whileHover={{y:-4}} onClick={()=>onOpen(item)} className="glass rounded-2xl p-3 text-left"><Thumb item={item}/><div className="mt-2 font-semibold">{item.title}</div><div className="text-xs text-forest/70">{o.name} · {item.location}</div><div className="mt-1 flex flex-wrap gap-1"><Tag>{item.type}</Tag><Tag c="bg-forest/10">{item.condition}</Tag><DemoTag x={item}/></div></motion.button>};

export function Stories({n=3}){const s=useStore(),d=impact(s.db).done.slice(0,n);
  if(!d.length)return <Empty icon="📖" title="No stories yet" text="Stories appear after a handover is completed."/>;
  return <div className="grid gap-3 md:grid-cols-3">{d.map(r=>{const it=s.db.items.find(i=>i.id===r.itemId);if(!it)return null;const e=EST[it.category];return <Card key={r.id}><Thumb item={it} h="h-28"/><h4 className="mt-2 font-semibold">{it.title}</h4><p className="text-sm">{userOf(s.db,r.toId).name} <span className="text-lime">➜</span> {userOf(s.db,r.fromId).name}</p><p className="text-xs text-forest/70">Reused. Est. ₹{e.inr} saved, ~{e.kg} kg waste avoided {r.demo&&'(demo)'}</p></Card>})}</div>}

export function HomePage(){const s=useStore(),m=impact(s.db),av=s.db.items.filter(i=>i.status==='available'),[sel,setSel]=useState(null);
  const top=[...s.db.users].filter(u=>u.role==='student').sort((a,b)=>b.points-a.points).slice(0,3);
  return <div className="space-y-6">
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest to-forest-700 p-6 text-white md:p-10"><div className="absolute -right-6 -top-6 text-[160px] opacity-90 md:text-[220px]" aria-hidden>🌍</div>
      <motion.div initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} className="relative max-w-lg"><Tag>🌱 Smart Campus Reuse</Tag><h1 className="mt-3 text-3xl font-bold md:text-5xl">Give Unused Things a <span className="text-lime">Second Life</span></h1><p className="mt-2 text-white/80">Donate, exchange or request books, lab gear and more from fellow students.</p>
      <div className="mt-5 flex flex-wrap gap-3"><Link to="/marketplace" className="btn-p">Browse Marketplace</Link><Link to="/list" className="btn bg-white/15 text-white hover:bg-white/25">List an Item</Link></div></motion.div></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat icon={Package} label="Items listed" value={m.listed}/><Stat icon={Repeat} label="Successful reuses" value={m.reused}/><Stat icon={IndianRupee} label="Est. money saved" value={'₹'+m.inr}/><Stat icon={Users} label="Active students" value={m.students}/></div>
    <section><H sub="Fresh from your campus">Featured items</H>{av.length?<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{av.slice(0,3).map(i=><ItemCard key={i.id} item={i} onOpen={setSel}/>)}</div>:<Empty title="Nothing listed yet" text="Be the first to share something!" to="/list" cta="List an item"/>}</section>
    <div className="grid gap-4 md:grid-cols-2"><Card><h3 className="flex items-center gap-2 font-semibold"><Sparkles className="text-forest-700"/>Smart Match</h3><p className="my-2 text-sm">Tell us what you need and we'll find matching items using keywords, category, year and condition.</p><Link to="/smart-match" className="btn-d">Try Smart Match</Link></Card>
      <Card><h3 className="font-semibold">🏆 Top contributors</h3>{top.map((u,i)=><div key={u.id} className="flex justify-between border-b py-1.5 text-sm"><span>{['🥇','🥈','🥉'][i]} {u.name}</span><b>{u.points} pts</b></div>)}</Card></div>
    <section><H sub="Completed handovers only">Second Life Stories</H><Stories/></section>
    {sel&&<ItemModal item={sel} onClose={()=>setSel(null)}/>}</div>}

export function Marketplace(){const s=useStore(),[sp]=useSearchParams(),[q,setQ]=useState(sp.get('q')||''),[cat,setCat]=useState(''),[cond,setCond]=useState(''),[type,setType]=useState(''),[fo,setFo]=useState(false),[sel,setSel]=useState(null);
  const favs=s.db.favs[s.me.id]||[];
  const list=s.db.items.filter(i=>i.status==='available'&&(!q||(i.title+i.desc).toLowerCase().includes(q.toLowerCase()))&&(!cat||i.category===cat)&&(!cond||i.condition===cond)&&(!type||i.type===type)&&(!fo||favs.includes(i.id))).sort((a,b)=>b.createdAt-a.createdAt);
  return <div><H sub="Newest first">Marketplace</H>
    <div className="mb-4 grid gap-2 md:grid-cols-5"><div className="relative md:col-span-2"><Search size={16} className="absolute left-3 top-3 text-forest/50"/><input className="inp pl-9" placeholder="Search items" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <select className="inp" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All categories</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
      <select className="inp" value={cond} onChange={e=>setCond(e.target.value)}><option value="">Any condition</option>{CONDS.map(c=><option key={c}>{c}</option>)}</select>
      <select className="inp" value={type} onChange={e=>setType(e.target.value)}><option value="">Any type</option>{TYPES.map(c=><option key={c}>{c}</option>)}</select></div>
    <label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={fo} onChange={e=>setFo(e.target.checked)}/>Show favourites only</label>
    {list.length?<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map(i=><ItemCard key={i.id} item={i} onOpen={setSel}/>)}</div>:<Empty icon="🔍" title="No items found" text="Try different filters, or post a need in Smart Match." to="/smart-match" cta="Open Smart Match"/>}
    {sel&&<ItemModal item={sel} onClose={()=>setSel(null)}/>}</div>}

const shrink=f=>new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,480/im.width),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.7))};im.src=r.result};r.readAsDataURL(f)});
export function ListItem(){const s=useStore(),nv=useNavigate(),[sp]=useSearchParams(),eid=sp.get('edit'),ex=s.db.items.find(i=>i.id===eid&&i.ownerId===s.me.id);
  const [f,setF]=useState(ex?{...ex}:{title:'',desc:'',category:CATS[0],condition:'Good',type:'Free',location:'',images:[]}),[err,setErr]=useState({});
  const set=(k,v)=>setF({...f,[k]:v});
  const pick=async e=>{const fs=[...e.target.files].slice(0,4-f.images.length);set('images',[...f.images,...await Promise.all(fs.map(shrink))])};
  const submit=e=>{e.preventDefault();const er={};if(f.title.trim().length<3)er.title='Enter a title (3+ characters)';if(f.desc.trim().length<10)er.desc='Describe the item (10+ characters)';if(!f.location.trim())er.location='Add a pickup location';setErr(er);if(Object.keys(er).length)return;
    ex?s.editItem(ex.id,f):s.addItem(f);s.toast(ex?'Listing updated':'Item published! 🎉');nv('/my-listings')};
  const E=({k})=>err[k]?<p className="text-sm text-red-600">{err[k]}</p>:null;
  return <form onSubmit={submit} className="mx-auto max-w-2xl space-y-3"><H sub="Photos are optional (max 4, resized in-browser)">{ex?'Edit listing':'List an item'}</H>
    <input className="inp" placeholder="Item title" value={f.title} onChange={e=>set('title',e.target.value)}/><E k="title"/>
    <textarea className="inp" rows={3} placeholder="Description (mention year/subject if relevant)" value={f.desc} onChange={e=>set('desc',e.target.value)}/><E k="desc"/>
    <div className="grid gap-2 sm:grid-cols-3"><select className="inp" value={f.category} onChange={e=>set('category',e.target.value)}>{CATS.map(c=><option key={c}>{c}</option>)}</select><select className="inp" value={f.condition} onChange={e=>set('condition',e.target.value)}>{CONDS.map(c=><option key={c}>{c}</option>)}</select><select className="inp" value={f.type} onChange={e=>set('type',e.target.value)}>{TYPES.map(c=><option key={c}>{c}</option>)}</select></div>
    <input className="inp" placeholder="Pickup location (e.g. Library gate)" value={f.location} onChange={e=>set('location',e.target.value)}/><E k="location"/>
    <label className="btn-o cursor-pointer"><Upload size={16}/>Upload images<input type="file" accept="image/*" multiple hidden onChange={pick}/></label>
    <div className="flex gap-2">{f.images.map((im,i)=><div key={i} className="relative"><img src={im} className="h-16 w-16 rounded-lg object-cover" alt=""/><button type="button" aria-label="Remove image" className="absolute -right-1 -top-1 rounded-full bg-red-600 p-0.5 text-white" onClick={()=>set('images',f.images.filter((_,j)=>j!==i))}><X size={12}/></button></div>)}</div>
    <button className="btn-p w-full">{ex?'Save changes':'Publish listing'}</button></form>}

export function MyListings(){const s=useStore(),nv=useNavigate(),l=s.db.items.filter(i=>i.ownerId===s.me.id);
  return <div><H>My Listings</H>{l.length?<div className="space-y-2">{l.map(i=><Card key={i.id} className="flex items-center gap-3"><div className="w-20"><Thumb item={i} h="h-16"/></div><div className="flex-1"><b>{i.title}</b><div className="flex gap-1"><Tag>{i.type}</Tag><Tag c="bg-forest/10">{i.status}</Tag></div></div>
    {i.status==='available'&&<button className="btn-o" aria-label="Edit" onClick={()=>nv('/list?edit='+i.id)}><Pencil size={16}/></button>}
    <button className="btn-o text-red-600" aria-label="Delete" onClick={()=>{if(confirm('Delete this listing and its requests?')){s.deleteItem(i.id);s.toast('Listing deleted')}}}><Trash2 size={16}/></button></Card>)}</div>:<Empty icon="📦" title="You haven't listed anything" text="That old textbook could help someone." to="/list" cta="List an item"/>}</div>}

export function MyRequests(){const s=useStore(),rs=s.db.requests,inc=rs.filter(r=>r.toId===s.me.id),out=rs.filter(r=>r.fromId===s.me.id);const t=r=>s.db.items.find(i=>i.id===r.itemId)?.title||'(removed)';
  const col={pending:'bg-amber-100',accepted:'bg-lime/50',rejected:'bg-red-100',completed:'bg-forest text-white'};
  return <div className="space-y-6"><section><H sub="People who want your items">Incoming requests</H>{inc.length?inc.map(r=><Card key={r.id} className="mb-2 flex flex-wrap items-center gap-2"><div className="flex-1"><b>{t(r)}</b><div className="text-sm">from {userOf(s.db,r.fromId).name} · {ago(r.createdAt)} <Tag c={col[r.status]}>{r.status}</Tag> <DemoTag x={r}/></div></div>
    {r.status==='pending'&&<><button className="btn-d" onClick={()=>{s.decide(r.id,true);s.toast('Accepted. Other requests were declined.')}}><Check size={16}/>Accept</button><button className="btn-o" onClick={()=>{if(confirm('Decline this request?'))s.decide(r.id,false)}}>Reject</button></>}
    {r.status==='accepted'&&<button className="btn-p" onClick={()=>{if(confirm('Confirm the item has been handed over?')){s.complete(r.id);s.toast('Handover complete! Points awarded 🌱')}}}>Mark as handed over</button>}</Card>):<Empty icon="📭" title="No incoming requests" text="Requests for your items will show up here."/>}</section>
    <section><H>My requests</H>{out.length?out.map(r=><Card key={r.id} className="mb-2"><b>{t(r)}</b> <Tag c={col[r.status]}>{r.status}</Tag><div className="text-sm">owner: {userOf(s.db,r.toId).name} · {ago(r.createdAt)}</div></Card>):<Empty icon="🛒" title="No requests yet" text="Find something useful." to="/marketplace" cta="Browse"/>}</section>
    <section><H>Transaction history</H>{[...inc,...out].filter(r=>r.status==='completed').length?[...inc,...out].filter(r=>r.status==='completed').map(r=><p key={r.id} className="border-b py-1 text-sm">✅ {t(r)} — {userOf(s.db,r.toId).name} ➜ {userOf(s.db,r.fromId).name} ({ago(r.completedAt)})</p>):<p className="text-sm text-forest/60">Completed handovers appear here.</p>}</section></div>}

export function Messages(){const s=useStore(),th=s.db.requests.filter(r=>(r.fromId===s.me.id||r.toId===s.me.id)&&['pending','accepted','completed'].includes(r.status)),[sel,setSel]=useState(th[0]?.id),[txt,setTxt]=useState('');
  const r=th.find(x=>x.id===sel),ms=s.db.messages.filter(m=>m.reqId===sel);
  if(!th.length)return <Empty icon="💬" title="No conversations" text="Chats open when you request an item or someone requests yours." to="/marketplace" cta="Browse"/>;
  return <div><H sub="Coordinate pickup with the other student">Messages</H><div className="grid gap-3 md:grid-cols-3"><div className="space-y-2">{th.map(x=><button key={x.id} onClick={()=>setSel(x.id)} className={`w-full rounded-xl p-3 text-left ${sel===x.id?'bg-lime/50':'glass'}`}><b className="text-sm">{s.db.items.find(i=>i.id===x.itemId)?.title}</b><div className="text-xs">with {userOf(s.db,x.fromId===s.me.id?x.toId:x.fromId).name}</div></button>)}</div>
    <Card className="md:col-span-2"><div className="mb-2 h-64 space-y-2 overflow-auto">{ms.length?ms.map(m=><div key={m.id} className={`max-w-[80%] rounded-xl px-3 py-1.5 text-sm ${m.from===s.me.id?'ml-auto bg-forest text-white':'bg-white'}`}>{m.text}</div>):<p className="text-sm text-forest/60">Say hi and agree on a pickup time.</p>}</div>
    <form className="flex gap-2" onSubmit={e=>{e.preventDefault();if(!txt.trim())return;s.send(sel,txt.trim());setTxt('')}}><input className="inp" placeholder="Type a message" value={txt} onChange={e=>setTxt(e.target.value)}/><button className="btn-d" aria-label="Send"><Send size={16}/></button></form></Card></div></div>}

export function SmartMatch(){const s=useStore(),[f,setF]=useState({text:'',category:'',year:''}),[sel,setSel]=useState(null),mine=s.db.needs.filter(n=>n.userId===s.me.id);
  const others=s.db.items.filter(i=>i.ownerId!==s.me.id);
  const add=e=>{e.preventDefault();if(f.text.trim().length<4)return s.toast('Describe what you need','err');s.addNeed({text:f.text,category:f.category,year:f.year?+f.year:null,at:Date.now()});setF({text:'',category:'',year:''})};
  return <div className="space-y-4"><H sub="Rule-based matching: keywords (50) + category (20) + academic year (15) + condition (15)">✨ Smart Match</H>
    <form onSubmit={add} className="glass grid gap-2 rounded-2xl p-4 md:grid-cols-5"><input className="inp md:col-span-2" placeholder='e.g. "I need a second-year Engineering Mathematics textbook"' value={f.text} onChange={e=>setF({...f,text:e.target.value})}/>
      <select className="inp" value={f.category} onChange={e=>setF({...f,category:e.target.value})}><option value="">Any category</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
      <select className="inp" value={f.year} onChange={e=>setF({...f,year:e.target.value})}><option value="">Any year</option>{[1,2,3,4].map(y=><option key={y} value={y}>Year {y}</option>)}</select><button className="btn-p">Find matches</button></form>
    {mine.length?mine.map(n=>{const ms=findMatches(n,others);return <Card key={n.id}><div className="flex justify-between"><b>“{n.text}”</b><button aria-label="Remove need" onClick={()=>s.removeNeed(n.id)}><Trash2 size={16}/></button></div>
      {ms.length?<div className="mt-2 space-y-2">{ms.map(m=><div key={m.item.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3"><div className="grid h-14 w-14 place-items-center rounded-full bg-lime/50 font-bold">{m.score}%</div><div className="flex-1"><button className="font-semibold underline" onClick={()=>setSel(m.item)}>{m.item.title}</button><ul className="text-xs text-forest/70">{m.reasons.map(r=><li key={r}>• {r}</li>)}</ul></div><button className="btn-d" onClick={()=>{const e=s.requestItem(m.item.id);e?s.toast(e,'err'):s.toast('Request sent!')}}>Request</button></div>)}</div>:<p className="mt-2 text-sm text-forest/70">No matches right now. We'll show them here when someone lists a similar item.</p>}</Card>}):<Empty icon="🧠" title="No needs posted" text="Describe an item above to see live matches."/>}
    {sel&&<ItemModal item={sel} onClose={()=>setSel(null)}/>}</div>}

export function Sustainability(){const s=useStore(),m=impact(s.db),db=s.db;
  const weeks=useMemo(()=>[5,4,3,2,1,0].map(w=>{const a=Date.now()-(w+1)*7*864e5,b=Date.now()-w*7*864e5;return {week:w===0?'This wk':`${w}w ago`,reuses:m.done.filter(r=>r.completedAt>=a&&r.completedAt<b).length}}),[db]);
  const dem=CATS.map(c=>({cat:c,req:db.requests.filter(r=>db.items.find(i=>i.id===r.itemId)?.category===c).length,avail:db.items.filter(i=>i.category===c&&i.status==='available').length})).filter(x=>x.req||x.avail).sort((a,b)=>b.req-a.req);
  const words={};db.requests.forEach(r=>{const t=db.items.find(i=>i.id===r.itemId)?.title;t&&(words[t]=(words[t]||0)+1)});const freq=Object.entries(words).sort((a,b)=>b[1]-a[1]).slice(0,4);
  return <div className="space-y-5"><H sub="Calculated from the records in this app (includes labelled demo data)">Sustainability Impact</H>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6"><Stat icon={Package} label="Items shared" value={m.listed}/><Stat icon={Recycle} label="Items reused" value={m.reused}/><Stat icon={IndianRupee} label="Est. money saved" value={'₹'+m.inr}/><Stat icon={Scale} label="Est. waste avoided (kg)" value={m.kg}/><Stat icon={Users} label="Active students" value={m.students}/><Stat icon={Repeat} label="Exchanges" value={m.exchanges}/></div>
    <Card className="flex flex-wrap justify-around gap-4"><Ring v={m.score} label="Sustainability score"/><Ring v={m.listed?m.reused/m.listed*100:0} label="Reuse rate" color="#14513d"/><Ring v={Math.min(100,m.kg*5)} label="Waste goal (20 kg)" color="#65a30d"/></Card>
    <Card><h3 className="mb-2 font-semibold">Reuses per week</h3><div className="h-56"><ResponsiveContainer><BarChart data={weeks}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="week"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="reuses" fill="#0f3d2e" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></Card>
    <Card><h3 className="font-semibold">🔥 Smart Demand Insights</h3><div className="grid gap-4 md:grid-cols-2"><div><p className="my-1 text-sm font-medium">Requests vs available, by category</p>{dem.map(d=><div key={d.cat} className="flex justify-between border-b py-1 text-sm"><span>{ICON[d.cat]} {d.cat}</span><span>{d.req} req · {d.avail} avail {d.req>d.avail&&<Tag c="bg-red-100">high demand</Tag>}</span></div>)}</div>
      <div><p className="my-1 text-sm font-medium">Most requested items</p>{freq.length?freq.map(([t,c])=><div key={t} className="flex justify-between border-b py-1 text-sm"><span>{t}</span><b>{c}</b></div>):<p className="text-sm">No requests yet.</p>}</div></div></Card>
    <section><H>Second Life Stories</H><Stories n={6}/></section>
    <Card className="text-xs text-forest/70"><b>Estimation assumptions (illustrative, not scientific measurements):</b> each reused item is credited with a fixed average new-price (₹) and waste weight by category: {Object.entries(EST).map(([k,v])=>`${k} ₹${v.inr}/${v.kg}kg`).join('; ')}. Score = 12×reuses + 2×listings (max 100). Demo data is marked "demo" and does not represent real campus activity.</Card></div>}

export function Leaderboard(){const s=useStore(),done=s.db.requests.filter(r=>r.status==='completed');
  const rows=s.db.users.filter(u=>u.role==='student').map(u=>({...u,gave:done.filter(r=>r.toId===u.id).length,got:done.filter(r=>r.fromId===u.id).length})).sort((a,b)=>b.points-a.points);
  const badges=u=>[u.gave>0&&'🎁 Donor',u.gave+u.got>=3&&'♻️ Reuse Champion',u.points>=50&&'🌳 Eco Hero'].filter(Boolean);
  return <div><H sub="Points are awarded only after a completed handover: +10 give, +15 exchange, +5 receive">Leaderboard</H>
    <div className="space-y-2">{rows.map((u,i)=><Card key={u.id} className={`flex items-center gap-3 ${u.id===s.me.id?'ring-2 ring-lime':''}`}><span className="w-8 text-xl">{['🥇','🥈','🥉'][i]||i+1}</span><div className="flex-1"><b>{u.name}</b> <DemoTag x={u}/><div className="text-xs">{u.dept} · Year {u.year}</div><div className="mt-1 flex gap-1">{badges(u).map(b=><Tag key={b}>{b}</Tag>)}</div></div><b className="text-xl">{u.points}</b></Card>)}</div></div>}

export function Profile(){const s=useStore(),[f,setF]=useState({name:s.me.name,dept:s.me.dept,year:s.me.year}),m=impact(s.db);
  return <div className="mx-auto max-w-lg space-y-3"><H>My profile</H><Card className="space-y-2"><p className="text-sm">📧 {s.me.email} · role: {s.me.role}</p><label className="text-sm">Name<input className="inp" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></label><label className="text-sm">Department<input className="inp" value={f.dept} onChange={e=>setF({...f,dept:e.target.value})}/></label>
    <label className="text-sm">Year<select className="inp" value={f.year} onChange={e=>setF({...f,year:+e.target.value})}>{[1,2,3,4].map(y=><option key={y}>{y}</option>)}</select></label>
    <button className="btn-d" onClick={()=>{if(!f.name.trim())return s.toast('Name is required','err');s.updateProfile(f);s.toast('Profile updated')}}>Save profile</button></Card>
    <Card>🌱 Your points: <b>{s.me.points}</b> · Campus score: <b>{m.score}</b></Card>
    <Card><p className="mb-2 text-sm">Demo data lives only in this browser.</p><button className="btn-o" onClick={()=>{if(confirm('Reset all demo data?')){s.resetDemo();s.toast('Demo data reset')}}}>Reset demo data</button></Card></div>}

export function Admin(){const s=useStore(),m=impact(s.db),open=s.db.reports.filter(r=>r.status==='open');
  return <div className="space-y-5"><H sub="Admin only">Admin Panel</H><div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat icon={Users} label="Users" value={s.db.users.length}/><Stat icon={Package} label="Listings" value={s.db.items.length}/><Stat icon={Repeat} label="Exchanges" value={m.exchanges}/><Stat icon={Flag} label="Open reports" value={open.length}/></div>
    <section><H>Reported items</H>{open.length?open.map(r=>{const it=s.db.items.find(i=>i.id===r.itemId);return <Card key={r.id} className="mb-2 flex flex-wrap items-center gap-2"><div className="flex-1"><b>{it?.title||'(removed)'}</b><div className="text-sm">“{r.reason}” — {userOf(s.db,r.by).name}</div></div><button className="btn-o" onClick={()=>s.resolveReport(r.id,false)}>Dismiss</button>{it&&<button className="btn-d bg-red-600" onClick={()=>{if(confirm('Remove this item?')){s.resolveReport(r.id,true);s.toast('Item removed')}}}>Remove item</button>}</Card>}):<Empty icon="✅" title="No open reports" text="All clear."/>}</section>
    <section><H>All listings</H>{s.db.items.map(i=><div key={i.id} className="flex items-center justify-between border-b py-2 text-sm"><span>{i.title} <Tag c="bg-forest/10">{i.status}</Tag></span><button aria-label="Remove" className="text-red-600" onClick={()=>{if(confirm('Remove listing?')){s.deleteItem(i.id);s.toast('Removed')}}}><Trash2 size={16}/></button></div>)}</section>
    <section><H>Users</H>{s.db.users.map(u=><div key={u.id} className="flex justify-between border-b py-2 text-sm"><span>{u.name} · {u.email}</span><span>{u.role} · {u.points} pts</span></div>)}</section></div>}
