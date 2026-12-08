import {useState} from 'react';
import {Send} from 'lucide-react';
import {useStore,userOf} from '../services/store';
import {Card,Empty,H} from '../components/ui';

export default function Messages(){const s=useStore(),th=s.db.requests.filter(r=>(r.fromId===s.me.id||r.toId===s.me.id)&&['pending','accepted','completed'].includes(r.status)),[sel,setSel]=useState(th[0]?.id),[txt,setTxt]=useState('');
  const r=th.find(x=>x.id===sel),ms=s.db.messages.filter(m=>m.reqId===sel);
  if(!th.length)return <Empty icon="💬" title="No conversations" text="Chats open when you request an item or someone requests yours." to="/marketplace" cta="Browse"/>;
  return <div><H sub="Coordinate pickup with the other student">Messages</H><div className="grid gap-3 md:grid-cols-3"><div className="space-y-2">{th.map(x=><button key={x.id} onClick={()=>setSel(x.id)} className={`w-full rounded-xl p-3 text-left ${sel===x.id?'bg-lime/50':'glass'}`}><b className="text-sm">{s.db.items.find(i=>i.id===x.itemId)?.title}</b><div className="text-xs">with {userOf(s.db,x.fromId===s.me.id?x.toId:x.fromId).name}</div></button>)}</div>
    <Card className="md:col-span-2"><div className="mb-2 h-64 space-y-2 overflow-auto">{ms.length?ms.map(m=><div key={m.id} className={`max-w-[80%] rounded-xl px-3 py-1.5 text-sm ${m.from===s.me.id?'ml-auto bg-forest text-white':'bg-white'}`}>{m.text}</div>):<p className="text-sm text-forest/80">Say hi and agree on a pickup time.</p>}</div>
    <form className="flex gap-2" onSubmit={e=>{e.preventDefault();if(!txt.trim())return;s.send(sel,txt.trim());setTxt('')}}><input className="inp" aria-label="Message" maxLength={500} placeholder="Type a message" value={txt} onChange={e=>setTxt(e.target.value)}/><button className="btn-d" aria-label="Send"><Send size={16}/></button></form></Card></div></div>}
