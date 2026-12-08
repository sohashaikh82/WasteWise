import {useMemo} from 'react';
import {Recycle,Users,IndianRupee,Scale,Repeat,Package} from 'lucide-react';
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid} from 'recharts';
import {useStore,impact,CATS,ICON,EST} from '../services/store';
import {Card,H,Tag,Ring,Stat,Stories} from '../components/ui';

export default function Sustainability(){const s=useStore(),m=impact(s.db),db=s.db;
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
    <Card className="text-xs text-forest/80"><b>Estimation assumptions (illustrative, not scientific measurements):</b> each reused item is credited with a fixed average new-price (₹) and waste weight by category: {Object.entries(EST).map(([k,v])=>`${k} ₹${v.inr}/${v.kg}kg`).join('; ')}. Score = 12×reuses + 2×listings (max 100). Demo data is marked "demo" and does not represent real campus activity.</Card></div>}
