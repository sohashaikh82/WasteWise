import {createContext,useContext,useEffect,useState,useCallback} from 'react';
import {CATS,CONDS,TYPES,ICON,EST} from '../utils/constants';
import {impact} from '../utils/impact';
import {decideRequest,completeRequest,canRequest,addRequest,notify} from '../utils/transitions';
import {validateRegistration} from '../utils/validate';
import {hashPassword} from '../utils/crypto';
export {CATS,CONDS,TYPES,ICON,EST,impact};
let fails=0,lockUntil=0; // simple brute-force throttle (demo)
const KEY='wastewise_demo_v2',DAY=864e5,now=()=>Date.now(),uid=()=>Math.random().toString(36).slice(2,9);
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
requests:[R('r1','i7','aarav','priya','completed',10),R('r2','i8','rohan','sneha','completed',18),R('r3','i9','aarav','rohan','completed',7),R('r4','i1','aarav','priya','pending',1),R('r5','i1','rohan','priya','pending',1),R('r6','i4','sneha','rohan','pending',2),R('r7','i1','sneha','priya','pending',1),R('r8','i2','rohan','aarav','pending',1)].map(r=>r.itemId==='i4'?{...r,toId:'rohan'}:r),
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
  const note=notify;
  const A={
    loginDemo(id){up(d=>{if(d.users.find(u=>u.id===id)?.demo)d.me=id;return d})},
    async loginPassword(email,pw){
      if(Date.now()<lockUntil)return 'Too many attempts. Please wait 30 seconds.';
      const u=db.users.find(x=>x.email===email.trim().toLowerCase());
      if(!u||u.demo||!u.passHash||(await hashPassword(pw,u.salt))!==u.passHash){fails++;if(fails>=5){lockUntil=Date.now()+30000;fails=0}return 'Invalid email or password. Demo accounts use the one-click buttons.'}
      fails=0;up(d=>{d.me=u.id;return d});return null},
    logout(){up(d=>{d.me=null;return d})},
    async register(f){const err=validateRegistration(f,db.users);if(err)return err;
      const salt=uid()+uid(),passHash=await hashPassword(f.password,salt),id=uid();
      up(d=>{d.users.push({id,name:f.name.trim(),email:f.email.trim().toLowerCase(),dept:f.dept.trim(),year:+f.year,role:'student',points:0,salt,passHash});d.me=id;return d});return null},
    updateProfile(p){up(d=>{Object.assign(d.users.find(u=>u.id===d.me),p);return d})},
    addItem(f){up(d=>{d.items.unshift({...f,id:uid(),ownerId:d.me,status:'available',createdAt:now()});return d})},
    editItem(id,f){up(d=>{Object.assign(d.items.find(i=>i.id===id),f);return d})},
    deleteItem(id){up(d=>{d.items=d.items.filter(i=>i.id!==id);d.requests=d.requests.filter(r=>r.itemId!==id);return d})},
    toggleFav(id){up(d=>{const a=d.favs[d.me]||[];d.favs[d.me]=a.includes(id)?a.filter(x=>x!==id):[...a,id];return d})},
    requestItem(itemId){const err=canRequest(db,itemId,db.me);if(err)return err;up(d=>addRequest(d,itemId,d.me));return null},
    decide(reqId,accept){up(d=>decideRequest(d,reqId,accept,d.me))},
    complete(reqId){up(d=>completeRequest(d,reqId,d.me))},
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
