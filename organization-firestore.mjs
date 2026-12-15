// Firebase Auth + Firestore only. All permissions and atomic invariants are
// enforced in firestore.rules; these client checks are just user feedback.
export function organizationName(value) {
  if (typeof value !== 'string') throw new Error('Enter an organization name.');
  const name=value.trim().replace(/\s+/gu,' ');
  if (!name || name.length>120 || /[\/\p{Cc}\p{Cf}]/u.test(name) || name==='.' || name==='..' || /^__.*__$/.test(name))
    throw new Error('Use 1 to 120 characters without slashes or control characters.');
  // Firestore Rules lower() folds ASCII A-Z only, so mirror that exactly.
  return {name,id:'org~'+name.replace(/[A-Z]/g,c=>c.toLowerCase())};
}
export function createOrganizationDirectory({db,api,getUser}) {
  const {doc,collection,getDoc,getDocs,setDoc,updateDoc,writeBatch,runTransaction,serverTimestamp,query,where,orderBy,documentId,startAt,limit,getDocsFromServer}=api;
  const user=()=>{const u=getUser();if(!u)throw new Error('Sign in first.');return u};
  const org=o=>doc(db,'organizations',o), member=(o,u)=>doc(db,'organizations',o,'members',u), request=(o,u)=>doc(db,'organizations',o,'joinRequests',u), mine=(u,o)=>doc(db,'users',u,'organizationRequests',o);
  const identity=u=>({uid:u.uid,email:typeof u.email==='string'?u.email.slice(0,320):null,displayName:typeof u.displayName==='string'?u.displayName.slice(0,160):null});
  return {
    async orgCreate({name:raw}) {
      const u=user(),{name,id}=organizationName(raw),b=writeBatch(db);
      b.set(org(id),{name,createdBy:u.uid,createdAt:serverTimestamp(),discoverable:false});
      b.set(member(id,u.uid),{...identity(u),role:'owner',photoURL:u.photoURL||null,joinedAt:serverTimestamp()});
      b.set(mine(u.uid,id),{orgId:id,name,created:true});
      try{await b.commit()}catch(e){if(e.code==='permission-denied')throw new Error('Could not create this organization. Its name may already be registered, or your access may have changed.');throw e}
      return {orgId:id};
    },
    async orgSetVisibility({orgId,discoverable}) {user();await updateDoc(org(orgId),{discoverable});return {discoverable}},
    async orgSearch({name}) {
      user();const {id}=organizationName(name);let s;
      try{s=await getDoc(org(id))}catch(e){if(e.code==='permission-denied')return {organization:null};throw e}
      return {organization:s.exists() && s.data().discoverable===true?{id,name:s.data().name}:null};
    },
    async orgSuggest({prefix}) {
      user();const {name,id}=organizationName(prefix);
      if(name.length<2)return {organizations:[]};
      // The ID is the canonical, ASCII-folded registered name. Ordering from
      // the prefix and filtering client-side avoids an artificial Unicode end.
      const q=query(collection(db,'organizations'),where('discoverable','==',true),orderBy(documentId()),startAt(id),limit(10));
      const result=await getDocsFromServer(q);
      return {organizations:result.docs.filter(d=>d.id.startsWith(id)&&d.data().discoverable===true&&typeof d.data().name==='string').map(d=>({id:d.id,name:d.data().name}))};
    },
    async orgRequestJoin({orgId}) {
      const u=user();await runTransaction(db,async tx=>{
        const o=await tx.get(org(orgId)),m=await tx.get(member(orgId,u.uid)),r=await tx.get(request(orgId,u.uid));
        if(!o.exists()||o.data().discoverable!==true)throw new Error('Organization is not available for requests.');
        if(m.exists())throw new Error('You are already a member.');
        if(r.exists()&&r.data().status==='pending')return;
        tx.set(request(orgId,u.uid),{...identity(u),status:'pending',requestedAt:serverTimestamp()});
        tx.set(mine(u.uid,orgId),{orgId,name:o.data().name,created:false});
      });return {status:'pending'};
    },
    async orgPendingRequests({orgId}) {
      user();const s=await getDocs(query(collection(db,'organizations',orgId,'joinRequests'),where('status','==','pending'),limit(100)));
      return {requests:s.docs.map(d=>({uid:d.id,displayName:d.data().displayName,email:d.data().email}))};
    },
    async orgDecideRequest({orgId,uid,decision,role}) {
      const u=user();if(!['approve','reject'].includes(decision)||decision==='approve'&&!['reviewer','project-manager','disbursing','member'].includes(role))throw new Error('Choose a valid decision and role.');
      await runTransaction(db,async tx=>{
        const r=await tx.get(request(orgId,uid)),m=await tx.get(member(orgId,uid));
        if(!r.exists()||r.data().status!=='pending')throw new Error('This request is no longer pending. Refresh the list.');
        if(decision==='approve'&&m.exists())throw new Error('This user is already a member.');
        if(decision==='approve')tx.set(member(orgId,uid),{uid,role,email:r.data().email,displayName:r.data().displayName,joinedAt:serverTimestamp(),approvedBy:u.uid});
        tx.update(request(orgId,uid),{status:decision==='approve'?'approved':'rejected',decidedBy:u.uid,decidedAt:serverTimestamp()});
      });return {ok:true};
    },
    async orgMyRequests() {
      const u=user(),s=await getDocs(query(collection(db,'users',u.uid,'organizationRequests'),limit(100))),entries=[];
      for(const d of s.docs){const row=d.data();try{const m=await getDoc(member(row.orgId,u.uid));if(m.exists()){entries.push({orgId:row.orgId,name:row.name,status:'approved'});continue}if(row.created){entries.push({orgId:row.orgId,name:row.name,status:'not-a-member'});continue}const r=await getDoc(request(row.orgId,u.uid));entries.push({orgId:row.orgId,name:row.name,status:r.exists()?(r.data().status==='approved'?'not-a-member':r.data().status):'not-a-member'});}catch(e){entries.push({orgId:row.orgId,name:row.name,status:'unavailable'});}}
      return {requests:entries};
    }
  };
}

