'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
test('My Account and Members use distinct accessible navigation icons',()=>{
 const icon=cls=>html.match(new RegExp('<button class="nav-btn '+cls+'"[^>]*>[\\s\\S]*?(<svg[\\s\\S]*?</svg>)'))[1];
 const account=icon('member-account-nav'),members=icon('member-record-nav');
 assert.notEqual(account,members);assert.match(account,/<rect/);assert.match(members,/M16 5/);
 for(const svg of [account,members]){assert.match(svg,/aria-hidden="true"/);assert.match(svg,/viewBox="0 0 24 24"/)}
});
