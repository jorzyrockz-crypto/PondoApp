'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
async function setup(){
 const {createIdentityLinkService}=await import('../identity-links.mjs');
 const state={orgId:'team',uid:'manager',role:'owner',memberConfirmed:true,baselineReady:true,online:true};
 const data=new Map([
  ['organizations/team/members/manager',{uid:'manager',role:'owner'}],['organizations/team/members/u',{uid:'u'}],
  ['organizations/team/data/snapshot',{contributors:[{id:'old',activityId:'a',period:'2026-01',name:'Before',expected:10},{id:'new',activityId:'a',period:'2026-02',name:'Copied',expected:20}]}],
  ['organizations/team/identityLinks/contributor~old',{targetUid:'u',revision:1}]
 ]),writes=[];let seq=0;
 const ref=path=>({path,id:path.split('/').at(-1)}),api={
  collection:(_db,...p)=>ref(p.join('/')),
  doc:(base,...p)=>p.length?ref((base?.path?base.path+'/':'')+p.join('/')):ref(base.path+'/event'+(++seq)),
  runTransaction:async(_db,fn)=>{const staged=[];const result=await fn({get:async r=>({exists:()=>data.has(r.path),data:()=>data.get(r.path)}),set:(r,d)=>staged.push([r.path,d])});for(const [p,d] of staged){data.set(p,d);writes.push([p,d])}return result;},
  serverTimestamp:()=>'<server>',query:()=>{},where:()=>{},limit:()=>{},getDocsFromServer:()=>{}
 };
 const service=createIdentityLinkService({db:{},api,getState:()=>state,getUser:()=>({uid:'manager'})});
 return {data,writes,state,service};
}
const proof={activityId:'a',sourcePeriod:'2026-01',period:'2026-02',name:'Copied',expected:20};
const args={sourceId:'old',copyId:'new',proof};
test('rollover carries a confirmed ID link with normal paired history, without modifying snapshot',async()=>{const x=await setup(),before=JSON.stringify(x.data.get('organizations/team/data/snapshot'));const result=await x.service.propagateRollover(args);assert.equal(result.targetUid,'u');assert.equal(x.writes.length,2);const [link,event]=x.writes.map(x=>x[1]);assert.equal(link.targetUid,'u');assert.equal(link.sourceId,'new');assert.equal(link.lastEventId,'event1');assert.equal(event.action,'link');assert.equal(event.previousUid,null);assert.equal(event.targetUid,'u');assert.equal(event.linkId,'contributor~new');assert.equal(JSON.stringify(x.data.get('organizations/team/data/snapshot')),before);await x.service.propagateRollover(args);assert.equal(x.writes.length,2)});
test('rollover refuses missing, stale, conflicting and unauthorized records',async()=>{
 for(const mode of ['offline','pending','role','no-actor','no-target','unlinked','missing-copy','changed-copy','changed-activity','changed-period','conflict']){
  const x=await setup(),snapshot=x.data.get('organizations/team/data/snapshot');
  if(mode==='offline')x.state.online=false;if(mode==='pending')x.state.pendingSnapshot={};if(mode==='role')x.state.role='reviewer';if(mode==='no-actor')x.data.delete('organizations/team/members/manager');if(mode==='no-target')x.data.delete('organizations/team/members/u');if(mode==='unlinked')x.data.delete('organizations/team/identityLinks/contributor~old');if(mode==='missing-copy')snapshot.contributors.pop();if(mode==='changed-copy')snapshot.contributors[1].expected=21;if(mode==='changed-activity')snapshot.contributors[1].activityId='different';if(mode==='changed-period')snapshot.contributors[0].period='2025-12';if(mode==='conflict')x.data.set('organizations/team/identityLinks/contributor~new',{targetUid:'other',revision:1});
  await assert.rejects(x.service.propagateRollover(args),undefined,mode);assert.equal(x.writes.length,0,mode);
 }
});
test('rollover does not infer an account from matching names',async()=>{const x=await setup();x.data.delete('organizations/team/identityLinks/contributor~old');x.data.get('organizations/team/data/snapshot').contributors[0].name='Copied';await assert.rejects(x.service.propagateRollover(args),/no confirmed active link/);assert.equal(x.writes.length,0)});
