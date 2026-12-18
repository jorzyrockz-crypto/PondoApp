'use strict';
// Pins the workspace-drop guard: a workspace is only removed from the account
// after a server-confirmed missing membership — never from one snapshot signal.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');

function handlerBody(){
 const start=html.indexOf('async function handleRemovedFromOrg');
 assert.ok(start>0,'handleRemovedFromOrg exists');
 const end=html.indexOf('\n}',start);
 return html.slice(start,end);
}

test('handleRemovedFromOrg rechecks membership with the server before removing anything',()=>{
 const body=handlerBody();
 const recheck=body.indexOf('getDocFromServer(doc(firestoreDb, \'organizations\', removedOrgId, \'members\', uid))');
 const prune=body.indexOf('arrayRemove(removedOrgId)');
 assert.ok(recheck>0,'server recheck of the membership doc');
 assert.ok(prune>0,'removal write exists');
 assert.ok(recheck<prune,'recheck happens before the account write');
 assert.ok(body.includes('if (memberSnap.exists())'),'membership still exists means a transient signal');
});

test('uncertain signals never drop a workspace',()=>{
 const body=handlerBody();
 assert.ok(/if \(memberSnap\.exists\(\)\) \{[\s\S]*?return;/.test(body),'existing membership keeps the workspace');
 assert.ok(/catch \(e\) \{ return; \}/.test(body),'an errored recheck keeps the workspace');
});

test('user-initiated leave is the only quiet removal',()=>{
 assert.ok(/await handleRemovedFromOrg\(true\);/.test(html),'leaveOrganization passes the user-initiated flag');
 const body=handlerBody();
 assert.ok(body.includes("if(!expected)notify("),'unexpected removals explain themselves instead of vanishing');
 const triggers=[...html.matchAll(/handleRemovedFromOrg\(\)/g)].length;
 assert.equal(triggers,2,'the two snapshot signals still call the guarded path');
});
