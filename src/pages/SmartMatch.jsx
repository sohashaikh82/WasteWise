import {useState} from 'react';
import {Trash2} from 'lucide-react';
import {useStore,CATS} from '../services/store';
import {findMatches} from '../utils/match';
import {Card,Empty,H,ItemModal} from '../components/ui';

export default function SmartMatch(){const s=useStore(),[f,setF]=useState({text:'',category:'',year:''}),[sel,setSel]=useState(null),mine=s.db.needs.filter(n=>n.userId===s.me.id);
  const others=s.db.items.filter(i=>i.ownerId!==s.me.id);
  const add=e=>{e.preventDefault();if(f.text.trim().length<4)return s.toast('Describe what you need','err');s.addNeed({text:f.text,category:f.category,year:f.year?+f.year:null,at:Date.now()});setF({text:'',category:'',year:''})};
  return <div className="space-y-4"><H sub="Rule-based matching: keywords (50) + category (20) + academic year (15) + condition (15)">✨ Smart Match</H>
    <form onSubmit={add} className="glass grid gap-2 rounded-2xl p-4 md:grid-cols-5"><input className="inp md:col-span-2" aria-label="Describe what you need" maxLength={120} placeholder='e.g. "I need a second-year Engineering Mathematics textbook"' value={f.text} onChange={e=>setF({...f,text:e.target.value})}/>
      <select className="inp" aria-label="Category" value={f.category} onChange={e=>setF({...f,category:e.target.value})}><option value="">Any category</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
      <select className="inp" aria-label="Academic year" value={f.year} onChange={e=>setF({...f,year:e.target.value})}><option value="">Any year</option>{[1,2,3,4].map(y=><option key={y} value={y}>Year {y}</option>)}</select><button className="btn-p">Find matches</button></form>
    {mine.length?mine.map(n=>{const ms=findMatches(n,others);return <Card key={n.id}><div className="flex justify-between"><b>“{n.text}”</b><button aria-label="Remove need" onClick={()=>s.removeNeed(n.id)}><Trash2 size={16}/></button></div>
      {ms.length?<div className="mt-2 space-y-2">{ms.map(m=><div key={m.item.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3"><div className="grid h-14 w-14 place-items-center rounded-full bg-lime/50 font-bold">{m.score}%</div><div className="flex-1"><button className="font-semibold underline" onClick={()=>setSel(m.item)}>{m.item.title}</button><ul className="text-xs text-forest/80">{m.reasons.map(r=><li key={r}>• {r}</li>)}</ul></div><button className="btn-d" onClick={()=>{const e=s.requestItem(m.item.id);e?s.toast(e,'err'):s.toast('Request sent!')}}>Request</button></div>)}</div>:<p className="mt-2 text-sm text-forest/80">No matches right now. We'll show them here when someone lists a similar item.</p>}</Card>}):<Empty icon="🧠" title="No needs posted" text="Describe an item above to see live matches."/>}
    {sel&&<ItemModal item={sel} onClose={()=>setSel(null)}/>}</div>}
