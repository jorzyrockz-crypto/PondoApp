/* Selection validation for payment receivers. This does not confirm receipt. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PondoPaymentReceiver=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function resolve({team,user,online,selection,name}){
  const typed=typeof name==='string'?name.trim():'';
  if(!team?.orgId){if(!typed)throw Error('Enter the name of the person who received the payment.');return {receivedBy:typed};}
  if(!online||!team.memberConfirmed||!team.baselineReady||team.recoveryLocked||team.listenerError||team.syncError||!team.uid||team.uid!==user?.uid)throw Error('Connect and confirm your workspace before choosing a receiving account.');
  if(!selection||selection.orgId!==team.orgId||selection.actor!==team.uid||!selection.uid)throw Error('Choose a receiving account from the workspace member list.');
  const member=(Array.isArray(team.members)?team.members:[]).find(m=>m?.uid===selection.uid);
  const current=String(member?.displayName||member?.email||'').trim();
  if(!current||current!==selection.name||typed!==current)throw Error('The selected receiving account changed. Choose the member again.');
  return {receivedBy:current,receivedByUid:member.uid};
 }
 return {resolve};
});
