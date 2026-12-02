const {spawn}=require('node:child_process');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');const net=require('node:net');const assert=require('node:assert/strict');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const {preview}=await import('vite');const server=await preview({preview:{host:'127.0.0.1',port:0,open:false}});
 const listener=net.createServer();await new Promise(r=>listener.listen(0,'127.0.0.1',r));const port=listener.address().port;await new Promise(r=>listener.close(r));
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'conqueror-firefox-'));
 const browser=spawn('C:/Program Files/Mozilla Firefox/firefox.exe',['--headless','--no-remote','--profile',profile,'--remote-debugging-port',String(port)],{windowsHide:true,stdio:'ignore'});
 let ws;
 try{
  for(let tries=0;tries<60;tries++){
   try{ws=new WebSocket(`ws://127.0.0.1:${port}/session`);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});break}catch{await delay(200)}
  }
  if(!ws || ws.readyState!==1)throw Error('Firefox BiDi unavailable');
  let id=0;const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.type==='error'?p.reject(new Error(JSON.stringify(m))):p.resolve(m.result)}};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Timeout '+method)),20000);pending.set(++id,{resolve:r=>{clearTimeout(timer);resolve(r)},reject:e=>{clearTimeout(timer);reject(e)}});ws.send(JSON.stringify({id,method,params}))});
  const session=await send('session.new',{capabilities:{alwaysMatch:{acceptInsecureCerts:false}}});
  console.log('Firefox '+session.capabilities.browserVersion);
  const {context}=await send('browsingContext.create',{type:'tab'});
  const evaluate=async expression=>{const r=await send('script.evaluate',{expression:`JSON.stringify(${expression})`,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(JSON.stringify(r));return JSON.parse(r.result.value)};
  const url=server.resolvedUrls.local[0];
  fs.mkdirSync('test-results',{recursive:true});
  for(const width of [320,390,768,1024,1440]){
   await send('browsingContext.setViewport',{context,viewport:{width,height:900},devicePixelRatio:1});
   await send('browsingContext.navigate',{context,url,wait:'interactive'});await delay(4200);
   assert(await evaluate(`document.documentElement.scrollWidth<=innerWidth && document.querySelectorAll('.name-item').length===42`));
   await evaluate(`(()=>{const input=document.querySelector('#alumniSearch');input.value='Panggabean';input.dispatchEvent(new Event('input'));return true})()`);
   assert.equal(await evaluate(`document.querySelectorAll('.name-item:not([hidden])').length`),3);
   await evaluate(`(()=>{document.querySelector('#alumniReset').click();document.querySelector('.faq__question').click();return true})()`);
   assert(await evaluate(`!document.querySelector('.faq__answer').hidden`));
   await evaluate(`(()=>{document.querySelector('.gallery__open').click();return true})()`);await delay(500);
   assert(await evaluate(`document.querySelector('.memory-viewer').open && document.querySelector('.memory-viewer__stage img').naturalWidth>0`));
   await send('input.performActions',{context,actions:[{type:'key',id:'keyboard',actions:[{type:'keyDown',value:'\uE012'},{type:'keyUp',value:'\uE012'}]}]});
   assert.equal(await evaluate(`document.querySelector('#memoryPosition').textContent`),'6 dari 6');
   await send('input.performActions',{context,actions:[{type:'key',id:'keyboard',actions:[{type:'keyDown',value:'\uE00C'},{type:'keyUp',value:'\uE00C'}]}]});await delay(150);
   assert(await evaluate(`!document.querySelector('.memory-viewer').open && document.body.style.overflow===''`));
   await evaluate(`(()=>{document.querySelector('#contact').scrollIntoView({behavior:'instant'});return true})()`);await delay(200);
   const shot=await send('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/png'}});
   fs.writeFileSync(`test-results/stage3e-firefox-contact-${width}.png`,Buffer.from(shot.data,'base64'));
   console.log('PASS Firefox '+width+'px: reflow, directory, FAQ, lightbox arrows/Escape, scroll restore');
  }
  await send('session.end');
 }finally{ws?.close();browser.kill();await new Promise(r=>server.httpServer.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
