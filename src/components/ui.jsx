import {useState,useEffect,useRef} from 'react';
import {Link} from 'react-router-dom';
import {motion} from 'framer-motion';
import {Heart,Flag,X,Send} from 'lucide-react';
import {useStore,userOf,ago,impact,ICON,EST} from '../services/store';

export const Card=({children,className=''})=><motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className={`glass rounded-2xl p-4 ${className}`}>{children}</motion.div>;

export const Empty=({icon='🌱',title,text,to,cta})=><Card className="py-10 text-center"><div className="text-5xl">{icon}</div><h3 className="mt-2 text-lg font-semibold">{title}</h3><p className="mb-3 text-forest/80">{text}</p>{to&&<Link to={to} className="btn-d">{cta}</Link>}</Card>;

export const H=({children,sub})=><div className="mb-4"><h2 className="text-2xl font-bold text-forest">{children}</h2>{sub&&<p className="text-forest/80">{sub}</p>}</div>;

export const Tag=({children,c='bg-lime/40'})=><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${c}`}>{children}</span>;

export const DemoTag=({x})=>x?.demo?<Tag c="bg-amber-100 text-amber-900">demo</Tag>:null;

export const Ring=({v,label,color='#a3e635'})=>{const r=36,c=2*Math.PI*r;return <div className="text-center"><svg width="90" height="90" viewBox="0 0 90 90"><circle cx="45" cy="45" r={r} stroke="#0f3d2e22" strokeWidth="8" fill="none"/><motion.circle cx="45" cy="45" r={r} stroke={color} strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={c} initial={{strokeDashoffset:c}} animate={{strokeDashoffset:c*(1-Math.min(v,100)/100)}} transform="rotate(-90 45 45)" transition={{duration:1.2}}/><text x="45" y="50" textAnchor="middle" className="fill-forest text-sm font-bold">{Math.round(v)}%</text></svg><div className="text-xs">{label}</div></div>};

export const Stat=({icon:I,label,value})=><Card><I className="text-forest-700"/><div className="mt-1 text-2xl font-bold">{value}</div><div className="text-sm text-forest/80">{label}</div></Card>;

export const Thumb=({item,h='h-36'})=>item.images?.[0]?<img src={item.images[0]} alt={item.title} className={`${h} w-full rounded-xl object-cover`}/>:<div className={`${h} grid w-full place-items-center rounded-xl bg-gradient-to-br from-lime/40 to-forest/20 text-5xl`}>{ICON[item.category]}</div>;

export function ItemModal({item,onClose}){
  const closeRef=useRef(null);
  useEffect(()=>{const k=e=>e.key==='Escape'&&onClose();window.addEventListener('keydown',k);closeRef.current?.focus();return()=>window.removeEventListener('keydown',k)},[onClose]);
  const s=useStore(),o=userOf(s.db,item.ownerId),fav=(s.db.favs[s.me.id]||[]).includes(item.id),[rep,setRep]=useState(false),[why,setWhy]=useState('');
  const req=()=>{const e=s.requestItem(item.id);e?s.toast(e,'err'):(s.toast('Request sent! The owner has been notified.'),onClose())};
  return <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={onClose}><div role="dialog" aria-modal="true" aria-labelledby="item-title" className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-3xl bg-cream p-5" onClick={e=>e.stopPropagation()}>
    <Thumb item={item} h="h-52"/>{item.images.length>1&&<div className="mt-2 flex gap-2">{item.images.slice(1).map((im,i)=><img key={i} src={im} className="h-14 w-14 rounded-lg object-cover" alt=""/>)}</div>}
    <div className="mt-3 flex items-start justify-between"><h3 id="item-title" className="text-xl font-bold">{item.title}</h3><button ref={closeRef} onClick={onClose} aria-label="Close dialog"><X/></button></div>
    <div className="my-2 flex flex-wrap gap-1"><Tag>{item.type}</Tag><Tag c="bg-forest/10">{item.category}</Tag><Tag c="bg-forest/10">{item.condition}</Tag><DemoTag x={item}/></div>
    <p className="text-sm">{item.desc}</p><p className="mt-2 text-sm">📍 {item.location}</p>
    <p className="text-sm">👤 {o.name} · {o.dept}, Year {o.year} · listed {ago(item.createdAt)}</p>
    {rep?<div className="mt-3 flex gap-2"><input className="inp" aria-label="Reason for report" maxLength={200} placeholder="Why are you reporting this?" value={why} onChange={e=>setWhy(e.target.value)}/><button className="btn-d" onClick={()=>{if(!why.trim())return s.toast('Please add a reason','err');s.report(item.id,why);s.toast('Report sent to admins');setRep(false)}}>Send</button></div>
    :<div className="mt-4 flex flex-wrap gap-2">{item.status==='available'?<button className="btn-p" onClick={req}>Request item</button>:<Tag c="bg-gray-200">{item.status}</Tag>}
      <button className="btn-o" onClick={()=>s.toggleFav(item.id)}><Heart size={16} fill={fav?'#dc2626':'none'}/>{fav?'Saved':'Favourite'}</button>
      <button className="btn-o" onClick={()=>setRep(true)}><Flag size={16}/>Report</button><button className="btn-o" onClick={()=>{navigator.clipboard?.writeText(`${location.origin}${location.pathname}#/item/${item.id}`);s.toast('Link copied')}}>Share</button></div>}
  </div></div>;
}

export const ItemCard=({item,onOpen})=>{const s=useStore(),o=userOf(s.db,item.ownerId);return <motion.button whileHover={{y:-4}} onClick={()=>onOpen(item)} className="glass rounded-2xl p-3 text-left"><Thumb item={item}/><div className="mt-2 font-semibold">{item.title}</div><div className="text-xs text-forest/80">{o.name} · {item.location}</div><div className="mt-1 flex flex-wrap gap-1"><Tag>{item.type}</Tag><Tag c="bg-forest/10">{item.condition}</Tag><DemoTag x={item}/></div></motion.button>};

export function Stories({n=3}){const s=useStore(),d=impact(s.db).done.slice(0,n);
  if(!d.length)return <Empty icon="📖" title="No stories yet" text="Stories appear after a handover is completed."/>;
  return <div className="grid gap-3 md:grid-cols-3">{d.map(r=>{const it=s.db.items.find(i=>i.id===r.itemId);if(!it)return null;const e=EST[it.category];return <Card key={r.id}><Thumb item={it} h="h-28"/><h4 className="mt-2 font-semibold">{it.title}</h4><p className="text-sm">{userOf(s.db,r.toId).name} <span className="text-lime">➜</span> {userOf(s.db,r.fromId).name}</p><p className="text-xs text-forest/80">Reused. Est. ₹{e.inr} saved, ~{e.kg} kg waste avoided {r.demo&&'(demo)'}</p></Card>})}</div>}
