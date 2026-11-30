/** Headless private review of the proposed 14 variants, without live traffic. */
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {REVIEW_FILE} from '../scripts/ivo-build-review.mjs';

const executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser=await chromium.launch({headless:true,...(executable?{executablePath:executable}:{})});
try{
 for(const width of [1440,390,320]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',err=>errors.push(String(err)));
  await page.goto(pathToFileURL(REVIEW_FILE).href);
  assert.equal(await page.locator('tbody tr[data-sku]').count(),14,'14 static review records');
  assert.equal(await page.locator('tbody tr[data-candidate]').count(),126,'all capacity × inverter candidates');
  assert.equal(await page.locator('tr[data-candidate][data-priced="yes"]').count(),14);
  assert.equal(await page.locator('tr[data-candidate][data-priced="no"]').count(),112);
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow,noarchive');
  assert.equal(await page.locator('form,button[type=submit]').count(),0,'no production lead or purchase actions');
  await page.locator('#phase').selectOption('three');
  await page.locator('#capacity').selectOption('1');
  const possible=await page.locator('#power option').allTextContents();
  assert.ok(possible.some(s=>s.includes('5 kW'))&&possible.some(s=>s.includes('10 kW')));
  assert.equal(await page.locator('#amount').innerText(),'—','no automatic power selection when ambiguous');
  await page.locator('#power').selectOption('HYX-AUR-09-050-3');
  assert.match(await page.locator('#amount').innerText(),/7.195,00/);
  await page.locator('#power').selectOption('HYX-AUR-09-100-3');
  assert.match(await page.locator('#amount').innerText(),/7.495,00/);
  await page.locator('#capacity').selectOption('6');
  assert.equal(await page.locator('#amount').innerText(),'—','changing capacity clears previous price');
  await page.locator('#power').selectOption('HYX-AUR-54-200-3');
  assert.match(await page.locator('#amount').innerText(),/18.995,00/);
  assert.match(await page.locator('#selection').innerText(),/HYX-H20K-HTA2/);
  await page.locator('#power').selectOption('HYX-AUR-54-300-3');
  assert.match(await page.locator('#amount').innerText(),/19.795,00/);
  assert.match(await page.locator('#selection').innerText(),/HYX-H30K-HTA2/);
  await page.locator('#phase').selectOption('single');
  assert.equal(await page.locator('#capacity option').count(),3,'only 9/18 kWh for one phase incl blank');
  assert.equal(await page.locator('#amount').innerText(),'—');
  const dimensions=await page.evaluate(()=>({body:document.body.scrollWidth,viewport:innerWidth}));
  assert.ok(dimensions.body<=dimensions.viewport+1,JSON.stringify(dimensions));
  assert.deepEqual(errors,[]);
  await page.screenshot({path:REVIEW_FILE.replace('index.html','review-'+width+'.png'),fullPage:true});
  await page.close();
  console.log('PASS Ivo private 14-SKU exact power/price selection '+width+'px');
 }
} finally{await browser.close();}
