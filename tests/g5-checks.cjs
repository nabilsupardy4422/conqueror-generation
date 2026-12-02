const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
module.exports=async({url,send,evaluate,delay,errors,consoleErrors,html,root})=>{
 await send('Emulation.setFocusEmulationEnabled',{enabled:true});
 const key=async(key,code=key,vk=0)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,text:key==='Enter'?'\r':''});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk});await delay(350);};
 const shot=async(label,width,selector)=>{await evaluate('document.querySelector('+JSON.stringify(selector)+').scrollIntoView({behavior:"instant"})');await delay(350);const clip=await evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()');const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip});fs.writeFileSync(path.join(root,'test-results/g5-'+label+'-'+width+'.png'),Buffer.from(r.data,'base64'));};
 for(const width of [320,390,768,1024,1440]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<=390});await send('Emulation.setTouchEmulationEnabled',{enabled:width<=390});await send('Page.navigate',{url});await delay(2000);
  assert(await evaluate("['faq','contact'].every(id=>document.getElementById(id).dataset.framework==='react') && document.querySelector('footer').dataset.framework==='react'"));
  assert(await evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'));
  const originals=await evaluate('(()=>{const d=new DOMParser().parseFromString('+JSON.stringify(html)+',"text/html");return [...d.querySelectorAll(".faq__answer")].map(e=>e.textContent)})()');
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.faq__answer')].map(e=>e.textContent)"),originals);
  await evaluate("document.querySelector('.faq__question').focus()");await key('Enter','Enter',13);
  for(let frame=0;frame<30;frame++){if(await evaluate("document.querySelector('.faq__answer').style.height==='auto' && getComputedStyle(document.querySelector('.faq__answer')).opacity==='1'"))break;await delay(100);}
  assert(await evaluate("document.querySelector('.faq__question').getAttribute('aria-expanded')==='true' && document.querySelector('.faq__answer').getAttribute('aria-hidden')==='false' && document.querySelector('.faq__answer').getBoundingClientRect().height>50"));
  await key('ArrowDown','ArrowDown',40);assert.equal(await evaluate('document.activeElement.id'),'faq-question-2');await key('Enter','Enter',13);
  assert(await evaluate("document.querySelector('#faq-answer-1').getAttribute('aria-hidden')==='true' && document.querySelector('#faq-answer-2').getAttribute('aria-hidden')==='false'"));
  await key('End','End',35);assert.equal(await evaluate('document.activeElement.id'),'faq-question-4');await key('Home','Home',36);
  await evaluate('document.activeElement.blur()');await shot('faq',width,'#faq');
  await evaluate("document.querySelector('#contact summary').focus()");await key('Enter','Enter',13);
  assert(await evaluate("document.querySelector('#contact details').open && document.documentElement.scrollWidth<=document.documentElement.clientWidth"));await key('Enter','Enter',13);
  assert(await evaluate("document.querySelectorAll('#contact a[href^=\"mailto:\"],footer a[href^=\"mailto:\"]').length===0"));
  assert(await evaluate("document.querySelector('#contact').textContent.includes('conquerorgeneration@gmail.com') && document.querySelector('#contact').textContent.includes('conquerorgeneration@arh2lumut.id')"));
  const links=await evaluate("[...document.querySelectorAll('#contact a[href*=instagram],footer a[href*=instagram]')].map(a=>a.href)");assert.equal(links.length,2);assert(links.every(href=>href.includes('www.instagram.com/graduation05.rh2')));
  assert(await evaluate("!document.querySelector('#contact iframe')"));
  await shot('contact',width,'#contact');await shot('footer',width,'footer');
  await evaluate("document.querySelector('[data-map-load]').focus()");await key('Enter','Enter',13);await delay(300);
  assert(await evaluate("document.querySelector('#contact iframe')?.src.includes('0xd6f6ae81efda19bb')"));
  // Cross-origin iframe load is not proof of map success; the explicit fallback remains reachable.
  await evaluate("document.querySelector('[data-map-problem]').click()");await delay(100);
  assert(await evaluate("document.querySelector('[data-map-state]').dataset.mapState==='unavailable' && !document.querySelector('#contact iframe')"));
  await shot('map-fallback',width,'[data-location-section]');
  assert(await evaluate("document.querySelector('[data-directions]').href.includes('/maps/dir/?api=1&destination=') && document.querySelector('[data-directions]').textContent.includes('Petunjuk arah')"));
  assert(await evaluate("document.querySelector('#year').textContent===String(new Date().getFullYear()) && document.querySelectorAll('footer [lang=ar]').length===1"));
  assert(await evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth'));
  assert(await evaluate("[...document.querySelectorAll('footer a[href^=\"#\"]')].every(a=>document.getElementById(a.hash.slice(1)))"));
  console.log('PASS G5 '+width+': content, FAQ single-open/keys/ARIA, contacts, map loading/fallback, footer, no overflow');
 }
 assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);
 const suppress=await send('Page.addScriptToEvaluateOnNewDocument',{source:"const listen=HTMLIFrameElement.prototype.addEventListener;HTMLIFrameElement.prototype.addEventListener=function(type,...args){if(type!=='load')return listen.call(this,type,...args)}"});
 await send('Page.navigate',{url});await delay(1800);await evaluate("document.querySelector('[data-map-load]').click()");
 assert.equal(await evaluate("document.querySelector('[data-map-state]').dataset.mapState"),'loading');await delay(10500);
 assert.equal(await evaluate("document.querySelector('[data-map-state]').dataset.mapState"),'unavailable');
 await evaluate("document.querySelector('[data-map-load]').click()");assert.equal(await evaluate("document.querySelector('[data-map-state]').dataset.mapState"),'loading');
 await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:suppress.identifier});console.log('PASS map timeout and retry');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await send('Page.navigate',{url});await delay(1800);
 await evaluate("document.querySelector('.faq__question').click()");await delay(100);assert(await evaluate("!document.querySelector('.faq__answer').hidden"));await evaluate("document.querySelector('.faq__question').click()");await delay(100);assert(await evaluate("document.querySelector('.faq__answer').getAttribute('aria-hidden')==='true' && document.querySelector('.faq__answer').getBoundingClientRect().height<1"));
 await send('Network.setBlockedURLs',{urls:['*closing-*.js','*mount-*.js','*/src/app/closing.tsx*','*/src/app/mount.tsx*','*google.com/maps*']});await send('Page.navigate',{url});await delay(1800);
 assert(await evaluate("!document.querySelector('#contact').dataset.framework && !document.querySelector('#faq').dataset.framework"));await evaluate("document.querySelector('.faq__question').click()");assert(await evaluate("!document.querySelector('.faq__answer').hidden"));
 console.log('PASS reduced motion, failed closing/FAQ chunks and vanilla fallback');
};
