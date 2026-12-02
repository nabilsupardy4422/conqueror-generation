import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { ALUMNI_NAMES, ALUMNI_CITIES } from '../src/data/alumni.ts';

const checkpoint = '7ff4068';
const original = file => execFileSync('git', ['show', `${checkpoint}:${file}`], { maxBuffer: 10 * 1024 * 1024 });
const normalize = value => value.toString().replaceAll('\r\n', '\n').trim();
const oldScript = original('script.js').toString();
const oldData = vm.runInNewContext(oldScript.split("document.addEventListener('DOMContentLoaded'")[0] + ';({names:ALUMNI_NAMES,cities:ALUMNI_CITIES})');
assert.deepEqual(JSON.parse(JSON.stringify({ names: ALUMNI_NAMES, cities: ALUMNI_CITIES })), JSON.parse(JSON.stringify(oldData)));
assert.equal(ALUMNI_NAMES.length, 42);
assert.equal(ALUMNI_CITIES.length, 15);
assert.equal(ALUMNI_CITIES.reduce((sum, city) => sum + city.count, 0), 42);
const html = readFileSync('index.html', 'utf8');
assert.deepEqual([...html.matchAll(/class="name-item__name">([^<]+)</g)].map(m => m[1]), ALUMNI_NAMES);
assert.deepEqual([...html.matchAll(/class="sebaran-pill"><strong>([^<]+)<\/strong><span>(\d+)<\/span>/g)].map(m => ({name:m[1], count:Number(m[2])})), ALUMNI_CITIES);
const expectedHtml = original('index.html').toString().replace('<script src="script.js"></script>', '<script type="module" src="/src/main.ts"></script>').replaceAll('script.js', 'src/main.ts');
const stage3d = execFileSync('git', ['show', '1733638:index.html']).toString();
const section = (text, id) => text.match(new RegExp('<section[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</section>'))[0];
const textContent = text => normalize(text.replace(/<(small|button)\b[^>]*data-stage3e-ui[^>]*>[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' '));
const ids = [...stage3d.matchAll(/<section[^>]*id="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual([...html.matchAll(/<section[^>]*id="([^"]+)"/g)].map(m=>m[1]),ids);
for (const id of ids) assert.equal(textContent(section(html,id)),textContent(section(stage3d,id)),id+' content preserved');
const footer = text => text.match(/<footer\b[\s\S]*?<\/footer>/)[0];
assert.equal(textContent(footer(html)),textContent(footer(stage3d)),'Footer original text preserved');
const contactLinks = text => [...text.matchAll(/href="((?:mailto:|https:\/\/www.instagram|https:\/\/www.google.com\/maps)[^"]*)"/g)].map(m=>m[1]);
assert.deepEqual(contactLinks(html.replaceAll('data-unverified-mailto=', 'href=')),contactLinks(stage3d),'Original contact destinations preserved');
const photos = text => [...section(text,'gallery').matchAll(/<img[^>]*src="([^"]+)"[^>]*alt="([^"]+)"/g)].map(m=>[m[1],m[2]]).sort();
assert.deepEqual(photos(html),photos(stage3d),'Six originals and alt text preserved');
const subtitle = text => text.match(/<p class="hero__subtitle[^"]*"[^>]*>([\s\S]*?)<\/p>/)[1].trim();
assert.equal(normalize(subtitle(html)), normalize(subtitle(expectedHtml)), 'Hero narrative unchanged');
const oldCss = normalize(original('style.css'));
const galleryStart = oldCss.indexOf('/* ---------------------------------- */\n/* 12. GALLERY');
const galleryEnd = oldCss.indexOf('/* ---------------------------------- */\n/* 13. MEMORIES', galleryStart);
assert.equal(normalize(readFileSync('src/styles/gallery.css')), oldCss.slice(galleryStart,galleryEnd).trim());
assert.equal(normalize(readFileSync('style.css')).replace("@import './src/styles/gallery.css';", '').trim(), (oldCss.slice(0,galleryStart)+oldCss.slice(galleryEnd)).trim());
const assets = execFileSync('git', ['ls-tree', '-r', '--name-only', checkpoint, 'assets']).toString().trim().split('\n');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
for (const file of assets) assert.equal(hash(readFileSync(file)),hash(original(file)),file);
console.log(`PASS: exact alumni data, HTML fallback, content, email, CSS and ${assets.length} original assets match checkpoint ${checkpoint}`);

assert.equal((html.match(/data-unverified-mailto=/g)||[]).length,2);
assert(!html.includes('href="mailto:'));
assert.equal(normalize(html.replaceAll('data-unverified-mailto=', 'href=').replaceAll('assets/optimized/angkatan-480.webp 480w, assets/optimized/angkatan-768.webp 768w" sizes=', 'assets/optimized/gallery/fotoangkatan-480.webp 480w, assets/optimized/gallery/fotoangkatan-768.webp 768w" sizes=')), normalize(execFileSync('git',['show','7ca4e64:index.html'])), 'G1 preserves the complete Stage 3E HTML fallback');
for (const file of ['src/styles/foundation.css','src/styles/opening.css','src/styles/story.css','src/styles/yearbook.css','src/styles/finishing.css']) {
  assert.equal(normalize(readFileSync(file)),normalize(execFileSync('git',['show',`7ca4e64:${file}`])),file+' preserved in G1');
}
console.log('PASS G1: existing page preserved except disabled mailto attributes and G7 canonical srcset paths; styles unchanged');

// G6 recompression must preserve every decoded pixel of the existing derivative.
const sharp=(await import('sharp')).default;
const logo='assets/optimized/logo-crest-full-620.webp';
const baseline=execFileSync('git',['show','e1ef6da:'+logo],{maxBuffer:5*1024*1024});
assert.equal(hash(await sharp(readFileSync(logo)).raw().toBuffer()),hash(await sharp(baseline).raw().toBuffer()));
console.log('PASS G6: recompressed crest has identical decoded pixels');

// G7 canonical derivatives must be byte-identical to the removed gallery copies.
for (const size of [480,768]) {
  const canonical=`assets/optimized/angkatan-${size}.webp`;
  const previous=execFileSync('git',['show',`e862f56:assets/optimized/gallery/fotoangkatan-${size}.webp`]);
  assert.equal(hash(readFileSync(canonical)),hash(previous));
}
const galleryManifest=JSON.parse(readFileSync('assets/optimized/gallery/manifest.json','utf8'));
for(const entry of galleryManifest) for(const variant of entry.variants) {
  assert.equal(readFileSync(variant.path).length,variant.bytes,variant.path);
}
console.log('PASS G7: canonical images preserve bytes and all manifest assets exist');
