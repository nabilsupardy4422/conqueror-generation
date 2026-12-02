const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
module.exports = async ({url,send,evaluate,delay,errors,consoleErrors,html,root}) => {
  await send('Emulation.setFocusEmulationEnabled',{enabled:true});
  const measurements=[];
  const scroll=async(delta,steps=8,ms=40)=>{for(let i=0;i<steps;i++){await evaluate('scrollBy({top:'+delta+',behavior:"instant"})');await delay(ms);}};
  const hidden=()=>evaluate("document.querySelector('[data-scroll-nav]').dataset.hidden==='true'");
  const shot=async(name,width)=>{const image=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,'test-results/g21-'+name+'-'+width+'.png'),Buffer.from(image.data,'base64'));};
  for(const width of [320,390,768,1024,1440]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:width<=390?844:900,deviceScaleFactor:1,mobile:width<=390});
    await send('Emulation.setTouchEmulationEnabled',{enabled:width<=390});
    await send('Page.navigate',{url});await delay(1900);await evaluate('document.fonts.ready');
    assert(await evaluate("document.querySelector('#hamasah').dataset.framework==='react'"));
    const geometry=await evaluate("(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width}};return {viewport:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,rootOverflow:getComputedStyle(document.documentElement).overflowX,hero:rect('#hero'),scene:rect('#hero > div > div'),hamasah:rect('#hamasah'),about:rect('#about'),stats:rect('[aria-label=\"Identitas angkatan\"]'),cta:rect('#hero a[href=\"#about\"]')}})()");
    measurements.push(geometry);
    assert(geometry.scroll<=geometry.client,JSON.stringify(geometry));assert.equal(geometry.rootOverflow,'visible');
    assert(Math.abs(geometry.scene.width-geometry.client)<1);
    assert(geometry.stats.bottom<geometry.hamasah.top && geometry.cta.bottom<geometry.hamasah.top,'Overlap only covers background');
    assert(await evaluate("[...document.querySelectorAll('#hamasah p')].every(p=>p.getBoundingClientRect().bottom<document.querySelector('#about').getBoundingClientRect().top)"),'About must not overlap Hamasah text');
    await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:width/2,y:400,deltaX:0,deltaY:400});await delay(450);
    assert(await evaluate('scrollY>100'),'Mouse wheel scroll');
    await evaluate("scrollTo({top:0,behavior:'instant'})");await delay(300);
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'PageDown',code:'PageDown',windowsVirtualKeyCode:34});
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'PageDown',code:'PageDown',windowsVirtualKeyCode:34});await delay(450);
    assert(await evaluate('scrollY>100'),'Keyboard PageDown scroll');
    await evaluate("scrollTo({top:0,behavior:'instant'})");await delay(300);
    if(width<=390){
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:width/2,y:600}]});
      for(let y=570;y>=360;y-=30){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:width/2,y}]});await delay(25);}
      await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(500);
      assert(await evaluate('scrollY>50'),'Touch swipe scroll');
      await evaluate("scrollTo({top:0,behavior:'instant'})");await delay(500);
    }
    assert(!(await hidden()));await scroll(1,8,130);assert(!(await hidden()));
    await scroll(70);await delay(700);assert(await hidden(),'Downward scroll hides navbar '+width);
    assert(await evaluate("document.querySelector('[data-scroll-nav]').getBoundingClientRect().bottom<=0"));
    await delay(500);assert(await hidden(),'Idle stable');
    await evaluate("document.querySelector('[data-g2-brand]').focus()");await delay(300);assert(!(await hidden()),'Focus reveals hidden navbar without scrolling');
    await evaluate('document.activeElement.blur()');await delay(1500);await scroll(70,4);await delay(500);assert(await hidden());
    await scroll(-1,8,130);assert(await hidden(),'Slow reverse dead zone');
    await scroll(-50,4);await delay(700);assert(!(await hidden()),'Upward scroll reveals navbar');
    await evaluate("document.querySelector('[data-g2-brand]').focus()");await scroll(80);assert(!(await hidden()),'Keyboard pins navbar');
    await evaluate('document.activeElement.blur()');await delay(1500);
    if(width<=768){
      await evaluate("document.querySelector('#navBurger').click()");await delay(250);await scroll(70,4);assert(!(await hidden()),'Menu pins navbar');
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
      assert(await evaluate("document.activeElement.id==='navBurger' && document.body.style.overflow===''") );
    }
    await evaluate("document.querySelector('[data-nav][href=\"#about\"]').click()");await delay(1400);
    assert(await evaluate("document.activeElement.id==='about' && document.querySelector('#about h2').getBoundingClientRect().top>=document.querySelector('[data-scroll-nav]').getBoundingClientRect().bottom"),'Anchor heading clearance');
    await shot('about',width);
    await evaluate("document.activeElement.blur();document.querySelector('#hamasah').scrollIntoView({behavior:'instant',block:'center'})");await delay(800);
    assert(await evaluate("(()=>{const source=new DOMParser().parseFromString("+JSON.stringify(html)+",'text/html');return document.querySelector('[data-hamasah-arabic]').textContent===source.querySelector('.hamasah__arabic').textContent})()"),'Exact Arabic including harakat');
    assert(await evaluate("(()=>{const source=new DOMParser().parseFromString("+JSON.stringify(html)+",'text/html');const text=document.querySelector('#hamasah').textContent;return ['.hamasah__translation','.hamasah__source'].every(s=>text.includes(source.querySelector(s).textContent.trim()))})()"),'Original translation/reference');
    assert(await evaluate("document.fonts.check('40px \"Conqueror Amiri\"') && getComputedStyle(document.querySelector('[data-hamasah-arabic]')).userSelect==='text'"));
    assert(await evaluate("(()=>{const e=document.querySelector('[data-hamasah-arabic]');const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return e.lang==='ar' && e.dir==='rtl' && b.left>=0 && b.right<=document.documentElement.clientWidth})()"),'Arabic within viewport');
    await shot('hamasah',width);await evaluate("scrollTo({top:0,behavior:'instant'})");await delay(700);await shot('hero',width);
    console.log('PASS G2.1 '+width+': width, safe overlap, velocity/dead zone, keyboard/menu, anchor, Arabic/font');
  }
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await send('Page.navigate',{url});await delay(1500);await scroll(100,10);await delay(400);
  assert(!(await hidden()));
  assert(await evaluate("getComputedStyle(document.querySelector('#hamasah')).marginTop==='0px' && getComputedStyle(document.querySelector('#about')).marginTop==='0px'"));
  assert(await evaluate("getComputedStyle(document.querySelector('[data-hamasah-arabic]')).transform==='none'"));
  fs.writeFileSync(path.join(root,'test-results/g21-width-after.json'),JSON.stringify(measurements,null,2));
  assert.deepEqual(errors,[]);assert.deepEqual(consoleErrors,[]);
  console.log('PASS reduced motion, static overlap fallback and no console errors/exceptions');
};
