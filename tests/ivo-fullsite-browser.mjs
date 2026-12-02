/** Full 14-SKU staged web QA: never submits customer data to the real site. */
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {createApp} from '../server/app.mjs';
import {loadConfig} from '../server/config.mjs';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';
const root=resolve(import.meta.dirname,'..');
const output=resolve(root,'test-results/ivo-fullsite-review');
await mkdir(output,{recursive:true});
const config=loadConfig({NODE_ENV:'test',SITE_URL:'https://hyxi-aura.nl',
 LEAD_ENABLED:'false',CSRF_SECRET:'local-only-test-secret-at-least-thirty-two-bytes'});
let sent=0;
const server=createApp({config,transport:{sendMail(){sent++;throw Error('No mail in review');}},distDir:resolve(root,'dist')})
 .listen(0,'127.0.0.1');
await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const exec=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser=await chromium.launch({headless:true,...(exec?{executablePath:exec}:{})});
try{
 for(const width of [1440,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(origin+'/',{waitUntil:'networkidle'});
  const refuse=page.getByRole('button',{name:'Weigeren',exact:true});if(await refuse.isVisible())await refuse.click();
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow,noarchive');
  assert.equal(await page.locator('.package-option').count(),14,'14 exact combinations');
  assert.equal(await page.locator('.package-list-price').count(),14);
  assert.equal(await page.locator('#ivo-inverter-select').count(),1);
  assert.match(await page.locator('.module-option:has(input[value="three"]) em').innerText(),/5–30 kW/,'three-phase is not limited to 10 kW');
  if(width<=390){
    const sequence=await page.evaluate(()=>{
      const keys=['.config-controls>h3','.module-fieldset','.config-preview','.count-control','.ivo-inverter-picker'];
      return keys.map(key=>({key,top:document.querySelector(key)?.getBoundingClientRect().top??NaN}));
    });
    for(let index=1;index<sequence.length;index++){
      assert.ok(sequence[index].top>sequence[index-1].top,
        'mobile step order must remain title → phase → battery preview → capacity → inverter: '+JSON.stringify(sequence));
    }
  }
  assert.equal(await page.locator('#selected-system-price').innerText(),'Kies het exacte omvormermodel om de bijbehorende pakketprijs te bekijken.');
  await page.locator('input[name=offer-phase][value=three]').check();
  await page.locator('#module-count').evaluate(el=>{el.value='6';el.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await page.locator('#module-count').getAttribute('max'),'6');
  assert.equal(await page.locator('#ivo-inverter-select option').count(),3,'blank, 20 kW and 30 kW');
  assert.equal(await page.locator('#selected-system-price').innerText(),'Kies het exacte omvormermodel om de bijbehorende pakketprijs te bekijken.');
  await page.locator('#ivo-inverter-select').selectOption('HYX-AUR-54-200-3');
  assert.match(await page.locator('#selected-system-price').innerText(),/18.995,00/);
  assert.match(await page.locator('#form-configuration').innerText(),/HYX-AUR-54-200-3/);
  await page.locator('#ivo-inverter-select').selectOption('HYX-AUR-54-300-3');
  assert.match(await page.locator('#selected-system-price').innerText(),/19.795,00/);
  assert.match(await page.locator('#form-configuration').innerText(),/HYX-AUR-54-300-3/);
  await page.locator('input[name=offer-phase][value=single]').check();
  assert.equal(await page.locator('#module-count').getAttribute('max'),'2');
  await page.locator('#module-count').evaluate(el=>{el.value='2';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.locator('#ivo-inverter-select').selectOption('HYX-AUR-18-050-1');
  assert.match(await page.locator('#selected-system-price').innerText(),/8.695,00/);
  await page.evaluate(()=>{document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});});
  await page.screenshot({path:resolve(output,'home-'+width+'.png'),fullPage:true,animations:'disabled'});
  await page.goto(origin+'/modellen/',{waitUntil:'networkidle'});
  assert.equal(await page.locator('#ivo-fourteen-comparison tbody tr[data-sku]').count(),14);
  assert.equal(await page.locator('#staging-twaalf-pakketten').count(),0,'no duplicate old twelve-SKU comparison in new model page');
  assert.doesNotMatch(await page.locator('body').innerText(),/Twaalf BAT-Q9-configuraties/i,'no stale 12-SKU offer heading');
  assert.match(await page.locator('#ivo-fourteen-comparison').innerText(),/HYX-H30K-HTA2/);
  await page.evaluate(()=>{document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});});
  await page.screenshot({path:resolve(output,'models-'+width+'.png'),fullPage:true,animations:'disabled'});
  await page.goto(origin+'/offerte/',{waitUntil:'networkidle'});
  assert.equal(await page.locator('form#quoteForm[data-ivo-review=hold]').count(),1);
  assert.equal(await page.locator('#submitQuote').isDisabled(),true);
  await page.locator('#phase').selectOption('three');
  await page.locator('#moduleCount').selectOption('6');
  assert.equal(await page.locator('#ivoInverter option').count(),3);
  assert.match(await page.locator('#selectionPrice').innerText(),/Nog geen prijs geselecteerd/);
  await page.locator('#ivoInverter').selectOption('HYX-AUR-54-200-3');
  assert.match(await page.locator('#selectionPrice').innerText(),/18.995,00/);
  await page.locator('#ivoInverter').selectOption('HYX-AUR-54-300-3');
  assert.match(await page.locator('#selectionPrice').innerText(),/19.795,00/);
  await page.evaluate(()=>{document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});});
  await page.screenshot({path:resolve(output,'quote-'+width+'.png'),fullPage:true,animations:'disabled'});
  assert.deepEqual(errors,[],'no unhandled browser script exceptions '+width);
  assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1),true,'no page overflow '+width);
  await page.close();
  console.log('PASS isolated 14-SKU homepage/models/quote '+width+'px');
 }
 assert.equal(sent,0,'no SMTP activity');
}finally{
 await browser.close();
 await new Promise(resolve=>server.close(resolve));
}
