import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {randomUUID} from 'node:crypto';
import {createApp} from '../server/app.mjs';
import {loadConfig} from '../server/config.mjs';
import {IVO_CANDIDATES,IVO_MASTER_ID} from '../src/ivo-assortment-review.mjs';
import {validateLead} from '../server/validation.mjs';
import {euro} from '../src/assortment-prices.mjs';
import { IVO_PUBLIC_CATALOG } from '../src/catalog-release.mjs';

const userData=(p,intent='quote')=>({
 ...(intent==='quote'?{intent:'quote'}:{}),fullName:'Fictieve klant QA '+p.sku.slice(8)+' '+intent,email:'qa@example.test',
 phone:'0612345678',postcode:'1234AB',city:'Teststad',
 consent:true,website:'',
 profile:{solar:'planned',annualUsage:4000,goal:'backup',phase:p.phase,
  offerPhase:p.phase,moduleType:9,moduleCount:p.count,
  catalogVersion:IVO_MASTER_ID,selectedSku:p.sku,inverterKw:p.inverterKw,inverterModelReference:p.inverterModelReference},
});
test('all current catalog package requests resolve exact inverter-specific price & technical HOLD in isolated CRM and sales email',async t=>{
 const oldNode=process.env.NODE_ENV,oldGate=process.env.AURA_IVO_FOURTEEN_ENABLED;
 process.env.NODE_ENV='test';process.env.AURA_IVO_FOURTEEN_ENABLED='true';
 t.after(()=>{
  if(oldNode===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=oldNode;
  if(oldGate===undefined)delete process.env.AURA_IVO_FOURTEEN_ENABLED;else process.env.AURA_IVO_FOURTEEN_ENABLED=oldGate;
 });
 const dir=await mkdtemp(join(tmpdir(),'hyxi-ivo-14-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 const distDir=join(dir,'dist');await mkdir(distDir);
 await writeFile(join(distDir,'index.html'),'<!doctype html>');
 const config=loadConfig({NODE_ENV:'test',SITE_URL:'https://hyxi-aura.nl',LEAD_ENABLED:'true',
  LEAD_RATE_LIMIT:'60',SMTP_DAILY_LIMIT:'120',SMTP_HOST:'smtp.example.test',
  SMTP_USER:'sender@example.test',SMTP_PASS:'never-a-real-password',
  SMTP_FROM:'sender@example.test',LEAD_TO:'odoo@example.test',SALES_NOTIFICATION_TO:'sales@example.test',
  CSRF_SECRET:'local-fixture-ivo-14-secret-for-ci-only',TRUST_PROXY:'false'});
 const sent=[];const transport={async sendMail(mail){sent.push(mail);return {accepted:[mail.to],rejected:[]};}};
 for(const intent of ['quote','advice']){
 const server=createApp({config,transport,distDir}).listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base='http://127.0.0.1:'+server.address().port;
 const tokenResponse=await fetch(base+'/api/config');
 assert.equal(tokenResponse.status,200);
 const csrf=(await tokenResponse.json()).csrfToken;
 const cookie=tokenResponse.headers.get('set-cookie').split(';')[0];
 for(const p of IVO_CANDIDATES){
  const payload=userData(p,intent);
  const parsed=validateLead(payload);
  assert.equal(parsed.success,true,p.sku);
  assert.equal(parsed.data.profile.selectionSnapshot.sku,p.sku);
  assert.equal(parsed.data.profile.selectionSnapshot.incVatCents,p.incVatCents);
  assert.equal(parsed.data.profile.selectionSnapshot.masterId,IVO_MASTER_ID);
  assert.equal(parsed.data.profile.selectionSnapshot.technicalRelease,'pending');
  assert.equal(validateLead({...payload,profile:{...payload.profile,selectionSnapshot:{incVatCents:1}}}).success,false,'client cannot set snapshot');
  const headers={'Content-Type':'application/json',Origin:'https://hyxi-aura.nl',
    Cookie:cookie,'X-CSRF-Token':csrf,'Idempotency-Key':randomUUID()};
  const response=await fetch(base+'/api/leads',{method:'POST',headers,body:JSON.stringify(payload)});
  assert.equal(response.status,201,p.sku+' '+response.status);
  const receipt=await response.json();assert.equal(receipt.ok,true);
  const pair=sent.splice(0);assert.equal(pair.length,2,'two notifications '+p.sku);
  assert.deepEqual(pair.map(m=>m.to).sort(),['odoo@example.test','sales@example.test']);
  for(const mail of pair){
   assert.ok(mail.text.includes(p.sku),p.sku+' in '+mail.to);
   assert.ok(mail.text.includes(p.inverterModelReference),p.sku+' inverter '+mail.to);
   assert.ok(mail.text.includes(euro(p.incVatCents)),p.sku+' correct approved gross price '+mail.to);
   assert.ok(mail.text.includes(IVO_MASTER_ID),p.sku+' immutable price version '+mail.to);
   assert.match(mail.text,/TECHNISCHE HOLD/);
   assert.match(mail.text,/standaardinstallatie/);
  }
  assert.equal(pair.find(m=>m.to==='odoo@example.test').subject,payload.fullName+' | Teststad');
 }
 assert.equal(sent.length,0);
 }
 const p=IVO_CANDIDATES.find(p=>p.sku==='HYX-AUR-54-200-3');
 for(const bad of [
   {...userData(p),profile:{...userData(p).profile,selectedSku:'HYX-AUR-54-300-3'}},
   {...userData(p),profile:{...userData(p).profile,inverterModelReference:'HYX-H30K-HTA2'}},
   {...userData(p),profile:{...userData(p).profile,selectedSku:undefined}},
 ]){
  assert.equal(validateLead(bad).success,false,'wrong/absent exact inverter must fail');
 }
});
test('old 12-SKU intake cannot be misrouted into Ivo catalog without explicit isolated flag',()=>{
 const old=process.env.AURA_IVO_FOURTEEN_ENABLED;
 delete process.env.AURA_IVO_FOURTEEN_ENABLED;
 try{
  const result=validateLead(userData(IVO_CANDIDATES[2]));
  assert.equal(result.success,IVO_PUBLIC_CATALOG,'Current release accepts an exact and versioned product; isolated legacy must reject it');
  if(IVO_PUBLIC_CATALOG){
    const stale=userData(IVO_CANDIDATES[2]);
    delete stale.profile.selectedSku;
    assert.equal(validateLead(stale).success,false,'Missing exact current SKU must not silently default');
  }
 }finally{
  if(old===undefined)delete process.env.AURA_IVO_FOURTEEN_ENABLED;
  else process.env.AURA_IVO_FOURTEEN_ENABLED=old;
 }
});
