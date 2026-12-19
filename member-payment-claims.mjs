import { refundReceiptDigest } from './member-refund-service.mjs?v=209';

// Claims are assertions, not ledger entries. This client transaction prevents
// accidental duplication/concurrent edits, not malicious editor writes. Rules
// cannot validate aggregates or an exact append to the snapshot arrays.
export function validPaymentClaim(r) {
 const date=typeof r?.paymentDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.paymentDate)?new Date(r.paymentDate+'T00:00:00Z'):null;
 return !!(r && (r.obligationType===undefined||r.obligationType==='deathAid') && Object.keys(r).every(k=>claimFields.includes(k) || ['status','createdAt','decidedBy','decidedAt','decisionReason','paymentId'].includes(k)) && typeof r.uid==='string' && r.uid.length>0 && r.uid.length<=128 && !r.uid.includes('/') &&
  typeof r.contributorId==='string' && /^[A-Za-z0-9_-]{1,160}$/.test(r.contributorId) &&
  typeof r.activityId==='string' && /^[A-Za-z0-9_-]{1,160}$/.test(r.activityId) &&
  Number.isSafeInteger(r.amountCents) && r.amountCents>0 && r.amountCents<=1000000000 &&
  typeof r.channel==='string' && r.channel.trim() && r.channel.length<=160 &&
  typeof r.reference==='string' && r.reference.length<=160 && date && !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10)===r.paymentDate &&
  (r.receiptDigest===undefined || (typeof r.receiptDigest==='string' && /^[a-f0-9]{64}$/.test(r.receiptDigest))));
}
const claimFields=['obligationType','uid','contributorId','activityId','amountCents','channel','reference','paymentDate','receiptDigest'];
const samePayload=(a,b)=>claimFields.every(k=>a[k]===b[k]);
const amountCents=value=>{const n=Number(value),c=Math.round(n*100);return Number.isFinite(n)&&Number.isSafeInteger(c)?c:null;};

export function deathClaimObligation(data,activityId,memberId){
 const a=(data.contributionActivities||[]).find(a=>a.id===activityId&&a.deathAid?.version===1&&!a.archived),rows=(a?.deathAid.payments||[]).filter(p=>p.memberId===memberId);if(!a||!rows.length)throw Error('Death Aid obligation unavailable.');
 const ids=new Set();for(const p of rows){if(typeof p.id!=='string'||!p.id||ids.has(p.id))throw Error('Death Aid records need review.');ids.add(p.id)}
 const paid=rows.reduce((n,p)=>{const v=amountCents(p.amount);if(v===null||v<0||!Number.isSafeInteger(n+v))throw Error('Invalid Death Aid balance.');return n+v},0),explicit=rows.filter(p=>Object.hasOwn(p,'expectedAmount')).map(p=>amountCents(p.expectedAmount)),raw=a.deathAid.requiredAmount??a.deathAid.suggested,drive=raw==null||raw===''?null:amountCents(raw);
 const expected=explicit.length?explicit[0]:drive>0?drive:paid>0?paid:null;if(expected===null||expected<0||explicit.some(v=>v!==expected)||!explicit.length&&raw!=null&&raw!==''&&(drive===null||drive<0))throw Error('Required Death Aid amount needs review.');
 return {a,person:rows[0],expected,paid,balance:Math.max(0,expected-paid)};
}

