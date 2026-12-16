'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('fixed canvas is decorative, screen-only and included in the offline shell',()=>{
 const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),worker=fs.readFileSync(path.join(root,'sw.js'),'utf8'),css=fs.readFileSync(path.join(root,'app-canvas.css'),'utf8');
 assert.match(html,/<div id="pondoFixedBackground" aria-hidden="true"><\/div>/);
 assert.match(html,/app-canvas\.css\?shell=293&v=206/);assert.ok(worker.includes("'./app-canvas.css'"));assert.ok(worker.includes("'./app-canvas.css?shell=293&v=206'"));
 assert.match(css,/position:fixed/);assert.match(css,/pointer-events:none/);assert.match(css,/@media print/);assert.match(css,/prefers-reduced-transparency:reduce/);
});
