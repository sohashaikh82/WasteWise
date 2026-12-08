import {useNavigate} from 'react-router-dom';
import {Trash2,Pencil} from 'lucide-react';
import {useStore} from '../services/store';
import {Card,Empty,H,Tag,Thumb} from '../components/ui';

export default function MyListings(){const s=useStore(),nv=useNavigate(),l=s.db.items.filter(i=>i.ownerId===s.me.id);
  return <div><H>My Listings</H>{l.length?<div className="space-y-2">{l.map(i=><Card key={i.id} className="flex items-center gap-3"><div className="w-20"><Thumb item={i} h="h-16"/></div><div className="flex-1"><b>{i.title}</b><div className="flex gap-1"><Tag>{i.type}</Tag><Tag c="bg-forest/10">{i.status}</Tag></div></div>
    {i.status==='available'&&<button className="btn-o" aria-label="Edit" onClick={()=>nv('/list?edit='+i.id)}><Pencil size={16}/></button>}
    <button className="btn-o text-red-600" aria-label="Delete" onClick={()=>{if(confirm('Delete this listing and its requests?')){s.deleteItem(i.id);s.toast('Listing deleted')}}}><Trash2 size={16}/></button></Card>)}</div>:<Empty icon="📦" title="You haven't listed anything" text="That old textbook could help someone." to="/list" cta="List an item"/>}</div>}
