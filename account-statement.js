/* Read-only individual statement projection. No records or identity links are saved. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PondoAccountStatement=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const norm=s=>String(s||'').trim().replace(/\s+/g,' ').toLocaleLowerCase();
 const key=(...parts)=>JSON.stringify(parts);
 const money=v=>{if(v===null||v===undefined||v==='')return null;const n=Number(v),c=Math.round(n*100);return Number.isFinite(n)&&Number.isSafeInteger(c)?c:null};
 const text=v=>typeof v==='string'?v:'';
 // A direct or reverse source reference makes a transaction non-independent.
 // Ambiguous records are excluded rather than counted twice.
 function related(data,t){return !!(t.contributionPaymentId||t.deathAidPaymentId||t.deathAidActivityId||t.payableId||(data.payments||[]).some(p=>p?.txId===t.id)||(data.activities||[]).some(a=>(a?.deathAid?.payments||[]).some(p=>p?.txId===t.id)));}
 function candidates(data,member,alias){
  const names=new Set([member?.displayName,alias].map(norm).filter(Boolean)),matches=n=>names.has(norm(n))&&!!norm(n),out=[];
  const linkMap=new Map((data.identityLinks||[]).filter(x=>x?.targetUid).map(x=>[key(x.sourceType,x.sourceId),x.targetUid]));
  const status=(type,id)=>linkMap.get(key(type,id))||null;
  for(const p of data.contributors||[]){if(!p||typeof p.id!=='string')continue;const target=status('contributor',p.id);if(target&&target!==member?.uid||!target&&!matches(p.name))continue;const a=(data.activities||[]).find(x=>x.id===p.activityId&&!x.deathAid);if(!a)continue;out.push({key:key('contribution',p.id),kind:'contribution',name:p.name,description:(a.title||'Contribution')+(p.period?' · '+p.period:'')+(a.archived?' · Archived':'')+' · Record '+p.id,date:p.period||a.dueDate||'',amount:money(p.expected),linked:target===member?.uid,linkKind:target?'identity':'',sample:!!(p.sampleData||a.sampleData)});}
  // Orphaned receipts are selectable only through their recorded name or explicit source link.
  for(const p of data.payments||[]){if(typeof p?.id!=='string')continue;const person=(data.contributors||[]).find(c=>c.id===p.contributorId),activity=person&&(data.activities||[]).find(a=>a.id===person.activityId&&!a.deathAid);if(activity)continue;const target=status('contributor',p.contributorId),name=person?.name||p.name;if(target&&target!==member?.uid||!target&&!matches(name))continue;out.push({key:key('contributionPayment',p.id),kind:'contributionPayment',name,description:'Unmatched contribution payment · '+p.id,date:text(p.date),amount:money(p.amount),linked:target===member?.uid,linkKind:target?'identity':'',sample:!!p.sampleData});}
  for(const a of data.activities||[])for(const p of a?.deathAid?.payments||[]){if(typeof a.id!=='string'||typeof p?.id!=='string')continue;const target=status('deathAidMember',p.memberId);if(target&&target!==member?.uid||!target&&!matches(p.name))continue;out.push({key:key('death',a.id,p.id),kind:'death',name:p.name,description:(a.deathAid.kind==='medical'?'Medical Aid: ':'Death Aid: ')+(a.deathAid.subject||'Record')+(p.source==='fund'?' · Fund-supported':p.source==='personal'?' · Personal':' · Source unavailable')+(p.position?' · '+p.position:'')+' · Record '+p.id,date:text(p.date),amount:money(p.amount),linked:target===member?.uid,linkKind:target?'identity':'',sample:!!(a.sampleData||p.sampleData)});}
  for(const p of data.otherPayments||[]){if(typeof p?.id!=='string')continue;const target=status('otherPayer',p.id);if(target&&target!==member?.uid||!target&&!matches(p.paidBy))continue;out.push({key:key('other',p.id),kind:'other',name:p.paidBy,description:(p.purpose||'Other Funds payment')+' · Record '+p.id,date:text(p.date),amount:money(p.amount),linked:target===member?.uid,linkKind:target?'identity':'',sample:!!p.sampleData});}
  for(const t of data.transactions||[]){if(typeof t?.id!=='string'||related(data,t))continue;const donation=!!t.cashDonation,type=donation?'donationDonor':'transactionCounterparty',name=donation?t.cashDonation.donor:t.payee,target=status(type,t.id);if(target&&target!==member?.uid||!target&&!matches(name))continue;out.push({key:key(donation?'donation':'transaction',t.id),kind:donation?'donation':'transaction',name,description:(t.description||'Transaction')+' · Record '+t.id,date:text(t.date),amount:money(t.amount),linked:target===member?.uid,linkKind:target?'identity':'',sample:!!t.sampleData});}
  for(const h of data.handovers||[]){if(typeof h?.id!=='string'||!Number.isInteger(h.attempt)||!member?.uid||![h.senderUid,h.receiverUid].includes(member.uid))continue;out.push({key:key('handover',h.id,h.attempt),kind:'handover',name:h.senderUid===member.uid?'Sender':'Receiver',description:'Other Funds custody · '+(h.payment?.purpose||'Payment')+' · '+h.status,date:text(h.date),amount:money(h.payment?.amount),linked:true,linkKind:'handover',sample:!!h.payment?.sampleData});}
  for(const e of data.audits||[]){const p=e?.action==='void contribution payment'?e.record:e?.linkedContribution;if(p&&typeof e.id==='string'){const person=(data.contributors||[]).find(x=>x.id===p.contributorId),a=(data.activities||[]).find(x=>x.id===person?.activityId),target=status('contributor',p.contributorId);if(target===member?.uid||(!target&&person&&matches(person.name)))out.push({key:key('void',e.id),kind:'void',name:person?.name||'Recorded contributor',description:'Voided contribution: '+(a?.title||'Activity unavailable'),date:text(e.timestamp),amount:money(p.amount),linked:target===member?.uid,linkKind:target?'identity':'',sample:!!(e.sampleData||p.sampleData)});}else if(e?.action==='void death aid payment'&&typeof e.id==='string'){const target=status('deathAidMember',e.record?.memberId);if(target===member?.uid||(!target&&matches(e.record?.name)))out.push({key:key('void',e.id),kind:'void',name:e.record.name,description:text(e.record.description)||'Voided Death Aid payment',date:text(e.timestamp),amount:money(e.record.amount),linked:target===member?.uid,linkKind:target?'identity':'',sample:!!(e.sampleData||e.record.sampleData)});}}
  for(const r of data.refundRows||[]){if(typeof r?.id!=='string'||r.conflict)continue;const target=status('refundRecipient',r.id);if(r.payeeUid&&target&&r.payeeUid!==target)continue;const recipient=r.payeeUid||target,linked=!!member?.uid&&recipient===member.uid;if(!linked&&(recipient||!matches(r.payee)))continue;out.push({key:key('refund',r.id),kind:'refund',name:r.payee||'Recorded recipient',description:(r.description||'Refund')+' · Record '+r.id,date:text(r.date),amount:Number.isSafeInteger(r.amount)?r.amount:null,linked,linkKind:target?'identity':'',sample:!!r.bill?.sampleData});}
  return out.sort((a,b)=>a.kind.localeCompare(b.kind)||a.description.localeCompare(b.description)||a.date.localeCompare(b.date)||a.key.localeCompare(b.key));
 }
 // A confirmed empty register is different from an unconfirmed/missing source.
 // Name matches are review candidates only; they never contribute to the total.
 // The current register stores identities on payment rows, including amount:0
 // awaiting-payment placeholders. Existence is independent of a positive amount.
 function hasDeathAidMember(data,sourceId){return typeof sourceId==='string'&&!!sourceId&&(Array.isArray(data?.activities)?data.activities:[]).some(a=>Array.isArray(a?.deathAid?.payments)&&a.deathAid.payments.some(p=>p?.memberId===sourceId));}
 function missingIdentityLinks(data,member){return (Array.isArray(data?.identityLinks)?data.identityLinks:[]).filter(l=>l?.targetUid&&l.targetUid===member?.uid&&(l.sourceType==='deathAidMember'?!hasDeathAidMember(data,l.sourceId):l.sourceType==='contributor'&&!(Array.isArray(data?.contributors)?data.contributors:[]).some(p=>p?.id===l.sourceId)));}
 // Money stored on drives/member rows is pesos; all projection math is centavos.
 // One member identity in one drive is ONE obligation, even with instalments.
 function deathObligations(data,choices){
  const activities=Array.isArray(data?.activities)?data.activities:[],rows=a=>Array.isArray(a?.deathAid?.payments)?a.deathAid.payments.filter(p=>p&&typeof p==='object'):[];
  const selected=choices?new Set(choices):null,groups=new Map(),chosenGroups=new Set();
  if(selected)for(const a of activities)for(const p of rows(a))if(selected.has(key('death',a.id,p.id)))chosenGroups.add(key(a.id,p.memberId));
  for(const a of activities)for(const p of rows(a)){
   if(selected&&!chosenGroups.has(key(a.id,p.memberId)))continue;
   const id=key(a.id,p.memberId);if(!groups.has(id))groups.set(id,{activityId:a.id,memberId:p.memberId,title:(a.deathAid.kind==='medical'?'Medical Aid: ':'Death Aid: ')+(a.deathAid.subject||'Record'),payments:[],drive:a.deathAid});groups.get(id).payments.push(p);
  }
  return [...groups.values()].map(g=>{
   const sum=xs=>xs.reduce((n,x)=>n===null||x===null||x<0||!Number.isSafeInteger(n+x)?null:n+x,0),paid=sum(g.payments.map(p=>money(p.amount)));
   const explicit=g.payments.filter(p=>Object.prototype.hasOwnProperty.call(p,'expectedAmount')).map(p=>money(p.expectedAmount));
   const raw=g.drive.requiredAmount??g.drive.suggested,drive=raw===null||raw===undefined||raw===''?null:money(raw);
   const ids=new Set();let duplicate=false;for(const p of g.payments){if(!p.id||!p.memberId||ids.has(p.id))duplicate=true;ids.add(p.id);}
   let expected=explicit.length?explicit[0]:drive!==null&&drive>0?drive:paid>0?paid:null;
   if(duplicate||explicit.some(x=>x===null||x<0||x!==expected)||expected<0||paid===null||(!explicit.length&&raw!=null&&raw!==''&&(drive===null||drive<0)))expected=null;
   const outstanding=expected===null||paid===null?null:Math.max(0,expected-paid);
   const {drive:ignored,...group}=g;return {...group,expected,paid,outstanding,review:outstanding===null,waived:expected===0};
  });
 }
 function obligationSummary(report){
  const sum=xs=>xs.reduce((n,x)=>n===null||!Number.isSafeInteger(x)||x<0||!Number.isSafeInteger(n+x)?null:n+x,0);
  const ds=report.deathObligations||[],contributionOutstanding=sum(report.contributions.map(c=>c.balance===null?null:Math.max(0,c.balance))),deathAidExpected=sum(ds.map(d=>d.expected)),deathAidPaid=sum(ds.map(d=>d.paid)),deathAidOutstanding=sum(ds.map(d=>d.outstanding));
  return {contributionOutstanding,deathAidExpected,deathAidPaid,deathAidOutstanding,unpaidCount:ds.some(d=>d.review)?null:ds.filter(d=>d.outstanding>0).length,outstanding:sum([contributionOutstanding,deathAidOutstanding])};
 }
 // Remittance is custody of collected cash, never settlement/forgiveness of a due.
 function deathObligationStage(d){
  if(d.review||d.outstanding===null)return 'review';if(d.outstanding>0)return 'payment';
  const paid=d.payments.filter(p=>Number(p.amount)>0);return !paid.length?'waived':paid.every(p=>p.remittance)?'handed':'handover';
 }
 function deathDriveSummary(activity){
  const obligations=deathObligations({activities:[activity]}),summary=obligationSummary({contributions:[],deathObligations:obligations}),payments=activity?.deathAid?.payments||[];
  const sum=rows=>rows.reduce((total,p)=>{const n=money(p.amount);return total===null||n===null||n<0||!Number.isSafeInteger(total+n)?null:total+n},0);
  const totalCollected=sum(payments),awaitingHandover=sum(payments.filter(p=>!p.remittance)),handedOver=sum(payments.filter(p=>p.remittance)),remainingBalance=summary.deathAidOutstanding,unpaidCount=summary.unpaidCount,review=obligations.some(d=>d.review)||totalCollected===null;
  const stage=awaitingHandover>0?'Awaiting remittance':handedOver>0?'Remitted':'Collecting';
  return {obligations,totalCollected,awaitingHandover,handedOver,remainingBalance,unpaidCount,review,status:stage+(review?' · Review needed':unpaidCount?' · '+unpaidCount+' unpaid':'')};
 }
 function deathSummary(data,member,{linksConfirmed=false,reason='',complete=true,alias=''}={}){
  const reasons=[],links=(Array.isArray(data?.identityLinks)?data.identityLinks:[]).filter(l=>l?.sourceType==='deathAidMember'&&l.targetUid===member?.uid),entries=[],unresolved=[];
  // Review candidates include the corrected directory name: rows are recorded
  // under it, so the account name alone would miss them and quietly settle.
  const nameKeys=new Set([member?.displayName,alias].map(norm).filter(Boolean));
  if(!linksConfirmed)reasons.push(reason||'Death Aid identity links have not been confirmed online.');
  if(!member?.uid)reasons.push('Your workspace member profile is not confirmed. Refresh Team after joining or switching workspaces.');
  const activities=data?.activities;
  let valid=complete&&Array.isArray(activities)&&Array.isArray(data?.identityLinks),total=0;
  const activityIds=new Set(),ids=new Set(),linked=new Set(links.map(l=>l.sourceId)),targets=new Map((Array.isArray(data?.identityLinks)?data.identityLinks:[]).filter(l=>l?.sourceType==='deathAidMember'&&l.targetUid).map(l=>[l.sourceId,l.targetUid]));
  for(const a of Array.isArray(activities)?activities:[]){if(!a||typeof a!=='object'){valid=false;continue;}if(a.deathAid==null)continue;if(typeof a.id!=='string'||!a.id||activityIds.has(a.id))valid=false;activityIds.add(a.id);if(!Array.isArray(a.deathAid?.payments)){valid=false;continue;}
   for(const p of a.deathAid.payments){if(!p||typeof p!=='object'){valid=false;continue;}if(typeof p.id!=='string'||!p.id||typeof p.memberId!=='string'||!p.memberId)valid=false;const mine=linked.has(p.memberId),pName=norm(p.name),suggested=!targets.has(p.memberId)&&!!pName&&nameKeys.has(pName);if(!mine&&!suggested)continue;
    if(suggested)unresolved.push({activityId:a.id,paymentId:p.id,memberId:p.memberId,name:p.name});
    if(!mine)continue;entries.push({activity:a,payment:p});const n=money(p.amount),id=key(a.id,p.id);
    if(typeof a.id!=='string'||!a.id||typeof p.id!=='string'||!p.id||ids.has(id)||n===null||n<0||!Number.isSafeInteger(total+n)){valid=false;continue;}ids.add(id);total+=n;
   }
  }
  if(!valid)reasons.push('Death Aid records are incomplete, truncated, or contain invalid/duplicate payment entries. Sync and review the register before relying on a total.');
  const missing=links.filter(l=>!hasDeathAidMember(data,l.sourceId));
  for(const l of missing)reasons.push('Linked Death Aid member ID '+l.sourceId+' is a Missing / deleted record in the loaded register. Ask an Owner or Administrative Officer to review and Unlink this exact source ID in Link Accounts after syncing; confirming the link alone does not restore the record.');
  if(unresolved.length)reasons.push(unresolved.length+' unreviewed Death Aid name-match candidate(s): '+unresolved.map(p=>'member ID '+(p.memberId||'missing')+' in activity '+(p.activityId||'missing')).join('; ')+'. Review the recorded identity in Team; a name match is not a verified link.');
  const obligations=deathObligations(data,entries.map(e=>key('death',e.activity.id,e.payment.id)));
  if(obligations.some(d=>d.review))reasons.push('Death Aid required amount is missing or inconsistent. Owner or Administrative Officer review is required; no outstanding balance was guessed.');
  const summary=obligationSummary({contributions:[],deathObligations:obligations});
  if(reasons.length)for(const field of ['deathAidExpected','deathAidPaid','deathAidOutstanding','unpaidCount','outstanding'])summary[field]=null;
  return {...summary,total:reasons.length?null:total,reasons,links,missing,unresolved,entries,obligations,empty:!reasons.length&&!entries.length};
 }
 function project(data,choices,from,to){
  const selected=new Set(choices),result={contributions:[],contributionPayments:[],death:[],other:[],refunds:[],donations:[],transactions:[],handovers:[],voids:[],undatedExcluded:0};
  function inRange(value){const date=text(value).slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){if(from||to){result.undatedExcluded++;return false}return true;}return (!from||date>=from)&&(!to||date<=to);}
  for(const p of data.contributors||[]){if(!selected.has(key('contribution',p.id)))continue;const a=(data.activities||[]).find(x=>x.id===p.activityId&&!x.deathAid);if(!a)continue;const all=(data.payments||[]).filter(x=>x.contributorId===p.id),expected=money(p.expected),allPaid=all.reduce((sum,x)=>{const n=money(x.amount);return sum===null||n===null||!Number.isSafeInteger(sum+n)?null:sum+n},0);const payments=all.filter(x=>inRange(x.date)).map(x=>({date:text(x.date),amount:money(x.amount),method:x.method==='fund'?'Fund-paid on behalf':x.method==='raised'?'Fundraising received':x.method==='personal'?'Personal payment':'Method unavailable',reference:text(x.reference),receivedBy:text(x.receivedBy),sample:!!x.sampleData,id:x.id}));result.contributions.push({id:p.id,activityId:a.id,title:text(a.title)||'Contribution',period:text(p.period),archived:!!a.archived,sample:!!(a.sampleData||p.sampleData),expected,paid:allPaid,balance:expected===null||allPaid===null||!Number.isSafeInteger(expected-allPaid)?null:expected-allPaid,payments});}
  for(const p of data.payments||[]){if(!selected.has(key('contributionPayment',p.id))||!inRange(p.date))continue;result.contributionPayments.push({id:p.id,contributorId:p.contributorId,date:text(p.date),amount:money(p.amount),reference:text(p.reference),method:p.method==='fund'?'Fund-paid on behalf':p.method==='raised'?'Fundraising received':p.method==='personal'?'Personal payment':'Method unavailable'});}
  for(const a of data.activities||[])for(const p of a?.deathAid?.payments||[]){if(!selected.has(key('death',a.id,p.id))||!inRange(p.date))continue;result.death.push({id:p.id,activityId:a.id,date:text(p.date),title:(a.deathAid.kind==='medical'?'Medical Aid: ':'Death Aid: ')+(a.deathAid.subject||'Record'),amount:money(p.amount),method:(p.source==='fund'?'Fund-supported':p.source==='personal'?'Personal payment':'Source unavailable')+(p.method?' · '+p.method:''),status:p.remittance?'Remitted '+text(p.remittance.date)+' to '+text(p.remittance.receiver):(money(p.amount)||0)>0?'Awaiting remittance':'Awaiting payment',reference:text(p.collectedBy)?'Collected by '+p.collectedBy:'',sample:!!(a.sampleData||p.sampleData)});}
  for(const p of data.otherPayments||[]){if(!selected.has(key('other',p.id))||!inRange(p.date))continue;result.other.push({id:p.id,date:text(p.date),title:text(p.purpose)||'Other Funds payment',amount:money(p.amount),status:typeof data.handoverStatus==='function'?data.handoverStatus(p):'Unavailable',receivedBy:text(p.receivedBy),sample:!!p.sampleData});}
  for(const t of data.transactions||[]){if(!t||related(data,t))continue;const donation=!!t.cashDonation,kind=donation?'donation':'transaction';if(!selected.has(key(kind,t.id))||!inRange(t.date))continue;const row={id:t.id,date:text(t.date),title:text(t.description)||(donation?'Cash donation':'Transaction'),amount:money(t.amount),direction:t.type==='IN'?'Fund income':t.type==='OUT'?'Fund expense':'Direction unavailable',reference:text(t.receiptNo),sample:!!t.sampleData};(donation?result.donations:result.transactions).push(row);}
  for(const h of data.handovers||[]){if(!selected.has(key('handover',h?.id,h?.attempt))||!inRange(h.date))continue;result.handovers.push({id:h.id,date:text(h.date),title:'Other Funds custody: '+(h.payment?.purpose||'Payment'),amount:money(h.payment?.amount),sender:text(h.sender),receiver:text(h.receiver),status:text(h.status),sample:!!h.payment?.sampleData});}
  for(const r of data.refundRows||[]){if(!selected.has(key('refund',r.id))||r.conflict)continue;const events=(r.events||[]).filter(e=>inRange(e.date)).map(e=>({date:text(e.date),label:text(e.label),amount:Number.isSafeInteger(e.amount)?e.amount:null,reference:text(e.reference),reason:text(e.reason)}));const showRequest=inRange(r.date);if(!showRequest&&!events.length)continue;result.refunds.push({id:r.id,date:text(r.date),title:text(r.description)||'Refund',payee:text(r.payee),amount:Number.isSafeInteger(r.amount)?r.amount:null,status:text(r.status),linked:!!r.payeeUid,showRequest,events,sample:!!r.bill?.sampleData});}
  for(const e of data.audits||[]){if(!selected.has(key('void',e?.id))||!inRange(e.timestamp))continue;const p=e.action==='void contribution payment'?e.record:e.linkedContribution||e.record;result.voids.push({date:text(e.timestamp),title:text(e.record?.description)||'Voided payment',amount:money(p?.amount),reason:text(e.reason),sample:!!(e.sampleData||p?.sampleData)});}
  result.deathObligations=deathObligations(data,choices);result.summary=obligationSummary(result);
  for(const row of result.death){const obligation=result.deathObligations.find(d=>d.activityId===row.activityId&&d.payments.some(p=>p.id===row.id));Object.assign(row,{expected:obligation?.expected??null,paid:obligation?.paid??null,outstanding:obligation?.outstanding??null});}
  return result;
 }
 // Read-only unified ledger. Keep obligation-level balances (no cross-record credit offset).
 function unifiedLedger(report){
  const total=xs=>xs.reduce((n,v)=>n===null||!Number.isSafeInteger(v)||!Number.isSafeInteger(n+v)?null:n+v,0);
  const contributions=[...(report.contributions||[])].sort((a,b)=>(a.period||'9999').localeCompare(b.period||'9999')||a.title.localeCompare(b.title)||String(a.id).localeCompare(String(b.id))).map(c=>({...c,details:[...(c.payments||[])].sort((a,b)=>(a.date||'').localeCompare(b.date||'')),status:c.balance===null?'Review needed':c.balance<=0?'Paid':c.paid>0?'Partial':'Unpaid'}));
  const death=(report.deathObligations||[]).map(d=>{const details=(report.death||[]).filter(p=>p.activityId===d.activityId&&d.payments.some(x=>x.id===p.id)).sort((a,b)=>(a.date||'').localeCompare(b.date||''));const paidRows=d.payments.filter(p=>Number(p.amount)>0);return {...d,balance:d.outstanding,details,status:d.review?'Review needed':d.waived?'Waived':d.outstanding>0?(d.paid>0?'Partial':'For Payment'):paidRows.length&&paidRows.every(p=>p.remittance)?'Paid · Remitted':'Paid · Awaiting remittance'};});
  const contributionIds=new Set(contributions.flatMap(c=>c.details.map(p=>p.id))),deathIds=new Set(death.flatMap(d=>d.details.map(p=>key(p.activityId,p.id))));
  const unmatchedContributions=(report.contributionPayments||[]).filter(p=>!contributionIds.has(p.id));
  const unmatchedDeath=(report.death||[]).filter(p=>!deathIds.has(key(p.activityId,p.id)));
  const totals=rows=>({expected:total(rows.map(r=>r.expected)),paid:total(rows.map(r=>r.paid)),balance:total(rows.map(r=>r.balance===null?null:Math.max(0,r.balance)))});
  return {contributions,death,unmatchedContributions,unmatchedDeath,contributionTotals:totals(contributions),deathTotals:totals(death)};
 }
 // Presentation only: never change the projection or the user's record selections.
 function visibleSections(report,sections,hideEmpty){
  const has={contributions:report.contributions.length>0||(report.contributionPayments||[]).length>0,contributionPayments:report.contributions.some(c=>c.payments.length>0)||(report.contributionPayments||[]).length>0,death:report.death.length>0||(report.deathObligations||[]).length>0,refunds:report.refunds.some(r=>r.showRequest||r.events.some(e=>sections.voids||!/voided/i.test(e.label))),other:report.other.length>0,donations:report.donations.length>0,transactions:report.transactions.length>0,handovers:report.handovers.length>0,voids:report.voids.length>0};
  const visible={};for(const key of Object.keys(sections))visible[key]=!!sections[key]&&(!hideEmpty||has[key]);
  visible.contributionPayments=visible.contributions&&(!hideEmpty||has.contributionPayments);
  const empty=hideEmpty?Object.keys(sections).filter(key=>sections[key]&&!has[key]):[];
  if(hideEmpty&&visible.contributions&&!has.contributionPayments)empty.unshift('contributionPayments');
  return {visible,empty};
 }
 return {unifiedLedger,candidates,project,visibleSections,deathSummary,deathObligations,deathObligationStage,deathDriveSummary,obligationSummary,hasDeathAidMember,missingIdentityLinks};
});
