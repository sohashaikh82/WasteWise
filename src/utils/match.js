// Rule-based Smart Match. Swap scoreMatch() for an AI/embedding scorer later.
const STOP=new Set(['i','need','a','an','the','for','of','and','to','my','want','looking','second','first','third','fourth','year','unused','have','book','books']);
export const tokens=(s='')=>s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w));
const CONDW={New:1,'Like New':.95,Good:.8,Fair:.55};
export const yearOf=(s='')=>{const w={first:1,second:2,third:3,fourth:4,'1st':1,'2nd':2,'3rd':3,'4th':4};const m=s.toLowerCase().match(/(first|second|third|fourth|1st|2nd|3rd|4th)/);return m?w[m[1]]:null};
/** need={text,category,year}; item={title,desc,category,condition} -> {score,reasons} (max 100) */
export function scoreMatch(need,item){
  const nt=new Set(tokens(need.text)),it=new Set(tokens(item.title+' '+item.desc));
  const hits=[...nt].filter(t=>it.has(t||'')||[...it].some(x=>x.length>3&&t.length>3&&(x.startsWith(t.slice(0,4)))));
  const kw=nt.size?hits.length/nt.size:0;let score=0;const reasons=[];
  if(kw>0){score+=kw*50;reasons.push(`Keywords matched: ${hits.join(', ')}`)}
  if(need.category&&need.category===item.category){score+=20;reasons.push(`Same category (${item.category})`)}
  const ny=need.year||yearOf(need.text),iy=yearOf(item.title+' '+item.desc);
  if(ny&&iy&&ny===iy){score+=15;reasons.push(`Academic year ${ny} matches`)}
  const c=CONDW[item.condition]||.5;score+=15*c;if(kw>0)reasons.push(`Condition: ${item.condition}`);
  if(kw===0)score=Math.min(score,15);
  return {score:Math.round(Math.min(score,100)),reasons}
}
export const findMatches=(need,items,min=35)=>items.filter(i=>i.status==='available').map(i=>({item:i,...scoreMatch(need,i)})).filter(m=>m.score>=min).sort((a,b)=>b.score-a.score);
