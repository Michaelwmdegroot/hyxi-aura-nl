import test from 'node:test';
import assert from 'node:assert/strict';
import {PACKAGE_CANDIDATES} from '../src/assortment-registry.mjs';
import {priceForSku,euro} from '../src/assortment-prices.mjs';
import {buildLeadMail,buildSalesNotificationMail} from '../server/mail.mjs';

const config={smtp:{from:'sender@example.test',to:'leads@example.test'},salesNotificationTo:'sales@example.test'};
const requestId='AURA-11111111-2222-4333-8444-555555555555';
const stamp=Date.UTC(2026,10,30);
const base={fullName:'Fictieve Klant',email:'fictief@example.test',phone:'0612345678',postcode:'1234AB',city:'Leiden',consent:true,
  profile:{solar:'planned',annualUsage:4000,goal:'backup',phase:'single',offerPhase:'single',moduleType:9,moduleCount:1}};
test('all twelve approved SKU/price combinations are faithfully represented in both existing notification routes',()=>{
  for(const pack of PACKAGE_CANDIDATES){
    const lead={...base,profile:{...base.profile,phase:pack.phase,offerPhase:pack.phase,moduleCount:pack.count}};
    const price=priceForSku(pack.sku);
    for(const builder of [buildLeadMail,buildSalesNotificationMail]){
      const mail=builder(config,lead,requestId,stamp);
      assert.match(mail.text,new RegExp(pack.sku));
      assert.ok(mail.text.includes('Goedgekeurde pakketprijs incl. 21% btw en standaardinstallatie: '+euro(price.incVatCents)));
      assert.ok(mail.text.includes('Pakketprijs excl. btw: '+euro(price.exVatCents)));
      assert.match(mail.text,/Afwijkende werkzaamheden: uitsluitend na installatiecheck/);
      if(pack.assortmentStatus==='new_candidate')assert.match(mail.text,/TECHNISCHE HOLD: nieuwe BAT-Q9-configuratie/);
      else assert.doesNotMatch(mail.text,/TECHNISCHE HOLD: nieuwe BAT-Q9-configuratie/);
      assert.match(mail.text,new RegExp(pack.count+' × BAT-Q9'));
      assert.ok(mail.text.includes('Leiden'));
    }
  }
});
test('historic unknown-phase leads do not receive a fabricated SKU or fixed system price',()=>{
  const lead={...base,profile:{...base.profile,phase:'unknown',offerPhase:undefined,moduleCount:2}};
  for(const build of [buildLeadMail,buildSalesNotificationMail]){
    const message=build(config,lead,requestId,stamp);
    assert.match(message.text,/HYXI SKU: Niet vastgesteld/);
    assert.match(message.text,/Pakketprijs: niet vastgesteld/);
    assert.doesNotMatch(message.text,/Goedgekeurde pakketprijs incl/);
  }
});
test('CRM and sales subjects and delivery recipients remain identical to the approved legacy route',()=>{
  const crm=buildLeadMail(config,base,requestId,stamp);
  const sales=buildSalesNotificationMail(config,base,requestId,stamp);
  assert.equal(crm.subject,'Fictieve Klant | Leiden');
  assert.equal(sales.subject,'Nieuwe HYXI AURA lead | Fictieve Klant | Leiden');
  assert.equal(crm.to,'leads@example.test');
  assert.equal(sales.to,'sales@example.test');
});
