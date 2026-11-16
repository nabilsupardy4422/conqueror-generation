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
const stage3b = execFileSync('git', ['show', '656a905:index.html']).toString();
const section = (text, id) => text.match(new RegExp('<section[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)</section>'))[0];
const protectedContent = text => normalize(text.replace(section(text,'about'),'').replace(section(text,'timeline'),'').replace(/<link rel="stylesheet" href="src\/styles\/story.css">\r?\n/,''));
assert.equal(protectedContent(html), protectedContent(stage3b), 'Navbar, hero and every other section remain unchanged');
for (const id of ['about','timeline']) {
  const prose = text => [...section(text,id).matchAll(/<(p|h2|h3)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(m=>normalize(m[2]));
  assert.deepEqual(prose(html),prose(stage3b), id+' story and headings unchanged');
}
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
