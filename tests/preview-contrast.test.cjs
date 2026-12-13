'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),audit=require('./helpers/preview-contrast.cjs');
function run(surface){
 const root={color:'rgb(0, 0, 0)',backgroundColor:'rgb(255, 255, 255)'};
 const parent={parentElement:root,backgroundColor:surface};
 const text={parentElement:parent,backgroundColor:'rgba(0, 0, 0, 0)',color:'rgb(15, 23, 42)',fontSize:'14px',fontWeight:'400',visibility:'visible',textContent:'Test',getClientRects:()=>[{}]};
 return vm.runInNewContext('('+audit.toString()+')()',{document:{querySelectorAll:()=>[text]},getComputedStyle:e=>e})[0].ratio;
}
test('preview contrast parses normalized srgb color-mix channels like rgba',()=>{
 assert.equal(run('color(srgb 1 1 1 / 0.78)'),run('rgba(255, 255, 255, 0.78)'));
 assert.equal(run('color(srgb 0.2 0.4 0.6 / 0.5)'),run('rgba(51, 102, 153, 0.5)'));
});
