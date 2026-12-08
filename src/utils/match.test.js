import {describe,it,expect} from 'vitest';
import {tokens,yearOf,scoreMatch,findMatches} from './match';
const book={id:'b',title:'Engineering Mathematics II Textbook',desc:'Second year engineering mathematics.',category:'Books and Notes',condition:'Good',status:'available'};
const coat={id:'c',title:'Chemistry Lab Coat (M)',desc:'Washed.',category:'Lab Materials',condition:'Good',status:'available'};
describe('match utils',()=>{
  it('removes stop words when tokenising',()=>{expect(tokens('I need a Calculator')).toEqual(['calculator'])});
  it('detects academic year words',()=>{expect(yearOf('second year maths')).toBe(2);expect(yearOf('no year here')).toBeNull()});
  it('scores a relevant item highly with reasons',()=>{
    const m=scoreMatch({text:'I need a second-year Engineering Mathematics textbook',category:'Books and Notes'},book);
    expect(m.score).toBeGreaterThan(80);expect(m.reasons.length).toBeGreaterThan(2)});
  it('scores an unrelated item low',()=>{expect(scoreMatch({text:'Engineering Mathematics textbook'},coat).score).toBeLessThan(35)});
  it('never exceeds 100',()=>{expect(scoreMatch({text:'engineering mathematics textbook',category:'Books and Notes',year:2},book).score).toBeLessThanOrEqual(100)});
  it('ranks matches best-first and skips unavailable items',()=>{
    const gone={...book,id:'x',status:'completed'};
    const r=findMatches({text:'engineering mathematics textbook'},[coat,gone,book]);
    expect(r).toHaveLength(1);expect(r[0].item.id).toBe('b')});
});
