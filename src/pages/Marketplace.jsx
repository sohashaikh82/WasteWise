import {useState,useMemo} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Search} from 'lucide-react';
import {useStore,CATS,CONDS,TYPES} from '../services/store';
import {Empty,H,ItemModal,ItemCard} from '../components/ui';

export default function Marketplace(){const s=useStore(),[sp]=useSearchParams(),[q,setQ]=useState(sp.get('q')||''),[cat,setCat]=useState(''),[cond,setCond]=useState(''),[type,setType]=useState(''),[fo,setFo]=useState(false),[sel,setSel]=useState(null);
  const favs=s.db.favs[s.me.id]||[];
  const list=useMemo(()=>s.db.items.filter(i=>i.status==='available'&&(!q||(i.title+i.desc).toLowerCase().includes(q.toLowerCase()))&&(!cat||i.category===cat)&&(!cond||i.condition===cond)&&(!type||i.type===type)&&(!fo||favs.includes(i.id))).sort((a,b)=>b.createdAt-a.createdAt),[s.db.items,q,cat,cond,type,fo,favs]);
  return <div><H sub="Newest first">Marketplace</H>
    <div className="mb-4 grid gap-2 md:grid-cols-5"><div className="relative md:col-span-2"><Search size={16} className="absolute left-3 top-3 text-forest/50"/><input className="inp pl-9" aria-label="Search items" maxLength={60} placeholder="Search items" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <select className="inp" aria-label="Filter by category" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All categories</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
      <select className="inp" aria-label="Filter by condition" value={cond} onChange={e=>setCond(e.target.value)}><option value="">Any condition</option>{CONDS.map(c=><option key={c}>{c}</option>)}</select>
      <select className="inp" aria-label="Filter by listing type" value={type} onChange={e=>setType(e.target.value)}><option value="">Any type</option>{TYPES.map(c=><option key={c}>{c}</option>)}</select></div>
    <label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={fo} onChange={e=>setFo(e.target.checked)}/>Show favourites only</label>
    {list.length?<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{list.map(i=><ItemCard key={i.id} item={i} onOpen={setSel}/>)}</div>:<Empty icon="🔍" title="No items found" text="Try different filters, or post a need in Smart Match." to="/smart-match" cta="Open Smart Match"/>}
    {sel&&<ItemModal item={sel} onClose={()=>setSel(null)}/>}</div>}
