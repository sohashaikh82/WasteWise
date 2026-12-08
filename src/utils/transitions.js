// Pure state transitions for the request/exchange workflow (unit-tested; no React).
const uid=()=>Math.random().toString(36).slice(2,9);
export const notify=(d,userId,text)=>d.notifs.unshift({id:uid(),userId,text,at:Date.now(),read:false});

export function canRequest(db,itemId,userId){
  const it=db.items.find(i=>i.id===itemId);
  if(!it)return 'Item not found.';
  if(it.ownerId===userId)return 'You cannot request your own item.';
  if(it.status!=='available')return 'This item is no longer available.';
  if(db.requests.some(r=>r.itemId===itemId&&r.fromId===userId&&['pending','accepted'].includes(r.status)))return 'You already requested this item.';
  return null;
}
export function addRequest(d,itemId,userId){
  const it=d.items.find(i=>i.id===itemId),u=d.users.find(x=>x.id===userId);
  d.requests.push({id:uid(),itemId,fromId:userId,toId:it.ownerId,status:'pending',createdAt:Date.now(),completedAt:null});
  notify(d,it.ownerId,`${u.name} requested "${it.title}"`);
  return d;
}
/** Only the item owner can decide; accepting reserves the item and auto-rejects other pending requests. */
export function decideRequest(d,reqId,accept,actorId){
  const r=d.requests.find(x=>x.id===reqId);
  if(!r||r.toId!==actorId||r.status!=='pending')return d;
  const it=d.items.find(i=>i.id===r.itemId);
  if(!it)return d;
  if(accept){
    if(it.status!=='available')return d; // prevents multiple successful claims
    r.status='accepted';it.status='reserved';
    d.requests.filter(x=>x.itemId===it.id&&x.id!==r.id&&x.status==='pending').forEach(x=>{x.status='rejected';notify(d,x.fromId,`"${it.title}" was given to someone else`)});
    notify(d,r.fromId,`Your request for "${it.title}" was accepted. Message the owner to arrange pickup.`);
  }else{r.status='rejected';notify(d,r.fromId,`Your request for "${it.title}" was declined`)}
  return d;
}
/** Points are awarded ONLY here, after a confirmed handover: owner +10 (+15 exchange), receiver +5. */
export function completeRequest(d,reqId,actorId){
  const r=d.requests.find(x=>x.id===reqId);
  if(!r||r.toId!==actorId||r.status!=='accepted')return d;
  const it=d.items.find(i=>i.id===r.itemId);
  if(!it)return d;
  r.status='completed';r.completedAt=Date.now();it.status='completed';
  d.users.find(u=>u.id===r.toId).points+=it.type==='Exchange'?15:10;
  d.users.find(u=>u.id===r.fromId).points+=5;
  notify(d,r.fromId,`Handover of "${it.title}" completed. +5 points!`);
  return d;
}
