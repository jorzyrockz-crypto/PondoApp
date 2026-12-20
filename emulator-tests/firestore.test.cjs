'use strict';
// This suite clears only the fixed demo project's loopback emulator.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const api=require('firebase/firestore');
const {doc,getDoc,getDocs,collection,setDoc,updateDoc,deleteDoc,writeBatch,serverTimestamp}=api;
const PROJECT='demo-pondo-security';
if(!/^127\.0\.0\.1:\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST||''))throw Error('Refusing to run: start the local Firestore emulator first.');
// Exercise the same ordinary-workspace security suite under each checked-in
// rules variant. Never accept an arbitrary rules path from the environment.
const variants={configured:'firestore.rules'};
const variant=process.env.PONDO_ORGANIZATION_RULES||'configured';
if(!Object.hasOwn(variants,variant))throw Error('Unknown organization rules variant');
let env,createDirectory,organizationName;
test.before(async()=>{({createOrganizationDirectory:createDirectory,organizationName}=await import('../organization-firestore.mjs'));env=await initializeTestEnvironment({projectId:PROJECT,firestore:{rules:fs.readFileSync(path.join(__dirname,'..',variants[variant]),'utf8')}})});
test.beforeEach(async()=>env.clearFirestore());test.after(async()=>{if(env)await env.cleanup()});
const client=uid=>uid?env.authenticatedContext(uid).firestore():env.unauthenticatedContext().firestore();
const ref=(c,p)=>doc(c,p);
const directory=uid=>{const db=client(uid),u={uid,email:uid+'@example.test',displayName:uid,photoURL:null};return {db,service:createDirectory({db,api,getUser:()=>u})}};
async function seed(rows){await env.withSecurityRulesDisabled(async context=>{const store=context.firestore();for(const [p,value] of Object.entries(rows))await setDoc(ref(store,p),value)})}

test('concurrent case and whitespace variants have one winner, with private-by-default profile',async()=>{
 const a=directory('alice'),b=directory('bob'),guest=directory('guest');
 const outcomes=await Promise.allSettled([a.service.orgCreate({name:' School  Fund '}),b.service.orgCreate({name:'school fund'})]);
 assert.equal(outcomes.filter(x=>x.status==='fulfilled').length,1);
 const winner=outcomes[0].status==='fulfilled'?a:b,orgId='org~school fund';
 assert.equal((await winner.service.orgMyRequests()).requests[0].status,'approved');
 assert.equal((await guest.service.orgSearch({name:'SCHOOL FUND'})).organization,null);
 await assertFails(getDoc(ref(guest.db,`organizations/${orgId}`)));await assertFails(getDocs(collection(guest.db,'organizations')));
 await assertFails(updateDoc(ref(guest.db,`organizations/${orgId}`),{discoverable:true}));
 await assertFails(updateDoc(ref(winner.db,`organizations/${orgId}`),{name:'Other'}));
 await winner.service.orgSetVisibility({orgId,discoverable:true});const found=(await guest.service.orgSearch({name:'SCHOOL FUND'})).organization;assert.equal(found.id,orgId);assert.equal(found.name.toLowerCase(),'school fund');
 await winner.service.orgSetVisibility({orgId,discoverable:false});assert.equal((await guest.service.orgSearch({name:'school fund'})).organization,null);
});

test('Unicode names are supported, while unauthorized creation and forged canonical IDs fail',async()=>{
 const owner=directory('owner'),attacker=directory('attacker');const id=organizationName('Paaralang Ñandú').id;
 assert.equal((await owner.service.orgCreate({name:'Paaralang Ñandú'})).orgId,id);
 await assert.rejects(attacker.service.orgCreate({name:'PAARALANG Ñandú'}));
 const b=writeBatch(attacker.db);b.set(ref(attacker.db,'organizations/org~other'),{name:'Paaralang Ñandú',createdBy:'attacker',createdAt:serverTimestamp(),discoverable:false});b.set(ref(attacker.db,'organizations/org~other/members/attacker'),{uid:'attacker',role:'owner'});await assertFails(b.commit());
 await assertFails(setDoc(ref(attacker.db,'organizations/improper'),{name:'improper',createdBy:'attacker',createdAt:serverTimestamp(),discoverable:false}));
 await assertFails(setDoc(ref(attacker.db,`organizations/${id}/members/attacker`),{uid:'attacker',role:'owner'}));
});

