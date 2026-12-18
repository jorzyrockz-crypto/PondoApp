'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('shared modal scrollbar styling is scoped, screen-only and cached',()=>{
 const css=fs.readFileSync('modal-scrollbars.css','utf8'),html=fs.readFileSync('index.html','utf8'),worker=fs.readFileSync('sw.js','utf8');
 assert.match(css,/@media screen/);assert.match(css,/\[role="alertdialog"\]/);assert.match(css,/scrollbar-color:var\(--modal-scroll-thumb\) transparent/);assert.match(css,/forced-colors:active/);assert.doesNotMatch(css,/overflow\s*:/);
 assert.ok(html.includes('./modal-scrollbars.css?shell=302&v=208'));assert.ok(worker.includes("'./modal-scrollbars.css'"));assert.ok(worker.includes("'./modal-scrollbars.css?shell=302&v=208'"));
});
