'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {resolve}=require('../payment-receiver.js');
const team={orgId:'one',uid:'actor',memberConfirmed:true,baselineReady:true,members:[{uid:'a',displayName:'Alex',email:'a@example.test'},{uid:'b',displayName:'Alex',email:'b@example.test'}]};
const selection={uid:'b',name:'Alex',orgId:'one',actor:'actor'};
const input={team,user:{uid:'actor'},online:true,selection,name:'Alex'};
test('team receivers require an explicitly selected current member, including duplicate names',()=>{
 assert.deepEqual(resolve(input),{receivedBy:'Alex',receivedByUid:'b'});
 for(const changed of [{selection:null},{name:'SELF'},{selection:{...selection,uid:'missing'}},{selection:{...selection,orgId:'other'}},{team:{...team,members:[]}}, {team:{...team,memberConfirmed:false}}, {online:false}])assert.throws(()=>resolve({...input,...changed}));
});
test('offline personal workspaces keep typed names without claiming an account',()=>{
 assert.deepEqual(resolve({team:null,name:'  Alex  '}),{receivedBy:'Alex'});assert.throws(()=>resolve({team:null,name:' '}));
});
test('payment forms persist selected receiver IDs and Other Funds retains audited corrections',()=>{
 const fs=require('node:fs'),html=fs.readFileSync('index.html','utf8'),autocomplete=fs.readFileSync('member-autocomplete.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
 assert.match(html,/payment-receiver\.js\?v=210/);assert.match(sw,/payment-receiver\.js\?v=210/);
 assert.match(autocomplete,/'cReceivedBy','cBatchReceived'/);assert.match(autocomplete,/classList\.contains\('death-collector'\)/);
 assert.match(html,/selectedPaymentReceiver\(document\.getElementById\('cReceivedBy'\)\)/);
 assert.match(html,/selectedPaymentReceiver\(document\.getElementById\('cBatchReceived'\)\)/);
 assert.match(html,/selectedPaymentReceiver\(form\.querySelector\('\.death-collector'\)\)/);
 assert.match(html,/selectedPaymentReceiver\(document\.getElementById\('otherReceivedBy'\),state\.receiver\)/);
 assert.match(html,/action:'edit Other Funds payment'/);
});
test('historical receiver correction preserves money and records before/after, rejecting stale or remitted entries',async()=>{
 const fs=require('node:fs'),vm=require('node:vm'),html=fs.readFileSync('index.html','utf8');
 const start=html.indexOf('async function correctPaymentReceiver('),end=html.indexOf('let contributionReceiptReading=false;',start);assert.ok(start>=0&&end>start);
 const team={orgId:'one',uid:'actor',memberConfirmed:true,baselineReady:true,members:[{uid:'b',displayName:'Alex',email:'b@example.test'}]},payments=[{id:'p',receivedBy:'SELF',amount:42,txId:'tx'}],audit=[],alerts=[];
 const ctx={window:{pondoTeamState:team,pondoCurrentUser:{uid:'actor'},PondoPaymentReceiver:{resolve}},navigator:{onLine:true},workspaceEditorAllowed:()=>true,donationContext:()=>team.orgId,contributionPayments:payments,deathAidActivities:()=>[{id:'d',deathAid:{payments:[{id:'dp',amount:42,remittance:{id:'r'}}]}}],cents:n=>Math.round(n*100),appAlert:x=>alerts.push(x),appReasonPrompt:async(_msg,choices)=>choices[1],appConfirm:async()=>true,auditLog:audit,makeId:()=> 'audit',currentActorStamp:()=>({uid:'actor'}),renderAll(){},activeContributionDetail:null,deathAidActiveId:null};
 vm.createContext(ctx);vm.runInContext(html.slice(start,end),ctx);
 await ctx.correctPaymentReceiver('contribution','a','p');assert.equal(payments[0].receivedBy,'Alex');assert.equal(payments[0].receivedByUid,'b');assert.equal(payments[0].amount,42);assert.equal(payments[0].txId,'tx');assert.equal(audit[0].before.name,'SELF');assert.equal(audit[0].after.uid,'b');
 await ctx.correctPaymentReceiver('death','d','dp');assert.equal(audit.length,1);assert.match(alerts.at(-1),/already remitted/);
 ctx.appConfirm=async()=>{payments[0].amount=43;return true};await ctx.correctPaymentReceiver('contribution','a','p');assert.equal(audit.length,1);assert.match(alerts.at(-1),/changed/);
});
