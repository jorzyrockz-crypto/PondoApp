'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const rules=fs.readFileSync(path.join(__dirname,'..','firestore.rules'),'utf8');
const block=(name)=>{const i=rules.indexOf(`match /${name}/{`);assert.notEqual(i,-1,`match /${name} missing from firestore.rules`);let depth=0,j=rules.indexOf('{',rules.indexOf('}',i)+1);for(let k=j;k<rules.length;k++){if(rules[k]==='{')depth++;if(rules[k]==='}'){depth--;if(!depth)return rules.slice(i,k+1)}}assert.fail(`unterminated match block for ${name}`)};
test('directory corrections and profile history rules mirror the service payloads',()=>{
  const d=block('directory'),h=block('memberProfileHistory');
  assert.ok(d.includes("hasOnly(['uid','directoryName','position','updatedAt','lastEventId'])")&&d.includes("hasAll(['uid','directoryName','position','updatedAt','lastEventId'])"),'directory field contract drifted from member-directory-profile.mjs save()');
  assert.ok(h.includes("hasOnly(['kind','uid','directoryName','position','reason','by','at'])")&&h.includes("hasAll(['kind','uid','directoryName','position','reason','by','at'])"),'memberProfileHistory field contract drifted from save()');
  assert.ok(d.includes('allow get, list: if isMember(orgId);'),'members must be able to read the directory');
  assert.ok(d.includes('allow delete: if false;')&&h.includes('allow update, delete: if false;'),'history must stay append-only and entries must not be deletable');
});
test('rules never probe keys their own hasOnly contract forbids',()=>{
  for(const name of ['directory','memberProfileHistory']){const b=block(name);
    const m=b.match(/hasOnly\(\[([^\]]+)\]\)/);assert.ok(m,`no hasOnly in ${name}`);
    const allowed=new Set(m[1].split(',').map(x=>x.trim().replace(/'/g,'')));
    for(const probe of b.matchAll(/request\.resource\.data\.([A-Za-z_][A-Za-z0-9_]*)(?![A-Za-z0-9_(])/g)){
      assert.ok(allowed.has(probe[1]),`${name} rule probes request.resource.data.${probe[1]} which hasOnly() forbids — that errors the rules engine and denies every write`);
    }
  }
});
