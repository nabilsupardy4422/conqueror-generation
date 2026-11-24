const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {ALUMNI_CITIES:cities}=require('../src/data/alumni.ts');
module.exports=async({url,send,evaluate,delay,errors,consoleErrors,html,root})=>{
  await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  const key=async(key,code=key,vk=0,modifiers=0)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,modifiers,text:key==='Enter'?'\r':''});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk,modifiers});await delay(300);};
  const shot=async(label,width,selector)=>{
    let clip;
    if(selector)clip=await evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1};})()');
    const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:!!clip,...(clip?{clip}:{})});fs.writeFileSync(path.join(root,'test-results/g4-'+label+'-'+width+'.png'),Buffer.from(r.data,'base64'));
  };
  const click=async(selector)=>{await evaluate('document.querySelector('+JSON.stringify(selector)+').click()');await delay(300);};
  const scroll=async(selector)=>{await evaluate('document.querySelector('+JSON.stringify(selector)+').scrollIntoView({behavior:"instant",block:"start"})');await delay(350);};
  const expectedPhotos=[...html.matchAll(/<figcaption id="memory-caption-\d"><span>([^<]+)<\/span><small>([^<]+)<\/small>/g)].map(m=>({title:m[1],year:m[2]}));
  assert.equal(expectedPhotos.length,6);
  for(const width of (process.env.G4_WIDTHS?process.env.G4_WIDTHS.split(",").map(Number):[320,390,768,1024,1440])){
    await send('Emulation.setDeviceMetricsOverride',{width,height:width<=390?844:1000,deviceScaleFactor:1,mobile:width<=390});
    await send('Emulation.setTouchEmulationEnabled',{enabled:width<=390});
    await send('Page.navigate',{url});await delay(2000);
    assert(await evaluate("['sebaran','gallery'].every(id=>document.getElementById(id).dataset.framework==='react')"));
    assert.equal(await evaluate("document.querySelectorAll('[data-city]').length"),15);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-city]')].map(e=>({name:e.dataset.city,count:Number(e.querySelector('small').textContent.split(' ')[0])}))"),Array.from(cities));
    assert(await evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth"));
    await scroll('#sebaran');await shot('constellation',width);
    for(const city of cities){await click('[data-city="'+city.name+'"]');assert(await evaluate("document.querySelectorAll('[data-city][aria-pressed=true]').length===1"));assert.equal(await evaluate("document.querySelector('[data-city-detail] h3').textContent"),city.name);assert.equal(await evaluate("document.querySelector('[data-city-connection][data-selected=true]').getAttribute('data-city-connection')"),city.name);}
    await evaluate("document.querySelector('[data-city=Medan]').focus()");await key('Enter','Enter',13);assert.equal(await evaluate("document.querySelector('[data-city-detail] h3').textContent"),'Medan');
    await shot('selected-city',width);
    await click('[data-city-reset]');assert.equal(await evaluate("document.querySelectorAll('[data-city][aria-pressed=true]').length"),0);
    if(width<=1000){await evaluate("(()=>{const s=document.querySelector('#citySelect');s.value='Padang';s.dispatchEvent(new Event('change',{bubbles:true}));})()");await delay(250);assert.equal(await evaluate("document.querySelector('[data-city-detail] h3').textContent"),'Padang');}
    if(width<=390){
      await evaluate("document.querySelector('[data-city=Medan]').scrollIntoView({behavior:'instant',block:'center'})");await delay(150);
      const point=await evaluate("(()=>{const r=document.querySelector('[data-city=Medan]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(250);
      assert.equal(await evaluate("document.querySelector('[data-city-detail] h3').textContent"),'Medan');
    }
    await scroll('#gallery');
    assert.equal(await evaluate("document.querySelectorAll('[data-photo-select]').length"),6);
    const featureHeight=await evaluate("document.querySelector('[data-featured-photo] a').getBoundingClientRect().height");
    for(let i=0;i<6;i++){
      await click('[data-photo-select="'+i+'"]');
      assert.equal(await evaluate("document.querySelector('[data-featured-photo] figcaption>span').textContent"),expectedPhotos[i].title);
    }
    // Photo proportions change; the exhibition frame and selector should stay stable.
    assert(Math.abs(await evaluate("document.querySelector('[data-featured-photo] a').getBoundingClientRect().height")-featureHeight)<1);
    assert(featureHeight>0);
    await evaluate("document.querySelector('[data-photo-select=\"3\"]').focus()");await key('Enter','Enter',13);
    assert.equal(await evaluate("document.querySelector('[data-featured-photo] figcaption>span').textContent"),expectedPhotos[3].title);
    await click('[data-photo-select="0"]');await scroll('[data-featured-photo]');
    await evaluate("document.querySelector('[data-featured-photo] a').focus()");const before=await evaluate('scrollY');await key('Enter','Enter',13);
    assert(await evaluate("document.querySelectorAll('dialog[open]').length===1 && !!document.activeElement.closest('[data-memory-dialog]')"));
    await delay(300);await shot('lightbox',width);
    await key('Tab','Tab',9,8);assert(await evaluate("document.activeElement.hasAttribute('data-memory-next')"));
    await key('Tab','Tab',9);assert(await evaluate("document.activeElement.hasAttribute('data-memory-close')"));
    await key('ArrowRight','ArrowRight',39);assert.equal(await evaluate("document.querySelector('[data-memory-position]').textContent"),'2 dari 6');
    await key('ArrowLeft','ArrowLeft',37);assert.equal(await evaluate("document.querySelector('[data-memory-position]').textContent"),'1 dari 6');
    if(width<=390){
      const p=await evaluate("(()=>{const r=document.querySelector('[data-memory-stage]').getBoundingClientRect();return {x:r.x+r.width*.75,y:r.y+r.height*.5}})()");
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p.x-100,y:p.y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(300);
      assert.equal(await evaluate("document.querySelector('[data-memory-position]').textContent"),'2 dari 6');
    }
    assert(await evaluate("[...document.querySelectorAll('[data-memory-dialog] img')].every(i=>i.naturalWidth>0 && getComputedStyle(i).objectFit==='contain')"));
    await key('Escape','Escape',27);assert(await evaluate("!document.querySelector('[data-memory-dialog]') && document.activeElement===document.querySelector('[data-featured-photo] a') && document.body.style.overflow===''") );assert(Math.abs(await evaluate('scrollY')-before)<2);
    for(const selector of ['[data-archive-photo][data-composition="1"]','[data-archive-photo][data-composition="4"]'])await scroll(selector);
    assert(await evaluate("[...document.querySelectorAll('#gallery img')].every(i=>i.complete&&i.naturalWidth>0&&getComputedStyle(i).objectFit==='contain'&&(i.closest('[data-featured-photo]')||Math.abs(i.getBoundingClientRect().width/i.getBoundingClientRect().height-Number(i.getAttribute('width'))/Number(i.getAttribute('height')))<.02))"));
    assert(await evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth"));
    await scroll('#sebaran'); await click('[data-city-reset]'); await shot('constellation',width,'#sebaran');
    await click('[data-city=Medan]'); await shot('selected-city',width,'#sebaran');
    await scroll('#gallery'); await shot('gallery',width,'#gallery');
    console.log('PASS G4 '+width+': 15 cities/42 alumni, selection/reset/keyboard, six captions, featured, modal focus/keys/touch, photo ratios, overflow');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);
  const broken=await evaluate("document.querySelector('[data-memory-open=\"1\"]').href");
  await send('Network.setCacheDisabled',{cacheDisabled:true});await send('Network.setBlockedURLs',{urls:[broken,'*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*']});
  await click('[data-memory-open="1"]');await delay(400);assert(await evaluate("document.querySelector('[data-memory-stage] [data-image-status=error]')!==null"));
  await click('[data-memory-next]');assert(await evaluate("document.querySelector('[data-memory-stage] img')?.naturalWidth>0"));
  await click('[data-memory-next]');await click('[data-memory-prev]');assert(await evaluate("document.querySelector('[data-memory-stage] img').src===document.querySelector('[data-memory-source]').href"));
  await key('Escape','Escape',27);
  await send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*']});await send('Network.setCacheDisabled',{cacheDisabled:false});
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await send('Page.navigate',{url});await delay(1800);
  await click('[data-city=Medan]');assert(await evaluate("getComputedStyle(document.querySelector('[data-city-detail]>div')).transform==='none'"));
  await click('[data-memory-open="0"]');await key('Escape','Escape',27);assert(await evaluate("document.body.style.overflow==='' && !document.querySelector('dialog[open]')"));
  await send('Network.setBlockedURLs',{urls:['*memories-*.js','*/src/app/memories.tsx*','*fonts.googleapis.com*','*fonts.gstatic.com*','*google.com/maps*']});await send('Page.navigate',{url});await delay(1800);
  assert(await evaluate("!document.querySelector('#gallery').dataset.framework && document.querySelectorAll('.gallery__open').length===6 && document.querySelectorAll('#sebaranNodes .sebaran-node__city').length===15"));
  await click('.gallery__open');assert(await evaluate("document.querySelector('.memory-viewer').open"));await key('Escape','Escape',27);
  console.log('PASS original failure/recovery, rapid image navigation, reduced motion and failed memories chunk fallback');
};






