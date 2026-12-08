import {useState} from 'react';
import {Routes,Route,NavLink,Navigate,useNavigate} from 'react-router-dom';
import {Home,Store,PlusCircle,Package,Inbox,MessageCircle,Sparkles,Leaf,Trophy,User,Shield,Bell,Search,LogOut,Menu,X} from 'lucide-react';
import {useStore,userOf} from './services/store';
import {HomePage,Marketplace,ListItem,MyListings,MyRequests,Messages,SmartMatch,Sustainability,Leaderboard,Profile,Admin} from './pages';
const nav=[['/','Home',Home],['/marketplace','Marketplace',Store],['/list','List an Item',PlusCircle],['/my-listings','My Listings',Package],['/my-requests','My Requests',Inbox],['/messages','Messages',MessageCircle],['/smart-match','Smart Match',Sparkles],['/sustainability','Sustainability',Leaf],['/leaderboard','Leaderboard',Trophy],['/profile','Profile',User]];
function Login(){
  const s=useStore(),[mode,setMode]=useState('login'),[f,setF]=useState({name:'',email:'',dept:'',year:1}),[err,setErr]=useState('');
  const submit=e=>{e.preventDefault();setErr('');
    if(mode==='login'){const u=s.db.users.find(u=>u.email===f.email.toLowerCase());if(!u)return setErr('No account with that email. Try a demo account below or register.');s.login(u.id)}
    else{if(!f.name.trim()||!f.dept.trim())return setErr('Please fill all fields.');const e2=s.register(f);if(e2)setErr(e2)}};
  return <div className="min-h-screen grid place-items-center bg-gradient-to-br from-forest-900 via-forest to-forest-700 p-4">
    <div className="glass w-full max-w-md rounded-3xl p-8">
      <div className="text-5xl text-center">🌍</div><h1 className="text-center text-3xl font-bold text-forest">WasteWise</h1>
      <p className="mb-4 text-center text-forest/70">Don't Waste It. Pass It On.</p>
      <div className="mb-4 rounded-lg bg-amber-100 p-2 text-center text-sm text-amber-900">DEMO MODE – sample data saved in your browser only</div>
      <form onSubmit={submit} className="space-y-3">
        {mode==='register'&&<><input className="inp" placeholder="Full name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/>
        <div className="flex gap-2"><input className="inp" placeholder="Department" value={f.dept} onChange={e=>setF({...f,dept:e.target.value})}/>
        <select className="inp w-28" value={f.year} onChange={e=>setF({...f,year:e.target.value})}>{[1,2,3,4].map(y=><option key={y} value={y}>Year {y}</option>)}</select></div></>}
        <input className="inp" type="email" placeholder="College email (e.g. you@college.edu)" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/>
        {err&&<p className="text-sm text-red-600" role="alert">{err}</p>}
        <button className="btn-d w-full">{mode==='login'?'Log in':'Create account'}</button>
      </form>
      <button className="mt-3 w-full text-sm text-forest underline" onClick={()=>{setMode(mode==='login'?'register':'login');setErr('')}}>{mode==='login'?'New here? Register':'Have an account? Log in'}</button>
      <div className="mt-5 border-t pt-4"><p className="mb-2 text-center text-xs uppercase text-forest/60">One-click demo accounts</p>
        <div className="flex gap-2"><button className="btn-p flex-1" onClick={()=>s.login('aarav')}>Demo Student</button><button className="btn-o flex-1" onClick={()=>s.login('admin')}>Demo Admin</button></div></div>
    </div></div>;
}
export default function App(){
  const s=useStore(),nv=useNavigate(),[open,setOpen]=useState(false),[bell,setBell]=useState(false);
  if(!s.me)return <Login/>;
  const mine=s.db.notifs.filter(n=>n.userId===s.me.id),unread=mine.filter(n=>!n.read).length;
  const links=s.me.role==='admin'?[...nav,['/admin','Admin Panel',Shield]]:nav;
  const Side=<aside className="flex h-full w-64 flex-col bg-forest-900 p-4 text-white">
    <div className="mb-6 flex items-center gap-2"><span className="text-3xl">🌍</span><div><div className="font-display text-xl font-bold">WasteWise</div><div className="text-xs text-lime">Don't Waste It. Pass It On.</div></div></div>
    <nav className="flex-1 space-y-1 overflow-y-auto">{links.map(([to,l,I])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-2 transition ${isActive?'bg-lime text-forest-900 font-semibold':'hover:bg-white/10'}`}><I size={18}/>{l}</NavLink>)}</nav>
    <button className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/10" onClick={s.logout}><LogOut size={18}/>Logout</button></aside>;
  return <div className="flex min-h-screen">
    <div className="sticky top-0 hidden h-screen lg:block">{Side}</div>
    {open&&<div className="fixed inset-0 z-50 flex"><div className="h-full">{Side}</div><div className="flex-1 bg-black/40" onClick={()=>setOpen(false)}/></div>}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-40 flex items-center gap-3 bg-cream/80 px-4 py-3 backdrop-blur">
        <button className="lg:hidden" aria-label="Menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
        <form className="relative max-w-md flex-1" onSubmit={e=>{e.preventDefault();nv('/marketplace?q='+encodeURIComponent(e.target.q.value))}}><Search size={16} className="absolute left-3 top-3 text-forest/50"/><input name="q" className="inp pl-9" placeholder="Search items…" list="sugg"/><datalist id="sugg">{['Engineering Mathematics','Calculator','Lab coat','Arduino','Notes'].map(x=><option key={x} value={x}/>)}</datalist></form>
        <div className="relative ml-auto"><button aria-label="Notifications" className="relative rounded-full bg-white p-2" onClick={()=>{setBell(!bell);if(!bell)s.readNotifs()}}><Bell size={18}/>{unread>0&&<span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-xs text-white">{unread}</span>}</button>
          {bell&&<div className="glass absolute right-0 mt-2 max-h-80 w-72 overflow-auto rounded-2xl p-3">{mine.length?mine.slice(0,10).map(n=><p key={n.id} className="border-b py-2 text-sm">{n.text}</p>):<p className="text-sm text-forest/60">No notifications yet.</p>}</div>}</div>
        <button onClick={()=>nv('/profile')} className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-forest font-bold text-lime">{s.me.name[0]}</span><span className="hidden text-sm sm:block">{s.me.name}</span></button>
      </header>
      <main className="p-4 md:p-6"><Routes>
        <Route path="/" element={<HomePage/>}/><Route path="/marketplace" element={<Marketplace/>}/><Route path="/list" element={<ListItem/>}/>
        <Route path="/my-listings" element={<MyListings/>}/><Route path="/my-requests" element={<MyRequests/>}/><Route path="/messages" element={<Messages/>}/>
        <Route path="/smart-match" element={<SmartMatch/>}/><Route path="/sustainability" element={<Sustainability/>}/><Route path="/leaderboard" element={<Leaderboard/>}/><Route path="/profile" element={<Profile/>}/>
        <Route path="/admin" element={s.me.role==='admin'?<Admin/>:<Navigate to="/"/>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></main>
    </div></div>;
}
