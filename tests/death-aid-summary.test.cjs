'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{deathSummary,missingIdentityLinks,hasDeathAidMember}=require('../account-statement.js');
const member={uid:'m',displayName:'Maria'},confirmed={linksConfirmed:true};
const link={sourceType:'deathAidMember',sourceId:'dm',targetUid:'m'};
function data(payments=[],links=[]){return {activities:[{id:'a',deathAid:{subject:'Family',payments}}],identityLinks:links};}
const payment={id:'p',memberId:'dm',name:'Maria',amount:10,source:'personal',date:'2026-01-01'};
test('online confirmed empty Death Aid is a known zero',()=>{const s=deathSummary(data(),member,confirmed);assert.equal(s.total,0);assert.equal(s.empty,true);assert.deepEqual(s.reasons,[])});
test('linked personal and fund-supported payments sum without counting name suggestions',()=>{const s=deathSummary(data([payment,{...payment,id:'f',amount:5,source:'fund'}],[link]),member,confirmed);assert.equal(s.total,1500);assert.equal(s.empty,false);assert.equal(s.entries.length,2)});
test('legacy zero without a required amount needs review, not an invented balance',()=>{const s=deathSummary(data([{...payment,amount:0}],[link]),member,confirmed);assert.equal(s.total,null);assert.equal(s.deathAidOutstanding,null);assert.match(s.reasons.join(' '),/required amount.*Owner or Administrative Officer/);assert.equal(s.empty,false)});
test('offline or failed link confirmation never becomes a false zero',()=>{for(const reason of ['Offline: reconnect','Identity links read failed']){const s=deathSummary(data(),member,{reason});assert.equal(s.total,null);assert.ok(s.reasons.includes(reason))}});
test('orphan links identify the exact missing source ID',()=>{const s=deathSummary(data([],[link]),member,confirmed);assert.equal(s.total,null);assert.equal(s.missing[0].sourceId,'dm');assert.match(s.reasons.join(' '),/member ID dm.*Missing \/ deleted record.*Owner or Administrative Officer.*Unlink/)});
test('unreviewed Death Aid name matches block a known zero; unrelated names do not',()=>{const s=deathSummary(data([payment]),member,confirmed);assert.equal(s.total,null);assert.equal(s.unresolved.length,1);assert.match(s.reasons.join(' '),/unreviewed.*member ID dm.*activity a/);assert.equal(deathSummary(data([{...payment,name:'Other'}]),member,confirmed).total,0)});
test('a known different-account link is not an unresolved name match',()=>{assert.equal(deathSummary(data([payment],[{...link,targetUid:'other'}]),member,confirmed).total,0)});
test('missing, truncated, malformed and invalid data never masquerade as zero',()=>{for(const [d,opts] of [[{identityLinks:[]},confirmed],[data(),{...confirmed,complete:false}],[{activities:[{id:'a',deathAid:{}}],identityLinks:[]},confirmed],[data([{...payment,amount:'invalid'}],[link]),confirmed],[data([payment,payment],[link]),confirmed]]){const s=deathSummary(d,member,opts);assert.equal(s.total,null);assert.match(s.reasons.join(' '),/incomplete, truncated/)} });
test('missing joined/workspace profile has a specific reason',()=>{const s=deathSummary(data(),null,confirmed);assert.equal(s.total,null);assert.match(s.reasons.join(' '),/profile is not confirmed/)});

test('paid ₱50 plus an orphaned Death Aid identity is unavailable with an unlinkable exact-ID diagnostic',()=>{
 const orphan={...link,sourceId:'deleted-dam'};
 const input=data([{...payment,amount:50}],[link,orphan]);
 const s=deathSummary(input,member,confirmed);
 assert.equal(s.total,null);assert.deepEqual(s.missing,[orphan]);
 assert.match(s.reasons.join(' '),/deleted-dam.*Missing \/ deleted record.*Owner or Administrative Officer.*Unlink.*exact source ID/);
 assert.deepEqual(missingIdentityLinks(input,member),[orphan]);assert.equal(hasDeathAidMember(input,'deleted-dam'),false);
 assert.equal(deathSummary({...input,identityLinks:[link,{...orphan,targetUid:null}]},member,confirmed).total,5000,'revoking the orphan restores the known total');
});
test('paid ₱50 plus a valid listed-but-unpaid Death Aid identity stays ₱50',()=>{
 // The loaded register represents a member with no payment by an amount:0
 // placeholder. Do not infer absence from the lack of a positive payment.
 const zero={...link,sourceId:'listed-zero'};
 const input=data([{...payment,amount:50},{...payment,id:'unpaid',memberId:'listed-zero',amount:0,expectedAmount:100}],[link,zero]);
 const s=deathSummary(input,member,confirmed);
 assert.equal(s.total,5000);assert.equal(s.deathAidExpected,15000);assert.equal(s.deathAidOutstanding,10000);assert.equal(s.unpaidCount,1);assert.deepEqual(s.missing,[]);assert.deepEqual(s.reasons,[]);assert.deepEqual(missingIdentityLinks(input,member),[]);assert.equal(hasDeathAidMember(input,'listed-zero'),true);
});
test('missing contribution links are diagnosed but revoked and other-account links are ignored',()=>{
 const orphan={sourceType:'contributor',sourceId:'deleted-contributor',targetUid:'m'};
 assert.deepEqual(missingIdentityLinks({...data(),contributors:[],identityLinks:[orphan,{...orphan,targetUid:null},{...orphan,targetUid:'other'}]},member),[orphan]);
 assert.deepEqual(missingIdentityLinks({...data(),contributors:[{id:'deleted-contributor'}],identityLinks:[orphan]},member),[]);
});

