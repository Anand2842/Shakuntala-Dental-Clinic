import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import config from '../astro.config.mjs';
import {clinic,reviewedOn} from '../src/data.js';
const page=path=>readFile(`dist${path}index.html`,'utf8');
const text=html=>html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"');
const schemas=html=>[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
const sitemap=[...(await readFile('dist/sitemap.xml','utf8')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
test('every built page is in the sitemap, with a unique title and description',async()=>{
 const built=(await readdir('dist',{recursive:true})).filter(f=>f.endsWith('index.html')).map(f=>`/${f.replace(/index\.html$/,'')}`);
 assert.deepEqual(built.sort(),[...sitemap].sort());
 const titles=new Set(),descriptions=new Set();
 for(const path of sitemap){const html=await page(path);titles.add(html.match(/<title>([^<]+)/)[1]);descriptions.add(html.match(/name="description" content="([^"]+)/)[1]);}
 assert.equal(titles.size,sitemap.length);assert.equal(descriptions.size,sitemap.length);
});
test('no page points to an old domain or loads third-party fonts',async()=>{
 for(const file of (await readdir('dist',{recursive:true})).filter(f=>/\.(html|xml|txt)$/.test(f))){
  const body=await readFile(`dist/${file}`,'utf8');
  assert.doesNotMatch(body,/vercel\.app|chatgpt\.site|fonts\.googleapis|fonts\.gstatic/,file);
 }
});
test('question and answer markup matches the visible text',async()=>{
 for(const path of ['/','/hi/',...sitemap.filter(p=>/^\/treatments\/.+/.test(p))]){
  const html=await page(path);const faq=schemas(html).find(s=>s['@type']==='FAQPage');assert.ok(faq,path);
  for(const q of faq.mainEntity){assert.ok(text(html).includes(q.name),`${path}: ${q.name}`);assert.ok(text(html).includes(q.acceptedAnswer.text),`${path}: ${q.name}`);}
 }
});
test('English and Hindi homepages reference each other',async()=>{
 for(const path of ['/','/hi/']){const html=await page(path);
  for(const [code,target] of [['en-IN','/'],['hi-IN','/hi/'],['x-default','/']])assert.ok(html.includes(`hreflang="${code}" href="${new URL(target,config.site).href}"`),`${path} ${code}`);}
 assert.match(await page('/hi/'),/<html lang="hi-IN"/);
});
test('clinic details agree across the doctor page, Hindi page and llms.txt',async()=>{
 for(const body of [await page('/dr-rohan-bharti/'),await page('/hi/'),await readFile('dist/llms.txt','utf8')]){assert.ok(body.includes(clinic.phone));assert.ok(body.includes(clinic.postalCode));}
});
test('guides and treatment pages, and only those, name the approved reviewer',async()=>{
 for(const path of sitemap){const html=await page(path);
  if(!/^\/(blog|treatments)\/.+/.test(path)){assert.doesNotMatch(html,/Reviewed by|reviewedBy/,path);continue;}
  assert.ok(text(html).includes(`Reviewed by ${clinic.doctor}, BDS, December 2026`),path);
  const main=schemas(html)[0];const reviewed=main['@type']==='Article'?main.mainEntityOfPage:main;
  assert.equal(reviewed.reviewedBy.name,clinic.doctor,path);assert.equal(reviewed.lastReviewed,reviewedOn,path);
 }
});
