const fs=require('node:fs');const path=require('node:path');const sharp=require('sharp');
module.exports=async({url,send,evaluate,delay,root})=>{
 for(const width of [390,1440]){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===390});await send('Page.navigate',{url});await delay(3000);
  const count=await evaluate('document.images.length');for(let i=0;i<count;i++){await evaluate(`document.images[${i}].scrollIntoView({behavior:'instant'})`);await delay(100);}
  const pageHeight=await evaluate('document.documentElement.scrollHeight');for(let y=0;y<pageHeight;y+=700){await evaluate(`scrollTo({top:${y},behavior:'instant'})`);await delay(100);}
  await delay(500);
  await evaluate("document.querySelector('.faq__question').click();document.querySelector('#voicePause').click();document.activeElement.blur();scrollTo({top:0,behavior:'instant'})");await delay(1000);
  const metrics=await send('Page.getLayoutMetrics');const w=Math.floor(metrics.cssContentSize.width),height=Math.ceil(metrics.cssContentSize.height);const tiles=[];
  // Keep individual Chrome captures below the GPU texture-height limit.
  for(let y=0;y<height;y+=4000){const h=Math.min(4000,height-y);const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y,width:w,height:h,scale:1}});tiles.push({input:Buffer.from(r.data,'base64'),left:0,top:y});}
  await sharp({create:{width:w,height,channels:3,background:'#091426'}}).composite(tiles).png().toFile(path.join(root,`test-results/g6-full-${width}.png`));
  console.log('Captured full document in native Chrome strips '+width+' x '+height);
 }
};
