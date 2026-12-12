const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
const worker=fs.readFileSync('sw.js','utf8');
function setup({failFetch=false}={}){
 const handlers={},deleted=[],matches=[],opened=[];
 const self={location:{origin:'https://example.test',href:'https://example.test/PondoApp/sw.js'},addEventListener:(name,fn)=>handlers[name]=fn,clients:{claim:async()=>{}}};
 const caches={keys:async()=>['pondo-v63','pondo-v64','pondo-v65','pondo-v66','pondo-v67','pondo-v68','pondo-v69','pondo-v70','pondo-v71','pondo-v72','pondo-v73','pondo-v74','pondo-v75','pondo-v76','pondo-v77','pondo-v78','pondo-v79','pondo-v80','pondo-v81','pondo-v82','pondo-v83','pondo-v84','pondo-v85','pondo-v86','pondo-v87','pondo-v88','pondo-v89','pondo-v90','pondo-v91','pondo-v92','pondo-v93','pondo-v94','pondo-v95','pondo-v96','pondo-v97','pondo-v98','pondo-v99','pondo-v100','pondo-v101','pondo-v102','pondo-v103','pondo-v104','pondo-v105','pondo-v106','pondo-v107','pondo-v108','pondo-v109','pondo-v110','pondo-v111','pondo-v112','pondo-v113','pondo-v114','pondo-v115','pondo-v116','pondo-v117','pondo-v118','pondo-v119','pondo-v120','pondo-v121','pondo-v122','pondo-v123','pondo-v124','pondo-v125','pondo-v126','pondo-v127','pondo-v128','pondo-v129','pondo-v130','pondo-v131','pondo-v132','pondo-v133','pondo-v134','pondo-v135','pondo-v136','pondo-v137','pondo-v138','pondo-v139','pondo-v140','pondo-v141','pondo-v142','pondo-v143','pondo-v144','pondo-v145','pondo-v146','pondo-v147','pondo-v148','pondo-v149','pondo-v150','pondo-v151','pondo-v152','pondo-v153','pondo-v154','pondo-v155','pondo-v156','pondo-v157','pondo-v158','pondo-v159','pondo-v160','pondo-v161','pondo-v162','pondo-v163','pondo-v164','pondo-v165','pondo-v166','pondo-v167','pondo-v168','pondo-v169','pondo-v170','pondo-v171','pondo-v172','pondo-v173','pondo-v174','pondo-v175','pondo-v176','pondo-v177','pondo-v178','pondo-v179','pondo-v180','pondo-v181','pondo-v182','pondo-v183','pondo-v184','pondo-v185','pondo-v186','pondo-v187','pondo-v188','pondo-v195','pondo-v196','pondo-v197','pondo-v198','pondo-v212','custodianpro-v1','chronos-v1','other-app'],delete:async k=>deleted.push(k),open:async k=>{opened.push(k);return {match:async request=>{matches.push([k,request]);return undefined},put:async()=>{}}}};
 const fetch=async()=>{if(failFetch)throw Error('offline');return {status:200,clone:()=>({})}};
 vm.runInNewContext(worker,{self,caches,URL,fetch,Promise});return {handlers,deleted,matches,opened};
}
test('Pondo has its own stable ID, distinct from root IDs on a shared host',()=>{
 // Manifest IDs are resolved relative to start_url origin, not the manifest directory.
 const url=new URL(manifest.start_url,'https://example.test/PondoApp/manifest.webmanifest');
 const pondo=new URL(manifest.id,url.origin),custodianOld=new URL('./',url.origin);
 assert.equal(pondo.href,'https://example.test/PondoApp/');assert.notEqual(pondo.href,custodianOld.href);
 assert.equal(url.href,'https://example.test/PondoApp/index.html');assert.equal(new URL(manifest.scope,'https://example.test/PondoApp/manifest.webmanifest').href,'https://example.test/PondoApp/');
});
test('activation removes only obsolete Pondo cache versions',async()=>{
 const t=setup();let wait;t.handlers.activate({waitUntil:p=>wait=p});await wait;assert.deepEqual(t.deleted,['pondo-v63','pondo-v64','pondo-v65','pondo-v66','pondo-v67','pondo-v68','pondo-v69','pondo-v70','pondo-v71','pondo-v72','pondo-v73','pondo-v74','pondo-v75','pondo-v76','pondo-v77','pondo-v78','pondo-v79','pondo-v80','pondo-v81','pondo-v82','pondo-v83','pondo-v84','pondo-v85','pondo-v86','pondo-v87','pondo-v88','pondo-v89','pondo-v90','pondo-v91','pondo-v92','pondo-v93','pondo-v94','pondo-v95','pondo-v96','pondo-v97','pondo-v98','pondo-v99','pondo-v100','pondo-v101','pondo-v102','pondo-v103','pondo-v104','pondo-v105','pondo-v106','pondo-v107','pondo-v108','pondo-v109','pondo-v110','pondo-v111','pondo-v112','pondo-v113','pondo-v114','pondo-v115','pondo-v116','pondo-v117','pondo-v118','pondo-v119','pondo-v120','pondo-v121','pondo-v122','pondo-v123','pondo-v124','pondo-v125','pondo-v126','pondo-v127','pondo-v128','pondo-v129','pondo-v130','pondo-v131','pondo-v132','pondo-v133','pondo-v134','pondo-v135','pondo-v136','pondo-v137','pondo-v138','pondo-v139','pondo-v140','pondo-v141','pondo-v142','pondo-v143','pondo-v144','pondo-v145','pondo-v146','pondo-v147','pondo-v148','pondo-v149','pondo-v150','pondo-v151','pondo-v152','pondo-v153','pondo-v154','pondo-v155','pondo-v156','pondo-v157','pondo-v158','pondo-v159','pondo-v160','pondo-v161','pondo-v162','pondo-v163','pondo-v164','pondo-v165','pondo-v166','pondo-v167','pondo-v168','pondo-v169','pondo-v170','pondo-v171','pondo-v172','pondo-v173','pondo-v174','pondo-v175','pondo-v176','pondo-v177','pondo-v178','pondo-v179','pondo-v180','pondo-v181','pondo-v182','pondo-v183','pondo-v184','pondo-v185','pondo-v186','pondo-v187','pondo-v188','pondo-v195','pondo-v196','pondo-v197','pondo-v198']);
});
test('offline navigation and static assets only query the current Pondo cache',async()=>{
 const t=setup({failFetch:true});
 for(const [url,mode] of [['https://example.test/PondoApp/index.html','navigate'],['https://example.test/PondoApp/public-report/index.html','navigate'],['https://example.test/PondoApp/icons/icon-192.png','no-cors']]){
  let result;t.handlers.fetch({request:{method:'GET',mode,url},respondWith:p=>result=p});await result.catch(()=>undefined);
 }
 assert.equal(t.matches.length,3);assert.ok(t.matches.every(([name])=>name==='pondo-v212'));
});

test('Pondo worker does not intercept another app on the shared GitHub Pages origin',()=>{
 const t=setup();for(const [url,mode] of [['https://example.test/Portable-School-Inventory/','navigate'],['https://example.test/Portable-School-Inventory/assets/app.css','no-cors'],['https://example.test/PondoApp-other/index.html','navigate']]){
  let intercepted=false;t.handlers.fetch({request:{method:'GET',mode,url},respondWith:()=>{intercepted=true}});assert.equal(intercepted,false,url);
 }
});
test('origin-relative dot app IDs collide at the shared root, but Pondo does not use one',()=>{
 const origin='https://jorzyrockz-crypto.github.io',pondo=new URL(manifest.id,origin).href;
 const inventoryDot=new URL('./',origin).href,otherDot=new URL('./',origin).href,inventoryDistinct=new URL('/Portable-School-Inventory/',origin).href;
 assert.equal(inventoryDot,otherDot);assert.notEqual(pondo,inventoryDot);assert.notEqual(pondo,inventoryDistinct);
 assert.equal(new URL(manifest.scope,origin+'/PondoApp/manifest.webmanifest').pathname,'/PondoApp/');
});
