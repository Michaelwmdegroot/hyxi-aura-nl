/** Review private TBT pricing master without copying prices into a public repository. */
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {MASTER_ID,PACKAGE_CANDIDATES} from '../src/assortment-registry.mjs';

const filename=process.argv[2];
if(!filename || filename.startsWith('-')){
  console.error('Usage: node scripts/verify-assortment-master.mjs /private/path/HYXI_AURA_Prijsmaster_v1.0.json');
  process.exitCode=2;
}else{
  const data=JSON.parse(await readFile(resolve(filename),'utf8'));
  assert.equal(data.master_id,MASTER_ID);
  assert.equal(data.currency,'EUR');
  assert.equal(data.vat_rate,0.21);
  assert.equal(data.pricing_status,'working_baseline_pending_commercial_release');
  assert.equal(data.existing_reference_count,5);
  assert.equal(data.new_candidate_count,7);
  assert.equal(data.products?.length,12);
  const seen=new Set();
  for(const item of data.products){
    const pack=PACKAGE_CANDIDATES.find(p=>p.sku===item.sku);
    assert.ok(pack,'Unknown SKU in master');
    assert.ok(!seen.has(item.sku),'Duplicate SKU in master');
    seen.add(item.sku);
    assert.equal(item.phase,pack.phase==='single'?1:3);
    assert.equal(item.inverter_kw,pack.inverterKw);
    assert.equal(item.inverter_model_reference,pack.inverterModelReference);
    assert.equal(item.module_model,'BAT-Q9');
    assert.equal(item.module_count,pack.count);
    assert.equal(item.commercial_capacity_kwh,pack.advertisedKwh);
    assert.equal(item.nominal_kwh,pack.nominal);
    assert.equal(item.usable_kwh,pack.usable);
    assert.equal(item.module_weight_kg,pack.moduleWeightKg);
    assert.equal(item.module_rated_power_kw,pack.moduleRatedPowerKw);
    assert.equal(item.battery_modules_rated_power_sum_kw,pack.batteryModulesRatedPowerSumKw);
    assert.equal(item.assortment_status,pack.assortmentStatus);
    assert.equal(item.public_price_release,'pending');
    assert.equal(item.installation_scope,'unconfirmed');
    assert.ok(Number.isSafeInteger(item.sale_ex_vat_eur)&&item.sale_ex_vat_eur>0);
    assert.ok(Number.isSafeInteger(Math.round(item.sale_inc_vat_eur*100)));
    assert.equal(Math.round(item.sale_inc_vat_eur*100),item.sale_ex_vat_eur*121,
      'Master VAT amount mismatch for '+item.sku);
  }
  assert.equal(seen.size,12);
  // Deliberately do not echo unapproved euro amounts in CI/public logs.
  console.log('PASS private pricing master: 12 SKU matches, technical figures, VAT arithmetic and pending release flags');
}
