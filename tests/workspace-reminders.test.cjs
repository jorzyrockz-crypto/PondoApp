'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
let reminders;test.before(async()=>{reminders=await import('../workspace-reminders.mjs')});
function setup(){
 let state={uid:'member',orgId:'school',role:'reviewer',memberConfirmed:true,baselineReady:true,online:true,browserOnline:true},callbacks={},writes=[],delivered=[],stored=new Map(),errors=[],stopped=0;
 const api={doc:(_,a,b,c,d)=>[a,b,c,d].join('/'),serverTimestamp:()=>({server:true}),setDoc:async(...args)=>{writes.push(args)},onSnapshot:(ref,options,next,error)=>{callbacks[ref.split('/').at(-1)]={next,error};return ()=>stopped++}};
 const storage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)};
 const service=reminders.createWorkspaceReminderService({db:{},api,getContext:()=>state,deliver:e=>{delivered.push(e);return e},storage,now:()=>1000000000,onStatus:e=>errors.push(e)});
 const emit=(kind,data,metadata={fromCache:false,hasPendingWrites:false})=>callbacks[kind].next({metadata,exists:()=>!!data,data:()=>data});
 return {service,emit,callbacks,writes,delivered,stored,errors,get state(){return state},set state(s){state=s},get stopped(){return stopped}};
}
test('members get only fresh, confirmed, allowed reminders once per device and scope',()=>{
 const t=setup(),d={kind:'death-aid',actorUid:'owner',sentAt:{toMillis:()=>999999000}};t.service.start();assert.equal(Object.keys(t.callbacks).length,3);
 t.emit('death-aid',d,{fromCache:true,hasPendingWrites:false});t.emit('death-aid',d,{fromCache:false,hasPendingWrites:true});assert.equal(t.delivered.length,0);
 t.emit('death-aid',d);t.emit('death-aid',d);assert.equal(t.delivered.length,1);t.emit('death-aid',{...d,sentAt:{toMillis:()=>999998000}});assert.equal(t.delivered.length,1);assert.equal(t.delivered[0].orgId,'school');assert.equal(t.delivered[0].recipientUid,'member');assert.equal(t.delivered[0].visualKind,'death-aid');
 t.emit('general',{kind:'general',actorUid:'member',sentAt:d.sentAt});t.emit('contributions',{kind:'contributions',actorUid:'owner',sentAt:{toMillis:()=>0}});t.emit('general',{kind:'other',actorUid:'owner',sentAt:d.sentAt});assert.equal(t.delivered.length,1);
 const old=t.callbacks['death-aid'].next;t.state={...t.state,orgId:'other'};old({metadata:{fromCache:false,hasPendingWrites:false},exists:()=>true,data:()=>d});assert.equal(t.delivered.length,1);t.service.start();assert.equal(t.stopped,3);t.emit('death-aid',d);assert.equal(t.delivered.length,2);assert.equal(t.delivered[1].orgId,'other');t.service.stop();assert.equal(t.stopped,6);
});
test('only a confirmed online owner can send a preset and confirmation respects workspace changes',async()=>{
 const t=setup();await assert.rejects(t.service.send('general'),/owner/);t.state={...t.state,role:'owner'};await assert.rejects(t.service.send('arbitrary'),/Choose/);t.state={...t.state,browserOnline:false};await assert.rejects(t.service.send('general'),/online/);t.state={...t.state,browserOnline:true};assert.equal(await t.service.send('general'),true);assert.deepEqual(t.writes[0],['organizations/school/teamReminders/general',{kind:'general',actorUid:'member',sentAt:{server:true}}]);
});
test('rejects stale, malformed or future server timestamps and reports listener failure',()=>{
 assert.equal(reminders.validReminder('general',{kind:'general',actorUid:'a',sentAt:{toMillis:()=>1000000000}},1000000000),true);assert.equal(reminders.validReminder('general',{kind:'general',actorUid:'a',sentAt:{toMillis:()=>1000400000}},1000000000),false);assert.equal(reminders.validReminder('general',{kind:'general',actorUid:'a',sentAt:{}},1000000000),false);
 const t=setup();t.service.start();t.callbacks.general.error(new Error('denied'));assert.match(t.errors[0],/unavailable/);assert.equal(t.stopped,3);t.service.start();for(const k of ['general','contributions','death-aid'])t.emit(k,null);assert.equal(t.errors.at(-1),'');
});

test('an in-flight send cannot be duplicated and does not report success in another workspace',async()=>{
 let state={uid:'owner',orgId:'one',role:'owner',memberConfirmed:true,baselineReady:true,online:true,browserOnline:true},finish;
 const api={doc:(_,a,b,c,d)=>[a,b,c,d].join('/'),serverTimestamp:()=>1,setDoc:()=>new Promise(r=>finish=r),onSnapshot:()=>()=>{}};
 const svc=reminders.createWorkspaceReminderService({db:{},api,getContext:()=>state,deliver:()=>true,storage:{getItem:()=>null,setItem:()=>{}}});
 const sending=svc.send('general');await assert.rejects(svc.send('general'),/already being sent/);state={...state,orgId:'two'};finish();assert.equal(await sending,false);
});
test('offline and unconfirmed members never receive stale callbacks',()=>{
 const t=setup();t.service.start();const d={kind:'general',actorUid:'owner',sentAt:{toMillis:()=>999999000}};t.state={...t.state,browserOnline:false};t.emit('general',d);assert.equal(t.delivered.length,0);t.service.start();assert.equal(t.stopped,3);t.state={...t.state,browserOnline:true,memberConfirmed:false};t.service.start();assert.equal(t.delivered.length,0);
});
