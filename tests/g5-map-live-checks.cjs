const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
// Optional online visual check: iframe load alone does not prove Google's content.
// Inspect the resulting screenshots for the named pin and address.
module.exports=async({url,send,evaluate,delay,root})=>{
 await send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*']});
 for(const width of [1440,390]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===390});
  await send('Page.navigate',{url});await delay(2000);for(let i=0;i<60;i++){if(await evaluate("!!document.querySelector('[data-location-section]')"))break;await delay(200);}
  await evaluate("document.querySelector('[data-location-section]').scrollIntoView({behavior:'instant'});document.querySelector('[data-map-load]').click()");await delay(7000);
  assert.equal(await evaluate("document.querySelector('[data-map-state]').dataset.mapState"),'frame');
  await evaluate("document.querySelector('[data-map-state]').scrollIntoView({behavior:'instant',block:'center'})");await delay(500);
  const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,'test-results/g5-map-live-'+width+'.png'),Buffer.from(shot.data,'base64'));
  console.log('Captured live map '+width+'; inspect named pin visually.');
 }
};
