/** Local-only HTTP → validation → injected mail → exact SKU/price regression. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {createApp} from '../server/app.mjs';
import {loadConfig} from '../server/config.mjs';
import {PACKAGE_CANDIDATES} from '../src/assortment-registry.mjs';
import {priceForSku,euro} from '../src/assortment-prices.mjs';
import {IVO_PUBLIC_CATALOG} from '../src/catalog-release.mjs';

test('12 isolated HTTP lead submissions preserve correct system SKU, VAT-inclusive standard-installation price and existing CRM/sales routing',async t=>{
  const before=process.env.AURA_TWELVE_PACKAGES_ENABLED,previousNode=process.env.NODE_ENV;
  process.env.NODE_ENV='test';
  process.env.AURA_TWELVE_PACKAGES_ENABLED='true';
  t.after(()=>{
    if(before===undefined)delete process.env.AURA_TWELVE_PACKAGES_ENABLED;else process.env.AURA_TWELVE_PACKAGES_ENABLED=before;
    if(previousNode===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=previousNode;
  });
  const root=await mkdtemp(join(tmpdir(),'aura-assortment-http-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const dist=join(root,'dist');await mkdir(dist);
  await writeFile(join(dist,'index.html'),'<!doctype html><title>isolated fixture</title>');
  const config=loadConfig({NODE_ENV:'test',SITE_URL:'https://hyxi-aura.nl',LEAD_ENABLED:'true',
    LEAD_RATE_LIMIT:'60',SMTP_DAILY_LIMIT:'80',SMTP_HOST:'smtp.example.test',
    SMTP_USER:'sender@example.test',SMTP_PASS:'fixture-only-no-real-transport',
    SMTP_FROM:'sender@example.test',LEAD_TO:'leads@example.test',
    SALES_NOTIFICATION_TO:'sales@example.test',
    CSRF_SECRET:'isolated-ci-assortment-long-secret-123456789',TRUST_PROXY:'false'});
  const messages=[];
  const transport={async sendMail(message){messages.push(message);return {accepted:[message.to],rejected:[]};}};
  const server=createApp({config,transport,distDir:dist}).listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base='http://127.0.0.1:'+server.address().port;
  const session=await fetch(base+'/api/config');
  assert.equal(session.status,200);
  const csrf=(await session.json()).csrfToken;
  const cookie=session.headers.get('set-cookie').split(';')[0];
  for(const [i,pack] of PACKAGE_CANDIDATES.entries()){
    const payload={
      intent:i%2?'quote':undefined,
      fullName:'Fictieve SKU controle '+(i+1),email:'synthetic'+i+'@example.test',
      phone:'0612345678',city:'Leiden',postcode:'1234AB',consent:true,website:'',
      profile:{solar:'planned',annualUsage:4000,goal:'backup',phase:pack.phase,
        offerPhase:pack.phase,moduleType:9,moduleCount:pack.count},
    };
    const reply=await fetch(base+'/api/leads',{method:'POST',headers:{
      'Content-Type':'application/json',Origin:'https://hyxi-aura.nl',Cookie:cookie,
      'X-CSRF-Token':csrf,'Idempotency-Key':randomUUID()},body:JSON.stringify(payload)});
    if(IVO_PUBLIC_CATALOG){
      assert.equal(reply.status,422,pack.sku+' outdated explicit selection must fail closed');
      assert.equal(messages.length,0,'Old HTML must not generate a mispriced CRM or sales email');
      continue;
    }
    assert.equal(reply.status,201,pack.sku+': '+await reply.text().catch(()=>'')); 
    const pair=messages.splice(0);
    assert.equal(pair.length,2,pack.sku+' should emit CRM and sales notifications exactly once');
    const crm=pair.find(m=>m.to==='leads@example.test');
    const sales=pair.find(m=>m.to==='sales@example.test');
    assert.ok(crm&&sales,pack.sku+' must keep existing two recipients');
    const expected='Goedgekeurde pakketprijs incl. 21% btw en standaardinstallatie: '+euro(priceForSku(pack.sku).incVatCents);
    for(const mail of pair){
      assert.ok(mail.text.includes('HYXI SKU: '+pack.sku));
      assert.ok(mail.text.includes(expected));
      assert.ok(mail.text.includes('Pakketprijs excl. btw: '+euro(priceForSku(pack.sku).exVatCents)));
    }
    assert.equal(crm.subject,payload.fullName+' | Leiden');
    assert.equal(sales.subject,'Nieuwe HYXI AURA lead | '+payload.fullName+' | Leiden');
  }
  assert.equal(messages.length,0);
});
