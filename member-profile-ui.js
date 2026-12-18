/* Profile decoration is display-only metadata over explicitly confirmed links.
   Records without exactly one confirmed source→UID link are never decorated.
   Directory names/positions are live: a change reaches every open tab and
   device, and every account label re-renders — historical ledger and printed
   names are never rewritten. */
(function(){
 'use strict';
 let profiles=[],links=[],loadedFor='',unsub=null,subKey='';
 function state(){const s=window.pondoTeamState,u=window.pondoCurrentUser;return s?.orgId&&s.uid&&s.uid===u?.uid&&s.memberConfirmed&&s.baselineReady?{orgId:s.orgId,uid:s.uid,role:s.role}:null}
 function scopeKey(s){return s.orgId+':'+s.uid+':'+s.role}
 function displayName(uid,fallback){const p=profiles.find(x=>x.uid===uid)||{},m=(window.pondoTeamState?.members||[]).find(x=>x.uid===uid)||{};return p.directoryName||m.displayName||m.email||(fallback!==undefined?fallback:uid)}
 function chipFor(uid){
  const p=profiles.find(x=>x.uid===uid)||{},m=(window.pondoTeamState?.members||[]).find(x=>x.uid===uid)||{},frag=document.createDocumentFragment(),box=document.createElement('span');
  box.className='member-profile-chip';
  if(m.photoURL){const img=document.createElement('img');img.src=m.photoURL;img.alt='';box.appendChild(img)}
  const copy=document.createElement('span');copy.className='member-profile-chip-copy';
  const name=document.createElement('strong');name.textContent=displayName(uid);
  copy.appendChild(name);
  const detail=[p.position||m.role||'','Linked account'].filter(Boolean).join(' · ');
  if(detail){const small=document.createElement('small');small.textContent=detail;copy.appendChild(small)}
  box.appendChild(copy);frag.appendChild(box);return frag;
 }
 function decorate(){
  document.querySelectorAll('[data-profile-source][data-profile-id]').forEach(el=>{
   el.querySelectorAll(':scope > .member-profile-chip').forEach(n=>n.remove());
   const matches=links.filter(l=>l.sourceType===el.dataset.profileSource&&l.sourceId===el.dataset.profileId),uids=[...new Set(matches.map(l=>l.targetUid).filter(Boolean))];
   el.classList.toggle('member-profile-linked',uids.length===1);
   if(uids.length===1)el.appendChild(chipFor(uids[0]));
  });
 }
 function broadcast(){
  decorate();
  try{window.dispatchEvent(new CustomEvent('pondo-member-profiles-changed'))}catch(e){/* listeners are optional */}
  try{window.pondoMemberAccount?.snapshotChanged?.()}catch(e){/* the statement view re-renders when visible */}
  try{window.renderAll?.()}catch(e){/* a name change must never break a render */}
 }
 function ensureWatch(){
  const s=state(),svc=window.pondoMemberDirectoryProfile;
  if(!s||!svc||typeof svc.watch!=='function')return;
  const key=scopeKey(s);
  if(subKey===key&&unsub)return;
  try{if(unsub)unsub()}catch(e){/* already gone */}
  unsub=null;subKey=key;
  try{unsub=svc.watch(list=>{
   if(scopeKey(state()||{})!==key)return;
   const next=Array.isArray(list)?list:[];
   const changed=loadedFor===key&&JSON.stringify(next.map(x=>[x.uid,x.directoryName,x.position]))!==JSON.stringify(profiles.map(x=>[x.uid,x.directoryName,x.position]));
   profiles=next;loadedFor=key;
   if(changed)broadcast();else decorate();
  },()=>{/* Stream errors leave the last confirmed names visible. */})}catch(e){/* One-shot refresh still decorates. */}
 }
 async function refresh(){const s=state();if(!s||!window.pondoMemberDirectoryProfile||!window.pondoIdentityLinks)return;const key=scopeKey(s);try{const [l,p]=await Promise.all([window.pondoIdentityLinks.read(),window.pondoMemberDirectoryProfile.read()]);if(scopeKey(state()||{})!==key)return;links=Array.isArray(l)?l:[];profiles=Array.isArray(p)?p:[];loadedFor=key}catch{/* Not confirmed online: leave tables undecorated. */}ensureWatch();decorate()}
 window.pondoMemberDisplayName=displayName;
 window.pondoMemberProfileFor=uid=>profiles.find(x=>x.uid===uid)||null;
 window.pondoDecorateMemberTables=()=>{refresh()};
 window.pondoCorrectMemberProfile=async function(uid){
  const s=state();
  if(!s||!['owner','disbursing'].includes(s.role)){window.appAlert?.('Only owners and Administrative Officers can manage member profiles.');return false}
  if(!window.pondoMemberDirectoryProfile){window.appAlert?.('Connect and confirm the workspace before correcting member profiles.');return false}
  const current=window.pondoMemberProfileFor?.(uid)||{},member=(window.pondoTeamState?.members||[]).find(x=>x.uid===uid)||{};
  const directoryName=await window.appPrompt?.('Directory name for this member (shown over their account name):',current.directoryName||member.displayName||'');
  if(directoryName===null||directoryName===undefined)return false;
  const position=await window.appPrompt?.('Position or role in the organization (leave blank to clear):',current.position||'');
  if(position===null||position===undefined)return false;
  try{await window.pondoMemberDirectoryProfile.save({uid,directoryName:String(directoryName).trim(),position:String(position).trim(),reason:'Member directory correction'})}
  catch(e){window.appAlert?.((e.message||'The correction could not be confirmed.')+' Nothing was changed.');return false}
  window.appAlert?.('Directory name and position saved. Financial records and printed names are unchanged.');
  await refresh();broadcast();return true;
 };
 window.pondoMemberProfileRefresh=refresh;
})();
