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
    let id=0; const pending=new Map(); const errors=[];
    ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id){const p=pending.get(m.id); pending.delete(m.id); m.error?p.reject(m.error):p.resolve(m.result);} if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);};
    const send=(method,params={})=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('CDP timeout: '+method)),15000);pending.set(++id,{resolve:r=>{clearTimeout(timer);resolve(r);},reject:e=>{clearTimeout(timer);reject(e);}});ws.send(JSON.stringify({id,method,params}));});
    const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value;};
    await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
    // External services are outside this local regression test.
    await send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*']});
    fs.mkdirSync(path.join(root,'test-results'),{recursive:true});

    const url=server.resolvedUrls.local[0];
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`
      window.__qa={cls:0,lcp:0,raf:0};
      const nativeRAF=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>{window.__qa.raf++;return nativeRAF(cb)};
      new PerformanceObserver(list=>list.getEntries().forEach(e=>{if(!e.hadRecentInput)window.__qa.cls+=e.value})).observe({type:'layout-shift',buffered:true});
      new PerformanceObserver(list=>list.getEntries().forEach(e=>window.__qa.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});
    `});
    const measurements=[];
    for(const width of [320,390,768,1024,1440]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await send('Page.navigate',{url}); await delay(4200);
      measurements.push(await evaluate(`({width:innerWidth,initialCLS:window.__qa.cls,lcpMs:Math.round(window.__qa.lcp),localResourceBytes:performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin)).reduce((n,r)=>n+r.encodedBodySize,0)})`));
      assert(await evaluate(`document.querySelectorAll('h1').length===1 && document.querySelector('meta[name="viewport"]') && document.querySelector('meta[name="description"]').content.length>50`));
      const hero=await evaluate(`({loading:document.querySelector('.hero__photo img').loading,priority:document.querySelector('.hero__photo img').fetchPriority})`);
      assert.notEqual(hero.loading,'lazy');assert.equal(hero.priority,'high');
      assert(await evaluate(`[...document.querySelectorAll('img')].every(img=>img.hasAttribute('alt'))`));
      assert(await evaluate(`[...document.querySelectorAll('a[href^="#"]')].every(a=>a.hash.length<2 || document.getElementById(a.hash.slice(1)))`));
      assert(await evaluate(`document.querySelectorAll('.email-note').length===2 && [...document.querySelectorAll('a[href^="mailto:"]')].every(a=>a.getAttribute('aria-describedby') && a.href==='mailto:conquerorgeneration@arh2lumut.id' && a.textContent==='conquerorgeneration@gmail.com')`));
      const sources=await evaluate(`[document.querySelector('link[rel="icon"]').href,new URL(document.querySelector('meta[property="og:image"]').content,location.href).href]`);
      for(const href of sources){const r=await fetch(href);assert(r.ok && r.headers.get('content-type').startsWith('image/'));await r.arrayBuffer()}
      // Cursor must settle: instrument scheduled callbacks, not only the final position.
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:80,y:100});
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:180,y:180});await delay(1800);
      const settled=await evaluate('window.__qa.raf');await delay(400);
      assert.equal(await evaluate('window.__qa.raf'),settled,'No cursor frames while idle');
      await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:220,y:200});await delay(100);
      assert(await evaluate('window.__qa.raf')>settled,'Cursor resumes on movement');
      await evaluate(`document.dispatchEvent(new Event('mouseleave'))`);
      // Visit every photo first to resolve lazy-loading before screenshots.
      const count=await evaluate('document.images.length');
      for(let n=0;n<count;n++){await evaluate(`document.images[${n}].scrollIntoView({behavior:'instant'})`);await delay(65)}
      assert(await evaluate(`(()=>{const img=document.querySelector('.crest__img');return Math.abs(img.width/img.height-img.naturalWidth/img.naturalHeight)<0.01})()`),'Crest must retain its natural aspect ratio');
      const sections=await evaluate(`[...document.querySelectorAll('main>section[id]')].map(el=>el.id)`);
      for(const section of sections){
        await evaluate(`document.getElementById('${section}').scrollIntoView({behavior:'instant'})`);await delay(160);
        assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'Overflow '+section+' at '+width);
        if(['faq','contact','hero','crest','memories'].includes(section)){
          const shot=await send('Page.captureScreenshot',{format:'png'});
          fs.writeFileSync(path.join(root,`test-results/stage3e-${section}-${width}.png`),Buffer.from(shot.data,'base64'));
        }
      }
      await evaluate(`document.querySelector('.faq__question').focus()`);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      assert(await evaluate(`!document.querySelector('.faq__answer').hidden && document.querySelectorAll('.faq__heading').length===4`));
      await evaluate(`document.querySelector('.faq__question').click()`);
      await evaluate(`document.querySelector('#voicePause').click()`);
      assert(await evaluate(`document.querySelector('#voicePause').getAttribute('aria-pressed')==='true'`));
      await evaluate(`document.querySelector('footer').scrollIntoView({behavior:'instant'})`);await delay(200);
      const foot=await send('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(root,`test-results/stage3e-footer-${width}.png`),Buffer.from(foot.data,'base64'));
      if(width===390 || width===1440){
        await evaluate(`scrollTo({top:0,behavior:'instant'})`);await delay(500);
        const metrics=await send('Page.getLayoutMetrics');
        const full=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:metrics.cssContentSize.width,height:metrics.cssContentSize.height,scale:1}});
        fs.writeFileSync(path.join(root,`test-results/stage3e-full-${width}.png`),Buffer.from(full.data,'base64'));
      }
      console.log('PASS final QA '+width+'px: all sections, metadata, contact notes, cursor idle, FAQ and screenshots');
    }
    const contrast=await evaluate(`(()=>{
      const linear=n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4};
      const rgb=c=>c.match(/[\\d.]+/g).slice(0,3).map(Number);
      const lum=c=>{const [r,g,b]=rgb(c).map(linear);return .2126*r+.7152*g+.0722*b};
      return ['.faq__question span','.faq__answer p','.contact__text','.email-note','.footer__tagline','.footer__col a','.footer__bottom','.footer__hamasah span'].map(selector=>{
        const el=document.querySelector(selector);let parent=el;
        while(parent && getComputedStyle(parent).backgroundColor==='rgba(0, 0, 0, 0)')parent=parent.parentElement;
        const color=getComputedStyle(el).color,bg=getComputedStyle(parent||document.body).backgroundColor;
        const a=lum(color),b=lum(bg);return {selector,color,bg,ratio:+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)};
      });
    })()`);
    assert(contrast.every(item=>item.ratio>=4.5),JSON.stringify(contrast));
    fs.writeFileSync(path.join(root,'test-results/stage3e-measurements.json'),JSON.stringify({environment:'Chrome headless, localhost production, DPR 1, no throttling; shared cache across widths; external URL blocking requested, third-party iframes not verified; one navigation per viewport',measurements,contrast},null,2));
    assert.deepEqual(errors,[]);
    console.log('PASS measured text contrast samples and no unexpected JS exceptions');
  } finally { ws?.close(); chrome.kill(); if(production) await new Promise(r=>server.httpServer.close(r)); else await server.close(); }
})().catch(async e=>{console.error(e);process.exitCode=1;if(server){if(production) server.httpServer.close(); else await server.close();}});
