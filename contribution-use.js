/* Separate use-of-collections register; never changes member payments or fund cash. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PondoContributionUse=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const money=value=>{if((typeof value!=='number'&&typeof value!=='string')||!/^\d+(\.\d{1,2})?$/.test(String(value)))throw Error('Invalid collection amount.');const n=Math.round(Number(value)*100);if(!Number.isSafeInteger(n))throw Error('Collection amount is too large.');return n;};
 function summary(snapshot,id){
  const a=snapshot.contributionActivities.find(x=>x.id===id);if(!a||a.deathAid||a.fundraising)throw Error('Choose a standard contribution activity.');
  const people=new Set(snapshot.contributors.filter(p=>p.activityId===id).map(p=>p.id));
  const events=[];let collected=0,used=0,transferred=0;
  const add=(date,amount)=>{events.push({date:date||'',amount});};
  for(const p of snapshot.contributionPayments.filter(p=>people.has(p.contributorId)&&p.method==='personal')){const n=money(p.amount);collected+=n;add(p.date,n);}
  for(const f of snapshot.funds.filter(f=>f.sourceType==='contribution'&&f.sourceId===id)){const n=money(f.initialAmount);transferred+=n;add(f.dateReceived,-n);}
  for(const t of snapshot.txs.filter(t=>t.type==='IN'&&t.sourceType==='contribution'&&t.sourceId===id)){const n=money(t.amount);transferred+=n;add(t.date,-n);}
  if(a.collectionUses!==undefined&&!Array.isArray(a.collectionUses))throw Error('Collection use history needs review.');
  const ids=new Set();for(const u of a.collectionUses||[]){if(!u.id||ids.has(u.id))throw Error('Collection use history needs review.');ids.add(u.id);if(u.voided)continue;const n=money(u.amount);if(!n)throw Error('Invalid collection use.');used+=n;add(u.date,-n);}
  if(![collected,used,transferred,collected-used-transferred].every(Number.isSafeInteger))throw Error('Collection totals are too large.');
  let running=0;for(const date of [...new Set(events.map(e=>e.date))].sort()){running+=events.filter(e=>e.date===date).reduce((n,e)=>n+e.amount,0);if(running<0)throw Error('Collections would be negative on a recorded date.');}
  const remaining=collected-used-transferred;
  return {collected,used,transferred,remaining,status:collected>0&&remaining===0&&used===collected?'Fully used for purpose':remaining===0&&transferred>0?'Transferred / used':used>0?'Partly used for purpose':'Not yet used'};
 }
 function validate(snapshot,id,record){
  const a=snapshot.contributionActivities.find(a=>a.id===id);if(!a||a.archived||a.pendingDeletion)throw Error('This activity is not open for recording use.');
  if(!record.id||!(record.description||'').trim()||!(record.recipient||'').trim()||!/^\d{4}-\d{2}-\d{2}$/.test(record.date)||Number.isNaN(Date.parse(record.date))||new Date(record.date+'T00:00:00Z').toISOString().slice(0,10)!==record.date)throw Error('Enter a purpose, recipient and valid date.');
  if(money(record.amount)<=0)throw Error('Enter an amount greater than zero.');
  const copy={...snapshot,contributionActivities:snapshot.contributionActivities.map(x=>x.id===id?{...x,collectionUses:[...(x.collectionUses||[]),record]}:x)};return summary(copy,id);
 }
 return {summary,validate};
});
