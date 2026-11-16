// Uses installed Chrome and Node >= 22; no packages required.
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(root,'script.js'),'utf8');
const data = vm.runInNewContext(source.split("document.addEventListener('DOMContentLoaded'")[0] + ';({names:ALUMNI_NAMES,cities:ALUMNI_CITIES})');
assert.equal(data.names.length,42);
assert.equal(data.cities.length,15);
assert.equal(data.cities.reduce((sum,c)=>sum+c.count,0),42);
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.deepEqual([...html.matchAll(/class="name-item__name">([^<]+)</g)].map(m=>m[1]),Array.from(data.names));
console.log('PASS source data and HTML fallback: 42 names, 15 locations, total 42');
const delay = ms => new Promise(r => setTimeout(r, ms));
const server = http.createServer((req,res) => {
  const file = path.join(root, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  try { res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpeg':'image/jpeg'})[path.extname(file)] || 'text/plain'); res.end(fs.readFileSync(file)); }
  catch { res.writeHead(404).end(); }
});
(async () => {
  await new Promise(r => server.listen(0,'127.0.0.1',r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(),'conqueror-qa-'));
  const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new','--remote-debugging-port=0',`--user-data-dir=${profile}`,'--no-first-run','--disable-background-networking','about:blank'],{windowsHide:true,stdio:'ignore'});
  let ws;
  try {
    const portFile = path.join(profile,'DevToolsActivePort');
    for(let i=0; !fs.existsSync(portFile) && i<100; i++) await delay(100);
    const port = fs.readFileSync(portFile,'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    ws = new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl);
    await new Promise(r=>ws.onopen=r);
    let id=0; const pending=new Map(); const errors=[];
    ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id){const p=pending.get(m.id); pending.delete(m.id); m.error?p.reject(m.error):p.resolve(m.result);} if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);};
    const send=(method,params={})=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('CDP timeout: '+method)),15000);pending.set(++id,{resolve:r=>{clearTimeout(timer);resolve(r);},reject:e=>{clearTimeout(timer);reject(e);}});ws.send(JSON.stringify({id,method,params}));});
    const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value;};
    await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
    // External services are outside this local regression test.
    await send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*']});
    const url=`http://127.0.0.1:${server.address().port}/`;
    for(const width of [320,390,1440]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await send('Page.navigate',{url}); await delay(4200);
      const state=await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,names:document.querySelectorAll('#namesGrid .name-item').length,cities:document.querySelectorAll('#sebaranLegend .sebaran-pill').length,years:[...document.querySelectorAll('[data-format="year"]')].map(e=>e.textContent),count:[...document.querySelectorAll('[data-alumni-count]')].map(e=>e.textContent),loader:document.querySelector('#loader').classList.contains('is-hidden'),overflow:document.body.style.overflow,hero:[...document.querySelectorAll('.hero__title-line')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return [b.left,b.right]})})`);
      assert(state.scrollWidth<=width); assert.equal(state.names,42); assert.equal(state.cities,15); assert.deepEqual(state.years,['2023','2023']); assert(state.count.every(n=>n==='42')); assert(state.loader); assert.equal(state.overflow,''); assert(state.hero.every(([l,r])=>l>=0 && r<=width),JSON.stringify(state));
      await evaluate(`document.querySelector('.faq__question').click()`);
      assert(await evaluate(`!document.querySelector('.faq__answer').hidden && document.querySelector('.faq__question').getAttribute('aria-expanded')==='true'`));
      await evaluate(`document.querySelectorAll('.faq__question')[1].click()`);
      assert(await evaluate(`document.querySelector('.faq__answer').hidden && !document.querySelectorAll('.faq__answer')[1].hidden`));
      await evaluate(`document.querySelector('#voiceNext').click()`);
      assert(await evaluate(`document.querySelector('#voicesTrack').style.transform.includes('100%')`));
      if(width<861){
        await evaluate(`document.querySelector('#navBurger').click()`);
        assert(await evaluate(`!document.querySelector('#mobileMenu').inert && document.activeElement.closest('#mobileMenu')!==null`));
        await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
        assert(await evaluate(`document.querySelector('#mobileMenu').inert && document.activeElement.id==='navBurger' && document.body.style.overflow===''`));
        await evaluate(`document.querySelector('#navBurger').click(); document.querySelector('#mobileMenu a').click()`);
        assert(await evaluate(`document.querySelector('#mobileMenu').inert && document.body.style.overflow===''`));
      }
      await evaluate(`scrollTo({top:0,behavior:'instant'})`); await delay(500);
      fs.mkdirSync(path.join(root,'test-results'),{recursive:true});
      const shot=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(path.join(root,`test-results/${width}.png`),Buffer.from(shot.data,'base64'));
      console.log(`PASS ${width}px: layout, counters, FAQ, slider, menu`);
    }
    await send('Emulation.setScriptExecutionDisabled',{value:true});
    await send('Page.navigate',{url}); await delay(600);
    assert(await evaluate(`document.querySelectorAll('#namesGrid .name-item').length===42 && document.querySelectorAll('#sebaranLegend .sebaran-pill').length===15 && getComputedStyle(document.querySelector('.reveal-up')).opacity==='1' && getComputedStyle(document.querySelector('#loader')).visibility==='hidden' && document.querySelector('.faq__answer').getBoundingClientRect().height>0 && document.body.style.overflow===''`));
    console.log('PASS JavaScript disabled: content, FAQ, loader, scroll');
    await send('Emulation.setScriptExecutionDisabled',{value:false});
    const injected=await send('Page.addScriptToEvaluateOnNewDocument',{source:`delete window.IntersectionObserver; window.addEventListener('load',e=>e.stopImmediatePropagation(),true);`});
    await send('Page.navigate',{url}); await delay(4000);
    assert(await evaluate(`document.querySelector('#loader').classList.contains('is-hidden') && document.body.style.overflow==='' && document.querySelectorAll('#namesGrid .name-item').length===42`));
    await evaluate(`document.querySelector('.faq__question').click()`);
    assert(await evaluate(`!document.querySelector('.faq__answer').hidden`));
    console.log('PASS missing IntersectionObserver and suppressed load: fallback, FAQ, scroll');
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
    const failure = await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.matchMedia = () => { throw new Error('simulated startup failure'); };`});
    await send('Page.navigate',{url}); await delay(800);
    assert(await evaluate(`getComputedStyle(document.querySelector('#loader')).visibility==='hidden' && document.body.style.overflow==='' && getComputedStyle(document.querySelector('.reveal-up')).opacity==='1' && document.querySelector('.faq__answer').getBoundingClientRect().height>0`));
    assert.equal(errors.length,1); errors.length=0;
    console.log('PASS simulated startup error: visible content and unlocked scroll');
    await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:failure.identifier});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await send('Page.navigate',{url}); await delay(6500);
    assert(await evaluate(`getComputedStyle(document.querySelector('.reveal-up')).opacity==='1' && !document.querySelector('#voicesTrack').style.transform && document.querySelector('[data-count="42"]').textContent==='42'`));
    console.log('PASS reduced motion: reveal, counters, autoplay');
    assert.deepEqual(errors,[]); console.log('PASS no JavaScript exceptions');
  } finally { ws?.close(); chrome.kill(); server.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
