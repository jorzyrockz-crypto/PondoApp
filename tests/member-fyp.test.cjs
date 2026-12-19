'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {build}=require('../member-fyp.js');
const report={contributions:[{id:'c',title:'Dues',payments:[{id:'p',date:'2026-01-03',amount:12500,method:'Personal payment'}]}],death:[{id:'zero',activityId:'d',amount:0,date:'2026-01-04'},{id:'dp',activityId:'d',title:'Medical Aid',amount:2000,date:'2026-01-02',status:'Awaiting remittance'}],other:[],donations:[]};
test('feed sorts linked payments and own unconfirmed requests without duplicating confirmed claims',()=>{
 const claims=[{id:'pending',uid:'me',status:'pending',amountCents:500,paymentDate:'2026-01-05'},{id:'done',uid:'me',status:'confirmed',amountCents:12500,paymentDate:'2026-01-03'},{id:'other',uid:'other',status:'pending',amountCents:900,paymentDate:'2026-01-06'}];
 const refunds=[{id:'r',uid:'me',description:'Books',status:'approved',amountCents:400,expenseDate:'2026-01-04'},{id:'x',uid:'other',status:'pending'}];
 const rows=build(report,claims,refunds,'me');assert.deepEqual(rows.map(x=>x.key),['claim:pending','refund:r','contribution:c:p','death:d:dp']);assert.match(rows[0].status,/not a recorded payment/);assert.match(rows[1].status,/not necessarily paid/);
});
test('unknown dates and unsafe amounts are not presented as valid',()=>{
 const rows=build({contributions:[],death:[],other:[{id:'x',title:'Fund',date:'bad',amount:NaN}]},[],[],'me');assert.equal(rows[0].date,'');assert.equal(rows[0].amount,null);
});
test('feed has its own preview switch and keeps original sections',()=>{
 const html=fs.readFileSync('index.html','utf8'),css=fs.readFileSync('experimental-ui.css','utf8');
 assert.match(css,/\.member-fyp\s*\{\s*display:none/);assert.match(css,/html\[data-member-fyp="on"\] \.member-fyp/);assert.ok(html.includes('id="experimentalFypToggle"'));
 for(const id of ['memberFyp','memberContributionsSection','memberActivitySection','memberClaimsSection','memberRefundSection'])assert.ok(html.includes('id="'+id+'"'),id);
});
test('For you switch persists independently of the global experimental UI',()=>{
 const vm=require('node:vm'),stored=new Map(),events={};
 const makeInput=()=>({checked:false,addEventListener:(name,fn)=>{events[name+Math.random()]=fn;},value:''});
 const fyp=makeInput(),ui=makeInput(),status={textContent:''},root={dataset:{},removeAttribute(name){delete this.dataset[name==='data-member-fyp'?'memberFyp':'pondoUi'];},style:{removeProperty(){}}};
 const elements={experimentalFypToggle:fyp,experimentalUiToggle:ui,experimentalFypStatus:status,experimentalUiStatus:{textContent:''}};
 const document={documentElement:root,body:{style:{removeProperty(){}},dataset:{}},readyState:'complete',getElementById:id=>elements[id]||null};
 const localStorage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)};
 const window={addEventListener(){}};
 vm.runInNewContext(fs.readFileSync('experimental-ui.js','utf8'),{window,document,localStorage});
 assert.equal(fyp.checked,false);assert.equal(ui.checked,false);assert.equal(root.dataset.memberFyp,undefined);
 const fypChange=Object.values(events).find(fn=>fn.toString().includes('fypEnabled=e.target.checked'));
 const uiChange=Object.values(events).find(fn=>fn.toString().includes('enabled=e.target.checked'));
 fypChange({target:{checked:true}});assert.equal(stored.get('pondo_member_fyp_preview_v1'),'on');assert.equal(root.dataset.memberFyp,'on');assert.equal(root.dataset.pondoUi,undefined);
 uiChange({target:{checked:true}});assert.equal(root.dataset.memberFyp,'on');assert.equal(root.dataset.pondoUi,'inventory');
 fypChange({target:{checked:false}});assert.equal(root.dataset.memberFyp,undefined);assert.equal(root.dataset.pondoUi,'inventory');assert.equal(stored.has('pondo_member_fyp_preview_v1'),false);
});