export function createMemberPaymentClaims({db,api,getState,getUser=()=>({uid:getState()?.uid}),getSnapshot,stableJSON,stripSnapshot,clientId,online=()=>globalThis.navigator?.onLine!==false}) {
 const {doc,collection,query,where,limit,getDocsFromServer,getDocFromServer,runTransaction,serverTimestamp}=api;
 const ref=(org,name,id)=>doc(db,'organizations',org,name,id);
 const current=(org,uid)=>{const s=getState();return !!(online()&&s?.orgId===org&&s.uid===uid&&getUser()?.uid===uid&&s.memberConfirmed&&s.baselineReady&&!s.recoveryLocked&&!s.listenerError&&!s.syncError);};
 const member=(org,uid)=>current(org,uid)&&getState().role==='member';
 const manager=(org,uid)=>{const s=getState();return current(org,uid)&&['owner','disbursing'].includes(s.role)&&!s.dirty&&!s.pushTimer&&!s.pushesInFlight&&!s.pendingSnapshot;};
 async function receipt(org,uid,id,digest){
  if(!current(org,uid))throw Error('Workspace or access changed.');
  const snap=await getDocFromServer(ref(org,'memberPaymentReceipts',id));
  if(!current(org,uid)||!snap.exists()||snap.data().digest!==digest||await refundReceiptDigest(snap.data().image)!==digest)throw Error('Receipt unavailable or could not be verified.');
  return snap.data().image;
 }
 async function list(org,uid,pending=false){
  if(!current(org,uid))throw Error('Workspace or access changed.');
  const s=getState(),constraints=['owner','disbursing'].includes(s.role)&&pending?[where('status','==','pending')]:[where('uid','==',uid)];
  const result=await getDocsFromServer(query(collection(db,'organizations',org,'memberPaymentClaims'),...constraints,limit(101)));
  if(!current(org,uid))throw Error('Workspace or access changed.');
  return {items:result.docs.slice(0,100).map(d=>({id:d.id,...d.data()})),more:result.docs.length>100};
 }
 async function submit(org,uid,id,payload,image){
  if(!member(org,uid)||payload?.uid!==uid||!validPaymentClaim(payload)||typeof id!=='string'||!/^[A-Za-z0-9_-]{12,150}$/.test(id))throw Error('Invalid claim or membership unavailable.');
  if(payload.receiptDigest ? await refundReceiptDigest(image)!==payload.receiptDigest : !!image)throw Error('Receipt does not match the claim.');
  const claim=ref(org,'memberPaymentClaims',id),link=ref(org,'identityLinks',(payload.obligationType==='deathAid'?'deathAidMember~':'contributor~')+payload.contributorId),attachment=ref(org,'memberPaymentReceipts',id),snapshot=ref(org,'data','snapshot');
  return runTransaction(db,async tx=>{
   const old=await tx.get(claim),saved=payload.receiptDigest?await tx.get(attachment):null;
   if(!member(org,uid))throw Error('Workspace or access changed.');
   if(old.exists()){
    if(!samePayload(old.data(),payload)||!['pending','confirmed','rejected'].includes(old.data().status))throw Error('Claim ID belongs to different data.');
    if(payload.receiptDigest&&(!saved.exists()||saved.data().uid!==uid||saved.data().digest!==payload.receiptDigest||await refundReceiptDigest(saved.data().image)!==payload.receiptDigest))throw Error('Saved receipt could not be verified.');
    if(!member(org,uid))throw Error('Workspace or access changed.');return old.data().status;
   }
   const linked=await tx.get(link),server=await tx.get(snapshot);
   if(!member(org,uid))throw Error('Workspace or access changed.');
   if(!linked.exists()||linked.data().targetUid!==uid||linked.data().sourceType!==(payload.obligationType==='deathAid'?'deathAidMember':'contributor')||linked.data().sourceId!==payload.contributorId)throw Error('The contributor link is not confirmed.');
   if(!server.exists())throw Error('Workspace snapshot unavailable.');
   const data=server.data(),person=(data.contributors||[]).find(x=>x.id===payload.contributorId),activity=(data.contributionActivities||[]).find(x=>x.id===payload.activityId);
   if(payload.obligationType==='deathAid'){const d=deathClaimObligation(data,payload.activityId,payload.contributorId);if(d.a.deathAid.kind!=='medical'&&payload.amountCents>d.balance)throw Error('Claim exceeds the remaining Death Aid balance.');}else if(!person||person.activityId!==payload.activityId||!activity||activity.deathAid||activity.fundraising||activity.archived)throw Error('This obligation is unavailable for a personal payment claim.');
   if(saved?.exists())throw Error('Receipt ID is already used.');
   if(!member(org,uid))throw Error('Workspace or access changed.');
   tx.set(claim,{...payload,status:'pending',createdAt:serverTimestamp()});
   if(payload.receiptDigest)tx.set(attachment,{uid,digest:payload.receiptDigest,image,createdAt:serverTimestamp()});
   return 'pending';
  });
 }
 async function check(org,uid,id,payload){
  if(!member(org,uid)||!validPaymentClaim(payload)||payload.uid!==uid)throw Error('Workspace or access changed.');
  const found=await getDocFromServer(ref(org,'memberPaymentClaims',id));
  if(!member(org,uid))throw Error('Workspace or access changed.');
  if(!found.exists())return 'absent';
  if(!samePayload(found.data(),payload)||!['pending','confirmed','rejected'].includes(found.data().status))throw Error('Claim ID belongs to different data.');
  if(payload.receiptDigest)await receipt(org,uid,id,payload.receiptDigest);
  if(!member(org,uid))throw Error('Workspace or access changed.');return found.data().status;
 }
 async function decide(org,uid,id,decision,reason,actorName){
  if(!manager(org,uid)||!['confirmed','rejected'].includes(decision)||typeof reason!=='string'||reason.length>300||(decision==='rejected'&&!reason.trim()))throw Error('Confirm access, sync and decision details before reviewing.');
  const s=getState(),baseline=s.lastSyncedJSON,revision=s.lastSyncedRevision;
  if(!Number.isSafeInteger(revision)||revision<0||baseline===null||stableJSON(stripSnapshot(getSnapshot()))!==baseline)throw Error('The local team snapshot is not confirmed.');
  const claim=ref(org,'memberPaymentClaims',id),snapshot=ref(org,'data','snapshot');
  return runTransaction(db,async tx=>{
   const request=await tx.get(claim),server=await tx.get(snapshot);
   if(!manager(org,uid)||getState().lastSyncedJSON!==baseline||getState().lastSyncedRevision!==revision||stableJSON(stripSnapshot(getSnapshot()))!==baseline)throw Error('Team data or access changed; review again.');
   if(!request.exists()||!validPaymentClaim(request.data()))throw Error('Claim is unavailable or invalid.');
   const r=request.data();if(r.status!=='pending'){if(r.status===decision)return r.status;throw Error('Claim was already decided.');}
   const link=decision==='confirmed'?await tx.get(ref(org,'identityLinks',(r.obligationType==='deathAid'?'deathAidMember~':'contributor~')+r.contributorId)):null;
   const attachment=decision==='confirmed'&&r.receiptDigest?await tx.get(ref(org,'memberPaymentReceipts',id)):null;
   if(decision==='confirmed'&&r.receiptDigest&&(!attachment.exists()||attachment.data().uid!==r.uid||attachment.data().digest!==r.receiptDigest||await refundReceiptDigest(attachment.data().image)!==r.receiptDigest))throw Error('Receipt could not be verified.');
   if(!manager(org,uid)||getState().lastSyncedJSON!==baseline||getState().lastSyncedRevision!==revision||stableJSON(stripSnapshot(getSnapshot()))!==baseline)throw Error('Team data or access changed; review again.');
   if(!server.exists())throw Error('Workspace snapshot unavailable.');
   const {_syncRevision=0,updatedAt,updatedBy,writerClientId,...data}=server.data();
   if(_syncRevision!==revision||stableJSON(data)!==baseline)throw Error('Team snapshot changed; refresh before reviewing.');
   if(decision==='confirmed'){
    if(r.obligationType==='deathAid'){
     const d=deathClaimObligation(data,r.activityId,r.contributorId);if(!link.exists()||link.data().targetUid!==r.uid||link.data().sourceType!=='deathAidMember'||link.data().sourceId!==r.contributorId||d.a.deathAid.kind!=='medical'&&r.amountCents>d.balance)throw Error('Death Aid link or balance changed.');
     if(!Array.isArray(data.auditLog)||data.auditLog.some(x=>x.id==='member-payment-'+id)||(d.a.deathAid.payments||[]).some(p=>p.id===id))throw Error('Claim conflicts with an existing record.');
     const by={uid,name:actorName||'Approver'},payment={id,memberId:r.contributorId,name:d.person.name,position:d.person.position||'',expectedAmount:d.expected/100,amount:r.amountCents/100,date:r.paymentDate,method:r.channel,collectedBy:actorName||'Approver',source:'personal',reference:r.reference,...(r.receiptDigest?{memberPaymentReceiptDigest:r.receiptDigest}:{}),createdBy:by};
     const activities=data.contributionActivities.map(a=>a.id===d.a.id?{...a,deathAid:{...a.deathAid,payments:[...a.deathAid.payments,payment]}}:a),entry={id:'member-payment-'+id,action:'confirm member Death Aid payment claim',timestamp:new Date().toISOString(),reason:'Confirmed member submission',record:{id,memberId:r.contributorId,description:d.a.title,amount:r.amountCents/100,claimantUid:r.uid},by};
     tx.set(snapshot,{...data,contributionActivities:activities,auditLog:[...data.auditLog,entry],_syncRevision:revision+1,updatedAt:serverTimestamp(),updatedBy:uid,writerClientId:clientId+'-member-payment'});
    }else{
    const p=(data.contributors||[]).find(x=>x.id===r.contributorId),a=(data.contributionActivities||[]).find(x=>x.id===r.activityId);
    if(!link.exists()||link.data().targetUid!==r.uid||link.data().sourceType!=='contributor'||link.data().sourceId!==r.contributorId||!p||p.activityId!==r.activityId||!a||a.deathAid||a.fundraising||a.archived)throw Error('The linked obligation changed or is not eligible.');
    if(!Array.isArray(data.contributionPayments)||!Array.isArray(data.auditLog)||data.contributionPayments.some(x=>x.id===id)||data.auditLog.some(x=>x.id==='member-payment-'+id))throw Error('The claim conflicts with an existing record.');
    const expected=amountCents(p.expected);let paid=0;for(const x of data.contributionPayments.filter(x=>x.contributorId===p.id)){const n=amountCents(x.amount);if(n===null||n<=0||!Number.isSafeInteger(paid+n))throw Error('Invalid existing contribution balance.');paid+=n;}
    if(expected===null||expected<=0||r.amountCents>expected-paid)throw Error('Claim exceeds the remaining contribution balance.');
    const by={uid,name:actorName||'Approver'},payment={id,contributorId:p.id,amount:r.amountCents/100,expectedAtPayment:expected/100,date:r.paymentDate,receivedBy:actorName||'Approver',method:'personal',reference:r.reference,notes:'Member claim · '+r.channel,...(r.receiptDigest?{memberPaymentReceiptDigest:r.receiptDigest}:{}),createdBy:by};
    const entry={id:'member-payment-'+id,action:'confirm member payment claim',timestamp:new Date().toISOString(),reason:'Confirmed member submission',record:{id,contributorId:p.id,description:a.title,amount:r.amountCents/100,claimantUid:r.uid},by};
    tx.set(snapshot,{...data,contributionPayments:[...data.contributionPayments,payment],auditLog:[...data.auditLog,entry],_syncRevision:revision+1,updatedAt:serverTimestamp(),updatedBy:uid,writerClientId:clientId+'-member-payment'});
    }
   }
   tx.update(claim,{status:decision,decidedBy:uid,decidedAt:serverTimestamp(),decisionReason:reason,...(decision==='confirmed'?{paymentId:id}:{})});
   return decision;
  });
 }
 return {submit,check,list,decide,receipt};
}
