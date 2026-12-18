// Member directory corrections are display metadata: they overlay names and
// positions in member views. Financial records, ledger names and printed names
// are never rewritten, and history is append-only.
export function createMemberDirectoryProfileService({db,api,getState,getUser,online}){
 const ctx=()=>{const s=getState(),u=getUser();if(!online()||!s?.orgId||!u?.uid||s.uid!==u.uid||!s.memberConfirmed||!s.baselineReady||s.recoveryLocked||s.listenerError||s.syncError||s.dirty||s.pushTimer||s.pushesInFlight||s.pendingSnapshot||s.online===false)throw Error('Connect and confirm a clean workspace before managing member profiles.');return {orgId:s.orgId,uid:u.uid,role:s.role};};
 const same=c=>{const n=ctx();if(n.orgId!==c.orgId||n.uid!==c.uid||n.role!==c.role)throw Error('Workspace access changed; refresh and retry.');};
 const manager=role=>['owner','disbursing'].includes(role);
 async function save({uid,directoryName='',position='',reason=''}={}){
  const c=ctx();
  if(!manager(c.role)&&c.uid!==uid)throw Error('Only owners and Administrative Officers can manage member profiles.');
  if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,160}$/.test(uid))throw Error('This account ID cannot be managed safely.');
  const dirName=String(directoryName||'').trim().slice(0,160),pos=String(position||'').trim().slice(0,160),why=String(reason||'').trim().slice(0,280);
  try{
   await api.runTransaction(db,async tx=>{
    const ref=api.doc(db,'organizations',c.orgId,'directory',uid),event=api.doc(api.collection(db,'organizations',c.orgId,'memberProfileHistory'));
    const prior=await tx.get(ref);
    if(prior?.exists?.()&&prior.data()?.uid&&prior.data().uid!==uid)throw Error('The directory entry changed. Refresh and retry.');
    tx.set(event,{kind:'correction',uid,directoryName:dirName,position:pos,reason:why,by:c.uid,at:api.serverTimestamp()});
    tx.set(ref,{uid,directoryName:dirName,position:pos,updatedAt:api.serverTimestamp(),lastEventId:event.id},{merge:true});
   });
  }catch(e){if(['unavailable','deadline-exceeded','unknown','cancelled','aborted'].includes(e?.code))throw Error('The result was not confirmed. Refresh profiles online before retrying.');throw e}
  same(c);
  return {uid,directoryName:dirName,position:pos};
 }
 async function read(){
  const c=ctx();
  const snap=await api.getDocsFromServer(api.query(api.collection(db,'organizations',c.orgId,'directory')));
  return snap.docs.map(d=>({uid:d.id,...d.data()})).filter(x=>x.uid);
 }
 async function history(uid){
  const c=ctx();
  const snap=await api.getDocsFromServer(api.query(api.collection(db,'organizations',c.orgId,'memberProfileHistory'),api.where('uid','==',uid)));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
 }
 // Live directory stream so corrected names reach every open tab/device.
 // Read-only: no clean-workspace guard, matching read(); returns null when
 // the client cannot stream, and callers keep the one-shot read() fallback.
 function watch(onChange,onError){
  const s=getState(),u=getUser(),orgId=s?.orgId;
  if(!orgId||!u?.uid||typeof api.onSnapshot!=='function')return null;
  return api.onSnapshot(api.query(api.collection(db,'organizations',orgId,'directory')),snap=>{onChange(snap.docs.map(d=>({uid:d.id,...d.data()})).filter(x=>x.uid))},onError||(()=>{}))||null;
 }
 return {save,read,history,watch};
}
