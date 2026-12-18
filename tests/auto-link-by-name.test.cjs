'use strict';
// Pins the automatic name-match linking (user decision: typed record names
// link to exactly one online member; ambiguous names stay manual). The typed
// name must normalize to exactly one member's known names — directory-
// corrected, roster or email — and every write still flows through the
// proof-checked identity link service or the reimburseToUid field.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const src=html.slice(html.indexOf('function matchMemberByName(raw){'),html.indexOf('let deathAidPrepopulateBusy=false;'));
assert.ok(src.length>400,'matcher extracted');

function setup(members,{corrections={},orgId='team',uid='owner',userUid,memberConfirmed=true,baselineReady=true}={}){
 const c={window:{pondoTeamState:{orgId,uid,role:'owner',memberConfirmed,baselineReady,members},pondoCurrentUser:{uid:userUid===undefined?uid:userUid},pondoMemberDisplayName:(id,f)=>corrections[id]||(members.find(m=>m.uid===id)?.displayName)||f}};
 vm.runInNewContext(src,c);
 return c;
}

test('a typed name matching exactly one member links to that member',()=>{
 const c=setup([{uid:'u1',displayName:'Juan Dela Cruz',email:'juan@x.test',role:'member'},{uid:'u2',displayName:'Pedro Santos',role:'reviewer'}]);
 const hit=c.matchMemberByName('Juan Dela Cruz');
 assert.equal(hit.uid,'u1');assert.equal(hit.orgId,'team');assert.equal(hit.actor,'owner');assert.equal(hit.name,'Juan Dela Cruz');
 assert.equal(c.matchMemberByName('pedro santos').uid,'u2','matching normalizes case and whitespace');
 assert.equal(c.matchMemberByName('  PEDRO   SANTOS ').uid,'u2');
 assert.equal(c.matchMemberByName('juan@x.test').uid,'u1','email is a known name');
});

test('directory-corrected names are known names and shown on the match',()=>{
 const c=setup([{uid:'u1',displayName:'Juan Dela Cruz'}],{corrections:{u1:'Juan D. Cruz'}});
 const hit=c.matchMemberByName('Juan D. Cruz');
 assert.equal(hit.uid,'u1');assert.equal(hit.memberName,'Juan D. Cruz','the corrected name displays');
 assert.equal(c.matchMemberByName('Juan Dela Cruz').uid,'u1','the roster name still matches');
});

test('ambiguous or unknown names never link',()=>{
 const c=setup([{uid:'u1',displayName:'Same Name'},{uid:'u2',displayName:'same  name'}]);
 assert.equal(c.matchMemberByName('Same Name'),null,'two members answer to this name');
 assert.equal(c.matchMemberByName('Nobody Here'),null);
 assert.equal(c.matchMemberByName('   '),null);
});

test('matching only happens in a confirmed team workspace of the signed-in account',()=>{
 assert.equal(setup([{uid:'u1',displayName:'A'}],{orgId:null}).matchMemberByName('A'),null,'personal workspace has no members to link');
 assert.equal(setup([{uid:'u1',displayName:'A'}],{uid:'owner',userUid:'other'}).matchMemberByName('A'),null,'stale account state');
 assert.equal(setup([{uid:'u1',displayName:'A'}],{memberConfirmed:false}).matchMemberByName('A'),null,'unconfirmed membership');
});

test('every typed-name save flow falls back to the unique match',()=>{
 const sites=[
  "selection(document.getElementById('donationDonor'))||matchMemberByName(donation.donor)",
  "selection(document.getElementById('fabTxPayee'))||matchMemberByName(document.getElementById('fabTxPayee').value.trim())",
  "selection(document.getElementById('cPersonName'))||matchMemberByName(name)",
  "lineChoices.get(i)||matchMemberByName(name)",
  "selection(form.querySelector('.death-name'))||matchMemberByName(name)",
  "chosen:matchMemberByName(record.paidBy)",
  "refundRecipientUid('memberRefundRecipientMember','memberRefundPerson')||matchMemberByName(field('Person'))?.uid",
  "refundRecipientUid('advanceRecipientMember','advancePayer')||(person?matchMemberByName(person)?.uid",
 ];
 for(const site of sites)assert.ok(html.includes(site),'missing auto-link site: '+site);
});

test('the add-online list links matched rows and shows corrected names',()=>{
 const start=html.indexOf('async function prepopulateDeathAidOnlineMembers');
 const body=html.slice(start,html.indexOf('}finally{deathAidPrepopulateBusy=false}',start));
 assert.ok(body.includes('nameUids')&&body.includes('uids.size!==1'),'a name claimed by two members matches nothing');
 assert.ok(body.includes('added.concat(linkItems)')&&body.includes('linkItems.push({type:\'deathAidMember\''),'matched rows queue automatic links');
 assert.ok(body.includes("window.pondoMemberDisplayName?.(uid,p.name)||p.name")&&body.includes("window.pondoMemberDisplayName?.(m.uid,m.displayName||m.email||m.uid)"),'corrected names display and match');
 assert.ok(body.includes('linkedIds.has(p.memberId)'),'confirmed links are never re-linked');
});
