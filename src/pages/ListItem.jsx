import {useState} from 'react';
import {useNavigate,useSearchParams} from 'react-router-dom';
import {X,Upload} from 'lucide-react';
import {validateItem,validateImage,LIMITS} from '../utils/validate';
import {useStore,CATS,CONDS,TYPES} from '../services/store';
import {H} from '../components/ui';

const shrink=f=>new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,480/im.width),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.7))};im.src=r.result};r.readAsDataURL(f)});
export default function ListItem(){const s=useStore(),nv=useNavigate(),[sp]=useSearchParams(),eid=sp.get('edit'),ex=s.db.items.find(i=>i.id===eid&&i.ownerId===s.me.id);
  const [f,setF]=useState(ex?{...ex}:{title:'',desc:'',category:CATS[0],condition:'Good',type:'Free',location:'',images:[]}),[err,setErr]=useState({});
  const set=(k,v)=>setF({...f,[k]:v});
  const pick=async e=>{const all=[...e.target.files].slice(0,4-f.images.length),bad=all.map(x=>validateImage(x)).find(Boolean);if(bad){s.toast(bad,'err');e.target.value='';return}const fs=all;set('images',[...f.images,...await Promise.all(fs.map(shrink))])};
  const submit=e=>{e.preventDefault();const er=validateItem(f);setErr(er);if(Object.keys(er).length)return;
    ex?s.editItem(ex.id,f):s.addItem(f);s.toast(ex?'Listing updated':'Item published! 🎉');nv('/my-listings')};
  const E=({k})=>err[k]?<p className="text-sm text-red-600">{err[k]}</p>:null;
  return <form onSubmit={submit} className="mx-auto max-w-2xl space-y-3"><H sub="Photos are optional (max 4, resized in-browser)">{ex?'Edit listing':'List an item'}</H>
    <input className="inp" aria-label="Item title" maxLength={LIMITS.title} placeholder="Item title" value={f.title} onChange={e=>set('title',e.target.value)}/><E k="title"/>
    <textarea className="inp" aria-label="Description" maxLength={LIMITS.desc} rows={3} placeholder="Description (mention year/subject if relevant)" value={f.desc} onChange={e=>set('desc',e.target.value)}/><E k="desc"/>
    <div className="grid gap-2 sm:grid-cols-3"><select className="inp" aria-label="Category" value={f.category} onChange={e=>set('category',e.target.value)}>{CATS.map(c=><option key={c}>{c}</option>)}</select><select className="inp" aria-label="Condition" value={f.condition} onChange={e=>set('condition',e.target.value)}>{CONDS.map(c=><option key={c}>{c}</option>)}</select><select className="inp" aria-label="Listing type" value={f.type} onChange={e=>set('type',e.target.value)}>{TYPES.map(c=><option key={c}>{c}</option>)}</select></div>
    <input className="inp" aria-label="Pickup location" maxLength={LIMITS.location} placeholder="Pickup location (e.g. Library gate)" value={f.location} onChange={e=>set('location',e.target.value)}/><E k="location"/>
    <label className="btn-o cursor-pointer"><Upload size={16}/>Upload images<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple className="sr-only" aria-label="Upload images" onChange={pick}/></label>
    <div className="flex gap-2">{f.images.map((im,i)=><div key={i} className="relative"><img src={im} className="h-16 w-16 rounded-lg object-cover" alt=""/><button type="button" aria-label="Remove image" className="absolute -right-1 -top-1 rounded-full bg-red-600 p-0.5 text-white" onClick={()=>set('images',f.images.filter((_,j)=>j!==i))}><X size={12}/></button></div>)}</div>
    <button className="btn-p w-full">{ex?'Save changes':'Publish listing'}</button></form>}
