/**
 * QA acceptance for public conditional HYX-AUR-54-200-3 (legacy preview: HYX-AUR-54-100-3).
 * Entirely isolated; NOT a real Odoo lead, SMTP message, or ad conversion.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {createApp} from '../server/app.mjs';
import {loadConfig} from '../server/config.mjs';
import {findCandidate} from '../src/assortment-registry.mjs';
import {priceForSku,euro} from '../src/assortment-prices.mjs';
import {validateLead} from '../server/validation.mjs';
import {IVO_PUBLIC_CATALOG} from '../src/catalog-release.mjs';
import {IVO_MASTER_ID,findIvoSku} from '../src/ivo-assortment-review.mjs';

const SKU=IVO_PUBLIC_CATALOG?'HYX-AUR-54-200-3':'HYX-AUR-54-100-3';
const lead={
  intent:'quote',
  fullName:'QA TEST NIET OPVOLGEN',
  email:'qa-hyxi-aura@example.test',
  phone:'0000000000',
  city:'Teststad',
  postcode:'1234AB',
  consent:true,
  website:'',
  projectDetails:'QA TEST HYXI 54 kWh 3 fasen; fictieve gegevens; NIET OPVOLGEN',
  profile:{
    solar:'planned',annualUsage:4000,goal:'backup',phase:'three',
    offerPhase:'three',moduleType:9,moduleCount:6,
    ...(IVO_PUBLIC_CATALOG?{catalogVersion:IVO_MASTER_ID,selectedSku:SKU,inverterKw:20,inverterModelReference:'HYX-H20K-HTA2'}:{})
  }
};

test('six-module 3-phase product has correct immutable SKU, exact inverter, capacity, price and technical HOLD',()=>{
 const pack=IVO_PUBLIC_CATALOG?findIvoSku(SKU):findCandidate('three',6);
 assert.equal(pack.sku,SKU);
 assert.equal(pack.inverterModelReference,IVO_PUBLIC_CATALOG?'HYX-H20K-HTA2':'HYX-H10K-HTA2');
 assert.equal(pack.inverterKw,IVO_PUBLIC_CATALOG?20:10);
 assert.equal(pack.count,6);
 assert.equal(pack.advertisedKwh,54);
 assert.equal(pack.nominal,54.24);
 assert.equal(pack.usable,51.6);
 assert.equal(pack.moduleWeightKg,474);
 assert.equal(IVO_PUBLIC_CATALOG?pack.sourceStatus:pack.assortmentStatus,IVO_PUBLIC_CATALOG?'HOLD':'new_candidate');
 assert.equal(pack.technicalRelease,'pending','commercial price approval is NOT installer technical signoff');
 const price=IVO_PUBLIC_CATALOG?pack:priceForSku(SKU);
 assert.equal(price.exVatCents,IVO_PUBLIC_CATALOG?1755927:1309900);
 assert.equal(price.incVatCents,IVO_PUBLIC_CATALOG?2124672:1584979);
 assert.equal(price.installationScope,'standard_included');
 assert.equal(euro(price.incVatCents),IVO_PUBLIC_CATALOG?'€ 21.246,72':'€ 15.849,79');
 assert.equal(validateLead(lead).success,true);
 assert.equal(validateLead({...lead,profile:{...lead.profile,moduleCount:7}}).success,false);
 assert.equal(validateLead({...lead,profile:{...lead.profile,moduleType:7}}).success,false);
});

test('one isolated HTTP quote is accepted and routes identical SKU/price and TECHNISCHE HOLD to CRM and sales, exactly once',async t=>{
 const root=await mkdtemp(join(tmpdir(),'hyxi-new-product-qa-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const distDir=join(root,'dist');await mkdir(distDir);
 await writeFile(join(distDir,'index.html'),'<!doctype html><title>isolated test</title>');
 const config=loadConfig({
   NODE_ENV:'test',SITE_URL:'https://hyxi-aura.nl',
   LEAD_ENABLED:'true',LEAD_RATE_LIMIT:'6',SMTP_DAILY_LIMIT:'10',
   SMTP_HOST:'smtp.example.test',SMTP_USER:'noreply@example.test',
   SMTP_PASS:'dummy-not-real',SMTP_FROM:'noreply@example.test',
   LEAD_TO:'odoo@example.test',SALES_NOTIFICATION_TO:'sales@example.test',
   CSRF_SECRET:'local-fixture-never-production-secret-123456789',
   TRUST_PROXY:'false'
 });
 const deliveries=[];
 const transport={async sendMail(mail){
   deliveries.push(mail);
   return {accepted:[mail.to],rejected:[]};
 }};
 const server=createApp({config,transport,distDir}).listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const origin='http://127.0.0.1:'+server.address().port;
 const tokenResponse=await fetch(origin+'/api/config');
 assert.equal(tokenResponse.status,200);
 const token=(await tokenResponse.json()).csrfToken;
 const cookie=tokenResponse.headers.get('set-cookie').split(';')[0];
 const headers={
   Origin:'https://hyxi-aura.nl','Content-Type':'application/json',
   Cookie:cookie,'X-CSRF-Token':token,'Idempotency-Key':randomUUID()
 };
 const first=await fetch(origin+'/api/leads',{method:'POST',headers,body:JSON.stringify(lead)});
 assert.equal(first.status,201);
 const receipt=await first.json();
 assert.equal(receipt.ok,true);
 assert.match(receipt.requestId,/^AURA-/);
 assert.equal(deliveries.length,2);
 for(const to of ['odoo@example.test','sales@example.test']){
   const message=deliveries.find(m=>m.to===to);
   assert.ok(message,'expected independent destination '+to);
   assert.ok(message.text.includes(SKU));
   assert.ok(message.text.includes(IVO_PUBLIC_CATALOG?'€ 21.246,72':'€ 15.849,79'));
   assert.ok(message.text.includes('standaardinstallatie'));
   assert.ok(message.text.includes('TECHNISCHE HOLD'));
   assert.doesNotMatch(message.text,/technisch goedgekeurd|direct leverbaar/i);
 }
 const replay=await fetch(origin+'/api/leads',{method:'POST',headers,body:JSON.stringify(lead)});
 assert.equal(replay.status,200,'same idempotency key returns old receipt');
 assert.equal((await replay.json()).requestId,receipt.requestId);
 assert.equal(deliveries.length,2,'no duplicate CRM or sales message');
 console.log('PASS isolated QA '+SKU+': 54.24 kWh nominal / 51.6 kWh usable; exact SKU price and standard installation; technical HOLD; two fake notifications; idempotency.');
});
