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
    const capturePrefix=process.argv.includes('--g22')?'g22':'g21';
    const measurements=[];
    for(const width of [390,1440,1920]){
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});
      await send('Page.navigate',{url}); await delay(1800);
      measurements.push(await evaluate(`(()=>{const items=['html','body','main','#hero','#hero > div','#hero > div > div','#hamasah','#about'];return {viewport:innerWidth,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,items:items.map(selector=>{const el=document.querySelector(selector),r=el.getBoundingClientRect(),s=getComputedStyle(el);return {selector,x:r.x,right:r.right,width:r.width,padding:s.padding,maxWidth:s.maxWidth,overflow:s.overflowX}})}})()`));
    }
    for(const width of [390,1440]){
      await send('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:900,deviceScaleFactor:1,mobile:width===390});
      await send('Page.navigate',{url});await delay(1600);await evaluate('document.fonts.ready');
      for(const section of ['hero','hamasah','about']){
        if(section==='hero')await evaluate("scrollTo({top:0,behavior:'instant'})");
        else if(section==='about')await evaluate("document.querySelector('[data-nav][href=\"#about\"]').click()");
        else await evaluate("document.querySelector('#hamasah').scrollIntoView({behavior:'instant',block:'center'})");
        await delay(1200);
        const shot=await send('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(path.join(root,'test-results/'+capturePrefix+'-'+section+'-'+width+'.png'),Buffer.from(shot.data,'base64'));
      }
    }
    fs.writeFileSync(path.join(root,'test-results/g21-width-diagnostic-current.json'),JSON.stringify(measurements,null,2));
    console.log(JSON.stringify(measurements));
  } finally { ws?.close(); chrome.kill(); if(production) await new Promise(r=>server.httpServer.close(r)); else await server.close(); }
})().catch(async e=>{console.error(e);process.exitCode=1;if(server){if(production) server.httpServer.close(); else await server.close();}});



