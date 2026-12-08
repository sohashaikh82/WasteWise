import {useStore} from '../services/store';
import {Card,H,Tag,DemoTag} from '../components/ui';

export default function Leaderboard(){const s=useStore(),done=s.db.requests.filter(r=>r.status==='completed');
  const rows=s.db.users.filter(u=>u.role==='student').map(u=>({...u,gave:done.filter(r=>r.toId===u.id).length,got:done.filter(r=>r.fromId===u.id).length})).sort((a,b)=>b.points-a.points);
  const badges=u=>[u.gave>0&&'🎁 Donor',u.gave+u.got>=3&&'♻️ Reuse Champion',u.points>=50&&'🌳 Eco Hero'].filter(Boolean);
  return <div><H sub="Points are awarded only after a completed handover: +10 give, +15 exchange, +5 receive">Leaderboard</H>
    <div className="space-y-2">{rows.map((u,i)=><Card key={u.id} className={`flex items-center gap-3 ${u.id===s.me.id?'ring-2 ring-lime':''}`}><span className="w-8 text-xl">{['🥇','🥈','🥉'][i]||i+1}</span><div className="flex-1"><b>{u.name}</b> <DemoTag x={u}/><div className="text-xs">{u.dept} · Year {u.year}</div><div className="mt-1 flex gap-1">{badges(u).map(b=><Tag key={b}>{b}</Tag>)}</div></div><b className="text-xl">{u.points}</b></Card>)}</div></div>}
