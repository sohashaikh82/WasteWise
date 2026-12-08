import {useState} from 'react';
import {Link} from 'react-router-dom';
import {motion} from 'framer-motion';
import {Sparkles,Users,IndianRupee,Repeat,Package} from 'lucide-react';
import {useStore,impact} from '../services/store';
import {Card,Empty,H,Tag,Stat,ItemModal,ItemCard,Stories} from '../components/ui';

export default function HomePage(){const s=useStore(),m=impact(s.db),av=s.db.items.filter(i=>i.status==='available'),[sel,setSel]=useState(null);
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
