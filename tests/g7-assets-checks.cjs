const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
module.exports=async({url,send,evaluate,delay,root,errors,consoleErrors})=>{
 const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
 const assets=fs.readdirSync(path.join(root,'dist/assets'));
 for(const name of assets){const response=await fetch(new URL('assets/'+name,url));assert(response.ok,name);assert.equal(hash(Buffer.from(await response.arrayBuffer())),hash(fs.readFileSync(path.join(root,'dist/assets',name))),name+' served bytes');}
 for(const entry of ['','glass-lab.html']){
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:900,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url:new URL(entry,url).href});await delay(2500);
  const count=await evaluate('document.images.length');
  for(let n=0;n<count;n++){await evaluate(`document.images[${n}].scrollIntoView({behavior:'instant'})`);await delay(100);}
  for(let attempt=0;attempt<50;attempt++){if(await evaluate('[...document.images].every(i=>i.complete&&i.naturalWidth>0)'))break;await delay(100);}
  assert(await evaluate('[...document.images].every(i=>i.complete&&i.naturalWidth>0)'),JSON.stringify(await evaluate("[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>({src:i.currentSrc||i.src,loading:i.loading,visible:!!i.getClientRects().length}))")));
  const sections=await evaluate("[...document.querySelectorAll('main section[id]')].map(s=>s.id)");
  for(const id of sections){await evaluate(`document.getElementById(${JSON.stringify(id)}).scrollIntoView({behavior:'instant'})`);await delay(100);assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),id+' overflow');}
  const local=await evaluate("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.startsWith(location.origin))");
  for(const src of new Set(local)){const response=await fetch(src);assert(response.ok,src+' HTTP status');}
  assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  console.log('PASS entry '+(entry||'index.html')+': loaded images, local resources and mobile width');
 }
 assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);console.log('PASS '+assets.length+' production assets: HTTP and exact bytes; no console/runtime errors');
};
