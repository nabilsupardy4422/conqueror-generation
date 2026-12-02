// Uses installed Chrome and Node >= 22; no packages required.
const {spawn} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const { ALUMNI_NAMES: names, ALUMNI_CITIES: cities } = require('../src/data/alumni.ts');
const data = { names, cities };
assert.equal(data.names.length,42);
assert.equal(data.cities.length,15);
assert.equal(data.cities.reduce((sum,c)=>sum+c.count,0),42);
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.deepEqual([...html.matchAll(/class="name-item__name">([^<]+)</g)].map(m=>m[1]),Array.from(data.names));
console.log('PASS source data and HTML fallback: 42 names, 15 locations, total 42');
const delay = ms => new Promise(r => setTimeout(r, ms));
let server;
const production = process.argv.includes('--production');
(async () => {
  const vite = await import('vite');
  server = production
    ? await vite.preview({preview:{host:'127.0.0.1',port:0,open:false}})
    : await vite.createServer({server:{host:'127.0.0.1',port:0,open:false}});
  if (!production) await server.listen();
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
    let id=0; const pending=new Map(); const errors=[]; const consoleErrors=[];
    ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id){const p=pending.get(m.id); pending.delete(m.id); m.error?p.reject(m.error):p.resolve(m.result);} if(m.method==='Runtime.consoleAPICalled' && m.params.type==='error')consoleErrors.push(m.params.args.map(a=>a.value).join(' ')); if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);};
    const send=(method,params={})=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('CDP timeout: '+method)),15000);pending.set(++id,{resolve:r=>{clearTimeout(timer);resolve(r);},reject:e=>{clearTimeout(timer);reject(e);}});ws.send(JSON.stringify({id,method,params}));});
    const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value;};
    await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
    // External services are outside this local regression test.
    await send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*']});
    fs.mkdirSync(path.join(root,'test-results'),{recursive:true});

    const url=server.resolvedUrls.local[0];
    for(const width of [320,390,768,1024,1440]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:width<=390?844:900,deviceScaleFactor:1,mobile:width<=390});
      await send('Emulation.setTouchEmulationEnabled',{enabled:width<=390});
      await send('Page.navigate',{url});await delay(2200);
      assert.equal(await evaluate(`document.querySelector('#faqList').dataset.framework`),'react');
      const existing=await send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(root,`test-results/g1-existing-${width}.png`),Buffer.from(existing.data,'base64'));
      await evaluate(`document.querySelector('.faq__question').click()`);
      assert(await evaluate(`!document.querySelector('.faq__answer').hidden`));
      await evaluate(`document.querySelector('.faq__question').click()`);
      assert(await evaluate(`document.querySelector('.faq__answer').hidden`));
      await send('Page.navigate',{url:new URL('glass-lab.html',url).href});await delay(1800);
      assert(await evaluate(`document.documentElement.scrollWidth<=innerWidth && document.querySelectorAll('h1').length===1`));
      assert(await evaluate(`!/glass lab|glass edition|prototype|yearbook|existing website|stage/i.test(document.body.innerText+' '+document.title)`));
      assert(await evaluate(`[...document.querySelectorAll('button, a')].every(e=>e.getBoundingClientRect().height>=44)`));
      assert(await evaluate(`document.querySelector('meta[name="robots"]').content==='noindex,nofollow'`));
      assert(await evaluate(`[...document.querySelectorAll('main img')].every(i=>i.complete && i.naturalWidth>0 && Math.abs(i.width/i.height-i.naturalWidth/i.naturalHeight)<0.02)`));

      await evaluate("document.querySelector('[role=tab]').focus()");
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
      await delay(600);
      assert(await evaluate("document.querySelector('#memory-tab-1').getAttribute('aria-selected')==='true'"));
      assert(await evaluate("parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=2"));
      await evaluate("document.querySelector('#memory-tab-2').click()");
      await delay(600);
      assert(await evaluate("[...document.querySelectorAll('main img')].every(i=>i.complete && i.naturalWidth>0 && getComputedStyle(i).objectFit==='contain')"));
      await evaluate("document.querySelectorAll('[aria-pressed]')[1].click()");
      assert(await evaluate("document.querySelectorAll('[aria-pressed]')[1].getAttribute('aria-pressed')==='true'"));
      await evaluate(`document.querySelector('[aria-label="Foto sebelumnya"]').click()`);
      await delay(600);
      assert(await evaluate("document.querySelector('#memory-tab-1').getAttribute('aria-selected')==='true'"));
      await evaluate(`document.querySelector('[aria-label="Foto berikutnya"]').click()`);
      await delay(600);
      assert(await evaluate("document.querySelector('#memory-tab-2').getAttribute('aria-selected')==='true'"));
      await evaluate("document.querySelector('#memory-tab-0').click();document.querySelector('[aria-pressed]').click()");
      await delay(600);
      assert(await evaluate(`document.querySelector('figure img').getBoundingClientRect().bottom < document.querySelector('[aria-label="Identitas angkatan"]').getBoundingClientRect().top`));
      if(width<=390){
        await evaluate(`document.querySelector('[aria-label="Foto berikutnya"]').scrollIntoView({block:'center'})`);
        const point=await evaluate(`(()=>{const r=document.querySelector('[aria-label="Foto berikutnya"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
        await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
        await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await delay(600);
        assert(await evaluate("document.querySelector('#memory-tab-1').getAttribute('aria-selected')==='true'"));
        await evaluate("document.querySelector('#memory-tab-0').click()");
        await delay(600);
      }
      const destinations=await evaluate("[...document.querySelectorAll('a')].map(a=>a.getAttribute('href'))");
      for(const destination of destinations){
        const response=await fetch(new URL(destination,url));
        assert.equal(response.status,200);
        const fragment=destination.split('#')[1];
        if(fragment) assert((await response.text()).includes('id="'+fragment+'"'));
      }
      await evaluate(`document.activeElement.blur();scrollTo({top:0,behavior:'instant'})`);
      const shot=await send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(root,`test-results/g1-final-${width}.png`),Buffer.from(shot.data,'base64'));
      // Capture the full composition, including content below the mobile fold.
      const metrics=await send('Page.getLayoutMetrics');
      const full=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:metrics.cssContentSize.width,height:metrics.cssContentSize.height,scale:1}});
      fs.writeFileSync(path.join(root,`test-results/g1-final-full-${width}.png`),Buffer.from(full.data,'base64'));
      console.log('PASS G1 '+width+'px: React FAQ, original photos, keyboard tabs, next photo, facts and unobstructed image');
    }
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'},{name:'prefers-reduced-transparency',value:'reduce'}]});
    await send('Page.navigate',{url:new URL('glass-lab.html',url).href});await delay(1200);
    const button=await evaluate(`(()=>{const r=document.querySelector('button').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...button});await delay(150);
    assert(await evaluate(`getComputedStyle(document.querySelector('button')).transform==='none'`));
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...button});
    assert(await evaluate(`getComputedStyle(document.querySelector('[aria-label="Identitas angkatan"]')).backgroundColor==='rgb(16, 33, 58)'`));
    assert.deepEqual(consoleErrors,[]);
    await send('Emulation.setEmulatedMedia',{features:[]});
    await send('Network.setBlockedURLs',{urls:['*mount-*.js','*/src/app/mount.tsx*','*fonts.googleapis.com*','*fonts.gstatic.com*']});
    await send('Page.navigate',{url});await delay(1600);
    assert(await evaluate(`!document.querySelector('#faqList').dataset.framework`));
    await evaluate(`document.querySelector('.faq__question').click()`);
    assert(await evaluate(`!document.querySelector('.faq__answer').hidden && document.body.style.overflow===''`));
    console.log('PASS G1 reduced motion/transparency and blocked React chunk fallback');
    assert.deepEqual(errors,[]);console.log('PASS no unexpected JavaScript exceptions');
  } finally { ws?.close(); chrome.kill(); if(production) await new Promise(r=>server.httpServer.close(r)); else await server.close(); }
})().catch(async e=>{console.error(e);process.exitCode=1;if(server){if(production) server.httpServer.close(); else await server.close();}});

