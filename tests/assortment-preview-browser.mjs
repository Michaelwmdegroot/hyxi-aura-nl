/** Dedicated isolated preview browser QA. Never posts leads or sends emails. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {createApp} from '../server/app.mjs';
import {loadConfig} from '../server/config.mjs';
import {assertSafeBrowserOrigin,installLeadFailClosedGuard} from './test-harness-safety.mjs';

if(process.env.NODE_ENV!=='test'||process.env.VITE_AURA_TWELVE_PACKAGES!=='true'||
   process.env.AURA_TWELVE_PACKAGES_ENABLED!=='true') throw new Error('Explicit isolated staging flags required.');
const server=createServer();
server.listen(0,'127.0.0.1');
await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
assertSafeBrowserOrigin(origin);
const config=loadConfig({NODE_ENV:'test',SITE_URL:origin,ALLOWED_ORIGINS:origin,
  LEAD_ENABLED:'false',SMTP_HOST:'smtp.example.test',SMTP_USER:'sender@example.test',
  SMTP_PASS:'not-a-real-secret',SMTP_FROM:'sender@example.test',LEAD_TO:'recipient@example.test',
  CSRF_SECRET:'isolated-staging-only-csrf-secret-over-32-characters',TRUST_PROXY:'false'});
const calls=[];
server.on('request',createApp({config,transport:{async sendMail(mail){calls.push(mail); throw Error('No mail allowed in preview browser');}},
 distDir:resolve(import.meta.dirname,'../dist')}));
const executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser=await chromium.launch({headless:true,...(executable?{executablePath:executable}:{})});
const errors=[];
const screenshots=resolve(import.meta.dirname,'../test-results/assortment-preview');
await mkdir(screenshots,{recursive:true});
try{
  for(const width of [1440,768,390,320]){
    const page=await browser.newPage({viewport:{width,height:900}});
    page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(origin+'/',{waitUntil:'networkidle'});
    // Screenshot proof must show the product interface rather than a fixed consent panel.
    // A real user can refuse optional tags without any tracking or lead submission.
    const decline=page.getByRole('button',{name:'Weigeren',exact:true});
    if(await decline.isVisible())await decline.click();
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex,nofollow','staging must not be indexable');
    assert.equal(await page.locator('.package-option').count(),12,'12 cards at '+width);
    assert.equal(await page.locator('.package-phase-heading').count(),2,'separate phase headings '+width);
    assert.equal(await page.locator('.package-list-price').count(),12,'exactly one price per SKU '+width);
    const order=await page.locator('.package-option').evaluateAll(nodes=>nodes.map(el=>el.dataset.phase+'-'+el.dataset.count));
    assert.deepEqual(order,['single-1','single-2','single-3','single-4','single-5','single-6',
      'three-1','three-2','three-3','three-4','three-5','three-6']);
    const structuredFaq=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.flatMap(node=>{
      try{return (JSON.parse(node.textContent)['@graph']||[]).filter(v=>v['@type']==='FAQPage');}catch{return[];}
    }));
    assert.equal(structuredFaq.length,1,'one stage FAQPage');
    assert.match(JSON.stringify(structuredFaq),/twaalf BAT-Q9-configuraties/);

    for(const phase of ['single','three']){
      await page.locator('input[name="offer-phase"][value="'+phase+'"]').check();
      for(let count=1;count<=6;count++){
        await page.locator('#module-count').evaluate((el,value)=>{el.value=String(value);el.dispatchEvent(new Event('input',{bubbles:true}));},count);
        assert.match(await page.locator('#module-count-label').innerText(),new RegExp('^'+count*9+' kWh'));
        assert.equal(await page.locator('#stack-modules .stack-module').count(),count);
        const option=page.locator('.package-option[data-phase="'+phase+'"][data-count="'+count+'"]');
        assert.equal(await option.getAttribute('aria-pressed'),'true');
        assert.match(await page.locator('#form-configuration').innerText(),new RegExp('HYX-AUR-'));
        assert.match(await page.locator('#selected-system-price').innerText(),/incl. 21% btw/);
        assert.match(await page.locator('#selected-system-price').innerText(),/Inclusief standaardinstallatie/);
      }
    }
    const metrics=await page.evaluate(()=>({document:document.documentElement.scrollWidth,body:document.body.scrollWidth,viewport:innerWidth}));
    if(metrics.document>metrics.viewport+1||metrics.body>metrics.viewport+1){
      const offenders=await page.evaluate(()=>[...document.querySelectorAll('body *')].map(el=>{
        const r=el.getBoundingClientRect();return {tag:el.tagName,cls:typeof el.className==='string'?el.className.slice(0,80):'',
        text:el.textContent?.slice(0,45),left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width)};
      }).filter(x=>x.width>0&&(x.right>innerWidth+1||x.left< -1)).sort((a,b)=>b.right-a.right).slice(0,12));
      throw new Error(width+' overflow: '+JSON.stringify({metrics,offenders}));
    }
    if(width===1440||width===390) {
      await page.evaluate(()=>{document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});});
      await page.screenshot({path:resolve(screenshots,'home-'+width+'.png'),fullPage:true,animations:'disabled'});
    }
    await page.goto(origin+'/modellen/',{waitUntil:'networkidle'});
    assert.equal(await page.locator('#staging-twaalf-pakketten tbody tr').count(),12,'model overview rows '+width);
    assert.match(await page.locator('#staging-twaalf-pakketten tbody tr').last().innerText(),/15.849,79/);
    if(width===390){
      await page.evaluate(()=>{document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});});
      await page.screenshot({path:resolve(screenshots,'models-390.png'),fullPage:true,animations:'disabled'});
    }
    await page.goto(origin+'/offerte/',{waitUntil:'networkidle'});
    for(const phase of ['single','three']){
      await page.locator('#phase').selectOption(phase);
      for(let count=1;count<=6;count++){
        await page.locator('#moduleCount').selectOption(String(count));
        assert.match(await page.locator('#selectionLabel').innerText(),new RegExp('HYX-AUR-'+String(count*9).padStart(2,'0')+'-'));
        assert.match(await page.locator('#selectionPrice').innerText(),/Prijs inclusief 21% btw en standaardinstallatie/);
        assert.match(await page.locator('#selectionPrice').innerText(),/meerwerk na schouw in overleg/);
      }
    }
    if(width===390){
      await page.evaluate(()=>{document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});});
      await page.screenshot({path:resolve(screenshots,'quote-390.png'),fullPage:true,animations:'disabled'});
    }
    console.log('PASS staging 12-package selector/stack/quote '+width+'px');
    await page.close();
  }
  // All staged editorial routes must be crawl-safe and mutually consistent.
  const editorialPage=await browser.newPage();
  try{
    for(const route of ['/','/modellen/','/offerte/','/kennis/uitbreiden/',
      '/kennis/garantie/','/kennis/hoeveel-kwh-nodig/','/kennis/1-fase-of-3-fasen/']){
      await editorialPage.goto(origin+route,{waitUntil:'domcontentloaded'});
      assert.equal(await editorialPage.locator('meta[name="robots"]').getAttribute('content'),
        'noindex,nofollow',route+' preview SEO gate');
      const body=await editorialPage.locator('body').innerText();
      assert.doesNotMatch(body,/Ons aanbod is beperkt tot vijf BAT-Q9-pakketten|Vijf pakketten in ons aanbod/,
        route+' contains retired commercial-range statement');
    }
  }finally{await editorialPage.close();}
  // A genuinely static preview also exposes all twelve packages without client JS.
  const staticContext=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});
  try{
    const staticPage=await staticContext.newPage();
    await staticPage.goto(origin+'/',{waitUntil:'domcontentloaded'});
    assert.equal(await staticPage.locator('.package-option').count(),12,'no-JS static homepage has all 12 packages');
    assert.equal(await staticPage.locator('.package-list-price').count(),12,'no-JS static prices match all 12');
    assert.equal(await staticPage.locator('meta[name="robots"]').getAttribute('content'),'noindex,nofollow');
    await staticPage.goto(origin+'/modellen/',{waitUntil:'domcontentloaded'});
    assert.equal(await staticPage.locator('#staging-twaalf-pakketten tbody tr').count(),12,'no-JS static model overview contains twelve SKUs');
    await staticPage.goto(origin+'/offerte/',{waitUntil:'domcontentloaded'});
    assert.equal(await staticPage.locator('#moduleCount option').count(),6,'quote offers all capacities in static HTML');
  }finally{await staticContext.close();}
  assert.equal(calls.length,0,'No real or stub mail delivery');
  assert.deepEqual(errors,[],'No browser JS errors');
}finally{
  await browser.close();
  await new Promise(done=>server.close(done));
}
