'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{deathSummary}=require('../account-statement.js');
const member={uid:'m',displayName:'Maria'},confirmed={linksConfirmed:true};
const link={sourceType:'deathAidMember',sourceId:'dm',targetUid:'m'};
function data(payments=[],links=[]){return {activities:[{id:'a',deathAid:{subject:'Family',payments}}],identityLinks:links};}
const payment={id:'p',memberId:'dm',name:'Maria',amount:10,source:'personal',date:'2026-01-01'};
test('online confirmed empty Death Aid is a known zero',()=>{const s=deathSummary(data(),member,confirmed);assert.equal(s.total,0);assert.equal(s.empty,true);assert.deepEqual(s.reasons,[])});
test('linked personal and fund-supported payments sum without counting name suggestions',()=>{const s=deathSummary(data([payment,{...payment,id:'f',amount:5,source:'fund'}],[link]),member,confirmed);assert.equal(s.total,1500);assert.equal(s.empty,false);assert.equal(s.entries.length,2)});
test('zero placeholder is an available zero but not an empty register',()=>{const s=deathSummary(data([{...payment,amount:0}],[link]),member,confirmed);assert.equal(s.total,0);assert.equal(s.empty,false)});
test('offline or failed link confirmation never becomes a false zero',()=>{for(const reason of ['Offline: reconnect','Identity links read failed']){const s=deathSummary(data(),member,{reason});assert.equal(s.total,null);assert.ok(s.reasons.includes(reason))}});
test('orphan links identify the exact missing source ID',()=>{const s=deathSummary(data([],[link]),member,confirmed);assert.equal(s.total,null);assert.equal(s.missing[0].sourceId,'dm');assert.match(s.reasons.join(' '),/member ID dm has no payment entries/)});
test('unreviewed Death Aid name matches block a known zero; unrelated names do not',()=>{const s=deathSummary(data([payment]),member,confirmed);assert.equal(s.total,null);assert.equal(s.unresolved.length,1);assert.match(s.reasons.join(' '),/unreviewed.*member ID dm.*activity a/);assert.equal(deathSummary(data([{...payment,name:'Other'}]),member,confirmed).total,0)});
test('a known different-account link is not an unresolved name match',()=>{assert.equal(deathSummary(data([payment],[{...link,targetUid:'other'}]),member,confirmed).total,0)});
test('missing, truncated, malformed and invalid data never masquerade as zero',()=>{for(const [d,opts] of [[{identityLinks:[]},confirmed],[data(),{...confirmed,complete:false}],[{activities:[{id:'a',deathAid:{}}],identityLinks:[]},confirmed],[data([{...payment,amount:'invalid'}],[link]),confirmed],[data([payment,payment],[link]),confirmed]]){const s=deathSummary(d,member,opts);assert.equal(s.total,null);assert.match(s.reasons.join(' '),/incomplete, truncated/)} });
test('missing joined/workspace profile has a specific reason',()=>{const s=deathSummary(data(),null,confirmed);assert.equal(s.total,null);assert.match(s.reasons.join(' '),/profile is not confirmed/)});
