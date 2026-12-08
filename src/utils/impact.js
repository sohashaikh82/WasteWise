import {EST} from './constants';
/** Aggregates real records into impact numbers. Money/waste are ESTIMATES (see EST in constants.js). */
export function impact(db){const done=db.requests.filter(r=>r.status==='completed');let inr=0,kg=0;
  done.forEach(r=>{const it=db.items.find(i=>i.id===r.itemId);if(it){const e=EST[it.category];inr+=e.inr;kg+=e.kg}});
  const students=new Set(db.requests.flatMap(r=>[r.fromId,r.toId])).size;
  const score=Math.min(100,Math.round(done.length*12+db.items.length*2));
  return {listed:db.items.length,reused:done.length,inr,kg:+kg.toFixed(1),students,exchanges:done.length,score,done}}