// Payment destinations are deliberately NOT part of the AO-editable snapshot.
export function inlinePaymentQr(value){return typeof value==='string'&&value.length<=110000&&/^data:image\/(png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)}
export function validatePaymentChannel(c,orgId) {
 const fields=['id','provider','accountName','accountNumber','qrUrl','storagePath','instructions','updatedBy','updatedAt'];
 if(!c||Object.keys(c).some(k=>!fields.includes(k))||fields.some(k=>typeof c[k]!=='string')||!/^[-A-Za-z0-9_]{12,100}$/.test(c.id)||!['GCash','Maya','QRPh','Bank'].includes(c.provider)||!c.accountName.trim()||c.accountName.length>160||!c.accountNumber.trim()||c.accountNumber.length>100||c.instructions.length>500||!c.updatedBy||c.updatedBy.length>128||!Number.isFinite(Date.parse(c.updatedAt))||!(c.storagePath===''&&inlinePaymentQr(c.qrUrl)||c.storagePath===`organizations/${orgId}/payment-qr/${c.id}`&&c.qrUrl===c.storagePath))throw Error('Invalid payment channel.');
 return c;
}
export function createPaymentChannels({db,api,storage,storageApi,legacyImage,prepareImage=file=>globalThis.PondoQrImage.compress(file),getState,getUser,online=()=>globalThis.navigator?.onLine!==false}) {
 const scope=()=>{const s=getState();if(!online()||!s?.orgId||!s.uid||s.uid!==getUser()?.uid||!s.memberConfirmed||!s.baselineReady||s.recoveryLocked||s.listenerError||s.syncError||s.online===false)throw Error('Connect and confirm workspace access first.');return {...s}},current=s=>{const n=scope();if(n.orgId!==s.orgId||n.uid!==s.uid||n.role!==s.role)throw Error('Workspace access changed.');return n},owner=s=>{current(s);if(s.role!=='owner')throw Error('Only the Workspace Owner can manage payment channels.')};
 const ref=s=>api.doc(db,'organizations',s.orgId,'settings','paymentChannels');
 async function list(){const s=scope(),snap=await api.getDocFromServer(ref(s));current(s);const channels=snap.exists()?snap.data().channels:[];if(!Array.isArray(channels)||channels.length>8)throw Error('Payment channel settings need Owner review.');return channels.map(c=>validatePaymentChannel(c,s.orgId));}
 async function image(channel){const s=scope();validatePaymentChannel(channel,s.orgId);if(inlinePaymentQr(channel.qrUrl)){const [header,body]=channel.qrUrl.split(','),bytes=Uint8Array.from(atob(body),c=>c.charCodeAt(0));current(s);return new Blob([bytes],{type:header.includes('image/png')?'image/png':'image/webp'})}
  const bytes=legacyImage?await legacyImage(channel.storagePath):await storageApi.getBytes(storageApi.ref(storage,channel.storagePath),2097151);current(s);const data=new Uint8Array(bytes),type=data[0]===137&&data[1]===80?'image/png':data[0]===255&&data[1]===216?'image/jpeg':data[0]===82&&data[1]===73?'image/webp':null;if(!type)throw Error('QR image format is unavailable.');return new Blob([bytes],{type});}
 async function save(input,file){const s=scope();owner(s);const existing=await list();owner(s);const old=input.id?existing.find(c=>c.id===input.id):null;if(input.id&&!old)throw Error('Channel changed. Refresh before editing.');if(!old&&!file)throw Error('Choose a QR image.');const id=old?.id||crypto.randomUUID();let qrUrl=old?.qrUrl,storagePath=old?.storagePath||'';
  if(file){if(!['image/png','image/jpeg','image/webp'].includes(file.type)||!file.size||file.size>=2097152)throw Error('Use a PNG, JPEG or WebP smaller than 2 MB.');qrUrl=await prepareImage(file);if(!inlinePaymentQr(qrUrl))throw Error('Compressed QR image is invalid or too large.');storagePath='';owner(s);}
  const channel={id,provider:input.provider,accountName:input.accountName.trim(),accountNumber:input.accountNumber.trim(),qrUrl,storagePath,instructions:(input.instructions||'').trim(),updatedBy:s.uid,updatedAt:new Date().toISOString()};validatePaymentChannel(channel,s.orgId);
  await api.runTransaction(db,async tx=>{const snap=await tx.get(ref(s));owner(s);let channels=snap.exists()?snap.data().channels:[];if(!Array.isArray(channels)||channels.length>8)throw Error('Invalid channels.');if(old&&!channels.some(c=>JSON.stringify(c)===JSON.stringify(old)))throw Error('Channel was changed by another Owner. Refresh and retry.');channels=channels.filter(c=>c.id!==old?.id);if(channels.length>=8)throw Error('Use at most 8 payment channels.');channels.push(channel);channels=channels.map(c=>({...c,updatedBy:s.uid,updatedAt:channel.updatedAt}));tx.set(ref(s),{channels,updatedBy:s.uid,updatedAt:api.serverTimestamp()});});
  current(s);return channel;
 }
 async function remove(id){const s=scope();owner(s);await api.runTransaction(db,async tx=>{const snap=await tx.get(ref(s));owner(s);const channels=snap.exists()?snap.data().channels:[];if(!channels.some(c=>c.id===id))throw Error('Channel no longer exists.');tx.set(ref(s),{channels:channels.filter(c=>c.id!==id).map(c=>({...c,updatedBy:s.uid,updatedAt:new Date().toISOString()})),updatedBy:s.uid,updatedAt:api.serverTimestamp()});});current(s);}
 return {list,image,save,remove};
}
