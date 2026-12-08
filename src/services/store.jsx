import {createContext,useContext,useEffect,useState,useCallback} from 'react';
const KEY='wastewise_demo_v1',DAY=864e5,now=()=>Date.now(),uid=()=>Math.random().toString(36).slice(2,9);
export const CATS=['Books and Notes','Electronics','Lab Materials','Stationery','Clothing','Project Materials','Sports Equipment','Other'];
export const CONDS=['New','Like New','Good','Fair'];
export const TYPES=['Free','Donation','Exchange'];
export const ICON={'Books and Notes':'📚',Electronics:'🔌','Lab Materials':'🥼',Stationery:'✏️',Clothing:'👕','Project Materials':'🛠️','Sports Equipment':'🏏',Other:'📦'};
// ESTIMATION ASSUMPTIONS (illustrative, not measured): INR value of a new item & kg of waste avoided per reuse.
export const EST={'Books and Notes':{inr:450,kg:.8},Electronics:{inr:900,kg:1.5},'Lab Materials':{inr:350,kg:.6},Stationery:{inr:80,kg:.1},Clothing:{inr:300,kg:.5},'Project Materials':{inr:250,kg:.7},'Sports Equipment':{inr:500,kg:1},Other:{inr:150,kg:.4}};
const U=(id,name,dept,year,role,points)=>({id,name,email:`${id}@campus.edu`,dept,year,role,points,demo:true});
const I=(id,title,desc,category,condition,type,location,ownerId,status,days)=>({id,title,desc,category,condition,type,location,ownerId,status,images:[],createdAt:now()-days*DAY,demo:true});
const R=(id,itemId,fromId,toId,status,days)=>({id,itemId,fromId,toId,status,createdAt:now()-days*DAY,completedAt:status==='completed'?now()-(days-1)*DAY:null,demo:true});
const seed=()=>({me:null,
users:[U('aarav','Aarav Mehta','Mechanical',2,'student',45),U('priya','Priya Nair','Computer Science',3,'student',60),U('rohan','Rohan Shah','Electronics',1,'student',20),U('sneha','Sneha Iyer','Chemical',2,'student',35),U('admin','Campus Admin','Administration',0,'admin',0)],
items:[I('i1','Engineering Mathematics II Textbook','Second year engineering mathematics, K. Ramana. Lightly highlighted.','Books and Notes','Good','Free','Library gate','priya','available',2),
I('i2','Scientific Calculator Casio fx-991','Works perfectly, new batteries.','Electronics','Like New','Exchange','Hostel A common room','aarav','available',3),
I('i3','Chemistry Lab Coat (M)','Washed, only used one semester.','Lab Materials','Good','Donation','Chem Dept lobby','sneha','available',1),
I('i4','Arduino Uno Starter Kit','Board, sensors, jumper wires. Good for first year projects.','Project Materials','Like New','Exchange','Electronics lab','rohan','available',4),
I('i5','Engineering Drawing Kit','Mini drafter, set squares, compass.','Stationery','Fair','Free','Canteen','aarav','available',6),
I('i6','Badminton Racket Pair','Two rackets with cover.','Sports Equipment','Good','Free','Sports complex','priya','available',5),
I('i7','Data Structures Notes (handwritten)','Complete semester notes, third year CS.','Books and Notes','Good','Free','Library gate','priya','completed',12),
I('i8','Physics Lab Manual','First year physics manual.','Books and Notes','Good','Free','Main block','sneha','completed',20),
I('i9','Soldering Iron 40W','Works fine.','Electronics','Good','Donation','Electronics lab','rohan','completed',9)],
requests:[R('r1','i7','aarav','priya','completed',10),R('r2','i8','rohan','sneha','completed',18),R('r3','i9','aarav','rohan','completed',7),R('r4','i1','aarav','priya','pending',1),R('r5','i1','rohan','priya','pending',1),R('r6','i4','sneha','rohan','pending',2),R('r7','i1','sneha','priya','pending',1)].map(r=>r.itemId==='i4'?{...r,toId:'rohan'}:r),
messages:[{id:'m1',reqId:'r4',from:'aarav',text:'Hi! Can we meet at the library gate at 5?',at:now()-DAY/4}],
notifs:[],favs:{},needs:[],reports:[{id:'rp1',itemId:'i5',by:'rohan',reason:'Item description seems misleading',at:now()-DAY,status:'open'}]});
const Ctx=createContext();
export const useStore=()=>useContext(Ctx);
export function StoreProvider({children}){
  const [db,setDb]=useState(()=>{try{return JSON.parse(localStorage.getItem(KEY))||seed()}catch{return seed()}});
  const [toasts,setToasts]=useState([]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{ }},[db]);
  const toast=useCallback((msg,kind='ok')=>{const id=uid();setToasts(t=>[...t,{id,msg,kind}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3000)},[]);
  const up=fn=>setDb(d=>fn(structuredClone(d)));
  const me=db.users.find(u=>u.id===db.me)||null;
  const note=(d,userId,text)=>d.notifs.unshift({id:uid(),userId,text,at:now(),read:false});
  const A={
    login(id){up(d=>{d.me=id;return d})},
    logout(){up(d=>{d.me=null;return d})},
    register(f){const doms=(import.meta.env.VITE_ALLOWED_EMAIL_DOMAINS||'.edu,.ac.in').split(',');
      if(!doms.some(x=>f.email.toLowerCase().endsWith(x)))return `Use your college email (ending ${doms.join(' or ')}).`;
      if(db.users.some(u=>u.email===f.email.toLowerCase()))return 'This email is already registered.';
      const id=uid();up(d=>{d.users.push({id,name:f.name,email:f.email.toLowerCase(),dept:f.dept,year:+f.year,role:'student',points:0});d.me=id;return d});return null},
    updateProfile(p){up(d=>{Object.assign(d.users.find(u=>u.id===d.me),p);return d})},
    addItem(f){up(d=>{d.items.unshift({...f,id:uid(),ownerId:d.me,status:'available',createdAt:now()});return d})},
    editItem(id,f){up(d=>{Object.assign(d.items.find(i=>i.id===id),f);return d})},
    deleteItem(id){up(d=>{d.items=d.items.filter(i=>i.id!==id);d.requests=d.requests.filter(r=>r.itemId!==id);return d})},
    toggleFav(id){up(d=>{const a=d.favs[d.me]||[];d.favs[d.me]=a.includes(id)?a.filter(x=>x!==id):[...a,id];return d})},
    requestItem(itemId){const it=db.items.find(i=>i.id===itemId);
      if(it.ownerId===db.me)return 'You cannot request your own item.';
      if(it.status!=='available')return 'This item is no longer available.';
      if(db.requests.some(r=>r.itemId===itemId&&r.fromId===db.me&&['pending','accepted'].includes(r.status)))return 'You already requested this item.';
      up(d=>{d.requests.push({id:uid(),itemId,fromId:d.me,toId:it.ownerId,status:'pending',createdAt:now(),completedAt:null});note(d,it.ownerId,`${me.name} requested "${it.title}"`);return d});return null},
    decide(reqId,accept){up(d=>{const r=d.requests.find(x=>x.id===reqId),it=d.items.find(i=>i.id===r.itemId);
      if(accept){if(it.status!=='available')return d; // prevents multiple successful claims
        r.status='accepted';it.status='reserved';
        d.requests.filter(x=>x.itemId===it.id&&x.id!==r.id&&x.status==='pending').forEach(x=>{x.status='rejected';note(d,x.fromId,`"${it.title}" was given to someone else`)});
        note(d,r.fromId,`Your request for "${it.title}" was accepted. Message the owner to arrange pickup.`)}
      else{r.status='rejected';note(d,r.fromId,`Your request for "${it.title}" was declined`)}return d})},
    complete(reqId){up(d=>{const r=d.requests.find(x=>x.id===reqId),it=d.items.find(i=>i.id===r.itemId);
      if(r.status!=='accepted')return d;r.status='completed';r.completedAt=now();it.status='completed';
      d.users.find(u=>u.id===r.toId).points+=it.type==='Exchange'?15:10;d.users.find(u=>u.id===r.fromId).points+=5; // points only on completion
      note(d,r.fromId,`Handover of "${it.title}" completed. +5 points!`);return d})},
    send(reqId,text){up(d=>{d.messages.push({id:uid(),reqId,from:d.me,text,at:now()});const r=d.requests.find(x=>x.id===reqId);note(d,r.fromId===d.me?r.toId:r.fromId,`New message from ${me.name}`);return d})},
    addNeed(n){up(d=>{d.needs.unshift({id:uid(),userId:d.me,...n});return d})},
    removeNeed(id){up(d=>{d.needs=d.needs.filter(n=>n.id!==id);return d})},
    report(itemId,reason){up(d=>{d.reports.push({id:uid(),itemId,by:d.me,reason,at:now(),status:'open'});return d})},
    resolveReport(id,removeItem){up(d=>{const r=d.reports.find(x=>x.id===id);r.status='resolved';if(removeItem)d.items=d.items.filter(i=>i.id!==r.itemId);return d})},
    readNotifs(){up(d=>{d.notifs.forEach(n=>{if(n.userId===d.me)n.read=true});return d})},
    resetDemo(){setDb(seed())},
  };
  return <Ctx.Provider value={{db,me,toast,...A}}>{children}
    <div className="fixed bottom-4 right-4 z-[100] space-y-2">{toasts.map(t=><div key={t.id} role="status" className={`rounded-xl px-4 py-3 text-white shadow-lg ${t.kind==='ok'?'bg-forest':'bg-red-600'}`}>{t.msg}</div>)}</div></Ctx.Provider>;
}
export const userOf=(db,id)=>db.users.find(u=>u.id===id)||{name:'Unknown',dept:'',year:''};
export const ago=t=>{const d=Math.floor((now()-t)/DAY);return d<1?'today':d===1?'1 day ago':`${d} days ago`};
export function impact(db){const done=db.requests.filter(r=>r.status==='completed');let inr=0,kg=0;
  done.forEach(r=>{const it=db.items.find(i=>i.id===r.itemId);if(it){const e=EST[it.category];inr+=e.inr;kg+=e.kg}});
  const students=new Set(db.requests.flatMap(r=>[r.fromId,r.toId])).size;
  const score=Math.min(100,Math.round(done.length*12+db.items.length*2));
  return {listed:db.items.length,reused:done.length,inr,kg:+kg.toFixed(1),students,exchanges:done.length,score,done}}