test('unpaid required drive contributes expected100 paid0 outstanding100 to combined balance',()=>{
 const input=data([{...payment,amount:0,expectedAmount:100}],[link]);
 const s=deathSummary(input,member,confirmed);assert.equal(s.deathAidExpected,10000);assert.equal(s.deathAidPaid,0);assert.equal(s.deathAidOutstanding,10000);assert.equal(s.unpaidCount,1);
 const S=require('../account-statement.js'),r=S.project(input,S.candidates(input,member).filter(c=>c.linked).map(c=>c.key));assert.equal(r.summary.outstanding,10000);assert.equal(r.summary.contributionOutstanding,0);assert.equal(r.death[0].outstanding,10000);
});
test('paid required drive50 is settled; overpaid drives never offset unpaid drives',()=>{
 const input=data([{...payment,amount:50,expectedAmount:50}],[link]);assert.equal(deathSummary(input,member,confirmed).deathAidOutstanding,0);
 input.activities.push({id:'b',deathAid:{suggested:100,payments:[{...payment,id:'zero',amount:0}]}});input.activities[0].deathAid.payments[0].amount=200;
 const s=deathSummary(input,member,confirmed);assert.equal(s.deathAidOutstanding,10000);assert.equal(s.deathAidExpected,15000);assert.equal(s.deathAidPaid,20000);assert.equal(s.unpaidCount,1);
});
test('drive fallback, explicit waivers, instalments and conflicting expectations',()=>{
 const input=data([{...payment,amount:20},{...payment,id:'second',amount:30}],[link]);input.activities[0].deathAid.suggested=100;
 let s=deathSummary(input,member,confirmed);assert.equal(s.deathAidExpected,10000);assert.equal(s.deathAidPaid,5000);assert.equal(s.deathAidOutstanding,5000);assert.equal(s.obligations.length,1);
 for(const p of input.activities[0].deathAid.payments)p.expectedAmount=0;
 s=deathSummary(input,member,confirmed);assert.equal(s.deathAidExpected,0);assert.equal(s.deathAidOutstanding,0);
 input.activities[0].deathAid.payments[1].expectedAmount=50;s=deathSummary(input,member,confirmed);assert.equal(s.deathAidOutstanding,null);assert.match(s.reasons.join(' '),/inconsistent/);
});
test('confirmed empty exposes known zero obligations; selected date range never hides current Death Aid dues',()=>{
 const S=require('../account-statement.js'),s=deathSummary(data(),member,confirmed);for(const f of ['deathAidExpected','deathAidPaid','deathAidOutstanding','unpaidCount'])assert.equal(s[f],0);
 const input=data([{...payment,amount:0,expectedAmount:100}],[link]),r=S.project(input,S.candidates(input,member).map(c=>c.key),'2030-01-01','2030-12-31');assert.equal(r.death.length,0);assert.equal(r.summary.deathAidOutstanding,10000);assert.equal(S.visibleSections(r,{death:true},true).visible.death,true);
});

test('current selected obligation includes every instalment but no unrelated member data',()=>{
 const S=require('../account-statement.js'),input=data([{...payment,amount:20,expectedAmount:100},{...payment,id:'later',amount:30,expectedAmount:100},{...payment,id:'other',memberId:'other',name:'Private person',amount:50}],[link]);
 const r=S.project(input,[JSON.stringify(['death','a','p'])],'2026-01-01','2026-01-01');assert.equal(r.summary.deathAidPaid,5000);assert.equal(r.summary.deathAidOutstanding,5000);assert.equal(r.death.length,1);assert.ok(!JSON.stringify(r.deathObligations).includes('Private person'));
});
test('combined summary clamps regular credits and rejects overflowing or inconsistent dues',()=>{
 const S=require('../account-statement.js'),input=data([{...payment,amount:0,expectedAmount:100}],[link]);input.contributors=[{id:'c',activityId:'regular',name:'Maria',expected:50}];input.payments=[{contributorId:'c',amount:100}];input.activities.push({id:'regular',title:'Regular'});input.identityLinks.push({sourceType:'contributor',sourceId:'c',targetUid:'m'});
 const r=S.project(input,S.candidates(input,member).map(c=>c.key));assert.equal(r.summary.contributionOutstanding,0);assert.equal(r.summary.outstanding,10000);
 input.activities[0].deathAid.payments[0].expectedAmount=-1;assert.equal(deathSummary(input,member,confirmed).deathAidOutstanding,null);
 assert.equal(S.obligationSummary({contributions:[],deathObligations:[{expected:Number.MAX_SAFE_INTEGER,paid:0,outstanding:Number.MAX_SAFE_INTEGER},{expected:1,paid:0,outstanding:1}]}).outstanding,null);
});
