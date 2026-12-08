import {lazy,Suspense,useState} from 'react';
import {Routes,Route,NavLink,Navigate,useNavigate} from 'react-router-dom';
import {Home,Store,PlusCircle,Package,Inbox,MessageCircle,Sparkles,Leaf,Trophy,User,Shield,Bell,Search,LogOut,Menu,X} from 'lucide-react';
import {useStore} from './services/store';
import Login from './components/Login';

// Route-level code splitting keeps the first load small (charts load only on the Sustainability page).
const HomePage=lazy(()=>import('./pages/HomePage.jsx'));
const Marketplace=lazy(()=>import('./pages/Marketplace.jsx'));
const ListItem=lazy(()=>import('./pages/ListItem.jsx'));
const MyListings=lazy(()=>import('./pages/MyListings.jsx'));
const MyRequests=lazy(()=>import('./pages/MyRequests.jsx'));
const Messages=lazy(()=>import('./pages/Messages.jsx'));
const SmartMatch=lazy(()=>import('./pages/SmartMatch.jsx'));
const Sustainability=lazy(()=>import('./pages/Sustainability.jsx'));
const Leaderboard=lazy(()=>import('./pages/Leaderboard.jsx'));
const Profile=lazy(()=>import('./pages/Profile.jsx'));
const Admin=lazy(()=>import('./pages/Admin.jsx'));
const ItemDetail=lazy(()=>import('./pages/ItemDetail.jsx'));

const NAV=[['/','Home',Home],['/marketplace','Marketplace',Store],['/list','List an Item',PlusCircle],['/my-listings','My Listings',Package],['/my-requests','My Requests',Inbox],['/messages','Messages',MessageCircle],['/smart-match','Smart Match',Sparkles],['/sustainability','Sustainability',Leaf],['/leaderboard','Leaderboard',Trophy],['/profile','Profile',User]];
const SUGGESTIONS=['Engineering Mathematics','Calculator','Lab coat','Arduino','Notes'];

function Loader(){return <div role="status" aria-label="Loading" className="grid place-items-center py-24"><div className="h-10 w-10 animate-spin rounded-full border-4 border-forest/20 border-t-lime"/></div>}

export default function App(){
  const s=useStore(),nv=useNavigate(),[open,setOpen]=useState(false),[bell,setBell]=useState(false);
  if(!s.me)return <Login/>;
  const mine=s.db.notifs.filter(n=>n.userId===s.me.id),unread=mine.filter(n=>!n.read).length;
  const links=s.me.role==='admin'?[...NAV,['/admin','Admin Panel',Shield]]:NAV;
  const sidebar=<aside className="flex h-full w-64 flex-col bg-forest-900 p-4 text-white">
    <div className="mb-6 flex items-center gap-2"><span className="text-3xl" aria-hidden>🌍</span><div><div className="font-display text-xl font-bold">WasteWise</div><div className="text-xs text-lime">Don't Waste It. Pass It On.</div></div></div>
    <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto">{links.map(([to,label,Icon])=><NavLink key={to} to={to} end={to==='/'} onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-lime ${isActive?'bg-lime text-forest-900 font-semibold':'hover:bg-white/10'}`}><Icon size={18} aria-hidden/>{label}</NavLink>)}</nav>
    <button className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-white/10" onClick={s.logout}><LogOut size={18} aria-hidden/>Logout</button></aside>;
  return <div className="flex min-h-screen">
    <a href="#main" className="sr-only z-[100] rounded bg-lime px-3 py-2 font-semibold text-forest-900 focus:not-sr-only focus:absolute focus:left-2 focus:top-2">Skip to content</a>
    <div className="sticky top-0 hidden h-screen lg:block">{sidebar}</div>
    {open&&<div className="fixed inset-0 z-50 flex"><div className="h-full">{sidebar}</div><div className="flex-1 bg-black/40" onClick={()=>setOpen(false)} aria-hidden/></div>}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-40 flex items-center gap-3 bg-cream/80 px-4 py-3 backdrop-blur">
        <button className="lg:hidden" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
        <form role="search" className="relative max-w-md flex-1" onSubmit={e=>{e.preventDefault();nv('/marketplace?q='+encodeURIComponent(e.target.q.value))}}><Search size={16} aria-hidden className="absolute left-3 top-3 text-forest/70"/><input name="q" aria-label="Search items" maxLength={60} className="inp pl-9" placeholder="Search items…" list="sugg"/><datalist id="sugg">{SUGGESTIONS.map(x=><option key={x} value={x}/>)}</datalist></form>
        <div className="relative ml-auto"><button aria-label={`Notifications, ${unread} unread`} aria-expanded={bell} className="relative rounded-full bg-white p-2" onClick={()=>{setBell(!bell);if(!bell)s.readNotifs()}}><Bell size={18} aria-hidden/>{unread>0&&<span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-xs text-white">{unread}</span>}</button>
          {bell&&<div className="glass absolute right-0 mt-2 max-h-80 w-72 overflow-auto rounded-2xl p-3">{mine.length?mine.slice(0,10).map(n=><p key={n.id} className="border-b py-2 text-sm">{n.text}</p>):<p className="text-sm text-forest/80">No notifications yet.</p>}</div>}</div>
        <button aria-label="Open profile" onClick={()=>nv('/profile')} className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3"><span aria-hidden className="grid h-8 w-8 place-items-center rounded-full bg-forest font-bold text-lime">{s.me.name[0]}</span><span className="hidden text-sm sm:block">{s.me.name}</span></button>
      </header>
      <main id="main" tabIndex={-1} className="p-4 md:p-6"><Suspense fallback={<Loader/>}><Routes>
        <Route path="/" element={<HomePage/>}/><Route path="/marketplace" element={<Marketplace/>}/><Route path="/item/:id" element={<ItemDetail/>}/><Route path="/list" element={<ListItem/>}/>
        <Route path="/my-listings" element={<MyListings/>}/><Route path="/my-requests" element={<MyRequests/>}/><Route path="/messages" element={<Messages/>}/>
        <Route path="/smart-match" element={<SmartMatch/>}/><Route path="/sustainability" element={<Sustainability/>}/><Route path="/leaderboard" element={<Leaderboard/>}/><Route path="/profile" element={<Profile/>}/>
        <Route path="/admin" element={s.me.role==='admin'?<Admin/>:<Navigate to="/" replace/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Suspense></main>
    </div></div>;
}
