import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
const manifest=[];
for (const [name,width] of [['logo-crest',560],['logo-crest-full',620]]) {
 const source=`assets/${name}.png`, output=`assets/optimized/${name}-${width}.webp`;
 const info=await sharp(source).resize({width,withoutEnlargement:true}).webp({lossless:true}).toFile(output);
 manifest.push({source,output,width:info.width,height:info.height,bytes:info.size});
}
await sharp('assets/logo-crest.png').resize({width:96}).png().toFile('assets/optimized/favicon-96.png');
await writeFile('assets/optimized/logos-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(manifest);
