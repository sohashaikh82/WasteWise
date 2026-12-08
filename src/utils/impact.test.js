import {describe,it,expect} from 'vitest';
import {impact} from './impact';
const db={items:[{id:'1',category:'Books and Notes'},{id:'2',category:'Electronics'},{id:'3',category:'Stationery'}],
 requests:[{itemId:'1',fromId:'a',toId:'b',status:'completed'},{itemId:'2',fromId:'a',toId:'c',status:'pending'},{itemId:'3',fromId:'d',toId:'b',status:'completed'}]};
describe('impact()',()=>{
  const m=impact(db);
  it('counts only completed handovers as reuse',()=>{expect(m.reused).toBe(2);expect(m.exchanges).toBe(2)});
  it('estimates savings from per-category assumptions',()=>{expect(m.inr).toBe(450+80)});
  it('estimates waste avoided',()=>{expect(m.kg).toBe(0.9)});
  it('counts distinct active students',()=>{expect(m.students).toBe(4)});
  it('caps the sustainability score at 100',()=>{expect(impact({items:new Array(80).fill({id:'z',category:'Other'}),requests:[]}).score).toBe(100)});
  it('handles an empty database',()=>{expect(impact({items:[],requests:[]}).reused).toBe(0)});
});
