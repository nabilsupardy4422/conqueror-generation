const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
module.exports=async({url,send,evaluate,delay,errors,consoleErrors,root})=>{
 await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__g6={cls:0,lcp:0,events:[]};new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__g6.cls+=e.value})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>__g6.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().filter(e=>e.interactionId).forEach(e=>__g6.events.push(e.duration))).observe({type:'event',durationThreshold:16,buffered:true});`});
 await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Network.setCacheDisabled',{cacheDisabled:true});
 const measurements=[];
 for(const width of [320,390,768,1024,1440]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<=390});
  await send('Page.navigate',{url});await delay(4500);
  assert(await evaluate("document.querySelector('#contact').dataset.framework==='react'"));
  measurements.push(await evaluate(`({width:innerWidth,lcpMs:Math.round(__g6.lcp),initialCLS:__g6.cls,bytes:performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin)).reduce((n,r)=>n+r.encodedBodySize,0)})`));
  assert(await evaluate("document.querySelectorAll('h1').length===1 && [...document.images].every(i=>i.hasAttribute('alt')) && !document.querySelector('a[href^=\"mailto:\"]')"));
  assert(await evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].every(a=>a.hash.length<2||document.getElementById(a.hash.slice(1)))"));
  const sections=await evaluate("[...document.querySelectorAll('main section[id]')].map(e=>e.id)");
  for(const id of sections){
   await evaluate(`document.getElementById(${JSON.stringify(id)}).scrollIntoView({behavior:'instant'})`);await delay(220);
   assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),'Overflow '+id+' '+width);
   if(width===390||width===1440){const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,`test-results/g6-${id}-${width}.png`),Buffer.from(r.data,'base64'));}
  }
  await evaluate("document.querySelector('.faq__question').focus()");
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await delay(1000);
  assert(await evaluate("document.querySelector('.faq__answer').getBoundingClientRect().height>50"));
  assert(await evaluate("getComputedStyle(document.querySelector('#backToTop')).position!== 'fixed' || innerWidth>1200"));
  const images=await evaluate('document.images.length');for(let i=0;i<images;i++){await evaluate(`document.images[${i}].scrollIntoView({behavior:'instant'})`);await delay(60);}
  await evaluate("document.querySelector('footer').scrollIntoView({behavior:'instant'})");await delay(400);
  assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  await evaluate("document.querySelector('#backToTop').click()");for(let frame=0;frame<50;frame++){if(await evaluate('scrollY<2'))break;await delay(100);}assert(await evaluate("document.activeElement.id==='hero' && scrollY<2"),JSON.stringify(await evaluate('({focus:document.activeElement.id,y:scrollY})')));
  measurements.at(-1).scriptedInteractionDurations=await evaluate('__g6.events');
  console.log('PASS G6 '+width+': all sections, anchors, image alt, email inactive, FAQ, back-to-top, overflow');
 }
 await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.navigate',{url});await delay(500);assert(await evaluate("!document.querySelector('a[href^=\"mailto:\"]') && document.querySelectorAll('[data-unverified-mailto]').length===2"));
 fs.writeFileSync(path.join(root,'test-results/g6-measurements.json'),JSON.stringify({environment:'Chrome headless localhost production, DPR 1, cache disabled, no CPU/network throttling; Google blocked; one run per width. Lab LCP/initial CLS only; scripted event durations are not field INP.',measurements},null,2));
 assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);console.log('PASS no-JS email safety and no runtime/console errors');
};
