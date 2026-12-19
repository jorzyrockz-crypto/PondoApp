'use strict';
// A detected, unambiguous name match completes its own link: exactly one online
// member claims the recorded name (corrected, roster or email) or a previous
// linked record already ties that name to them. Rows with a pending or failed
// reminder stay in Team — failed links are never retried silently.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=html.slice(html.indexOf('// Death Aid lives on specially tagged contribution records.'),html.indexOf('let contributionFormContext=null,'));
assert.ok(source.length>4000,'death aid slice extracted');
function setup({members=[],links=[],reminders=[],role='owner',dirty=false,sources=[],snapshot=null}={}){
 let seq=0;const saved=[],nodes=new Map();
 const ctx={window:{pondoTeamState:{orgId:'team',uid:'owner',role,memberConfirmed:true,baselineReady:true,members,dirty,pushesInFlight:0,pushTimer:null,pendingSnapshot:null,syncError:false,listenerError:false,recoveryLocked:false},pondoCurrentUser:{uid:'owner'},pondoIdentityLinks:{read:async()=>links},pondoLinkReview:{afterSave:(c,items)=>{saved.push(...items)},read:()=>reminders},pondoMemberDisplayName:(uid,f)=>{const m=members.find(x=>x.uid===uid);return m?.directoryName||m?.displayName||m?.email||f},pondoIdentitySources:()=>sources},
  document:{body:{classList:{contains:()=>false}},getElementById:id=>{if(!nodes.has(id))nodes.set(id,{addEventListener(){},hidden:true,dataset:{},value:'',textContent:'',classList:{add(){},remove(){},contains:()=>false},querySelector:()=>null,querySelectorAll:()=>[],replaceChildren(){},appendChild(){},setAttribute(){},focus(){}});return nodes.get(id)}},contributionActivities:[],contributors:[],contributionPayments:[],txs:[],funds:[],auditLog:[],org:{name:'School',location:''},currentSnapshot:()=>snapshot||({}),localDate:()=> '2026-12-18',cents:n=>Math.round(n*100),parseMoney:s=>/^\d+(\.\d{1,2})?$/.test(s)?Math.round(Number(s)*100):null,fmt:n=>'₱'+Number(n).toLocaleString('en-US'),escapeText:s=>String(s??''),makeId:prefix=>prefix+'-'+(++seq),currentActorStamp:()=>null,appAlert:m=>{ctx.alert=m},appConfirm:async()=>true,renderAll:()=>{}};
 vm.createContext(ctx);vm.runInContext(source,ctx);
 return {ctx,saved,run:s=>vm.runInContext(s,ctx)};
}
function drive(rows){return {id:'ca-1',title:'Death Aid: Beneficiary',amount:0,description:'',deathAid:{version:1,subject:'Beneficiary',details:'',date:'',suggested:50,payments:rows.map(([id,memberId,name])=>({id,memberId,name,position:'',expectedAmount:50,amount:0,date:'2026-12-18',method:'',collectedBy:'',source:'personal'}))}}}
test('an unambiguous detected name match links itself with a payment proof',async()=>{
 const t=setup({members:[{uid:'u1',displayName:'Juan Cruz',directoryName:'Juan D. Cruz'}]});
 t.ctx.contributionActivities.push(drive([['p1','m1','JUAN D. CRUZ']]));
 await t.ctx.autoLinkDeathAidRows();
 assert.equal(t.saved.length,1);
 assert.equal(t.saved[0].type,'deathAidMember');assert.equal(t.saved[0].sourceId,'m1');assert.equal(t.saved[0].targetUid,'u1');
 assert.equal(JSON.stringify(t.saved[0].proof),JSON.stringify({activityId:'ca-1',paymentId:'p1',name:'JUAN D. CRUZ',amount:0,date:'2026-12-18'}),'the proof pins the exact saved row');
 assert.equal(t.saved[0].memberName,'Juan D. Cruz','the corrected name displays on the link');
});
test('installments of one member queue a single link',async()=>{
 const t=setup({members:[{uid:'u1',displayName:'A Name'}]});
 t.ctx.contributionActivities.push(drive([['p1','m1','A Name'],['p2','m1','A Name']]));
 await t.ctx.autoLinkDeathAidRows();
 assert.equal(t.saved.length,1);
});
test('a name two members answer to waits for the manual choice in Team',async()=>{
 const t=setup({members:[{uid:'u1',displayName:'Same Name'},{uid:'u2',displayName:'same  name'}]});
 t.ctx.contributionActivities.push(drive([['p1','m1','Same Name']]));
 await t.ctx.autoLinkDeathAidRows();
 assert.equal(t.saved.length,0);
});
test('a previous linked record decides a name variant on its own',async()=>{
 const t=setup({members:[{uid:'u1',displayName:'Maria Clara Santos'}],links:[{sourceType:'deathAidMember',sourceId:'old-row',targetUid:'u1'}],sources:[{type:'deathAidMember',id:'old-row',name:'Old Nickname'}]});
 t.ctx.contributionActivities.push(drive([['p1','m1','Old Nickname']]));
 await t.ctx.autoLinkDeathAidRows();
 assert.equal(t.saved.length,1);assert.equal(t.saved[0].targetUid,'u1','previous linked records are primary evidence');
});
test('rows with a pending or failed reminder and rows already linked are never re-queued',async()=>{
 const t=setup({members:[{uid:'u1',displayName:'A Name'}],reminders:[{type:'deathAidMember',sourceId:'m1',targetUid:'u1',autoFailed:true}]});
 t.ctx.contributionActivities.push(drive([['p1','m1','A Name']]));
 await t.ctx.autoLinkDeathAidRows();
 assert.equal(t.saved.length,0,'failed links stay manual in Team; they are never retried silently');
 const linked=setup({members:[{uid:'u1',displayName:'A Name'}],links:[{sourceType:'deathAidMember',sourceId:'m1',targetUid:'u1'}]});
 linked.ctx.contributionActivities.push(drive([['p1','m1','A Name']]));
 await linked.ctx.autoLinkDeathAidRows();
 assert.equal(linked.saved.length,0);
});
test('only a clean owner or AO workspace links; members and dirty workspaces do nothing',async()=>{
 for(const opts of [{role:'member'},{role:'reviewer'},{dirty:true},{members:[]}]){
  const t=setup({members:[{uid:'u1',displayName:'A Name'}],...opts});
  t.ctx.contributionActivities.push(drive([['p1','m1','A Name']]));
  await t.ctx.autoLinkDeathAidRows();
  assert.equal(t.saved.length,0,JSON.stringify(opts));
 }
});

