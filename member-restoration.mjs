// Membership restoration never copies or rewrites financial records or links.
export function createMemberRestoration({db,api,getState,getUser,online=()=>true}){
 const {doc,collection,query,limit,getDocsFromServer,runTransaction,serverTimestamp}=api;
 const context=()=>{const s=getState(),u=getUser();if(!online()||!s?.orgId||s.uid!==u?.uid||s.role!=='owner'||!s.memberConfirmed||!s.baselineReady||s.online===false)throw Error('Connect as a confirmed workspace Owner.');return {orgId:s.orgId,uid:u.uid}};
 const same=c=>{const n=context();if(n.orgId!==c.orgId||n.uid!==c.uid)throw Error('Workspace or account changed.');};
 async function list(){const c=context(),rows=await getDocsFromServer(query(collection(db,'organizations',c.orgId,'removedMembers'),limit(201)));same(c);if(rows.docs.length>200)throw Error('Too many removed members to load safely.');return rows.docs.map(d=>({id:d.id,...d.data()}));}
 async function invite({targetUid,role,code,removalId}){
  const c=context();if(!['reviewer','disbursing','project-manager','member'].includes(role)||!targetUid||targetUid===c.uid||!code||!removalId)throw Error('Choose a removed member and a valid non-Owner role.');
  const archive=doc(db,'organizations',c.orgId,'removedMembers',targetUid),member=doc(db,'organizations',c.orgId,'members',targetUid),inviteRef=doc(db,'invites',code);
  await runTransaction(db,async tx=>{same(c);const [removed,active,existing]=await Promise.all([tx.get(archive),tx.get(member),tx.get(inviteRef)]);same(c);if(!removed.exists()||removed.data().removalId!==removalId||active.exists())throw Error('Membership changed. Refresh removed members.');if(existing.exists())throw Error('Invite code collision. Please retry.');tx.set(inviteRef,{orgId:c.orgId,role,createdBy:c.uid,createdAt:serverTimestamp(),usedCount:0,maxUses:1,revoked:false,expiresAt:null,targetUid,removalId});});same(c);return code;
 }
 return {list,invite};
}
