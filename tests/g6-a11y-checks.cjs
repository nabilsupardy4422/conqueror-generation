const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
module.exports=async({url,send,evaluate,delay,root})=>{
 await send('Page.navigate',{url});await delay(3500);
 assert(await evaluate("[...document.querySelectorAll('button')].every(b=>b.textContent.trim()||b.getAttribute('aria-label')||b.getAttribute('aria-labelledby'))"),'Every button has a name');
 assert(await evaluate("[...document.querySelectorAll('[aria-controls]')].every(b=>document.getElementById(b.getAttribute('aria-controls')))"),'ARIA controls exist');
 assert(await evaluate("(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return new Set(ids).size===ids.length})()"),'Unique IDs');
 const contrast=await evaluate(`(()=>{
 const rgb=s=>(s.match(/[\\d.]+/g)||[]).map(Number);const linear=n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4;const lum=c=>c.slice(0,3).map(x=>linear(x/255)).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
 return ['#faq .faq__question','#faq .faq__answer','#contact [data-directions]','footer nav a','#voices h2','#voicePause'].map(selector=>{const el=document.querySelector(selector);const parents=[];for(let p=el;p;p=p.parentElement)parents.unshift(p);let bg=[255,255,255];parents.forEach(p=>{const c=rgb(getComputedStyle(p).backgroundColor),a=c[3]??1;if(c.length>=3)bg=bg.map((v,i)=>c[i]*a+v*(1-a))});const fg=rgb(getComputedStyle(el).color);const a=lum(fg),b=lum(bg);return{selector,ratio:+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2),foreground:fg,background:bg};});})()`);
 assert(contrast.every(c=>c.ratio>=4.5),JSON.stringify(contrast));
 fs.writeFileSync(path.join(root,'test-results/g6-accessibility.json'),JSON.stringify({method:'Computed solid color samples with ancestor alpha composition; excludes gradient/photo/iframe contrast, not a full WCAG audit.',contrast},null,2));console.log('PASS accessible button names, ARIA targets, unique IDs and six text contrast samples',contrast.map(c=>c.ratio));
};
