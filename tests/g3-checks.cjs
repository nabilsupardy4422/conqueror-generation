const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {ALUMNI_NAMES:names}=require('../src/data/alumni.ts');
module.exports=async({url,send,evaluate,delay,errors,consoleErrors,html,root})=>{
  await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  const key=async(key,code=key,vk=0)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,text:key==='Enter'?'\r':''});await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk});await delay(80);};
  const setSearch=async(value)=>{await evaluate("(()=>{const e=document.querySelector('#alumniSearch');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,"+JSON.stringify(value)+");e.dispatchEvent(new Event('input',{bubbles:true}));})()");await delay(250);};
  const shot=async(label,width)=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,'test-results/g3-'+label+'-'+width+'.png'),Buffer.from(r.data,'base64'));};
  for(const width of [320,390,768,1024,1440]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:width<=390?844:900,deviceScaleFactor:1,mobile:width<=390});
    await send('Emulation.setTouchEmulationEnabled',{enabled:width<=390});
    await send('Page.navigate',{url});await delay(2200);
    assert(await evaluate("['timeline','names'].every(id=>document.getElementById(id).dataset.framework==='react')"));
    assert(await evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth"));
    const expected=await evaluate("(()=>{const d=new DOMParser().parseFromString("+JSON.stringify(html)+",'text/html');return [...d.querySelectorAll('.timeline__item')].map(e=>({id:e.id,title:e.querySelector('h3').textContent,body:e.querySelector('p').textContent,photos:[...e.querySelectorAll('img')].map(i=>i.alt)}));})()");
    const actual=await evaluate("[...document.querySelectorAll('[data-milestone]')].map(e=>({id:e.id,title:e.querySelector('h3').textContent,body:e.querySelector('p').textContent,photos:[...e.querySelectorAll('img')].map(i=>i.alt)}))");
    assert.deepEqual(actual,expected);
    await evaluate("document.querySelector('#timeline').scrollIntoView({behavior:'instant'})");await delay(500);await shot('timeline',width);
    let previous=-1;
    for(const item of expected){
      await evaluate("document.getElementById("+JSON.stringify(item.id)+").scrollIntoView({behavior:'instant'})");await delay(350);
      assert.equal(await evaluate("document.querySelector('[data-journey-nav] a[aria-current]').hash"),'#'+item.id);
      const progress=await evaluate("new DOMMatrixReadOnly(getComputedStyle(document.querySelector('#timelineFill')).transform).d");assert(progress>=previous);previous=progress;
      assert(await evaluate("document.querySelectorAll('[data-milestone][data-active=true]').length===1"));
    }
    assert(await evaluate("[...document.querySelectorAll('[data-journey-photo] img')].every(i=>i.complete && i.naturalWidth>0 && getComputedStyle(i).objectFit==='contain')"));
    await shot('graduation',width);
    await evaluate("document.querySelector('[data-journey-nav] a[href=\"#journey-2019\"]').focus()");await key('Enter','Enter',13);await delay(1200);
    assert(await evaluate("document.activeElement.id==='journey-2019' && document.querySelector('[data-journey-nav] a[aria-current]').hash==='#journey-2019'"));
    await evaluate("document.querySelector('#names').scrollIntoView({behavior:'instant'})");await delay(500);await shot('directory',width);
    assert.deepEqual(await evaluate("[...document.querySelectorAll('[data-alumni-name]')].map(e=>e.textContent)"),Array.from(names));
    assert.equal(new Set(await evaluate("[...document.querySelectorAll('[data-alumni-name]')].map(e=>e.textContent)")).size,42);
    await evaluate("document.querySelector('#alumniSearch').focus()");await setSearch('  pAnGgAbEaN  ');
    assert.equal(await evaluate("document.querySelectorAll('[data-alumni-entry]').length"),3);
    assert(await evaluate("document.querySelector('#alumniStatus').textContent==='3 dari 42 alumni' && document.activeElement.id==='alumniSearch'"));
    await shot('search',width);
    await key('ArrowDown','ArrowDown',40);assert(await evaluate("document.activeElement.hasAttribute('data-alumni-entry')"));
    await key('End','End',35);assert(await evaluate("document.activeElement===document.querySelector('[data-alumni-entry]:last-child')"));
    await key('Home','Home',36);assert(await evaluate("document.activeElement===document.querySelector('[data-alumni-entry]')"));
    await setSearch('zzzz');assert(await evaluate("!document.querySelector('#alumniEmpty').hidden && document.querySelectorAll('[data-alumni-entry]').length===0"));
    await evaluate("document.querySelector('#alumniReset').focus()");await key('Enter','Enter',13);
    assert(await evaluate("document.activeElement.id==='alumniSearch' && document.querySelectorAll('[data-alumni-entry]').length===42"));
    if(width<=390){
      await setSearch('Wildan');
      await evaluate("document.querySelector('#alumniReset').scrollIntoView({behavior:'instant',block:'center'})");await delay(100);
      const point=await evaluate("(()=>{const r=document.querySelector('#alumniReset').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(200);
      assert.equal(await evaluate("document.querySelectorAll('[data-alumni-entry]').length"),42);
    }
    assert(await evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth"));
    console.log('PASS G3 '+width+': five milestones/source photos, progress, anchor keyboard, 42 names, search/reset/empty, roving focus, overflow');
  }
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await send('Page.navigate',{url});await delay(1600);await setSearch('sri');
  assert(await evaluate("[...document.querySelectorAll('[data-alumni-entry]')].every(e=>getComputedStyle(e).transform==='none')"));
  assert.deepEqual(consoleErrors,[]);assert.deepEqual(errors,[]);
  await send('Network.setBlockedURLs',{urls:['*yearbook-*.js','*/src/app/yearbook.tsx*','*fonts.googleapis.com*','*fonts.gstatic.com*']});
  await send('Page.navigate',{url});await delay(1800);
  assert(await evaluate("!document.querySelector('#names').dataset.framework && document.querySelectorAll('#namesGrid .name-item').length===42"));
  await setSearch('Wildan');assert.equal(await evaluate("document.querySelectorAll('#namesGrid .name-item:not([hidden])').length"),1);
  console.log('PASS reduced motion and failed yearbook chunk fallback; no normal console errors');
};