test('join requests require a public org and owner approval, and removal revokes access',async()=>{
 const owner=directory('owner'),guest=directory('guest'),attacker=directory('attacker');const {orgId}=await owner.service.orgCreate({name:'Team'}),p=`organizations/${orgId}`;
 await assert.rejects(guest.service.orgRequestJoin({orgId}));
 await owner.service.orgSetVisibility({orgId,discoverable:true});await guest.service.orgRequestJoin({orgId});await guest.service.orgRequestJoin({orgId});
 assert.equal((await owner.service.orgPendingRequests({orgId})).requests.length,1);assert.equal((await guest.service.orgMyRequests()).requests[0].status,'pending');
 await assertFails(getDocs(collection(guest.db,`${p}/joinRequests`)));await assertFails(getDoc(ref(guest.db,`${p}/data/snapshot`)));
 await assert.rejects(attacker.service.orgDecideRequest({orgId,uid:'guest',decision:'approve',role:'reviewer'}));
 await assertFails(updateDoc(ref(guest.db,`${p}/joinRequests/guest`),{status:'approved',decidedBy:'guest',decidedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref(owner.db,`${p}/joinRequests/guest`),{status:'approved',decidedBy:'owner',decidedAt:serverTimestamp()}));
 await assert.rejects(owner.service.orgDecideRequest({orgId,uid:'guest',decision:'approve',role:'owner'}));
 await owner.service.orgDecideRequest({orgId,uid:'guest',decision:'approve',role:'reviewer'});
 assert.equal((await guest.service.orgMyRequests()).requests[0].status,'approved');await assertSucceeds(getDoc(ref(guest.db,`${p}/members/guest`)));
 await assertFails(updateDoc(ref(guest.db,`${p}/members/guest`),{role:'owner'}));
 await assertSucceeds(setDoc(ref(owner.db,`${p}/data/snapshot`),{_syncRevision:1,updatedBy:'owner'}));await assertSucceeds(getDoc(ref(guest.db,`${p}/data/snapshot`)));await assertFails(updateDoc(ref(guest.db,`${p}/data/snapshot`),{_syncRevision:2,updatedBy:'guest'}));
 await assertSucceeds(deleteDoc(ref(owner.db,`${p}/members/guest`)));assert.equal((await guest.service.orgMyRequests()).requests[0].status,'not-a-member');await assertFails(getDoc(ref(guest.db,`${p}/data/snapshot`)));
});

test('rejection does not create membership; repeated decisions cannot grant access',async()=>{
 const owner=directory('owner'),guest=directory('guest');const {orgId}=await owner.service.orgCreate({name:'Group'});await owner.service.orgSetVisibility({orgId,discoverable:true});await guest.service.orgRequestJoin({orgId});
 await owner.service.orgDecideRequest({orgId,uid:'guest',decision:'reject'});assert.equal((await guest.service.orgMyRequests()).requests[0].status,'rejected');
 await assert.rejects(owner.service.orgDecideRequest({orgId,uid:'guest',decision:'approve',role:'reviewer'}));await assertFails(getDoc(ref(guest.db,`organizations/${orgId}/data/snapshot`)));
 await guest.service.orgRequestJoin({orgId});assert.equal((await guest.service.orgMyRequests()).requests[0].status,'pending');
});

test('reviewer and removed members cannot write; invite use is atomic',async()=>{
 await seed({'organizations/school':{name:'School',discoverable:false},'organizations/school/members/owner':{uid:'owner',role:'owner'},'organizations/school/members/reviewer':{uid:'reviewer',role:'reviewer'},'organizations/school/data/snapshot':{_syncRevision:1,updatedBy:'owner'},'invites/code1':{orgId:'school',createdBy:'owner',role:'reviewer',usedCount:0,maxUses:1,revoked:false,expiresAt:null}});
 const owner=client('owner'),reviewer=client('reviewer'),guest=client('guest'),other=client('other'),p='organizations/school/data/snapshot';
 await assertSucceeds(getDoc(ref(reviewer,p)));await assertFails(updateDoc(ref(reviewer,p),{_syncRevision:2,updatedBy:'reviewer'}));
 await assertFails(setDoc(ref(guest,'organizations/school/members/guest'),{uid:'guest',role:'reviewer',inviteCode:'code1'}));
 let b=writeBatch(guest);b.update(ref(guest,'invites/code1'),{usedCount:1});b.set(ref(guest,'organizations/school/members/guest'),{uid:'guest',role:'reviewer',inviteCode:'code1'});await assertSucceeds(b.commit());
 b=writeBatch(other);b.update(ref(other,'invites/code1'),{usedCount:2});b.set(ref(other,'organizations/school/members/other'),{uid:'other',role:'reviewer',inviteCode:'code1'});await assertFails(b.commit());
 await assertSucceeds(deleteDoc(ref(owner,'organizations/school/members/reviewer')));await assertFails(getDoc(ref(reviewer,p)));
});

test('competing owner decisions cannot create membership after rejection',async()=>{
 const owner=directory('owner'),guest=directory('guest');const {orgId}=await owner.service.orgCreate({name:'Paaralan'});await owner.service.orgSetVisibility({orgId,discoverable:true});await guest.service.orgRequestJoin({orgId});
 const results=await Promise.allSettled([owner.service.orgDecideRequest({orgId,uid:'guest',decision:'approve',role:'reviewer'}),owner.service.orgDecideRequest({orgId,uid:'guest',decision:'reject'})]);
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
 const request=await getDoc(ref(guest.db,`organizations/${orgId}/joinRequests/guest`)),member=await getDoc(ref(guest.db,`organizations/${orgId}/members/guest`));
 assert.equal(member.exists(),request.data().status==='approved');
 if(member.exists())assert.equal(member.data().role,'reviewer');
});

test('forged requests and unrelated user profiles cannot grant access',async()=>{
 const owner=directory('owner'),guest=directory('guest'),attacker=directory('attacker'),anonymous=client(null);const {orgId}=await owner.service.orgCreate({name:'Team'});await owner.service.orgSetVisibility({orgId,discoverable:true});const root=`organizations/${orgId}`;
 assert.equal((await guest.service.orgSearch({name:'unknown'})).organization,null);
 await assertFails(getDoc(ref(anonymous,root)));await assertFails(setDoc(ref(attacker.db,`${root}/joinRequests/guest`),{uid:'guest',email:null,displayName:null,status:'pending',requestedAt:serverTimestamp()}));
 await assertFails(setDoc(ref(attacker.db,'users/guest/organizationRequests/team'),{orgId,name:'Team',created:false}));
 await guest.service.orgRequestJoin({orgId});
 await assertFails(setDoc(ref(attacker.db,`${root}/members/guest`),{uid:'guest',role:'reviewer',approvedBy:'attacker'}));
 await assertFails(updateDoc(ref(attacker.db,`${root}/joinRequests/guest`),{status:'approved',decidedBy:'attacker',decidedAt:serverTimestamp()}));
 await assertFails(deleteDoc(ref(owner.db,root)));
});

test('presence is member-only and each user can write only their own server timestamp',async()=>{
 await seed({'organizations/school':{name:'School'},'organizations/school/members/owner':{uid:'owner',role:'owner'},'organizations/school/members/reviewer':{uid:'reviewer',role:'reviewer'}});
 const owner=client('owner'),reviewer=client('reviewer'),stranger=client('stranger');
 const path='organizations/school/presence/';
 await assertSucceeds(setDoc(ref(reviewer,path+'reviewer'),{lastSeen:serverTimestamp()}));
 await assertSucceeds(getDocs(collection(owner,'organizations/school/presence')));
 await assertFails(getDocs(collection(stranger,'organizations/school/presence')));
 await assertFails(setDoc(ref(reviewer,path+'owner'),{lastSeen:serverTimestamp()}));
 await assertFails(setDoc(ref(reviewer,path+'reviewer'),{lastSeen:new Date('2099-01-01')}));
 await assertFails(setDoc(ref(reviewer,path+'reviewer'),{lastSeen:serverTimestamp(),extra:'private'}));
 await assertSucceeds(deleteDoc(ref(owner,'organizations/school/members/reviewer')));
 await assertFails(setDoc(ref(reviewer,path+'reviewer'),{lastSeen:serverTimestamp()}));
 await assertFails(getDocs(collection(reviewer,'organizations/school/presence')));
});

test('unknown workspace collections remain private and cannot be modified by clients',async()=>{
 const root='organizations/school';await seed({[root]:{name:'School'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/unknownPrivate/state']:{balance:100}});
 const owner=client('owner');await assertFails(getDoc(ref(owner,root+'/unknownPrivate/state')));await assertFails(setDoc(ref(owner,root+'/unknownPrivate/state'),{balance:0}));await assertFails(deleteDoc(ref(owner,root+'/unknownPrivate/state')));
});

test('shared appearance is owner-only and cannot alter the registered name or arbitrary fields',async()=>{
 const owner=directory('owner'),viewer=directory('viewer'),outsider=directory('outsider');
 const {orgId}=await owner.service.orgCreate({name:'Appearance Example'});
 await seed({[`organizations/${orgId}/members/viewer`]:{uid:'viewer',role:'reviewer'}});
 const org=ref(owner.db,`organizations/${orgId}`);
 await assertSucceeds(updateDoc(org,{teamColor:'ocean',teamIcon:'star'}));
 assert.equal((await getDoc(ref(viewer.db,`organizations/${orgId}`))).data().teamColor,'ocean');
 await assertFails(updateDoc(ref(viewer.db,`organizations/${orgId}`),{teamColor:'rose',teamIcon:'heart'}));
 await assertFails(updateDoc(ref(outsider.db,`organizations/${orgId}`),{teamColor:'rose',teamIcon:'heart'}));
 await assertFails(updateDoc(org,{teamColor:'url(evil)',teamIcon:'star'}));
 await assertFails(updateDoc(org,{teamColor:'rose',teamIcon:'<script>'}));
 await assertFails(updateDoc(org,{teamColor:'rose',teamIcon:'heart',name:'Different'}));
 await assertFails(deleteDoc(org));
});
test('removal notice is atomic, private, and remains readable after access is revoked',async()=>{
 const owner=directory('owner'),other=directory('other'),member=directory('member'),orgId=(await owner.service.orgCreate({name:'Notice School'})).orgId;
 await seed({[`organizations/${orgId}/members/member`]:{uid:'member',role:'reviewer'},[`organizations/${orgId}/members/other`]:{uid:'other',role:'reviewer'}});
 const noticePath='users/member/teamNotices/notice1',memberPath=`organizations/${orgId}/members/member`;
 const payload={kind:'removed',orgId,orgName:'Notice School',actorUid:'owner',createdAt:serverTimestamp(),read:false};
 await assertFails(setDoc(ref(owner.db,noticePath),payload));
 let forged=writeBatch(other.db);forged.set(ref(other.db,noticePath),{...payload,actorUid:'other'});forged.delete(ref(other.db,memberPath));await assertFails(forged.commit());
 let bad=writeBatch(owner.db);bad.set(ref(owner.db,noticePath),{...payload,orgName:'False name'});bad.delete(ref(owner.db,memberPath));await assertFails(bad.commit());
 assert.ok((await getDoc(ref(member.db,memberPath))).exists());
 let batch=writeBatch(owner.db);batch.set(ref(owner.db,noticePath),payload);batch.delete(ref(owner.db,memberPath));await assertSucceeds(batch.commit());
 await assertFails(getDoc(ref(member.db,`organizations/${orgId}`)));assert.equal((await getDoc(ref(member.db,noticePath))).data().kind,'removed');
 assert.equal((await getDocs(collection(member.db,'users/member/teamNotices'))).size,1);
 await assertFails(getDoc(ref(owner.db,noticePath)));await assertFails(getDoc(ref(other.db,noticePath)));
 await assertFails(updateDoc(ref(member.db,noticePath),{orgName:'Forged'}));
 await assertSucceeds(updateDoc(ref(member.db,noticePath),{read:true}));await assertFails(updateDoc(ref(member.db,noticePath),{read:false}));
 await assertFails(deleteDoc(ref(member.db,noticePath)));await assertFails(setDoc(ref(owner.db,'users/member/teamNotices/notice2'),payload));
});
test('public prefix suggestions are bounded and never expose private workspaces',async()=>{
 const owner=directory('owner'),other=directory('other'),guest=directory('guest'),anon=client(null);
 const a=(await owner.service.orgCreate({name:'Alpha Teachers'})).orgId,b=(await other.service.orgCreate({name:'Alpha Secret'})).orgId;
 await owner.service.orgSetVisibility({orgId:a,discoverable:true});
 const found=await guest.service.orgSuggest({prefix:'ALP'});assert.deepEqual(found.organizations.map(o=>o.id),[a]);assert.ok(!found.organizations.some(o=>o.id===b));
 assert.deepEqual((await guest.service.orgSuggest({prefix:'x'})).organizations,[]);
 await assertFails(getDocs(collection(guest.db,'organizations')));
 await assertFails(getDocs(api.query(collection(guest.db,'organizations'),api.limit(10))));
 await assertFails(getDocs(api.query(collection(guest.db,'organizations'),api.where('discoverable','==',true),api.limit(11))));
 await assertFails(getDocs(api.query(collection(anon,'organizations'),api.where('discoverable','==',true),api.limit(10))));
});
test('owner receives pending requester identity in live snapshots and decisions update the list',async()=>{
 const owner=directory('owner'),guest=directory('guest'),outsider=directory('outsider'),orgId=(await owner.service.orgCreate({name:'Live Requests'})).orgId;
 await owner.service.orgSetVisibility({orgId,discoverable:true});
 const reqs=api.query(collection(owner.db,`organizations/${orgId}/joinRequests`),api.where('status','==','pending'),api.limit(100));
 await assertFails(getDocs(api.query(collection(outsider.db,`organizations/${orgId}/joinRequests`),api.where('status','==','pending'),api.limit(100))));
 const values=[],waiters=[];let unsubscribe;
 const next=()=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Timed out waiting for pending request snapshot')),10000);waiters.push(value=>{clearTimeout(timer);resolve(value)});});
 const first=next();unsubscribe=api.onSnapshot(reqs,snap=>{const rows=snap.docs.map(d=>({uid:d.id,...d.data()}));values.push(rows);waiters.shift()?.(rows)});
 try{
  assert.equal((await first).length,0);const appeared=next();await guest.service.orgRequestJoin({orgId});const pending=await appeared;
  assert.equal(pending.length,1);assert.equal(pending[0].uid,'guest');assert.equal(pending[0].displayName,'guest');assert.equal(pending[0].email,'guest@example.test');
  const removed=next();await owner.service.orgDecideRequest({orgId,uid:'guest',decision:'approve',role:'reviewer'});assert.equal((await removed).length,0);
 }finally{unsubscribe();}
});

test('approved requester auto-adds their own workspace and account-private notice state',async()=>{
 const {createWorkspaceApprovalTracker}=await import('../workspace-approval.mjs');
 const owner=directory('owner'),guest=directory('guest');const {orgId}=await owner.service.orgCreate({name:'Auto Join Test'});
 await owner.service.orgSetVisibility({orgId,discoverable:true});await setDoc(ref(guest.db,'users/guest'),{orgMemberships:[],activeOrganizationId:null});await guest.service.orgRequestJoin({orgId});
 await assertFails(getDoc(ref(owner.db,`users/guest/organizationRequests/${orgId}`)));
 let done;const received=new Promise(resolve=>done=resolve),events=[];
 const tracker=createWorkspaceApprovalTracker({db:guest.db,api,isCurrent:uid=>uid==='guest',onChange:items=>{events.push(items);if(items.length)done(items[0]);},onMembership:()=>{},onError:err=>console.error(err)});
 try{
  tracker.start('guest');await owner.service.orgDecideRequest({orgId,uid:'guest',decision:'approve',role:'reviewer'});
  let timer;const item=await Promise.race([received,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Approval listener timeout')),15000)})]).finally(()=>clearTimeout(timer));
  assert.equal(item.orgId,orgId);assert.equal(item.newSeen,false);assert.equal(item.read,false);
  const profile=(await getDoc(ref(guest.db,'users/guest'))).data();assert.deepEqual(profile.orgMemberships,[orgId]);assert.equal(profile.activeOrganizationId,null);
  await tracker.markSeen(orgId,item.key);await tracker.markRead(orgId,item.key);
  const row=(await getDoc(ref(guest.db,`users/guest/organizationRequests/${orgId}`))).data();assert.equal(row.approvalNewSeen,true);assert.equal(row.approvalNoticeRead,true);
  await assertFails(updateDoc(ref(owner.db,`users/guest/organizationRequests/${orgId}`),{approvalNoticeRead:false}));
 }finally{tracker.stop();}
});

test('member refund inbox permits bounded member submissions but not reviewer ledger writes or decisions',async()=>{
 const root='organizations/refund-test',path=root+'/memberRefundRequests/member-refund-123456';
 await seed({[root]:{name:'Refund team'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/members/ao']:{uid:'ao',role:'disbursing'},[root+'/members/viewer']:{uid:'viewer',role:'reviewer'},[root+'/members/manager']:{uid:'manager',role:'project-manager'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'owner',payables:[],auditLog:[]}});
 const v=client('viewer'),owner=client('owner'),ao=client('ao'),outsider=client('outsider'),anon=client(null);
 const request={uid:'viewer',description:'Supplies',reimburseTo:'Viewer',amountCents:5000,expenseDate:'2026-01-01',supplier:'',category:'',reference:'',status:'pending',createdAt:serverTimestamp()};
 await assertFails(setDoc(ref(outsider,path),request));await assertFails(setDoc(ref(anon,path),request));await assertFails(setDoc(ref(v,path),{...request,uid:'owner'}));await assertFails(setDoc(ref(v,path),{...request,amountCents:-1}));await assertFails(setDoc(ref(v,path),{...request,receiptImage:'unsafe'}));
 await assertSucceeds(setDoc(ref(v,path),request));await assertSucceeds(getDoc(ref(owner,path)));await assertFails(getDoc(ref(outsider,path)));
 const pending=db=>api.query(collection(db,root+'/memberRefundRequests'),api.where('status','==','pending'),api.limit(101));
 for(const member of [v,owner,ao])assert.equal((await assertSucceeds(getDocs(pending(member)))).size,1);
 await assertFails(getDocs(pending(outsider)));await assertFails(getDocs(pending(anon)));
 // An optional recipient link must name a current team member; legacy unlinked
 // requests remain valid and neither the reviewer nor approver can edit it later.
 const linked=root+'/memberRefundRequests/member-refund-linked-12345';
 await assertFails(setDoc(ref(v,linked),{...request,reimburseToUid:'outsider'}));
 await assertFails(setDoc(ref(v,linked),{...request,reimburseToUid:''}));
 await assertFails(setDoc(ref(v,linked),{...request,reimburseToUid:'viewer/other'}));
 await assertFails(setDoc(ref(v,linked),{...request,reimburseToUid:123}));
 await assertSucceeds(setDoc(ref(v,linked),{...request,reimburseToUid:'viewer'}));
 const itemized=root+'/memberRefundRequests/member-refund-items-12345';
 await assertFails(setDoc(ref(v,itemized),{...request,itemsJSON:123}));await assertFails(setDoc(ref(v,itemized),{...request,itemsJSON:'x'.repeat(10001)}));
 await assertSucceeds(setDoc(ref(v,itemized),{...request,itemsJSON:JSON.stringify([{name:'Paper',qtyMilli:2000,unitCents:2500}])}));await assertFails(updateDoc(ref(v,itemized),{itemsJSON:'[]'}));
 await assertFails(updateDoc(ref(v,linked),{reimburseToUid:'owner'}));
 await assertFails(updateDoc(ref(ao,linked),{status:'approved',decidedBy:'ao',decidedAt:serverTimestamp(),decisionReason:'',reimburseToUid:'owner'}));
 await assertFails(updateDoc(ref(v,path),{description:'tampered'}));await assertFails(updateDoc(ref(v,path),{status:'approved',decidedBy:'viewer',decidedAt:serverTimestamp(),decisionReason:''}));await assertFails(updateDoc(ref(v,root+'/data/snapshot'),{_syncRevision:2,updatedBy:'viewer'}));
 await assertFails(updateDoc(ref(ao,path),{status:'approved',decidedBy:'owner',decidedAt:serverTimestamp(),decisionReason:''}));await assertSucceeds(updateDoc(ref(ao,path),{status:'approved',decidedBy:'ao',decidedAt:serverTimestamp(),decisionReason:''}));await assertFails(updateDoc(ref(owner,path),{status:'rejected',decidedBy:'owner',decidedAt:serverTimestamp(),decisionReason:'duplicate'}));await assertFails(deleteDoc(ref(owner,path)));
 await assertSucceeds(deleteDoc(ref(owner,root+'/members/viewer')));await assertFails(getDoc(ref(v,path)));await assertFails(setDoc(ref(v,root+'/memberRefundRequests/member-refund-987654'),request));
});

test('member request approval transaction creates exactly one unpaid payable and cash stays unchanged',async()=>{
 const {createMemberRefundService}=await import('../member-refund-service.mjs');
 const org='refund-atomic',root='organizations/'+org;
 const ledger={org:{name:'Org'},funds:[],txs:[],sigs:[],projects:[],allocations:[],payables:[],auditLog:[],contributionActivities:[],contributors:[],contributionPayments:[]};
 await seed({[root]:{name:'Team'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/members/ao']:{uid:'ao',role:'disbursing'},[root+'/members/viewer']:{uid:'viewer',role:'reviewer'},[root+'/data/snapshot']:{...ledger,_syncRevision:1,updatedBy:'owner'}});
 const sort=v=>Array.isArray(v)?v.map(sort):v&&typeof v==='object'?Object.keys(v).sort().reduce((a,k)=>(a[k]=sort(v[k]),a),{}):v,stable=v=>JSON.stringify(sort(v));
 const createService=(uid,role)=>{const state={orgId:org,uid,role,memberConfirmed:true,baselineReady:true,online:true,lastSyncedRevision:1,lastSyncedJSON:stable(ledger),members:[{uid:'viewer',displayName:'Viewer'}]};return createMemberRefundService({db:client(uid),api,getState:()=>state,getSnapshot:()=>ledger,stripSnapshot:x=>x,stableJSON:stable,clientId:uid});};
 const viewer=createService('viewer','reviewer'),owner=createService('owner','owner'),ao=createService('ao','disbursing'),id='member-refund-atomic-123';
 const payload={uid:'viewer',description:'Supplies',reimburseTo:'Viewer',reimburseToUid:'viewer',amountCents:25000,expenseDate:'2026-01-01',supplier:'',category:'',reference:''};
 await viewer.submit(org,'viewer',id,payload);await viewer.submit(org,'viewer',id,payload);
 const attempts=await Promise.allSettled([owner.decide(org,'owner',id,'approved','','Owner'),ao.decide(org,'ao',id,'approved','','AO')]);assert.equal(attempts.filter(x=>x.status==='fulfilled').length,1);
 const snapshot=(await getDoc(ref(client('owner'),root+'/data/snapshot'))).data(),request=(await getDoc(ref(client('owner'),root+'/memberRefundRequests/'+id))).data();
 assert.equal(snapshot.payables.length,1);assert.equal(snapshot.auditLog.length,1);assert.equal(snapshot.txs.length,0);assert.equal(snapshot.payables[0].amount,250);assert.equal(snapshot.payables[0].projectId,null);assert.equal(snapshot.payables[0].reimburseToUid,'viewer');assert.equal(request.status,'approved');
});

test('login repair restores only confirmed memberships referenced in the signed-in profile',async()=>{
 const {recoverWorkspaceMemberships}=await import('../workspace-membership-recovery.mjs');const uid='viewer',db=client(uid),team='org~confirmed',removed='org~removed';
 await seed({[`organizations/${team}`]:{name:'Confirmed',createdBy:'owner'},[`organizations/${team}/members/${uid}`]:{uid,role:'reviewer'},[`organizations/${team}/data/snapshot`]:{_syncRevision:1,updatedBy:'owner',payables:[],auditLog:[]},[`organizations/${removed}`]:{name:'Removed',createdBy:'owner'},[`users/${uid}`]:{orgMemberships:[],activeOrganizationId:null},[`users/${uid}/organizationRequests/${team}`]:{orgId:team,name:'Confirmed',created:false},[`users/${uid}/organizationRequests/${removed}`]:{orgId:removed,name:'Removed',created:false}});
 const result=await recoverWorkspaceMemberships({db,api,uid,isCurrent:()=>true,knownIds:[]});assert.deepEqual(result,{ids:[team],partial:false});const profile=(await getDoc(ref(db,`users/${uid}`))).data();assert.deepEqual(profile.orgMemberships,[team]);assert.equal(profile.activeOrganizationId,null);assert.equal((await getDoc(ref(db,`organizations/${team}/data/snapshot`))).data()._syncRevision,1);await assertFails(getDoc(ref(db,`organizations/${removed}`)));
});

test('only an owner can change the bounded workspace display name without changing its search key',async()=>{
 const owner=directory('owner'),viewer=directory('viewer'),other=directory('other');const {orgId}=await owner.service.orgCreate({name:'Registered School'});const root=`organizations/${orgId}`;
 await seed({[`${root}/members/viewer`]:{uid:'viewer',role:'reviewer'}});
 await assertFails(updateDoc(ref(viewer.db,root),{displayName:'Another name'}));await assertFails(updateDoc(ref(other.db,root),{displayName:'Another name'}));
 for(const displayName of ['', ' bad', 'a/b','x'.repeat(121)])await assertFails(updateDoc(ref(owner.db,root),{displayName}));
 await assertSucceeds(updateDoc(ref(owner.db,root),{displayName:'School Team'}));const org=await getDoc(ref(viewer.db,root));assert.equal(org.data().name,'Registered School');assert.equal(org.data().displayName,'School Team');
 await owner.service.orgSetVisibility({orgId,discoverable:true});assert.equal((await other.service.orgSearch({name:'Registered School'})).organization.id,orgId);assert.equal((await other.service.orgSearch({name:'School Team'})).organization,null);
});

test('shared refund receipts are bounded, immutable and limited to workspace members',async()=>{
 const root='organizations/receipt-test',id='member-refund-receipt-12345',requestPath=root+'/memberRefundRequests/'+id,receiptPath=root+'/refundReceipts/'+id,editorPath=root+'/editorRefundReceipts/editor-123';
 await seed({[root]:{name:'Receipts'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/members/viewer']:{uid:'viewer',role:'reviewer'}});
 const viewer=client('viewer'),owner=client('owner'),outsider=client('outsider'),digest='a'.repeat(64),image='data:image/jpeg;base64,YWJj';
 const request={uid:'viewer',description:'Paper',reimburseTo:'Viewer',amountCents:100,expenseDate:'2026-01-01',supplier:'',category:'',reference:'',status:'pending',createdAt:serverTimestamp(),receiptDigest:digest};
 const receipt={uid:'viewer',digest,image,createdAt:serverTimestamp()};
 await assertFails(setDoc(ref(viewer,requestPath),request));await assertFails(setDoc(ref(viewer,receiptPath),receipt));
 let batch=writeBatch(viewer);batch.set(ref(viewer,requestPath),request);batch.set(ref(viewer,receiptPath),{...receipt,digest:'b'.repeat(64)});await assertFails(batch.commit());
 batch=writeBatch(viewer);batch.set(ref(viewer,requestPath),request);batch.set(ref(viewer,receiptPath),{...receipt,image:'data:image/jpeg;base64,'+'A'.repeat(600000)});await assertFails(batch.commit());
 batch=writeBatch(viewer);batch.set(ref(viewer,requestPath),request);batch.set(ref(viewer,receiptPath),receipt);await assertSucceeds(batch.commit());
 // Exercise a near-limit receipt, not just a tiny placeholder; Firestore rules
 // must accept real-size image strings within the declared bound.
 const largeId='member-refund-large-12345',largeImage='data:image/jpeg;base64,'+'A'.repeat(599960);batch=writeBatch(viewer);batch.set(ref(viewer,root+'/memberRefundRequests/'+largeId),request);batch.set(ref(viewer,root+'/refundReceipts/'+largeId),{...receipt,image:largeImage});await assertSucceeds(batch.commit());
 await assertSucceeds(getDoc(ref(owner,receiptPath)));await assertFails(getDoc(ref(outsider,receiptPath)));await assertFails(getDocs(collection(owner,root+'/refundReceipts')));await assertFails(updateDoc(ref(owner,receiptPath),{image}));await assertFails(deleteDoc(ref(owner,receiptPath)));
 const editor={uid:'owner',digest,image,createdAt:serverTimestamp()};await assertFails(setDoc(ref(viewer,editorPath),{...editor,uid:'viewer'}));await assertSucceeds(setDoc(ref(owner,editorPath),editor));await assertSucceeds(getDoc(ref(viewer,editorPath)));await assertFails(getDoc(ref(outsider,editorPath)));await assertFails(updateDoc(ref(owner,editorPath),{image}));await assertFails(deleteDoc(ref(owner,editorPath)));await assertFails(getDocs(collection(owner,root+'/editorRefundReceipts')));
 await assertSucceeds(deleteDoc(ref(owner,root+'/members/viewer')));await assertFails(getDoc(ref(viewer,receiptPath)));await assertFails(getDoc(ref(viewer,editorPath)));
});

test('editor receipt and shared snapshot commit together or both fail on a stale baseline',async()=>{
 const {planEditorRefundReceipts,writeEditorRefundReceipts}=await import('../refund-receipt-sync.mjs');
 const {refundReceiptDigest}=await import('../member-refund-service.mjs');
 const org='editor-receipt-atomic',root='organizations/'+org,db=client('owner');
 const old={payables:[],_syncRevision:1,updatedBy:'owner'};await seed({[root]:{name:'Receipts'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/data/snapshot']:old});
 const image='data:image/jpeg;base64,YWJj',digest=await refundReceiptDigest(image),bill={id:'editor-refund-123',kind:'advance',receiptImage:image,sharedReceiptKind:'editor',sharedReceiptDigest:digest};
 const items=await planEditorRefundReceipts({payables:[bill]},JSON.stringify({payables:[]})),snapshotRef=ref(db,root+'/data/snapshot');
 async function push(expected){return api.runTransaction(db,async tx=>{const prev=await tx.get(snapshotRef);if(prev.data()._syncRevision!==expected)throw Error('stale');const commit=await writeEditorRefundReceipts({transaction:tx,db,doc,serverTimestamp,orgId:org,uid:'owner',items});commit();tx.set(snapshotRef,{payables:[{...bill,receiptImage:null}],_syncRevision:expected+1,updatedBy:'owner'});});}
 await assert.rejects(push(2),/stale/);assert.equal((await getDoc(ref(db,root+'/editorRefundReceipts/'+bill.id))).exists(),false);
 await assertSucceeds(push(1));assert.equal((await getDoc(ref(db,root+'/editorRefundReceipts/'+bill.id))).data().digest,digest);assert.equal((await getDoc(snapshotRef)).data().payables[0].sharedReceiptDigest,digest);
});

test('administrative inventory discovers an orphan nested document without changing Firestore',async()=>{
 const {initializeApp,deleteApp}=require('firebase-admin/app'),{getFirestore}=require('firebase-admin/firestore');
 const {inventoryWorkspace}=require('../scripts/workspace-firestore-inventory.cjs');
 const org='org~inventory-test',root='organizations/'+org,orphan=root+'/unexpected/missing-parent/nested/kept';
 await seed({[root]:{name:'Inventory'},[root+'/members/alice']:{uid:'alice',role:'owner'},[orphan]:{secret:'still here'},'users/alice':{orgMemberships:[org],activeOrganizationId:org},['users/alice/organizationRequests/'+org]:{orgId:org},'invites/inventory-code':{orgId:org}});
 const app=initializeApp({projectId:PROJECT},'inventory-test');try{
  const result=await inventoryWorkspace({db:getFirestore(app),orgId:org});
  assert.equal(result.workspaceCollections['unexpected/*/nested'],1);assert.equal(result.missingParentReferences,1);assert.equal(result.accountIndexes.profileMemberships,1);assert.equal(result.accountIndexes.requestIndexes,1);assert.equal(result.externalRecords.invites,1);
  await env.withSecurityRulesDisabled(async context=>assert.equal((await getDoc(ref(context.firestore(),orphan))).data().secret,'still here'));
 }finally{await deleteApp(app)}
});

test('draft reconciliation transaction checks actual membership and server revision',async()=>{
 const {createTeamDraftReconciler}=await import('../team-draft-reconcile.mjs');const {fields,key}=require('../offline-sync.js');
 const blank=()=>Object.fromEntries([['org',{name:'Team'}],...fields.map(k=>[k,[]])]),org='draft-reconcile',root='organizations/'+org,db=client('owner'),s={orgId:org,uid:'owner',role:'owner',recoveryLocked:true,online:true};
 const base=blank();base.funds=[{id:'same',name:'Team'}];const draft=blank();draft.funds=[{id:'same',name:'Draft'},{id:'add',name:'Draft only'}];const raw=JSON.stringify(draft);
 await seed({[root]:{name:'Team'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/members/viewer']:{uid:'viewer',role:'reviewer'},[root+'/data/snapshot']:{...base,_syncRevision:1,updatedBy:'owner'}});
 const stable=v=>JSON.stringify(v,(_k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,k)=>(o[k]=x[k],o),{}):x);
 const sharedData=d=>{const {_syncRevision,updatedBy,updatedAt,writerClientId,...rest}=d;return rest};
 const svc=createTeamDraftReconciler({db,api,getState:()=>s,getUser:()=>({uid:'owner'}),getDraft:()=>raw,validate:()=>{},stripSnapshot:x=>x,stableJSON:stable,sharedData,sharedRevision:d=>d?d._syncRevision||0:0,clientId:'test'});
 const choices={[key('funds','same')]:'offline',[key('funds','add')]:'add'},review=await svc.review(org,'owner');await svc.commit(review,choices);let saved=(await getDoc(ref(db,root+'/data/snapshot'))).data();assert.equal(saved._syncRevision,2);assert.deepEqual(saved.funds.map(f=>f.name),['Draft','Draft only']);assert.equal(raw,JSON.stringify(draft));
 const stale=await svc.review(org,'owner');await env.withSecurityRulesDisabled(async c=>updateDoc(ref(c.firestore(),root+'/data/snapshot'),{_syncRevision:3,updatedBy:'owner'}));await assert.rejects(svc.commit(stale,choices),/team copy changed/i);saved=(await getDoc(ref(db,root+'/data/snapshot'))).data();assert.equal(saved._syncRevision,3);
 await env.withSecurityRulesDisabled(async c=>updateDoc(ref(c.firestore(),root+'/members/owner'),{role:'reviewer'}));await assert.rejects(svc.review(org,'owner'));assert.equal((await getDoc(ref(db,root+'/data/snapshot'))).data()._syncRevision,3);
});

test('old snapshot clients cannot remove the Other Funds register after it is introduced',async()=>{
 const root='organizations/other-funds-protection',db=client('owner'),path=root+'/data/snapshot';
 await seed({[root]:{name:'Team'},[root+'/members/owner']:{uid:'owner',role:'owner'},[path]:{_syncRevision:1,updatedBy:'owner',otherPayments:[{id:'payment'}]}});
 await assertFails(setDoc(ref(db,path),{_syncRevision:2,updatedBy:'owner'}));
 await assertFails(setDoc(ref(db,path),{_syncRevision:2,updatedBy:'owner',otherPayments:null}));
 await assertSucceeds(setDoc(ref(db,path),{_syncRevision:2,updatedBy:'owner',otherPayments:[{id:'payment'}]}));
});

test('Other Funds handovers require two participants and an unchanged payment',async()=>{
 const org='handover-secure',root='organizations/'+org,path=root+'/otherFundHandovers/payment';
 const payment={id:'payment',paidBy:'Teacher',receivedBy:'Alice',purpose:'Leave',amount:250,date:'2026-01-01'};
 await seed({[root]:{name:'Team'},[root+'/members/alice']:{uid:'alice',role:'owner'},[root+'/members/bob']:{uid:'bob',role:'reviewer'},[root+'/members/charlie']:{uid:'charlie',role:'project-manager'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'alice',otherPayments:[payment]}});
 const alice=client('alice'),bob=client('bob'),charlie=client('charlie'),outsider=client('outsider');
 const request={payment,senderUid:'alice',receiverUid:'bob',initiatorUid:'alice',handoverDate:'2026-01-01',notes:'',status:'pending',createdAt:serverTimestamp(),history:[]};
 await assertFails(getDoc(ref(outsider,path)));
 await assertFails(setDoc(ref(alice,path),{...request,receiverUid:'outsider'}));
 await assertFails(setDoc(ref(alice,path),{...request,receiverUid:'alice'}));
 await assertFails(setDoc(ref(charlie,path),{...request,initiatorUid:'charlie'}));
 await assertFails(setDoc(ref(alice,path),{...request,payment:{...payment,amount:251}}));
 await assertFails(setDoc(ref(alice,path),{...request,status:'confirmed'}));
 await assertSucceeds(setDoc(ref(alice,path),request));
 await assertFails(updateDoc(ref(alice,path),{status:'confirmed',decidedBy:'alice',decidedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref(charlie,path),{status:'confirmed',decidedBy:'charlie',decidedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref(bob,path),{status:'confirmed',decidedBy:'bob',decidedAt:serverTimestamp(),notes:'tampered'}));
 await assertSucceeds(updateDoc(ref(bob,path),{status:'confirmed',decidedBy:'bob',decidedAt:serverTimestamp()}));
 await assertFails(updateDoc(ref(bob,path),{status:'declined',decidedBy:'bob',decidedAt:serverTimestamp()}));
 await assertFails(deleteDoc(ref(alice,path)));
 const recorded=(await getDoc(ref(alice,path))).data();assert.equal(recorded.status,'confirmed');assert.equal(recorded.decidedBy,'bob');
});

test('declined handovers can be retried only with complete immutable history',async()=>{
 const org='handover-retry',root='organizations/'+org,path=root+'/otherFundHandovers/payment',payment={id:'payment',paidBy:'Teacher',receivedBy:'A',purpose:'Leave',amount:10,date:'2026-01-01'};
 await seed({[root]:{name:'Team'},[root+'/members/a']:{uid:'a',role:'reviewer'},[root+'/members/b']:{uid:'b',role:'owner'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'b',otherPayments:[payment]}});
 const a=client('a'),b=client('b');const base={payment,senderUid:'a',receiverUid:'b',initiatorUid:'a',handoverDate:'2026-01-01',notes:'Original',status:'pending',createdAt:serverTimestamp(),history:[]};
 await assertSucceeds(setDoc(ref(a,path),base));
 await seed({[root+'/data/snapshot']:{_syncRevision:2,updatedBy:'b',otherPayments:[{...payment,amount:11}]}});
 await assertFails(updateDoc(ref(b,path),{status:'confirmed',decidedBy:'b',decidedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(ref(b,path),{status:'declined',decidedBy:'b',decidedAt:serverTimestamp()}));
 const old=(await getDoc(ref(a,path))).data(),history=[{payment:old.payment,senderUid:old.senderUid,receiverUid:old.receiverUid,initiatorUid:old.initiatorUid,handoverDate:old.handoverDate,notes:old.notes,status:old.status,createdAt:old.createdAt,decidedBy:old.decidedBy,decidedAt:old.decidedAt}],retry={...base,payment:{...payment,amount:11},initiatorUid:'b',notes:'Retry',createdAt:serverTimestamp(),history};
 await assertFails(setDoc(ref(b,path),{...retry,history:[]}));await assertSucceeds(setDoc(ref(b,path),retry));
 await assertFails(updateDoc(ref(b,path),{status:'confirmed',decidedBy:'b',decidedAt:serverTimestamp()}));
 await assertSucceeds(updateDoc(ref(a,path),{status:'declined',decidedBy:'a',decidedAt:serverTimestamp()}));
 const second=(await getDoc(ref(a,path))).data(),archived={payment:second.payment,senderUid:second.senderUid,receiverUid:second.receiverUid,initiatorUid:second.initiatorUid,handoverDate:second.handoverDate,notes:second.notes,status:second.status,createdAt:second.createdAt,decidedBy:second.decidedBy,decidedAt:second.decidedAt};
 const next={...retry,initiatorUid:'a',notes:'Retry again',createdAt:serverTimestamp(),history:[...second.history,archived]};
 await assertFails(setDoc(ref(a,path),{...next,history:[archived,second.history[0]]}));
 await assertFails(setDoc(ref(a,path),{...next,history:[{...second.history[0],notes:'rewritten'},archived]}));
 await assertFails(setDoc(ref(a,path),{...next,history:[second.history[0],second.history[0]]}));
 await assertSucceeds(setDoc(ref(a,path),next));
 await assertSucceeds(updateDoc(ref(b,path),{status:'confirmed',decidedBy:'b',decidedAt:serverTimestamp()}));
 const final=(await getDoc(ref(a,path))).data();assert.equal(final.history.length,2);assert.equal(final.history[0].status,'declined');assert.equal(final.history[1].notes,'Retry');
});

test('handover retry history preserves its final prefix entry and enforces the 20 attempt limit',async()=>{
 const org='handover-history-limit',root='organizations/'+org,path=root+'/otherFundHandovers/p',payment={id:'p',paidBy:'Teacher',receivedBy:'A',purpose:'Leave',amount:10,date:'2026-01-01'};
 const attempt={payment,senderUid:'a',receiverUid:'b',initiatorUid:'a',handoverDate:'2026-01-01',notes:'old',status:'declined',createdAt:new Date('2026-01-01'),decidedBy:'b',decidedAt:new Date('2026-01-02')};
 const history=Array.from({length:19},(_,i)=>({...attempt,notes:'attempt '+i}));
 await seed({[root]:{name:'Team'},[root+'/members/a']:{uid:'a',role:'owner'},[root+'/members/b']:{uid:'b',role:'reviewer'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'a',otherPayments:[payment]},[path]:{...attempt,history}});
 const a=client('a'),b=client('b'),saved=(await getDoc(ref(a,path))).data();const archived={payment:saved.payment,senderUid:saved.senderUid,receiverUid:saved.receiverUid,initiatorUid:saved.initiatorUid,handoverDate:saved.handoverDate,notes:saved.notes,status:saved.status,createdAt:saved.createdAt,decidedBy:saved.decidedBy,decidedAt:saved.decidedAt};
 const retry={payment,senderUid:'a',receiverUid:'b',initiatorUid:'a',handoverDate:'2026-01-01',notes:'last',status:'pending',createdAt:serverTimestamp(),history:[...saved.history,archived]};
 const forged=[...retry.history];forged[18]={...forged[18],notes:'changed'};await assertFails(setDoc(ref(a,path),{...retry,history:forged}));
 await assertSucceeds(setDoc(ref(a,path),retry));await assertSucceeds(updateDoc(ref(b,path),{status:'declined',decidedBy:'b',decidedAt:serverTimestamp()}));
 const last=(await getDoc(ref(a,path))).data(),lastArchived={payment:last.payment,senderUid:last.senderUid,receiverUid:last.receiverUid,initiatorUid:last.initiatorUid,handoverDate:last.handoverDate,notes:last.notes,status:last.status,createdAt:last.createdAt,decidedBy:last.decidedBy,decidedAt:last.decidedAt};
 await assertFails(setDoc(ref(a,path),{...retry,createdAt:serverTimestamp(),history:[...last.history,lastArchived]}));
});

test('handover confirmation cannot accompany a changed payment in the same batch',async()=>{
 const org='handover-atomic-edit',root='organizations/'+org,path=root+'/otherFundHandovers/p',payment={id:'p',paidBy:'Teacher',receivedBy:'A',purpose:'Leave',amount:10,date:'2026-01-01'};
 await seed({[root]:{name:'Team'},[root+'/members/a']:{uid:'a',role:'owner'},[root+'/members/b']:{uid:'b',role:'owner'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'a',otherPayments:[payment]}});
 const a=client('a'),b=client('b');await assertSucceeds(setDoc(ref(a,path),{payment,senderUid:'a',receiverUid:'b',initiatorUid:'a',handoverDate:'2026-01-01',notes:'',status:'pending',createdAt:serverTimestamp(),history:[]}));
 const batch=writeBatch(b);batch.update(ref(b,path),{status:'confirmed',decidedBy:'b',decidedAt:serverTimestamp()});batch.set(ref(b,root+'/data/snapshot'),{_syncRevision:2,updatedBy:'b',otherPayments:[{...payment,amount:15}]});await assertFails(batch.commit());
 assert.equal((await getDoc(ref(a,path))).data().status,'pending');
});

test('removed initiator prevents confirmation but the remaining participant can decline',async()=>{
 const org='handover-member-removed',root='organizations/'+org,path=root+'/otherFundHandovers/p',payment={id:'p',paidBy:'Teacher',receivedBy:'A',purpose:'Leave',amount:10,date:'2026-01-01'};
 await seed({[root]:{name:'Team'},[root+'/members/a']:{uid:'a',role:'reviewer'},[root+'/members/b']:{uid:'b',role:'owner'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'b',otherPayments:[payment]}});
 const a=client('a'),b=client('b');await assertSucceeds(setDoc(ref(a,path),{payment,senderUid:'a',receiverUid:'b',initiatorUid:'a',handoverDate:'2026-01-01',notes:'',status:'pending',createdAt:serverTimestamp(),history:[]}));
 await assertSucceeds(deleteDoc(ref(b,root+'/members/a')));await assertFails(updateDoc(ref(b,path),{status:'confirmed',decidedBy:'b',decidedAt:serverTimestamp()}));await assertSucceeds(updateDoc(ref(b,path),{status:'declined',decidedBy:'b',decidedAt:serverTimestamp()}));
});

test('competing handover requests have one winner and only the counterparty can decide',async()=>{
 const org='handover-concurrent',root='organizations/'+org,path=root+'/otherFundHandovers/p',payment={id:'p',paidBy:'Teacher',receivedBy:'A',purpose:'Leave',amount:10,date:'2026-01-01'};
 await seed({[root]:{name:'Team'},[root+'/members/a']:{uid:'a',role:'owner'},[root+'/members/b']:{uid:'b',role:'reviewer'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'a',otherPayments:[payment]}});
 const {createOtherFundHandoverService}=await import('../other-fund-handover.mjs');
 const make=uid=>createOtherFundHandoverService({db:client(uid),api,getState:()=>({orgId:org,uid,role:'owner',memberConfirmed:true,baselineReady:true,online:true}),getUser:()=>({uid})}),a=make('a'),b=make('b'),values={senderUid:'a',receiverUid:'b',handoverDate:'2026-01-01',notes:''};
 const results=await Promise.allSettled([a.submit(org,'a',payment,values),b.submit(org,'b',payment,values)]);assert.equal(results.filter(r=>r.status==='fulfilled').length,1);const saved=(await getDoc(ref(client('a'),path))).data(),winner=saved.initiatorUid,other=winner==='a'?'b':'a';await assert.rejects((winner==='a'?a:b).decide(org,winner,'p','confirmed'));await (other==='a'?a:b).decide(org,other,'p','confirmed');assert.equal((await getDoc(ref(client('a'),path))).data().decidedBy,other);
});

test('a marked fictional payment cannot create an account-confirmed handover',async()=>{
 const org='handover-sample',root='organizations/'+org,path=root+'/otherFundHandovers/p',payment={id:'p',paidBy:'[Sample] Teacher',receivedBy:'[Sample] A',purpose:'Leave',amount:10,date:'2026-01-01',sampleData:true};
 await seed({[root]:{name:'Team'},[root+'/members/a']:{uid:'a',role:'owner'},[root+'/members/b']:{uid:'b',role:'reviewer'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'a',otherPayments:[payment]}});
 const a=client('a');await assertFails(setDoc(ref(a,path),{payment,senderUid:'a',receiverUid:'b',initiatorUid:'a',handoverDate:'2026-01-01',notes:'',status:'pending',createdAt:serverTimestamp(),history:[]}));
});

test('workspace role changes and history commit atomically and remain workspace-scoped',async()=>{
 const {createWorkspaceRoleHistory}=await import('../workspace-role-history.mjs'),org='role-history',root=`organizations/${org}`;
 await seed({[root]:{name:'Role history'},[root+'/members/alice']:{uid:'alice',role:'owner'},[root+'/members/bob']:{uid:'bob',role:'reviewer'},[root+'/members/cara']:{uid:'cara',role:'project-manager'},'organizations/other/members/alice':{uid:'alice',role:'owner'}});
 const s=uid=>({orgId:org,uid,role:uid==='alice'?'owner':uid==='bob'?'reviewer':'project-manager',memberConfirmed:true,baselineReady:true});
 const make=uid=>{const db=client(uid),state=s(uid);return {db,state,history:createWorkspaceRoleHistory({db,api,getState:()=>state,getUser:()=>({uid}),online:()=>true})}};
 const a=make('alice'),b=make('bob');
 const changed=await assertSucceeds(a.history.changeRole({targetUid:'bob',expectedRole:'reviewer',newRole:'owner'}));
 assert.equal((await getDoc(ref(a.db,root+'/members/bob'))).data().role,'owner');const log=await getDoc(ref(a.db,root+'/roleHistory/'+changed.eventId));assert.equal(log.data().actorUid,'alice');assert.equal(log.data().memberUid,'bob');assert.equal(log.data().oldRole,'reviewer');assert.equal(log.data().newRole,'owner');assert.ok(log.data().createdAt);
 assert.equal((await b.history.readRecent()).items.length,1);await assertFails(getDocs(collection(client('stranger'),root+'/roleHistory')));await assertFails(getDocs(collection(a.db,root+'/roleHistory')));
 await assertFails(updateDoc(ref(a.db,root+'/roleHistory/'+changed.eventId),{newRole:'reviewer'}));await assertFails(deleteDoc(ref(a.db,root+'/roleHistory/'+changed.eventId)));
 await assertFails(updateDoc(ref(a.db,root+'/members/cara'),{role:'owner'}));await assertFails(updateDoc(ref(a.db,root+'/members/cara'),{displayName:'Forged'}));
 await assertFails(updateDoc(ref(a.db,root+'/members/cara'),{role:'owner',_roleChangeId:changed.eventId}));
 await assert.rejects(a.history.changeRole({targetUid:'cara',expectedRole:'reviewer',newRole:'owner'}));
 await assertFails(setDoc(ref(a.db,root+'/roleHistory/fake'),{actorUid:'alice',memberUid:'cara',oldRole:'project-manager',newRole:'owner',createdAt:serverTimestamp()}));
 await assertFails(getDocs(api.query(collection(client('bob'),'organizations/other/roleHistory'),api.orderBy('createdAt','desc'),api.limit(101))));
 // Existing manual handover remains two separate role changes, with both owners in between.
 b.state.role='owner';await assertSucceeds(b.history.changeRole({targetUid:'alice',expectedRole:'owner',newRole:'reviewer'}));
 assert.equal((await getDoc(ref(b.db,root+'/members/alice'))).data().role,'reviewer');const entries=(await b.history.readRecent()).items;assert.equal(entries.length,2);assert.ok(entries.some(x=>x.actorUid==='bob'&&x.memberUid==='alice'&&x.oldRole==='owner'&&x.newRole==='reviewer'));
});

test('role history denies forged batches and concurrent role edits cannot silently overwrite',async()=>{
 const {createWorkspaceRoleHistory}=await import('../workspace-role-history.mjs'),root='organizations/role-race';await seed({[root]:{name:'Race'},[root+'/members/a']:{uid:'a',role:'owner'},[root+'/members/b']:{uid:'b',role:'reviewer'},[root+'/members/c']:{uid:'c',role:'owner'}});
 const make=uid=>{const db=client(uid),s={orgId:'role-race',uid,role:'owner',memberConfirmed:true,baselineReady:true};return {db,history:createWorkspaceRoleHistory({db,api,getState:()=>s,getUser:()=>({uid}),online:()=>true})}};
 const a=make('a'),c=make('c'),batch=writeBatch(a.db);batch.update(ref(a.db,root+'/members/b'),{role:'owner',_roleChangeId:'forged'});batch.set(ref(a.db,root+'/roleHistory/forged'),{actorUid:'c',memberUid:'b',oldRole:'reviewer',newRole:'owner',createdAt:serverTimestamp()});await assertFails(batch.commit());
 const dated=writeBatch(a.db);dated.update(ref(a.db,root+'/members/b'),{role:'owner',_roleChangeId:'dated'});dated.set(ref(a.db,root+'/roleHistory/dated'),{actorUid:'a',memberUid:'b',oldRole:'reviewer',newRole:'owner',createdAt:new Date('2020-01-01')});await assertFails(dated.commit());
 const attempts=await Promise.allSettled([a.history.changeRole({targetUid:'b',expectedRole:'reviewer',newRole:'owner'}),c.history.changeRole({targetUid:'b',expectedRole:'reviewer',newRole:'disbursing'})]);assert.equal(attempts.filter(x=>x.status==='fulfilled').length,1);assert.equal(attempts.filter(x=>x.status==='rejected').length,1);assert.equal((await a.history.readRecent()).items.length,1);
});

test('members may change only their own preset clay avatar, never roles or other members',async()=>{
 const org='clay-avatar',root=`organizations/${org}`;await seed({[root]:{name:'Clay'},[root+'/members/alice']:{uid:'alice',role:'reviewer'},[root+'/members/bob']:{uid:'bob',role:'owner'},'users/alice':{uid:'alice'}});
 const {createClayAvatarService}=await import('../clay-avatar.mjs'),alice=client('alice'),bob=client('bob'),state={uid:'alice',orgId:org,memberConfirmed:true},user={uid:'alice',photoURL:null},service=createClayAvatarService({db:alice,api,getUser:()=>user,getState:()=>state,online:()=>true});
 await assertSucceeds(service.save('sunny'));assert.equal((await getDoc(ref(alice,'users/alice'))).data().clayAvatar,'sunny');assert.equal((await getDoc(ref(bob,root+'/members/alice'))).data().clayAvatar,'sunny');
 await assertFails(updateDoc(ref(alice,root+'/members/alice'),{clayAvatar:'../../unsafe'}));await assertFails(updateDoc(ref(alice,root+'/members/bob'),{clayAvatar:'sky'}));await assertFails(updateDoc(ref(alice,root+'/members/alice'),{clayAvatar:'sky',role:'owner'}));
 await assertSucceeds(updateDoc(ref(alice,'users/alice'),{clayAvatar:'sky'}));await assertSucceeds(service.syncWorkspace());assert.equal((await getDoc(ref(bob,root+'/members/alice'))).data().clayAvatar,'sky');
 user.photoURL='https://example.test/alice.png';await assertSucceeds(service.save('account'));let member=(await getDoc(ref(bob,root+'/members/alice'))).data();assert.equal(member.clayAvatar,'account');assert.equal(member.photoURL,user.photoURL);
 await assertSucceeds(updateDoc(ref(alice,root+'/members/alice'),{photoURL:'x'.repeat(2048)}));await assertFails(updateDoc(ref(alice,root+'/members/alice'),{photoURL:'x'.repeat(2049)}));
 await assertSucceeds(service.save('river'));member=(await getDoc(ref(bob,root+'/members/alice'))).data();assert.equal(member.clayAvatar,'river');assert.equal(member.photoURL,null);
 await assertSucceeds(deleteDoc(ref(bob,root+'/members/alice')));await assertFails(updateDoc(ref(alice,root+'/members/alice'),{clayAvatar:'classic'}));
});

test('team reminders are bounded presets sent only by workspace owners and read by current members',async()=>{
 const org='org~school',p=`organizations/${org}/teamReminders`;
 await seed({[`organizations/${org}`]:{name:'School',createdBy:'owner'},[`organizations/${org}/members/owner`]:{uid:'owner',role:'owner'},[`organizations/${org}/members/officer`]:{uid:'officer',role:'disbursing'},[`organizations/${org}/members/viewer`]:{uid:'viewer',role:'reviewer'}});
 const owner=client('owner'),officer=client('officer'),viewer=client('viewer'),outsider=client('outsider');
 const item=(kind,actor='owner')=>({kind,actorUid:actor,sentAt:serverTimestamp()});
 await assertFails(setDoc(ref(viewer,`${p}/general`),item('general','viewer')));
 await assertFails(setDoc(ref(officer,`${p}/general`),item('general','officer')));
 await assertFails(setDoc(ref(outsider,`${p}/general`),item('general','outsider')));
 await assertFails(setDoc(ref(owner,`${p}/invalid`),item('invalid')));
 await assertFails(setDoc(ref(owner,`${p}/general`),{...item('general'),body:'Unrestricted content'}));
 await assertFails(setDoc(ref(owner,`${p}/general`),item('general','officer')));
 await assertSucceeds(setDoc(ref(owner,`${p}/general`),item('general')));
 await assertSucceeds(getDoc(ref(viewer,`${p}/general`)));
 await assertFails(getDoc(ref(outsider,`${p}/general`)));
 await assertFails(getDocs(collection(viewer,p)));
 await assertFails(setDoc(ref(owner,`${p}/general`),item('general')));
 await assertFails(deleteDoc(ref(owner,`${p}/general`)));
 await seed({[`${p}/general`]:{kind:'general',actorUid:'owner',sentAt:api.Timestamp.fromMillis(Date.now()-120000)}});
 await assertSucceeds(setDoc(ref(owner,`${p}/general`),item('general')));
 await assertSucceeds(setDoc(ref(owner,`${p}/death-aid`),item('death-aid')));
 await assertSucceeds(setDoc(ref(owner,`${p}/contributions`),item('contributions')));
});

test('identity links require paired immutable history and restrict reads and writes',async()=>{
 const root='organizations/school';await seed({[root]:{name:'School'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/members/ao']:{uid:'ao',role:'disbursing'},[root+'/members/a']:{uid:'a',role:'reviewer'},[root+'/members/b']:{uid:'b',role:'reviewer'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'owner',contributors:[{id:'cp-1',name:'A',activityId:'x'}],contributionActivities:[{id:'x'},{id:'death',deathAid:{payments:[{id:'dap-1',memberId:'dam-1',name:'A'}]}}]}});
 const {createIdentityLinkService}=await import('../identity-links.mjs');const mk=(uid,role)=>{const db=client(uid),state={orgId:'school',uid,role,memberConfirmed:true,baselineReady:true,online:true};return {db,service:createIdentityLinkService({db,api,getState:()=>state,getUser:()=>({uid}),online:()=>true})}};
 const owner=mk('owner','owner'),ao=mk('ao','disbursing'),a=mk('a','reviewer'),b=mk('b','reviewer');const before=(await getDoc(ref(owner.db,root+'/data/snapshot'))).data();
 await assert.rejects(owner.service.change({type:'contributor',sourceId:'cp-1',targetUid:'a',proof:{activityId:'x',name:'Not saved'}}),/not confirmed/);await owner.service.change({type:'contributor',sourceId:'cp-1',targetUid:'a',proof:{activityId:'x',name:'A'}});assert.equal(await owner.service.verify({type:'contributor',sourceId:'cp-1',targetUid:'a'}),true);assert.equal(await owner.service.verify({type:'contributor',sourceId:'cp-1',targetUid:'b'}),false);assert.equal(await owner.service.verify({type:'contributor',sourceId:'missing',targetUid:'a'}),false);await assert.rejects(a.service.verify({type:'contributor',sourceId:'cp-1',targetUid:'a'}));assert.equal((await a.service.read('a')).length,1);assert.equal((await b.service.read('b')).length,0);await assertFails(getDocs(collection(a.db,root+'/identityLinks')));await assertFails(getDoc(ref(b.db,root+'/identityLinks/contributor~cp-1')));
 await assert.rejects(b.service.change({type:'contributor',sourceId:'cp-1',expectedUid:'a',targetUid:'b'}));await assert.rejects(ao.service.change({type:'contributor',sourceId:'cp-1',targetUid:'b'}),/changed/);
 await ao.service.change({type:'contributor',sourceId:'cp-1',expectedUid:'a',targetUid:'b'});assert.equal((await a.service.read('a')).length,0);assert.equal((await b.service.read('b')).length,1);
 await assert.rejects(ao.service.change({type:'deathAidMember',sourceId:'dam-1',targetUid:'b',proof:{activityId:'death',paymentId:'not-saved',name:'A'}}),/not confirmed/);await ao.service.change({type:'deathAidMember',sourceId:'dam-1',targetUid:'b',proof:{activityId:'death',paymentId:'dap-1',name:'A'}});await assert.rejects(ao.service.change({type:'deathAidMember',sourceId:'missing',targetUid:'b'}),/source/);await ao.service.change({type:'contributor',sourceId:'cp-1',expectedUid:'b',targetUid:null});
 assert.deepEqual((await getDoc(ref(owner.db,root+'/data/snapshot'))).data(),before);const history=await getDocs(collection(owner.db,root+'/identityLinkHistory'));assert.equal(history.size,4);await assertFails(getDocs(collection(a.db,root+'/identityLinkHistory')));await assertFails(deleteDoc(ref(owner.db,root+'/identityLinks/contributor~cp-1')));await assertFails(updateDoc(history.docs[0].ref,{action:'forged'}));
 await assertFails(setDoc(ref(owner.db,root+'/identityLinks/contributor~forged'),{sourceType:'contributor',sourceId:'forged',targetUid:'a',revision:1,lastEventId:'missing',updatedBy:'owner',updatedAt:serverTimestamp()}));
 await assertFails(setDoc(ref(owner.db,root+'/identityLinkHistory/forged'),{linkId:'contributor~forged',sourceType:'contributor',sourceId:'forged',action:'link',previousUid:null,targetUid:'a',actorUid:'owner',createdAt:serverTimestamp()}));
});

test('concurrent links have one winner and removed targets cannot be linked',async()=>{
 const root='organizations/race';await seed({[root+'/members/o']:{uid:'o',role:'owner'},[root+'/members/ao']:{uid:'ao',role:'disbursing'},[root+'/members/a']:{uid:'a',role:'reviewer'},[root+'/members/b']:{uid:'b',role:'reviewer'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'o',contributors:[{id:'cp-1',name:'X'}],contributionActivities:[]}});
 const {createIdentityLinkService}=await import('../identity-links.mjs');const mk=(uid,role)=>{const db=client(uid),state={uid,orgId:'race',role,memberConfirmed:true,baselineReady:true,online:true};return createIdentityLinkService({db,api,getState:()=>state,getUser:()=>({uid})});};const o=mk('o','owner'),ao=mk('ao','disbursing');
 const results=await Promise.allSettled([o.change({type:'contributor',sourceId:'cp-1',targetUid:'a'}),ao.change({type:'contributor',sourceId:'cp-1',targetUid:'b'})]);assert.equal(results.filter(x=>x.status==='fulfilled').length,1);const db=client('o'),link=(await getDoc(ref(db,root+'/identityLinks/contributor~cp-1'))).data();assert.ok(['a','b'].includes(link.targetUid));assert.equal((await getDocs(collection(db,root+'/identityLinkHistory'))).size,1);
 await deleteDoc(ref(db,root+'/members/b'));await assert.rejects(o.change({type:'contributor',sourceId:'cp-1',expectedUid:link.targetUid,targetUid:'b'}));
});

test('phase 3 typed links require managers and immutable paired history with exact source proofs',async()=>{
 const root='organizations/phase3',longId='t'.repeat(160);await seed({[root+'/members/o']:{uid:'o',role:'owner'},[root+'/members/ao']:{uid:'ao',role:'disbursing'},[root+'/members/m']:{uid:'m',role:'reviewer'},[root+'/data/snapshot']:{_syncRevision:1,updatedBy:'o',otherPayments:[{id:'p',paidBy:'M',purpose:'Fees',date:'2026-01-01',amount:3}],payables:[{id:'r',kind:'advance',reimburseTo:'M',amount:7,invoiceDate:'2026-01-04'}],txs:[{id:'d',type:'IN',date:'2026-01-02',amount:5,cashDonation:{donor:'M'}},{id:longId,type:'OUT',date:'2026-01-03',amount:4,payee:'M'}],contributors:[],contributionActivities:[],contributionPayments:[]}});
 const {createIdentityLinkService}=await import('../identity-links.mjs');const mk=(uid,role)=>{const db=client(uid),state={uid,orgId:'phase3',role,memberConfirmed:true,baselineReady:true,online:true};return {db,service:createIdentityLinkService({db,api,getState:()=>state,getUser:()=>({uid}),online:()=>true})}};const o=mk('o','owner'),ao=mk('ao','disbursing'),m=mk('m','reviewer');
 const cases=[['otherPayer','p',{name:'M',purpose:'Fees',date:'2026-01-01',amount:3}],['donationDonor','d',{name:'M',date:'2026-01-02',amount:5,transactionType:'IN'}],['transactionCounterparty',longId,{name:'M',date:'2026-01-03',amount:4,transactionType:'OUT'}],['refundRecipient','r',{name:'M',date:'2026-01-04',amount:7}]];
 for(const [type,sourceId,proof] of cases){await assert.rejects(o.service.change({type,sourceId,targetUid:'m',proof:{...proof,amount:999}}),/not confirmed/);await assert.rejects(m.service.change({type,sourceId,targetUid:'m',proof}));await ao.service.change({type,sourceId,targetUid:'m',proof});assert.equal(await o.service.verify({type,sourceId,targetUid:'m',proof}),true);}
 assert.equal((await m.service.read('m')).length,4);const history=await getDocs(collection(o.db,root+'/identityLinkHistory'));assert.equal(history.size,4);await assertFails(updateDoc(history.docs[0].ref,{action:'unlink'}));await assertFails(deleteDoc(ref(o.db,root+'/identityLinks/otherPayer~p')));
});

test('member claims are own, linked, immutable, and decisions require an owner or AO',async()=>{
 const root='organizations/claims';
 await seed({[root]:{name:'Claims'},[`${root}/members/member`]:{uid:'member',role:'member'},[`${root}/members/other`]:{uid:'other',role:'member'},[`${root}/members/owner`]:{uid:'owner',role:'owner'},[`${root}/members/ao`]:{uid:'ao',role:'disbursing'},[`${root}/members/reviewer`]:{uid:'reviewer',role:'reviewer'},[`${root}/members/unknown`]:{uid:'unknown',role:'unknown'},[`${root}/identityLinks/contributor~cp1`]:{sourceType:'contributor',sourceId:'cp1',targetUid:'member'},[`${root}/data/snapshot`]:{_syncRevision:1,updatedBy:'owner'}});
 const m=client('member'),other=client('other'),owner=client('owner'),ao=client('ao'),reviewer=client('reviewer'),unknown=client('unknown');
 const snapshot=`${root}/data/snapshot`,id='claim_identifier_123',claim=`${root}/memberPaymentClaims/${id}`;
 const payload={uid:'member',contributorId:'cp1',activityId:'act1',amountCents:2000,channel:'Cash',reference:'',paymentDate:'2026-01-01',status:'pending',createdAt:serverTimestamp()};
 await assertSucceeds(getDoc(ref(m,snapshot)));for(const c of [m,reviewer,unknown])await assertFails(updateDoc(ref(c,snapshot),{_syncRevision:2,updatedBy:c===m?'member':c===reviewer?'reviewer':'unknown'}));
 await assertFails(setDoc(ref(other,`${root}/memberPaymentClaims/claim_identifier_999`),{...payload,uid:'other'}));
 await assertFails(setDoc(ref(m,`${root}/memberPaymentClaims/claim_identifier_888`),{...payload,status:'confirmed'}));
 await assertSucceeds(setDoc(ref(m,claim),payload));await assertSucceeds(getDoc(ref(m,claim)));await assertSucceeds(getDoc(ref(owner,claim)));await assertFails(getDoc(ref(other,claim)));await assertFails(getDoc(ref(reviewer,claim)));
 await assertSucceeds(getDocs(api.query(collection(m,`${root}/memberPaymentClaims`),api.where('uid','==','member'))));await assertFails(getDocs(collection(m,`${root}/memberPaymentClaims`)));
 await assertFails(updateDoc(ref(m,claim),{amountCents:1}));await assertFails(updateDoc(ref(reviewer,claim),{status:'rejected',decidedBy:'reviewer',decidedAt:serverTimestamp(),decisionReason:'No'}));
 await assertFails(updateDoc(ref(ao,claim),{status:'confirmed',paymentId:id,decidedBy:'ao',decidedAt:serverTimestamp(),decisionReason:''}));
 const batch=writeBatch(ao);batch.update(ref(ao,snapshot),{_syncRevision:2,updatedBy:'ao'});batch.update(ref(ao,claim),{status:'confirmed',paymentId:id,decidedBy:'ao',decidedAt:serverTimestamp(),decisionReason:''});await assertSucceeds(batch.commit());
 await assertFails(updateDoc(ref(owner,claim),{status:'rejected',decidedBy:'owner',decidedAt:serverTimestamp(),decisionReason:'Duplicate'}));
});

test('claim receipts must be attached atomically and remain immutable and private',async()=>{
 const root='organizations/receipts',id='claim_receipt_1234',claim=`${root}/memberPaymentClaims/${id}`,image=`${root}/memberPaymentReceipts/${id}`,hash='a'.repeat(64);
 await seed({[root]:{name:'Receipts'},[`${root}/members/member`]:{uid:'member',role:'member'},[`${root}/members/other`]:{uid:'other',role:'member'},[`${root}/members/owner`]:{uid:'owner',role:'owner'},[`${root}/identityLinks/contributor~cp1`]:{sourceType:'contributor',sourceId:'cp1',targetUid:'member'}});
 const m=client('member'),other=client('other'),owner=client('owner');const receipt={uid:'member',digest:hash,image:'data:image/jpeg;base64,/9j/AA==',createdAt:serverTimestamp()};const payload={uid:'member',contributorId:'cp1',activityId:'act1',amountCents:2000,channel:'Cash',reference:'',paymentDate:'2026-01-01',receiptDigest:hash,status:'pending',createdAt:serverTimestamp()};
 await assertFails(setDoc(ref(m,image),receipt));await assertFails(setDoc(ref(m,claim),payload));const batch=writeBatch(m);batch.set(ref(m,image),receipt);batch.set(ref(m,claim),payload);await assertSucceeds(batch.commit());
 await assertSucceeds(getDoc(ref(m,image)));await assertSucceeds(getDoc(ref(owner,image)));await assertFails(getDoc(ref(other,image)));await assertFails(updateDoc(ref(m,image),{image:'data:image/jpeg;base64,AAAA'}));await assertFails(deleteDoc(ref(owner,image)));
});

test('only owner and AO may reject pending payment claims with a reason',async()=>{
 const root='organizations/rejections',id='rejected_claim_123';
 await seed({[root]:{name:'Rejections'},[`${root}/members/member`]:{uid:'member',role:'member'},[`${root}/members/owner`]:{uid:'owner',role:'owner'},[`${root}/members/ao`]:{uid:'ao',role:'disbursing'},[`${root}/members/pm`]:{uid:'pm',role:'project-manager'},[`${root}/memberPaymentClaims/${id}`]:{uid:'member',contributorId:'cp1',activityId:'act1',amountCents:100,channel:'Cash',reference:'',paymentDate:'2026-01-01',status:'pending'}});
 const owner=client('owner'),pm=client('pm'),claim=`${root}/memberPaymentClaims/${id}`;await assertFails(updateDoc(ref(pm,claim),{status:'rejected',decidedBy:'pm',decidedAt:serverTimestamp(),decisionReason:'Duplicate'}));await assertFails(updateDoc(ref(owner,claim),{status:'rejected',decidedBy:'owner',decidedAt:serverTimestamp(),decisionReason:''}));await assertSucceeds(updateDoc(ref(owner,claim),{status:'rejected',decidedBy:'owner',decidedAt:serverTimestamp(),decisionReason:'Duplicate'}));
});

// Restoration remains account-bound even when a client bypasses the UI.
test('restore checkpoints require atomic removal and restore invites reject forwarded or stale acceptance',async()=>{
 const org='restore-org',base='organizations/'+org;
 await seed({[base]:{name:'Restore workspace',createdBy:'owner'},[base+'/members/owner']:{uid:'owner',role:'owner'},[base+'/members/member']:{uid:'member',role:'member',email:'member@example.test',displayName:'Member'},[base+'/members/reviewer']:{uid:'reviewer',role:'reviewer'}});
 const owner=client('owner'),member=client('member'),other=client('other'),reviewer=client('reviewer');
 const checkpoint={uid:'member',email:'member@example.test',displayName:'Member',previousRole:'member',removedBy:'owner',removedAt:serverTimestamp(),removalId:'removal1'};
 await assertFails(setDoc(ref(owner,base+'/removedMembers/member'),checkpoint));
 const remove=writeBatch(owner);remove.set(ref(owner,base+'/removedMembers/member'),checkpoint);remove.delete(ref(owner,base+'/members/member'));await assertSucceeds(remove.commit());
 await assertSucceeds(getDoc(ref(member,base+'/removedMembers/member')));await assertFails(getDocs(collection(member,base+'/removedMembers')));await assertFails(getDocs(collection(reviewer,base+'/removedMembers')));
 const invitation={orgId:org,role:'member',createdBy:'owner',createdAt:serverTimestamp(),usedCount:0,maxUses:1,revoked:false,expiresAt:null,targetUid:'member',removalId:'removal1'};
 await assertFails(setDoc(ref(reviewer,'invites/restore'),invitation));await assertFails(setDoc(ref(owner,'invites/wrong-checkpoint'),{...invitation,removalId:'old'}));await assertSucceeds(setDoc(ref(owner,'invites/restore'),invitation));
 const redeem=(db,uid)=>{const b=writeBatch(db);b.set(ref(db,base+'/members/'+uid),{uid,role:'member',inviteCode:'restore'});b.update(ref(db,'invites/restore'),{usedCount:1});return b.commit()};
 await assertFails(redeem(other,'other'));await assertFails(setDoc(ref(member,base+'/members/member'),{uid:'member',role:'member',inviteCode:'restore'}));
 // A later removal checkpoint makes an otherwise unused link stale.
 await seed({[base+'/removedMembers/member']:{...checkpoint,removedAt:new Date(),removalId:'removal2'}});await assertFails(redeem(member,'member'));
 await seed({[base+'/removedMembers/member']:{...checkpoint,removedAt:new Date()}});await assertSucceeds(redeem(member,'member'));
 await assertFails(updateDoc(ref(member,'invites/restore'),{usedCount:2}));
});

test('snapshot writes reject outsiders, non-editors, stale revisions and impersonation',async()=>{
 const root='organizations/snapshot-boundary',p=root+'/data/snapshot';
 await seed({[root]:{name:'Boundary'},[root+'/members/owner']:{uid:'owner',role:'owner'},[root+'/members/editor']:{uid:'editor',role:'project-manager'},[root+'/members/member']:{uid:'member',role:'member'},[p]:{_syncRevision:1,updatedBy:'owner',funds:[{id:'fund',initialAmount:100}]}});
 const replacement={_syncRevision:2,updatedBy:'editor',funds:[]};
 await assertFails(setDoc(ref(client('outsider'),p),replacement));
 await assertFails(setDoc(ref(client('member'),p),{...replacement,updatedBy:'member'}));
 await assertFails(setDoc(ref(client('editor'),p),{...replacement,_syncRevision:1}));
 await assertFails(setDoc(ref(client('editor'),p),{...replacement,updatedBy:'owner'}));
 // Document the current trust boundary: an authorized editor can replace the
 // whole snapshot. Tightening financial invariants requires a data migration.
 await assertSucceeds(setDoc(ref(client('editor'),p),replacement));
});

test('refund records and receipts are currently readable by other members but not outsiders',async()=>{
 const root='organizations/refund-privacy',id='refund-example-12345',request=root+'/memberRefundRequests/'+id,receipt=root+'/refundReceipts/'+id;
 await seed({[root]:{name:'Privacy'},[root+'/members/alice']:{uid:'alice',role:'member'},[root+'/members/bob']:{uid:'bob',role:'member'},[request]:{uid:'alice',description:'Private purchase',status:'pending'},[receipt]:{uid:'alice',image:'data:image/jpeg;base64,AAAA'}});
 await assertSucceeds(getDoc(ref(client('bob'),request)));
 await assertSucceeds(getDoc(ref(client('bob'),receipt)));
 await assertFails(getDoc(ref(client('outsider'),request)));
 await assertFails(getDoc(ref(client('outsider'),receipt)));
});
