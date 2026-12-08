import {useState} from 'react';
import {useStore,impact} from '../services/store';
import {Card,H} from '../components/ui';

export default function Profile(){const s=useStore(),[f,setF]=useState({name:s.me.name,dept:s.me.dept,year:s.me.year}),m=impact(s.db);
  return <div className="mx-auto max-w-lg space-y-3"><H>My profile</H><Card className="space-y-2"><p className="text-sm">📧 {s.me.email} · role: {s.me.role}</p><label className="text-sm">Name<input className="inp" maxLength={60} value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></label><label className="text-sm">Department<input className="inp" maxLength={60} value={f.dept} onChange={e=>setF({...f,dept:e.target.value})}/></label>
    <label className="text-sm">Year<select className="inp" value={f.year} onChange={e=>setF({...f,year:+e.target.value})}>{[1,2,3,4].map(y=><option key={y}>{y}</option>)}</select></label>
    <button className="btn-d" onClick={()=>{if(!f.name.trim())return s.toast('Name is required','err');s.updateProfile(f);s.toast('Profile updated')}}>Save profile</button></Card>
    <Card>🌱 Your points: <b>{s.me.points}</b> · Campus score: <b>{m.score}</b></Card>
    <Card><p className="mb-2 text-sm">Demo data lives only in this browser.</p><button className="btn-o" onClick={()=>{if(confirm('Reset all demo data?')){s.resetDemo();s.toast('Demo data reset')}}}>Reset demo data</button></Card></div>}
