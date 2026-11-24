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
    for(let i=0; !fs.existsSync(portFile) && i<100; i++) await delay(300);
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
    console.log(production ? 'Testing production build' : 'Testing Vite dev server');
    for(const width of [320,390,768,1024,1440]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await send('Page.navigate',{url}); await delay(4200);
      const state=await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,names:document.querySelectorAll('#namesGrid :is(.name-item,[data-alumni-entry])').length,cities:document.querySelectorAll(':is(#sebaranLegend .sebaran-pill,[data-city])').length,years:[...document.querySelectorAll('[data-format="year"]')].map(e=>e.textContent),count:[...document.querySelectorAll('[data-alumni-count]')].map(e=>e.textContent),loader:document.querySelector('#loader').classList.contains('is-hidden'),overflow:document.body.style.overflow,hero:[...document.querySelectorAll('#hero h1')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return [b.left,b.right]})})`);
      assert(state.scrollWidth<=width); assert.equal(state.names,42); assert.equal(state.cities,15); assert.deepEqual(state.years,['2023','2023']); assert(state.count.every(n=>n==='42')); assert(state.loader); assert.equal(state.overflow,''); assert(state.hero.every(([l,r])=>l>=0 && r<=width),JSON.stringify(state));
      assert(await evaluate(`document.querySelector('#hero figure img').naturalWidth>0 && getComputedStyle(document.querySelector('#hero figure img')).objectFit==='contain'`));
      assert(await evaluate(`document.fonts.check('16px "Yearbook Sans"') && document.fonts.check('16px "Yearbook Serif"')`));
      assert(await evaluate(`document.querySelectorAll('[data-nav][aria-current]').length===0`));
      await evaluate(`document.querySelector('.skip-link').focus()`);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      assert(await evaluate(`document.activeElement.id==='mainContent'`));
      await evaluate(`document.querySelector('.faq__question').click()`);
      assert(await evaluate(`!document.querySelector('.faq__answer').hidden && document.querySelector('.faq__question').getAttribute('aria-expanded')==='true'`));
      await evaluate(`document.querySelectorAll('.faq__question')[1].click()`); await delay(350);
      assert(await evaluate(`document.querySelector('.faq__answer').getAttribute('aria-hidden')==='true' && document.querySelectorAll('.faq__answer')[1].getAttribute('aria-hidden')==='false'`));
      await evaluate(`document.querySelectorAll('.faq__question')[1].focus()`);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      await delay(350); assert(await evaluate(`document.querySelectorAll('.faq__answer')[1].getAttribute('aria-hidden')==='true'`));
      await evaluate(`document.querySelector('#voiceNext').click()`);
      assert(await evaluate(`document.querySelector('#voicesTrack').style.transform.includes('100%')`));
      await evaluate(`document.querySelector('#voicePrev').click()`);
      assert(await evaluate(`document.querySelector('#voicesTrack').style.transform==='translateX(0%)'`));
      if(width<861){
        await evaluate(`document.querySelector('#navBurger').click()`);
        assert(await evaluate(`!document.querySelector('#mobileMenu').inert && document.activeElement.closest('#mobileMenu')!==null`));
        assert(await evaluate(`document.querySelector('main').inert && document.body.style.overflow==='hidden'`));
        if(width===390){
          await delay(300);
          const menuShot=await send('Page.captureScreenshot',{format:'png'});
          fs.writeFileSync(path.join(root,`test-results/g5-regression-menu-${production?'build':'dev'}-390.png`),Buffer.from(menuShot.data,'base64'));
        }
        await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',modifiers:8});
        assert(await evaluate(`document.activeElement.id==='navBurger'`));
        await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
        assert(await evaluate(`document.querySelector('#mobileMenu').inert && document.activeElement.id==='navBurger' && document.body.style.overflow===''`));
        await evaluate(`document.querySelector('#navBurger').click(); document.querySelector('#mobileMenu a').click()`);
        assert(await evaluate(`document.querySelector('#mobileMenu').inert && document.body.style.overflow===''`));
        assert(await evaluate(`document.activeElement.id==='about' && !document.querySelector('main').inert`));
      }
      for (const section of ['about','timeline','journey-graduation']) {
        await evaluate(`document.getElementById('${section}').scrollIntoView({behavior:'instant'})`);
        await delay(700);
        assert(await evaluate(`document.documentElement.scrollWidth<=innerWidth`));
          if(section==='about' && width<=620) {
            assert(await evaluate(`document.querySelector('[data-about-heading]').getBoundingClientRect().bottom<=document.querySelector('[data-about-story]').getBoundingClientRect().top`),'About heading must not overlap its story');
          }
        if(section==='journey-graduation') {
          assert(await evaluate(`document.querySelector(':is(.journey-nav,[data-journey-nav]) a[aria-current="step"]').hash==='#journey-graduation'`));
          assert(await evaluate(`[...document.querySelectorAll(':is(.journey-photo,[data-journey-photo]) img')].every(img=>img.complete && img.naturalWidth>0)`));
        }
        const capture=await send('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(path.join(root,`test-results/g5-regression-${section}-${width}.png`),Buffer.from(capture.data,'base64'));
      }
      await evaluate(`document.querySelector(':is(.journey-nav,[data-journey-nav]) a[href="#journey-2019"]').focus()`);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      await delay(1400);
      assert(await evaluate(`document.activeElement.id==='journey-2019' && document.querySelector(':is(.journey-nav,[data-journey-nav]) a[aria-current="step"]').hash==='#journey-2019'`));
      await evaluate(`document.querySelector('#names').scrollIntoView({behavior:'instant'})`); await delay(500);
      const captureSection=async (label) => {
        const shot=await send('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(path.join(root,`test-results/g5-regression-${label}-${width}.png`),Buffer.from(shot.data,'base64'));
      };
      await captureSection('alumni');
      assert(await evaluate(`!document.querySelector('#directoryTools').hidden`));
      await evaluate(`document.querySelector('#alumniSearch').focus()`);
      await send('Input.insertText',{text:'  pAnGgAbEaN  '});
      assert.equal(await evaluate(`document.querySelectorAll('#namesGrid :is(.name-item,[data-alumni-entry]):not([hidden])').length`),3);
      assert(await evaluate(`document.activeElement.id==='alumniSearch' && document.querySelector('#alumniStatus').textContent==='3 dari 42 alumni'`));
      await evaluate(`Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(document.querySelector('#alumniSearch'),'zzzz');document.querySelector('#alumniSearch').dispatchEvent(new Event('input',{bubbles:true}))`);
      assert(await evaluate(`!document.querySelector('#alumniEmpty').hidden && document.querySelectorAll('#namesGrid :is(.name-item,[data-alumni-entry]):not([hidden])').length===0`));
      await evaluate(`document.querySelector('#alumniReset').focus()`);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      assert(await evaluate(`document.activeElement.id==='alumniSearch' && document.querySelectorAll('#namesGrid :is(.name-item,[data-alumni-entry]):not([hidden])').length===42`));
      assert.deepEqual(await evaluate(`[...document.querySelectorAll('#namesGrid :is(.name-item__name,[data-alumni-name])')].map(el=>el.textContent)`),Array.from(data.names));
      // Visit every lazy photograph, verify native framing and capture the album.
      for(let photo=0;photo<6;photo++) {
        await evaluate(`document.querySelectorAll(':is(.gallery__item,[data-featured-photo],[data-archive-photo])')[${photo}].scrollIntoView({behavior:'instant'})`); await delay(350);
      }
      assert(await evaluate(`[...document.querySelectorAll(':is(.gallery__ph,#gallery img)')].every(img=>getComputedStyle(img).objectFit==='contain' && (img.closest('[data-featured-photo]') || Math.abs(img.getBoundingClientRect().width/img.getBoundingClientRect().height-Number(img.getAttribute('width'))/Number(img.getAttribute('height')))<0.02))`));
      await evaluate(`document.querySelector('#gallery').scrollIntoView({behavior:'instant'})`); await delay(500);
      await captureSection('gallery');
      assert(await evaluate(`document.documentElement.scrollWidth<=innerWidth`));
      await evaluate(`document.querySelector(':is(.gallery__open,[data-memory-open])').focus({preventScroll:true})`);
      const beforeModal=await evaluate('scrollY');
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
      await delay(500);
      assert(await evaluate(`document.querySelector(':is(.memory-viewer,[data-memory-dialog])')?.open && document.activeElement.matches(':is(.memory-viewer__close,[data-memory-close])') && document.body.style.overflow==='hidden'`));
      await captureSection('lightbox');
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',modifiers:8});
      assert(await evaluate(`document.activeElement.matches(':is(.memory-viewer__next,[data-memory-next])')`));
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab'});
      assert(await evaluate(`document.activeElement.matches(':is(.memory-viewer__close,[data-memory-close])')`));
      for(let photo=1;photo<=6;photo++) {
        await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'}); await delay(180);
        assert.equal(await evaluate(`document.querySelector(':is(#memoryPosition,[data-memory-position])').textContent`),`${photo%6+1} dari 6`);
        assert(await evaluate(`document.querySelector(':is(.memory-viewer__stage,[data-memory-stage]) img')?.naturalWidth>0`));
      }
      await evaluate(`document.querySelector(':is(.memory-viewer__prev,[data-memory-prev])').click()`); await delay(200);
      assert.equal(await evaluate(`document.querySelector(':is(#memoryPosition,[data-memory-position])').textContent`),'6 dari 6');
      await evaluate(`document.querySelector(':is(.memory-viewer__next,[data-memory-next])').click()`); await delay(200);
      if(width===390) {
        const touch=await evaluate(`(()=>{const r=document.querySelector(':is(.memory-viewer__stage,[data-memory-stage])').getBoundingClientRect();return {x:r.left+r.width*.8,y:r.top+r.height*.5}})()`);
        await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touch]});
        await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touch.x-100,y:touch.y}]});
        await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await delay(250);
        assert.equal(await evaluate(`document.querySelector(':is(#memoryPosition,[data-memory-position])').textContent`),'2 dari 6');
      }
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'}); await delay(300);
      assert(await evaluate(`!document.querySelector(':is(.memory-viewer,[data-memory-dialog])')?.open && document.activeElement===document.querySelector(':is(.gallery__open,[data-memory-open])') && document.body.style.overflow===''`));
      assert(Math.abs(await evaluate('scrollY')-beforeModal)<2,'Lightbox restores scroll: before='+beforeModal+', after='+await evaluate('scrollY'));
      await evaluate(`document.querySelector(':is(.gallery__open,[data-memory-open])').click()`); await delay(200); await evaluate(`document.querySelector(':is(.memory-viewer__close,[data-memory-close])').click()`); await delay(300);
      assert(await evaluate(`!document.querySelector(':is(.memory-viewer,[data-memory-dialog])')?.open && document.body.style.overflow===''`));
      await evaluate(`document.querySelector('#gallery').scrollIntoView({behavior:'instant'})`); await delay(500);
      assert(await evaluate(`document.querySelector('[data-nav][href="#gallery"]').getAttribute('aria-current')==='location'`));
      assert(await evaluate(`document.querySelectorAll('#gallery img').length===6 && [...document.querySelectorAll('#gallery img')].every(i=>i.complete && i.naturalWidth>0 && i.alt.length>0)`));
      const album=await evaluate(`(()=>{const r=document.querySelector('#gallery').getBoundingClientRect();return {x:0,y:r.top+scrollY,width:innerWidth,height:r.height,scale:1}})()`);
      const albumShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:album});
      fs.writeFileSync(path.join(root,`test-results/g5-regression-album-${width}.png`),Buffer.from(albumShot.data,'base64'));
      assert(await evaluate(`new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#timelineFill')).transform).d>0 && parseFloat(document.querySelector('#scrollProgress').style.width)>0 && document.querySelector('#backToTop').classList.contains('is-visible')`));
      assert(await evaluate(`document.querySelector('#year').textContent===String(new Date().getFullYear()) && document.querySelectorAll(':is(#sebaranNodes .sebaran-node__city,[data-city])').length===15`));
      await evaluate(`document.querySelector('#backToTop').click()`);
      for(let attempt=0; attempt<30 && !(await evaluate(`scrollY<5`)); attempt++) await delay(300);
      assert(await evaluate(`scrollY<5`), 'back-to-top scrollY='+await evaluate('scrollY'));
      await evaluate(`scrollTo({top:0,behavior:'instant'})`); await delay(500);
      assert(await evaluate(`document.querySelectorAll('[data-nav][aria-current]').length===0`));
      fs.mkdirSync(path.join(root,'test-results'),{recursive:true});
      const shot=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(path.join(root,`test-results/g5-regression-${production?'build':'dev'}-${width}.png`),Buffer.from(shot.data,'base64'));
      console.log(`PASS ${width}px: directory search/reset, album framing, lightbox keyboard/touch, layout and existing interactions`);
    }
    // A failed original must leave close/navigation usable, without stale image races.
    await send('Network.setCacheDisabled',{cacheDisabled:true});
    const broken=await evaluate(`document.querySelectorAll(':is(.gallery__open,[data-memory-open])')[1].href`);
    await send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*',broken]});
    await evaluate(`document.querySelectorAll(':is(.gallery__open,[data-memory-open])')[1].click()`); await delay(300);
    assert(await evaluate(`document.querySelector(':is(.memory-viewer__loading,[data-image-status=error])').textContent.includes('belum dapat dimuat') && !document.querySelector(':is(.memory-viewer__stage,[data-memory-stage]) img')`));
    await evaluate(`document.querySelector(':is(.memory-viewer__next,[data-memory-next])').click()`); await delay(300);
    assert(await evaluate(`document.querySelector(':is(.memory-viewer__stage,[data-memory-stage]) img')?.naturalWidth>0`));
    await evaluate(`document.querySelector(':is(.memory-viewer__next,[data-memory-next])').click();document.querySelector(':is(.memory-viewer__next,[data-memory-next])').click();document.querySelector(':is(.memory-viewer__prev,[data-memory-prev])').click()`); await delay(300);
    assert(await evaluate(`document.querySelector(':is(.memory-viewer__stage,[data-memory-stage]) img').src===document.querySelector(':is(.memory-viewer__source,[data-memory-source])').href`));
    await evaluate(`document.querySelector(':is(.memory-viewer__close,[data-memory-close])').click()`); await delay(300);
    assert(await evaluate(`document.body.style.overflow===''`));
    await send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*']});
    await send('Network.setCacheDisabled',{cacheDisabled:false});
    console.log('PASS image failure recovery and rapid navigation');
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:120,y:180});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await delay(150);
    assert(await evaluate(`getComputedStyle(document.querySelector('#hero figure')).animationName==='none' && !document.querySelector('#cursorRing').classList.contains('is-active')`));
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    console.log('PASS dynamic reduced motion, active navigation, skip link, background inert and local fonts');
    await send('Emulation.setScriptExecutionDisabled',{value:true});
    await send('Page.navigate',{url}); await delay(600);
    assert(await evaluate(`document.querySelectorAll('#namesGrid :is(.name-item,[data-alumni-entry])').length===42 && document.querySelectorAll(':is(#sebaranLegend .sebaran-pill,[data-city])').length===15 && getComputedStyle(document.querySelector('.reveal-up')).opacity==='1' && getComputedStyle(document.querySelector('#loader')).visibility==='hidden' && document.querySelector('.faq__answer').getBoundingClientRect().height>0 && document.body.style.overflow===''`));
    assert(await evaluate(`[...document.querySelectorAll(':is(.timeline__item,[data-milestone])')].length===5 && [...document.querySelectorAll(':is(.timeline__item,[data-milestone])')].every(e=>getComputedStyle(e).opacity==='1') && document.querySelectorAll(':is(.journey-nav,[data-journey-nav]) a').length===5`));
    assert(await evaluate(`document.querySelector('#directoryTools').hidden && document.querySelectorAll(':is(.gallery__open,[data-memory-open])[href]').length===6 && !document.querySelector(':is(.memory-viewer,[data-memory-dialog])')`));
    for (const href of await evaluate(`[...document.querySelectorAll(':is(.gallery__open,[data-memory-open])')].map(a=>a.href)`)) {
      const response=await fetch(href);
      assert(response.ok && response.headers.get('content-type').startsWith('image/'),'No-JS original link: '+href);
      await response.arrayBuffer();
    }
    console.log('PASS JavaScript disabled: directory, photo links, story, timeline, FAQ, loader, scroll');
    await send('Emulation.setScriptExecutionDisabled',{value:false});
    const injected=await send('Page.addScriptToEvaluateOnNewDocument',{source:`delete window.IntersectionObserver; window.addEventListener('load',e=>e.stopImmediatePropagation(),true);`});
    await send('Page.navigate',{url}); await delay(4000);
    assert(await evaluate(`document.querySelector('#loader').classList.contains('is-hidden') && document.body.style.overflow==='' && document.querySelectorAll('#namesGrid :is(.name-item,[data-alumni-entry])').length===42`));
    await evaluate(`document.querySelector('.faq__question').click()`);
    assert(await evaluate(`!document.querySelector('.faq__answer').hidden`));
    assert(await evaluate("!!document.querySelector('[data-location-section]')"));assert.deepEqual(errors,[]);
    console.log('PASS missing IntersectionObserver and suppressed load: fallback, FAQ, scroll, location');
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
    assert(await evaluate(`getComputedStyle(document.querySelector('#timelineFill')).transitionDuration.split(',').every(t=>parseFloat(t)<0.01)`));
    await evaluate(`document.querySelector(':is(.gallery__open,[data-memory-open])').click()`); await delay(250);
    assert(await evaluate(`getComputedStyle(document.querySelector(':is(.memory-viewer,[data-memory-dialog])')).animationName==='none' && getComputedStyle(document.querySelector(':is(.memory-viewer__stage,[data-memory-stage]) img')).animationName==='none'`));
    await evaluate(`document.querySelector(':is(.memory-viewer__close,[data-memory-close])').click()`);
    console.log('PASS reduced motion: lightbox, timeline, reveal, counters, autoplay');
    assert.deepEqual(errors,[]); console.log('PASS no JavaScript exceptions');
  } finally { ws?.close(); chrome.kill(); if(production) await new Promise(r=>server.httpServer.close(r)); else await server.close(); }
})().catch(async e=>{console.error(e);process.exitCode=1;if(server){if(production) server.httpServer.close(); else await server.close();}});
