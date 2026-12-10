import { refundReceiptDigest } from './member-refund-service.mjs?v=196';

// Claims are assertions, not ledger entries. This client transaction prevents
// accidental duplication/concurrent edits, not malicious editor writes. Rules
// cannot validate aggregates or an exact append to the snapshot arrays.
export function validPaymentClaim(r) {
 const date=typeof r?.paymentDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.paymentDate)?new Date(r.paymentDate+'T00:00:00Z'):null;
 return !!(r && Object.keys(r).every(k=>claimFields.includes(k) || ['status','createdAt','decidedBy','decidedAt','decisionReason','paymentId'].includes(k)) && typeof r.uid==='string' && r.uid.length>0 && r.uid.length<=128 && !r.uid.includes('/') &&
  typeof r.contributorId==='string' && /^[A-Za-z0-9_-]{1,160}$/.test(r.contributorId) &&
  typeof r.activityId==='string' && /^[A-Za-z0-9_-]{1,160}$/.test(r.activityId) &&
  Number.isSafeInteger(r.amountCents) && r.amountCents>0 && r.amountCents<=1000000000 &&
  typeof r.channel==='string' && r.channel.trim() && r.channel.length<=160 &&
  typeof r.reference==='string' && r.reference.length<=160 && date && !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10)===r.paymentDate &&
  (r.receiptDigest===undefined || (typeof r.receiptDigest==='string' && /^[a-f0-9]{64}$/.test(r.receiptDigest))));
}
const claimFields=['uid','contributorId','activityId','amountCents','channel','reference','paymentDate','receiptDigest'];
const samePayload=(a,b)=>claimFields.every(k=>a[k]===b[k]);
const amountCents=value=>{const n=Number(value),c=Math.round(n*100);return Number.isFinite(n)&&Number.isSafeInteger(c)?c:null;};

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
  const claim=ref(org,'memberPaymentClaims',id),link=ref(org,'identityLinks','contributor~'+payload.contributorId),attachment=ref(org,'memberPaymentReceipts',id),snapshot=ref(org,'data','snapshot');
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
   if(!linked.exists()||linked.data().targetUid!==uid||linked.data().sourceType!=='contributor'||linked.data().sourceId!==payload.contributorId)throw Error('The contributor link is not confirmed.');
   if(!server.exists())throw Error('Workspace snapshot unavailable.');
   const data=server.data(),person=(data.contributors||[]).find(x=>x.id===payload.contributorId),activity=(data.contributionActivities||[]).find(x=>x.id===payload.activityId);
   if(!person||person.activityId!==payload.activityId||!activity||activity.deathAid||activity.fundraising||activity.archived)throw Error('This obligation is unavailable for a personal payment claim.');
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
   const link=decision==='confirmed'?await tx.get(ref(org,'identityLinks','contributor~'+r.contributorId)):null;
   const attachment=decision==='confirmed'&&r.receiptDigest?await tx.get(ref(org,'memberPaymentReceipts',id)):null;
   if(decision==='confirmed'&&r.receiptDigest&&(!attachment.exists()||attachment.data().uid!==r.uid||attachment.data().digest!==r.receiptDigest||await refundReceiptDigest(attachment.data().image)!==r.receiptDigest))throw Error('Receipt could not be verified.');
   if(!manager(org,uid)||getState().lastSyncedJSON!==baseline||getState().lastSyncedRevision!==revision||stableJSON(stripSnapshot(getSnapshot()))!==baseline)throw Error('Team data or access changed; review again.');
   if(!server.exists())throw Error('Workspace snapshot unavailable.');
   const {_syncRevision=0,updatedAt,updatedBy,writerClientId,...data}=server.data();
   if(_syncRevision!==revision||stableJSON(data)!==baseline)throw Error('Team snapshot changed; refresh before reviewing.');
   if(decision==='confirmed'){
    const p=(data.contributors||[]).find(x=>x.id===r.contributorId),a=(data.contributionActivities||[]).find(x=>x.id===r.activityId);
    if(!link.exists()||link.data().targetUid!==r.uid||link.data().sourceType!=='contributor'||link.data().sourceId!==r.contributorId||!p||p.activityId!==r.activityId||!a||a.deathAid||a.fundraising||a.archived)throw Error('The linked obligation changed or is not eligible.');
    if(!Array.isArray(data.contributionPayments)||!Array.isArray(data.auditLog)||data.contributionPayments.some(x=>x.id===id)||data.auditLog.some(x=>x.id==='member-payment-'+id))throw Error('The claim conflicts with an existing record.');
    const expected=amountCents(p.expected);let paid=0;for(const x of data.contributionPayments.filter(x=>x.contributorId===p.id)){const n=amountCents(x.amount);if(n===null||n<=0||!Number.isSafeInteger(paid+n))throw Error('Invalid existing contribution balance.');paid+=n;}
    if(expected===null||expected<=0||r.amountCents>expected-paid)throw Error('Claim exceeds the remaining contribution balance.');
    const by={uid,name:actorName||'Approver'},payment={id,contributorId:p.id,amount:r.amountCents/100,expectedAtPayment:expected/100,date:r.paymentDate,receivedBy:actorName||'Approver',method:'personal',reference:r.reference,notes:'Member claim · '+r.channel,...(r.receiptDigest?{memberPaymentReceiptDigest:r.receiptDigest}:{}),createdBy:by};
    const entry={id:'member-payment-'+id,action:'confirm member payment claim',timestamp:new Date().toISOString(),reason:'Confirmed member submission',record:{id,contributorId:p.id,description:a.title,amount:r.amountCents/100,claimantUid:r.uid},by};
    tx.set(snapshot,{...data,contributionPayments:[...data.contributionPayments,payment],auditLog:[...data.auditLog,entry],_syncRevision:revision+1,updatedAt:serverTimestamp(),updatedBy:uid,writerClientId:clientId+'-member-payment'});
   }
   tx.update(claim,{status:decision,decidedBy:uid,decidedAt:serverTimestamp(),decisionReason:reason,...(decision==='confirmed'?{paymentId:id}:{})});
   return decision;
  });
 }
 return {submit,check,list,decide,receipt};
}
