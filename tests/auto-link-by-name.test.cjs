'use strict';
// Pins the automatic name-match linking (user decision: typed record names
// link to exactly one online member; ambiguous names stay manual). The typed
// name must normalize to exactly one member's known names — directory-
// corrected, roster or email — and every write still flows through the
// proof-checked identity link service or the reimburseToUid field.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const src=html.slice(html.indexOf('// A typed name is not identity evidence by itself.'),html.indexOf('let deathAidPrepopulateBusy=false;'));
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
 assert.ok(body.includes('nameUids')&&body.includes('linkedNameTarget(n,evidence,nameUids.get(n),activeUids)'),'rows resolve through the shared unambiguous-match rule');
 assert.ok(body.includes('added.concat(linkItems)')&&body.includes('linkItems.push({type:\'deathAidMember\''),'matched rows queue automatic links');
 assert.ok(body.includes("window.pondoMemberDisplayName?.(uid,p.name)||p.name")&&body.includes("window.pondoMemberDisplayName?.(m.uid,m.displayName||m.email||m.uid)"),'corrected names display and match');
 assert.ok(body.includes('linkedIds.has(p.memberId)'),'confirmed links are never re-linked');
});

test('previous linked records decide their recorded names',()=>{
 const c=setup([{uid:'u1',displayName:'Maria Clara Santos'},{uid:'u2',displayName:'Aling Nena'}]);
 c.window.pondoLinkNameEvidence=new Map([["aling nena's store",new Set(['u1'])]]);
 assert.equal(c.matchMemberByName("Aling Nena's Store").uid,'u1','a name linked before keeps linking to the same member');
 c.window.pondoLinkNameEvidence=new Map([['same name',new Set(['u1'])]]);
 assert.equal(c.matchMemberByName('Same Name').uid,'u1','previous links disambiguate a shared name');
});

test('conflicting, ambiguous or stale link evidence stays manual',()=>{
 const c=setup([{uid:'u1',displayName:'A Name'},{uid:'u2',displayName:'B Name'}]);
 c.window.pondoLinkNameEvidence=new Map([['a name',new Set(['u2'])]]);
 assert.equal(c.matchMemberByName('A Name'),null,'evidence conflicting with the roster is not trusted');
 c.window.pondoLinkNameEvidence=new Map([['a name',new Set(['u1','u2'])]]);
 assert.equal(c.matchMemberByName('A Name'),null,'two previous targets stay manual');
 c.window.pondoLinkNameEvidence=new Map([['a name',new Set(['u9'])]]);
 assert.equal(c.matchMemberByName('A Name'),null,'a removed member is never a target');
});

test('evidence is built from previous links and their recorded names',()=>{
 const c=setup([{uid:'u1',displayName:'X'}]);
 c.currentSnapshot=()=>({});
 c.window.pondoIdentitySources=()=>[{type:'deathAidMember',id:'old-row',name:'Old Nickname'},{type:'donationDonor',id:'d1',name:'OTHER  name'}];
 const map=c.buildLinkNameEvidence([{sourceType:'deathAidMember',sourceId:'old-row',targetUid:'u1'},{sourceType:'donationDonor',sourceId:'d1',targetUid:'u1'},{sourceType:'donationDonor',sourceId:'missing',targetUid:'u1'},{targetUid:'u2'}]);
 assert.deepEqual([...map.get('old nickname')],['u1']);
 assert.deepEqual([...map.get('other name')],['u1']);
 assert.equal(map.size,2,'only linked records with names count');
});

test('the evidence map is refreshed after connects and pushes, and built before matching rows',()=>{
 assert.ok(html.includes('window.pondoRefreshLinkNameEvidence?.();'),'push success refreshes evidence');
 assert.ok(/handleTeamListenerError\(orgId, 'Organization data', err\);\}\);\s*\n\s*refreshLinkNameEvidence\(\);/.test(html),'workspace connect refreshes evidence');
 assert.ok(html.includes('const evidence=buildLinkNameEvidence(links);window.pondoLinkNameEvidence=evidence;'),'add-online builds evidence before matching rows');
});

test('link evidence exposes per-source targets for record-side routing visibility',()=>{
 const c=setup([{uid:'u1',displayName:'X'}]);
 c.currentSnapshot=()=>({});
 c.window.pondoIdentitySources=()=>[{type:'deathAidMember',id:'old-row',name:'Old Nickname'}];
 c.buildLinkNameEvidence([{sourceType:'deathAidMember',sourceId:'old-row',targetUid:'u1'},{sourceType:'contributor',sourceId:'c1',targetUid:'u2'},{sourceType:'deathAidMember',sourceId:'no-name-row',targetUid:'u1'}]);
 assert.equal(c.window.pondoLinkTargetBySource.get('deathAidMember~old-row'),'u1');
 assert.equal(c.window.pondoLinkTargetBySource.get('contributor~c1'),'u2');
 assert.equal(c.window.pondoLinkTargetBySource.get('deathAidMember~no-name-row'),'u1','rows without resolvable names still expose their link target');
});
test('adding online rows explains how they reach member dashboards',()=>{
 const start=html.indexOf('async function prepopulateDeathAidOnlineMembers');
 const body=html.slice(start,html.indexOf('}finally{deathAidPrepopulateBusy=false}',start));
 assert.ok(body.includes('else if(added.length)appAlert('),'added rows report routing instead of staying silent');
 assert.ok(body.includes('queued for automatic linking'),'the insert outcome explains routing');
 assert.ok(body.includes('only after the link is confirmed'),'the delay is stated honestly');
 assert.ok(body.includes('open Team and review'),'a missing link names the next step');
});
test('the record detail marks rows that are not routed to a member account',()=>{
 assert.ok(html.includes('deathAidMember~'),'rows resolve their link target');
 assert.ok(html.includes('Not linked to a member account'),'unlinked rows say so on the record');
 assert.ok(html.includes(' not linked to a member account'),'the record summary counts unlinked rows');
});
test('the member dashboard passes the corrected name into Death Aid review matching',()=>{
 const ui=fs.readFileSync('member-account-ui.js','utf8');
 assert.ok(ui.includes('candidates(data,member,aliasName(member))'),'statement candidates know the corrected name');
 const aliased=ui.match(/deathSummary\(statementData\([^)]+\),\w+,\{linksConfirmed:true,complete:!snap\.deathIncomplete&&!snap\.truncated,alias:aliasName\(\w+\)\}\)/g)||[];
 assert.equal(aliased.length,2,'member and directory tiles both pass the alias');
});

test('detected unambiguous rows link themselves on owner sync, without any button',()=>{
 assert.ok(/refreshLinkNameEvidence\(\);\s*\n\s*autoLinkDeathAidRows\(\);/.test(html),'workspace connect auto-links');
 assert.ok(html.includes('window.pondoRefreshLinkNameEvidence?.();\n      window.pondoAutoLinkDeathAidRows?.();'),'push success auto-links');
 assert.ok(html.includes('window.pondoAutoLinkDeathAidRows=autoLinkDeathAidRows;'),'the pass is callable from the sync hooks');
 assert.ok(html.includes('reminded.has(p.memberId)'),'rows with a pending or failed reminder are never re-queued');
 assert.ok((html.match(/window\.pondoAutoLinkDeathAidRows\?\.\(\);/g)||[]).length>=4,'the pass runs on snapshot apply, members load, record open and push');
});
