// Link metadata is separate from the financial snapshot: IDs and history never change.
export const identityLinkId=(type,id)=>{
 if(!['contributor','deathAidMember'].includes(type)||typeof id!=='string'||!/^[A-Za-z0-9_-]{1,160}$/.test(id))throw Error('This legacy source ID cannot be linked safely.');
 return type+'~'+id;
};
export function identitySources(snapshot){
 const list=[];
 for(const p of snapshot?.contributors||[])if(p?.id)list.push({type:'contributor',id:p.id,name:p.name||'',detail:(snapshot.contributionActivities||[]).find(a=>a.id===p.activityId)?.title||'Contribution',period:p.period||''});
 const members=new Map();for(const a of snapshot?.contributionActivities||[])for(const p of a?.deathAid?.payments||[])if(p?.memberId){let entry=members.get(p.memberId);if(!entry){entry={type:'deathAidMember',id:p.memberId,name:p.name||'',detail:p.position||'Death Aid member',count:0,identities:new Set()};members.set(p.memberId,entry)}entry.count++;entry.identities.add(JSON.stringify([p.name||'',p.position||'']));}
 return list.concat([...members.values()].map(({identities,...entry})=>({...entry,conflictingNames:identities.size>1})));
}
// A form-triggered link must confirm the specific saved record, not merely an
// older occurrence of a reused Death Aid member ID in the server snapshot.
export function identitySourceMatches(snapshot,type,sourceId,proof){
 if(!proof||typeof proof!=='object')return false;
 if(type==='contributor')return (snapshot?.contributors||[]).some(p=>p?.id===sourceId&&p.activityId===proof.activityId&&p.name===proof.name&&p.expected===proof.expected&&(p.period||'')===(proof.period||''));
 if(type==='deathAidMember')return (snapshot?.contributionActivities||[]).some(a=>a?.id===proof.activityId&&(a.deathAid?.payments||[]).some(p=>p?.id===proof.paymentId&&p.memberId===sourceId&&p.name===proof.name&&p.amount===proof.amount&&p.date===proof.date));
 return false;
}
export function createIdentityLinkService({db,api,getState,getUser,online=()=>true}){
 const {doc,collection,query,where,limit,getDocsFromServer,runTransaction,serverTimestamp}=api;
 const ctx=()=>{const s=getState(),u=getUser();if(!online()||!s?.orgId||!u?.uid||s.uid!==u.uid||!s.memberConfirmed||!s.baselineReady||s.recoveryLocked||s.listenerError||s.syncError||s.dirty||s.pushTimer||s.pushesInFlight||s.online===false)throw Error('Connect and confirm a clean workspace before managing identity links.');return {orgId:s.orgId,uid:u.uid,role:s.role};};
 const same=c=>{const n=ctx();if(n.orgId!==c.orgId||n.uid!==c.uid||n.role!==c.role)throw Error('Workspace access changed; refresh and retry.');};
 const manager=c=>{if(!['owner','disbursing'].includes(c.role))throw Error('Only owners and Administrative Officers can manage links.');};
 const member=(c,id)=>doc(db,'organizations',c.orgId,'members',id),links=c=>collection(db,'organizations',c.orgId,'identityLinks');
 async function read(targetUid=null){const c=ctx(),isManager=['owner','disbursing'].includes(c.role);if(!isManager&&targetUid!==c.uid)throw Error('You may only read your own links.');const constraints=[];if(targetUid)constraints.push(where('targetUid','==',targetUid));else if(!isManager)throw Error('Choose your own account.');constraints.push(limit(501));const result=await getDocsFromServer(query(links(c),...constraints));same(c);if(result.docs.length>500)throw Error('Too many links to load safely; contact an administrator.');return result.docs.map(d=>({id:d.id,...d.data()}));}
 async function change({type,sourceId,targetUid,expectedUid=null,proof=null}){
  const c=ctx();manager(c);const id=identityLinkId(type,sourceId);if(targetUid!==null&&(typeof targetUid!=='string'||!targetUid||targetUid.includes('/')||targetUid.length>128))throw Error('Choose an active member.');if(expectedUid!==null&&(typeof expectedUid!=='string'||!expectedUid))throw Error('Invalid previous link.');if(targetUid===expectedUid)throw Error('No link change selected.');
  const link=doc(links(c),id),event=doc(collection(db,'organizations',c.orgId,'identityLinkHistory')),snapshot=doc(db,'organizations',c.orgId,'data','snapshot');
  try{await runTransaction(db,async tx=>{
   same(c);manager(ctx());const [actor,source,old,target]=await Promise.all([tx.get(member(c,c.uid)),tx.get(snapshot),tx.get(link),targetUid?tx.get(member(c,targetUid)):Promise.resolve(null)]);same(c);
   if(!actor.exists()||!['owner','disbursing'].includes(actor.data().role)||actor.data().role!==c.role)throw Error('Your workspace role changed.');
   if(targetUid&&(!target.exists()||target.data().uid!==targetUid))throw Error('The selected member is no longer active.');
   const previous=old.exists()?old.data().targetUid:null;if(previous!==expectedUid)throw Error('This record link changed. Refresh before trying again.');
   if(targetUid&&(!source.exists()||!identitySources(source.data()).some(x=>x.type===type&&x.id===sourceId)||(proof&&!identitySourceMatches(source.data(),type,sourceId,proof))))throw Error('The saved source record is not confirmed in the workspace.');
   const revision=old.exists()?old.data().revision+1:1;if(!Number.isSafeInteger(revision)||revision<1)throw Error('Invalid link revision.');
   const action=targetUid===null?'unlink':previous===null?'link':'reassign';
   tx.set(link,{sourceType:type,sourceId,targetUid,revision,lastEventId:event.id,updatedBy:c.uid,updatedAt:serverTimestamp()});
   tx.set(event,{linkId:id,sourceType:type,sourceId,action,previousUid:previous,targetUid,actorUid:c.uid,createdAt:serverTimestamp()});
  });}catch(e){if(['unavailable','deadline-exceeded','unknown','cancelled','aborted'].includes(e?.code))throw Error('The result was not confirmed. Refresh links and history online before retrying.');throw e;}same(c);return {id,eventId:event.id};
 }
 async function verify({type,sourceId,targetUid,proof=null}){
  const c=ctx();manager(c);const id=identityLinkId(type,sourceId);if(typeof targetUid!=='string'||!targetUid||targetUid.includes('/')||targetUid.length>128)throw Error('Choose an active member.');
  const link=doc(links(c),id),snapshot=doc(db,'organizations',c.orgId,'data','snapshot');
  const result=await runTransaction(db,async tx=>{same(c);const [actor,source,old,target]=await Promise.all([tx.get(member(c,c.uid)),tx.get(snapshot),tx.get(link),tx.get(member(c,targetUid))]);same(c);if(!actor.exists()||actor.data().role!==c.role||!['owner','disbursing'].includes(actor.data().role))throw Error('Your workspace role changed.');return !!(target.exists()&&target.data().uid===targetUid&&source.exists()&&identitySources(source.data()).some(x=>x.type===type&&x.id===sourceId)&&(!proof||identitySourceMatches(source.data(),type,sourceId,proof))&&old.exists()&&old.data().targetUid===targetUid)});same(c);return result;
 }
 return {read,change,verify};
}
