import {useState} from 'react';
import {useStore} from '../services/store';
import {LIMITS} from '../utils/validate';

export default function Login(){
  const s=useStore(),[mode,setMode]=useState('login'),[f,setF]=useState({name:'',email:'',dept:'',year:1,password:''}),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const submit=async e=>{e.preventDefault();setErr('');setBusy(true);
    const msg=mode==='login'?await s.loginPassword(f.email,f.password):await s.register(f);
    setBusy(false);if(msg)setErr(msg)};
  return <div className="grid min-h-screen place-items-center bg-gradient-to-br from-forest-900 via-forest to-forest-700 p-4"><main className="glass w-full max-w-md rounded-3xl p-8">
    <div className="text-center text-5xl" aria-hidden>🌍</div><h1 className="text-center text-3xl font-bold text-forest">WasteWise</h1>
    <p className="mb-4 text-center text-forest/80">Don't Waste It. Pass It On.</p>
    <p className="mb-4 rounded-lg bg-amber-100 p-2 text-center text-sm text-amber-900">DEMO MODE – sample data is saved in your browser only</p>
    <form onSubmit={submit} className="space-y-3" noValidate>
      {mode==='register'&&<><input className="inp" aria-label="Full name" autoComplete="name" maxLength={LIMITS.name} placeholder="Full name" value={f.name} onChange={set('name')}/>
        <div className="flex gap-2"><input className="inp" aria-label="Department" maxLength={LIMITS.name} placeholder="Department" value={f.dept} onChange={set('dept')}/>
        <select className="inp w-28" aria-label="Academic year" value={f.year} onChange={set('year')}>{[1,2,3,4].map(y=><option key={y} value={y}>Year {y}</option>)}</select></div></>}
      <input className="inp" type="email" aria-label="College email" autoComplete="email" placeholder="College email (e.g. you@college.edu.in)" value={f.email} onChange={set('email')}/>
      <input className="inp" type="password" aria-label="Password" autoComplete={mode==='login'?'current-password':'new-password'} placeholder={mode==='login'?'Password':'Password (8+ chars, letters + number)'} value={f.password} onChange={set('password')}/>
      {err&&<p role="alert" className="text-sm text-red-700">{err}</p>}
      <button className="btn-d w-full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Log in':'Create account'}</button>
    </form>
    <button className="mt-3 w-full text-sm text-forest underline" onClick={()=>{setMode(mode==='login'?'register':'login');setErr('')}}>{mode==='login'?'New here? Register':'Have an account? Log in'}</button>
    <div className="mt-5 border-t pt-4"><p className="mb-2 text-center text-xs uppercase text-forest/80">One-click demo accounts (no password)</p>
      <div className="flex gap-2"><button className="btn-p flex-1" onClick={()=>s.loginDemo('aarav')}>Demo Student</button><button className="btn-o flex-1" onClick={()=>s.loginDemo('admin')}>Demo Admin</button></div></div>
  </main></div>;
}