test('every recorded name of a linked record is evidence, not just the first',async()=>{
 const t=setup({members:[{uid:'u1',displayName:'John Russell Guadalupe'}],
  links:[{sourceType:'deathAidMember',sourceId:'m-old',targetUid:'u1'}],
  sources:[{type:'deathAidMember',id:'m-old',name:'John Russell Guadalupe',conflictingNames:true}],
  snapshot:{contributionActivities:[{id:'old',deathAid:{payments:[{id:'o1',memberId:'m-old',name:'John Russell Guadalupe'},{id:'o2',memberId:'m-old',name:'JOHN RUSSELL L. GUADALUPE'}]}}]}});
 t.ctx.contributionActivities.push(drive([['p1','m-new','JOHN RUSSELL L. GUADALUPE']]));
 await t.ctx.autoLinkDeathAidRows();
 assert.equal(t.saved.length,1,'an older spelling on the same linked account must still decide the name');
 assert.equal(t.saved[0].targetUid,'u1');
});
test('a name already linked in an earlier record decides a name already in Team review',async()=>{
 const t=setup({members:[{uid:'u1',displayName:'Other Name'}],
  links:[{sourceType:'contributor',sourceId:'c-linked',targetUid:'u1'}],
  sources:[{type:'contributor',id:'c-linked',name:'Record Name'}],
  reminders:[{type:'deathAidMember',sourceId:'m1',targetUid:'u1',autoFailed:true}]});
 t.ctx.contributionActivities.push(drive([['p1','m1','Record Name']]));
 await t.ctx.autoLinkDeathAidRows();
 assert.equal(t.saved.length,1,'records decide; the failed attempt is superseded by linked-record evidence');
 const rosterOnly=setup({members:[{uid:'u1',displayName:'A Name'}],reminders:[{type:'deathAidMember',sourceId:'m1',targetUid:'u1',autoFailed:true}]});
 rosterOnly.ctx.contributionActivities.push(drive([['p1','m1','A Name']]));
 await rosterOnly.ctx.autoLinkDeathAidRows();
 assert.equal(rosterOnly.saved.length,0,'without record evidence a failed attempt still waits for Team');
});
test('name suggestions show the corrected record name',()=>{
 const html=fs.readFileSync('index.html','utf8');
 assert.ok(html.includes('function deathAidMemberLabel'),'a shared label helper decides the corrected name');
 assert.ok(html.includes("'Recorded as '+m.name"),'the recorded spelling stays visible beside the corrected name');
 assert.ok(html.includes("form.querySelector('.death-name').value=deathAidMemberLabel(member)"),'picking a suggestion records the corrected name');
});
