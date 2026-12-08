import {describe,it,expect} from 'vitest';
import {canRequest,addRequest,decideRequest,completeRequest} from './transitions';
const mk=()=>({users:[{id:'o',name:'Owner',points:0},{id:'a',name:'A',points:0},{id:'b',name:'B',points:0}],
 items:[{id:'i',title:'Book',ownerId:'o',status:'available',type:'Free'},{id:'x',title:'Kit',ownerId:'o',status:'available',type:'Exchange'}],requests:[],notifs:[]});
describe('request rules',()=>{
  it('blocks requesting your own item',()=>{expect(canRequest(mk(),'i','o')).toBe('You cannot request your own item.')});
  it('blocks duplicate requests',()=>{const d=mk();addRequest(d,'i','a');expect(canRequest(d,'i','a')).toBe('You already requested this item.')});
  it('notifies the owner on request',()=>{const d=mk();addRequest(d,'i','a');expect(d.notifs[0].userId).toBe('o')});
});
describe('approval workflow',()=>{
  it('lets only the owner accept',()=>{const d=mk();addRequest(d,'i','a');decideRequest(d,d.requests[0].id,true,'b');expect(d.requests[0].status).toBe('pending')});
  it('accepts one request and auto-rejects the rest (no double claims)',()=>{
    const d=mk();addRequest(d,'i','a');addRequest(d,'i','b');
    decideRequest(d,d.requests[0].id,true,'o');
    expect(d.requests[0].status).toBe('accepted');expect(d.requests[1].status).toBe('rejected');expect(d.items[0].status).toBe('reserved')});
  it('cannot accept a second request for a reserved item',()=>{
    const d=mk();addRequest(d,'i','a');decideRequest(d,d.requests[0].id,true,'o');
    d.requests.push({id:'late',itemId:'i',fromId:'b',toId:'o',status:'pending'});
    decideRequest(d,'late',true,'o');expect(d.requests[1].status).toBe('pending')});
  it('rejecting leaves the item available',()=>{const d=mk();addRequest(d,'i','a');decideRequest(d,d.requests[0].id,false,'o');expect(d.items[0].status).toBe('available')});
});
describe('completion and points',()=>{
  it('awards no points before completion',()=>{const d=mk();addRequest(d,'i','a');decideRequest(d,d.requests[0].id,true,'o');expect(d.users[0].points).toBe(0)});
  it('awards points only after handover',()=>{
    const d=mk();addRequest(d,'i','a');decideRequest(d,d.requests[0].id,true,'o');completeRequest(d,d.requests[0].id,'o');
    expect(d.users[0].points).toBe(10);expect(d.users[1].points).toBe(5);expect(d.items[0].status).toBe('completed')});
  it('gives more points for exchanges',()=>{const d=mk();addRequest(d,'x','a');decideRequest(d,d.requests[0].id,true,'o');completeRequest(d,d.requests[0].id,'o');expect(d.users[0].points).toBe(15)});
  it('cannot complete a pending request or be completed by the requester',()=>{
    const d=mk();addRequest(d,'i','a');completeRequest(d,d.requests[0].id,'o');expect(d.requests[0].status).toBe('pending');
    decideRequest(d,d.requests[0].id,true,'o');completeRequest(d,d.requests[0].id,'a');expect(d.requests[0].status).toBe('accepted')});
});
