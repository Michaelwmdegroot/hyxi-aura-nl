/**
 * Full browser → real Express API → injected SMTP stub → receipt verification.
 * No email leaves this process. Build first: npm run build && npm run test:browser.
 * Install the normal Playwright Chromium browser in CI with:
 *   npx playwright install --with-deps chromium
 * An existing local Chromium may be selected explicitly using
 * PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH. This suite never installs a browser itself.
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createApp } from '../server/app.mjs';
import { loadConfig } from '../server/config.mjs';
import { IVO_PUBLIC_CATALOG } from '../src/catalog-release.mjs';
import { IVO_MASTER_ID, IVO_CANDIDATES, findIvoVariants } from '../src/ivo-assortment-review.mjs';
import { euro } from '../src/assortment-prices.mjs';
import { assertSafeBrowserOrigin, installLeadFailClosedGuard } from './test-harness-safety.mjs';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const resultsDir = resolve(root, 'test-results', 'browser');
await readFile(resolve(dist, 'index.html')).catch(() => { throw new Error('Build the production site first: npm run build'); });
await mkdir(resultsDir, { recursive: true });

const report = { startedAt: new Date().toISOString(), transport: 'Injected in-process SMTP stub; no external mail', checks: [], accessibility: [], sceneEvidence: [], browserErrors: [] };
const fixtures = [];
let browser;
let currentPage;
let currentCheck = 'browser-launch';
const record = label => { report.checks.push(label); console.log(`PASS ${label}`); };
const numberFromText = value => Number(value.replace(/\s*kWh?\s*/g, '').replace(/\./g, '').replace(',', '.').trim());
const nl = value => new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 2 }).format(value);

async function fixture({ enabled = true } = {}) {
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  assertSafeBrowserOrigin(origin);
  const config = loadConfig({
    NODE_ENV: 'test', SITE_URL: origin, ALLOWED_ORIGINS: origin,
    LEAD_ENABLED: String(enabled), SMTP_HOST: 'smtp.example.test',
    SMTP_USER: 'sender@example.test', SMTP_PASS: 'local-browser-test-only',
    SMTP_FROM: 'sender@example.test', LEAD_TO: 'recipient@example.test',
    CSRF_SECRET: 'browser-test-only-csrf-secret-at-least-32-characters',
    SMTP_DAILY_LIMIT: '30', LEAD_RATE_LIMIT: '30', TRUST_PROXY: 'false',
  });
  const calls = [];
  let hold = null;
  const transport = { async sendMail(mail) {
    calls.push(mail);
    if (hold) await hold.promise;
    return { accepted: [config.smtp.to], rejected: [] };
  } };
  server.on('request', createApp({ config, transport, distDir: dist }));
  const value = {
    origin, calls,
    holdDelivery() {
      let release;
      const promise = new Promise(resolve => { release = resolve; });
      hold = { promise, release };
    },
    releaseDelivery() { hold?.release(); hold = null; },
    async close() {
      hold?.release();
      server.closeIdleConnections();
      const deadline = setTimeout(() => server.closeAllConnections(), 3000);
      deadline.unref();
      try { await new Promise(resolve => server.close(resolve)); } finally { clearTimeout(deadline); }
    },
  };
  fixtures.push(value);
  return value;
}

async function assertNoOverflow(page, label) {
  const geometry = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
  if (geometry.document > geometry.width + 1 || geometry.body > geometry.width + 1) {
    const overshoot = await page.evaluate(() => [...document.querySelectorAll('body *')].map(el => {
      const r = el.getBoundingClientRect();
      return {tag: el.tagName.toLowerCase(), className: typeof el.className === 'string' ? el.className.slice(0,75) : '',
        left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width)};
    }).filter(x => x.width > 0 && (x.right > innerWidth + 2 || x.left < -2)).sort((a,b)=>b.right-a.right).slice(0,18));
    assert.fail(`${label}: horizontal overflow ${JSON.stringify(geometry)} offenders ${JSON.stringify(overshoot)}`);
  }
  const dialog = page.locator('#lead-dialog');
  if (await dialog.isVisible()) {
    // Wait for opening movement before measuring modal bounds.
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished.catch(()=>{}))));
    const bounds = await dialog.boundingBox();
    assert.ok(bounds.x >= -1 && bounds.x + bounds.width <= geometry.width + 1, `${label}: dialog extends outside viewport: ${JSON.stringify({bounds,geometry})}`);
    const interior = await dialog.evaluate(el => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    assert.ok(interior.scroll <= interior.client + 1, `${label}: dialog content overflows horizontally`);
  }
}

async function assertReadableBenefitCards(page, label) {
  const measured = await page.locator('.benefit-card').evaluateAll(cards => cards.map(card => {
    const title = card.querySelector('h3');
    const description = card.querySelector('p:not(.benefit-footnote)');
    const icon = card.querySelector('.card-icon');
    const metrics = el => {
      const box = el.getBoundingClientRect();
      return { top: box.top, bottom: box.bottom, left: box.left, right: box.right, height: box.height };
    };
    return { name: card.className, card: metrics(card), icon: metrics(icon),
      iconDisplay: getComputedStyle(icon).display, title: metrics(title),
      description: metrics(description), display: getComputedStyle(card).display };
  }));
  assert.equal(measured.length, 3, label + ': three HYXI benefit cards should be present');
  for (const item of measured) {
    assert.equal(item.display, 'flex', label + ': the mobile card must use natural-height flex layout: ' + item.name);
    assert.equal(item.iconDisplay, 'none', label + ': decorative icon must not be visible on mobile: ' + item.name);
    assert.ok(item.title.top >= item.card.top + 12 && item.title.top <= item.card.top + 38,
      label + ': mobile heading should start near the top of the card: ' + JSON.stringify(item));
    assert.ok(item.title.bottom + 12 <= item.description.top, label + ': title overlaps body: ' + JSON.stringify(item));
    assert.ok(item.title.left >= item.card.left - 1 && item.description.right <= item.card.right + 1,
      label + ': text protrudes outside the card: ' + JSON.stringify(item));
  }
}

async function assertImages(page, label) {
  const images = page.locator('img');
  for (let index = 0; index < await images.count(); index++) {
    const image = images.nth(index);
    if (!await image.isVisible()) continue;
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(el => el.complete && el.naturalWidth > 0), { message: `${label}: image must load`, timeout: 10000 }).toBe(true);
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
}

async function accessibility(page, label) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const violations = result.violations.map(item => ({ id: item.id, impact: item.impact, description: item.description, helpUrl: item.helpUrl, nodes: item.nodes.map(node => ({ target: node.target, failureSummary: node.failureSummary })) }));
  report.accessibility.push({ label, violations, incompleteRuleIds: result.incomplete.map(item => item.id) });
  assert.deepEqual(violations, [], `${label}: axe WCAG A/AA violations; see test-results/browser/report.json`);
}

async function captureExperience(page, label) {
  await page.locator('.scenario-button[data-mode="solar"]').click();
  const toggle = page.locator('#battery-toggle');
  if (await toggle.getAttribute('aria-pressed') !== 'true') await toggle.click();
  const card = page.locator('#experience-card');
  await card.scrollIntoViewIfNeeded();
  const scene = page.locator('#energy-scene');
  await expect(scene).toHaveAttribute('data-ready', /^(?:true|fallback)$/, { timeout: 15000 });
  const evidence = await scene.evaluate(element => {
    const canvas = element.querySelector('canvas[data-energy-canvas]');
    const bounds = canvas?.getBoundingClientRect();
    return {
      ready: element.dataset.ready,
      canvas: canvas ? {
        drawingWidth: canvas.width, drawingHeight: canvas.height,
        displayWidth: bounds.width, displayHeight: bounds.height,
      } : null,
    };
  });
  evidence.label = label;
  evidence.scenario = 'solar';
  evidence.batteryEnabled = true;
  evidence.renderer = evidence.ready === 'true' ? 'Three.js WebGL canvas' : 'Architectural SVG fallback';
  evidence.fallbackVisible = await page.locator('#scene-fallback').isVisible();
  evidence.screenshot = `${label}-experience.png`;
  if (evidence.ready === 'true') {
    assert.ok(evidence.canvas?.drawingWidth > 0 && evidence.canvas?.drawingHeight > 0, `${label}: a ready WebGL scene has a non-empty drawing buffer`);
    await expect(scene.locator('canvas[data-energy-canvas]')).toBeVisible();
    assert.equal(evidence.fallbackVisible, false);
  } else await expect(page.locator('#scene-fallback .aura-svg-house')).toBeVisible();
  // Let the selected solar state reach the next paint without an arbitrary delay.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await card.screenshot({ path: resolve(resultsDir, evidence.screenshot) });
  report.sceneEvidence.push(evidence);
  record(`${label}: experience visual captured using ${evidence.renderer}`);
}

async function scenarios(page, label) {
  // Independent teaching expectations. The grid value is narrated in the page;
  // badge values and narrative must together describe an energy-balanced state.
  const cases = [
    { mode: 'solar', enabled: true, solar: 4.2, home: 1.2, battery: 3, grid: 0, charging: true, batteryLabel: 'AURA laadt op', narrative: /batterij slaat het overschot op/ },
    { mode: 'solar', enabled: false, solar: 4.2, home: 1.2, battery: 0, grid: -3, charging: false, batteryLabel: 'Geen batterijopslag', narrative: /3,0 kW terug/ },
    { mode: 'evening', enabled: true, solar: 0, home: 1.8, battery: 1.8, grid: 0, charging: false, batteryLabel: 'AURA levert stroom', narrative: /AURA levert in dit voorbeeld 1,8 kW/ },
    { mode: 'evening', enabled: false, solar: 0, home: 1.8, battery: 0, grid: 1.8, charging: false, batteryLabel: 'Geen batterijopslag', narrative: /volledig uit het net/ },
    { mode: 'backup', enabled: true, solar: 0, home: 0.6, battery: 0.6, grid: 0, charging: false, batteryLabel: 'AURA voedt back-up', narrative: /ontkoppelt veilig van het net/ },
    { mode: 'backup', enabled: false, solar: 0, home: 0, battery: 0, grid: 0, charging: false, batteryLabel: 'Geen back-upstroom', narrative: /geen batterij die de groepen overneemt/ },
  ];
  for (const state of cases) {
    await page.locator(`.scenario-button[data-mode="${state.mode}"]`).click();
    const toggle = page.locator('#battery-toggle');
    if ((await toggle.getAttribute('aria-pressed')) !== String(state.enabled)) await toggle.click();
    await expect(page.locator(`.scenario-button[data-mode="${state.mode}"]`)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#battery-label')).toHaveText(state.batteryLabel);
    await expect(page.locator('.flow-story')).toContainText(state.narrative);
    const shown = {};
    for (const field of ['solar', 'home', 'battery']) {
      shown[field] = numberFromText(await page.locator(`#scene-${field}`).innerText());
      assert.equal(shown[field], state[field], `${label}: ${state.mode}/${state.enabled} ${field}`);
    }
    const signedBattery = state.charging ? shown.battery : -shown.battery;
    assert.ok(Math.abs(shown.solar + state.grid - shown.home - signedBattery) < 1e-8, `${label}: rendered energy balance`);
    await expect(page.locator('#home-label')).toHaveText(state.mode === 'backup' ? 'Back-upgroepen' : 'Je woning');
    const fallback = page.locator('#scene-fallback .aura-svg-house');
    if (await fallback.isVisible()) {
      await expect(fallback).toHaveAttribute('data-mode', state.mode);
      await expect(fallback).toHaveAttribute('data-battery', String(state.enabled));
      const enabledFlows = await fallback.locator('[data-flow]:not([hidden])').evaluateAll(elements => elements.map(element => element.dataset.flow).sort());
      const expectedFlows = state.mode === 'solar' ? ['solar-house', state.enabled ? 'solar-battery' : 'grid-house'] : state.enabled ? ['battery-house'] : state.mode === 'evening' ? ['grid-house'] : [];
      assert.deepEqual(enabledFlows, expectedFlows.sort(), `${label}: fallback diagram must match the narrated flows`);
    }
    await assertNoOverflow(page, `${label}/${state.mode}/${state.enabled}`);
  }
  record(`${label}: all six energy scenarios match their visible values and conserve energy`);
}

async function setModules(page, phase, count) {
  await page.locator('.module-option:has(input[value="' + phase + '"])').click();
  const slider = page.locator('#module-count');
  await slider.focus();
  await slider.press('Home');
  for(let index=1;index<count;index++) await slider.press('ArrowRight');
}

async function configurations(page,label) {
  if(IVO_PUBLIC_CATALOG){
    for(const p of IVO_CANDIDATES){
      const option=page.locator(`.package-option[data-sku="${p.sku}"]`);
      await option.click();
      await expect(option).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('#form-configuration')).toContainText(p.sku);
      await expect(page.locator('#selected-system-price')).toContainText(euro(p.incVatCents));
      await expect(page.locator('#offer-inverter')).toContainText(p.inverterModelReference);
      await expect(page.locator('#stack-modules .stack-module')).toHaveCount(p.count);
      await assertNoOverflow(page,label+'/exact-package/'+p.sku);
    }
    record(label+': all 48 exact 1-/3-phase SKU and inverter selections, prices and module stacks');
    return;
  }
  for(const phase of ['single','three']){
    for(let count=1;count<=6;count++){
      await setModules(page,phase,count);
      const nominal=Math.round(9.04*count*100)/100;
      const usable=Math.round(8.6*count*10)/10;
      await expect(page.locator('#nominal-capacity')).toHaveText(nl(nominal));
      await expect(page.locator('#usable-capacity')).toHaveText(nl(usable)+' kWh');
      await expect(page.locator('#stack-count')).toHaveText(count+'× BAT-Q9');
      await expect(page.locator('#stack-modules .stack-module')).toHaveCount(count);
      await expect(page.locator('#offer-inverter')).toContainText(phase==='single'?'5 kW':'10 kW');
      await expect(page.locator('#module-count-label')).toContainText((count*9)+' kWh');
      await expect(page.locator('#selected-system-price')).toContainText(IVO_PUBLIC_CATALOG?'standaardinstallatie':'Inclusief standaardinstallatie');
      await assertNoOverflow(page,label+'/'+phase+'/'+count);
    }
  }
  for(const phase of ['single','three']){
    for(let count=1;count<=6;count++){
      const option=page.locator(`.package-option[data-phase="${phase}"][data-count="${count}"]`);
      await option.click();
      await expect(option).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('#form-configuration')).toContainText(
        (phase==='single'?'1 fase':'3 fasen')+' · '+count*9+' kWh');
      await expect(page.locator('#form-configuration')).toContainText('HYX-AUR-');
      await assertNoOverflow(page,label+'/package-option/'+phase+'/'+count);
    }
  }
  await setModules(page,'three',6);
  await page.locator('.module-option:has(input[value="single"])').click();
  await expect(page.locator('#module-count')).toHaveValue('6');
  record(label+': twelve owner-approved Q9 interest configurations; six packs per phase');
}

async function contactJourney(page, fixture, label, phase, count) {
  await page.route('https://www.googletagmanager.com/**', route => route.abort());
  const assertNoProductionLead = await installLeadFailClosedGuard(page);
  const adsConsent = page.getByRole('button', { name: 'Accepteren', exact: true });
  if (await adsConsent.isVisible()) {
    await adsConsent.click();
    await expect.poll(() => page.evaluate(() => window.hyxiAdsConsent?.status)).toBe('granted');
  }
  await page.evaluate(() => {
    window.__acceptedSignals=[];
    window.addEventListener('hyxi:lead-accepted', event => window.__acceptedSignals.push(event.detail));
  });
  await setModules(page, phase, count);
  const chosenPack=IVO_PUBLIC_CATALOG?findIvoVariants(phase,count)[0]:null;
  if(chosenPack)await page.locator('.package-option[data-sku="'+chosenPack.sku+'"]').click();
  // Test the selected package's own primary CTA rather than the fixed header, whose
  // Chromium mobile hit-testing can be obscured during automatic scroll correction.
  const opener = page.locator('.config-cta[data-open-lead]');
  await opener.click();
  await expect(page.locator('#lead-title')).toBeFocused();
  await expect(page.locator('#lead-dialog')).toHaveAttribute('aria-labelledby', 'lead-title');
  await expect(page.locator('#step-label')).toHaveText('Stap 1 van 3');
  await accessibility(page, `${label}/dialog-step-1`);
  await assertNoOverflow(page, `${label}/dialog-step-1`);
  // Native Escape close must restore the trigger's focus as well as pointer close.
  await page.keyboard.press('Escape');
  await expect(page.locator('#lead-dialog')).not.toBeVisible();
  await expect(opener).toBeFocused();
  await opener.click();
  const closeButton=page.getByRole('button',{name:'Aanvraag sluiten'});
  await expect(closeButton).toBeVisible();
  const closeBounds=await closeButton.boundingBox();
  const stepBounds=await page.locator('#step-label').boundingBox();
  assert.ok(closeBounds.width>=38 && Math.abs(closeBounds.width-closeBounds.height)<1,'Close button stays circular');
  assert.ok(Math.abs((closeBounds.y+closeBounds.height/2)-(stepBounds.y+stepBounds.height/2))<1,'Close button and step label are vertically aligned');
  await closeButton.click();
  await expect(page.locator('#lead-dialog')).not.toBeVisible();
  await expect(opener).toBeFocused();
  await opener.click();
  await page.locator('label:has(input[name="goal"][value="backup"])').click();
  await page.locator('label:has(input[name="solar"][value="planned"])').click();
  await page.locator('#form-next').click();
  await expect(page.locator('#home-step-title')).toBeFocused();
  await expect(page.locator('#lead-dialog')).toHaveAttribute('aria-labelledby', 'home-step-title');
  const callsBefore = fixture.calls.length;
  for (const invalid of ['499', '100001', '3500.5']) {
    await page.locator('#annualUsage').fill(invalid);
    await page.locator('#form-next').click();
    await expect(page.locator('#step-label')).toHaveText('Stap 2 van 3');
    await expect(page.locator('#annualUsage')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#form-error')).toContainText('500 tot 100.000');
    await expect(page.locator('#annualUsage')).toBeFocused();
    assert.equal(fixture.calls.length, callsBefore, 'Invalid usage must never send mail');
  }
  await page.locator('#annualUsage').fill('4200');
  await page.locator('label:has(input[name="phase"][value="' + phase + '"])').click();
  await page.locator('#form-next').click();
  await expect(page.locator('#contact-step-title')).toBeFocused();
  await expect(page.locator('#lead-dialog')).toHaveAttribute('aria-labelledby', 'contact-step-title');
  const nominal = Math.round(9.04 * count * 100) / 100;
  await expect(page.locator('#form-configuration')).toContainText((phase === 'single' ? '1 fase' : '3 fasen') + ' · ' + (count * 9) + ' kWh');
  await page.locator('#fullName').fill(`Browsercontrole ${label}`);
  await page.locator('#city').fill('Leiden');
  await page.locator('#postcode').fill('1234 AB');
  await page.locator('#email').fill(`${label}@example.test`);
  await page.locator('#phone').fill('06 1234 5678');
  await expect(page.locator('.contact-grid input')).toHaveCount(6);
  assert.deepEqual(await page.locator('.contact-grid input').evaluateAll(inputs=>inputs.map(input=>input.id)), ["fullName","city","streetAddress","postcode","phone","email"], 'Advice field and keyboard order');
  await page.locator('#form-submit').click();
  await expect(page.locator('#streetAddress')).toBeFocused();
  assert.equal(fixture.calls.length,callsBefore,'Missing address must not send mail');
  await page.locator('#streetAddress').fill('Teststraat 12A');
  await page.locator('#form-submit').click();
  await expect(page.locator('#form-error')).toContainText('Geef aan dat Thuisbatterij Team contact mag opnemen');
  await expect(page.locator('#consent')).toBeFocused();
  assert.equal(fixture.calls.length, callsBefore, 'No consent must never send mail');
  assert.deepEqual(await page.evaluate(() => window.__acceptedSignals), [], 'Invalid/no-consent must never count a lead');
  await page.locator('#consent').check();
  await accessibility(page, `${label}/dialog-contact`);
  await assertNoOverflow(page, `${label}/dialog-contact`);
  await page.screenshot({ path: resolve(resultsDir, `${label}-contact.png`) });

  fixture.holdDelivery();
  const responsePromise = page.waitForResponse(response => response.url() === `${fixture.origin}/api/leads` && response.request().method() === 'POST');
  await page.locator('#form-submit').click();
  await expect.poll(() => fixture.calls.length, { timeout: 10000 }).toBe(callsBefore + 1);
  await expect(page.locator('#lead-form')).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('#form-submit')).toBeDisabled();
  await expect(page.locator('#success-state')).not.toBeVisible();
  fixture.releaseDelivery();
  const response = await responsePromise;
  assert.equal(response.status(), 201);
  const receipt = await response.json();
  assert.match(receipt.requestId, /^AURA-[0-9a-f-]{36}$/);
  await expect(page.locator('#success-state')).toBeVisible();
  const adviceSignals = await page.evaluate(() => window.__acceptedSignals);
  assert.equal(adviceSignals.length, 1, 'Accepted advice fires exactly one first-party event');
  assert.equal(adviceSignals[0].intent, 'advice');
  assert.match(adviceSignals[0].conversionRef, /^hxa_[A-Za-z0-9_-]{20,100}$/);
  const adviceConversions = await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'hyxi_lead_success'));
  assert.equal(adviceConversions.length, 1, 'Accepted advice publishes exactly one GTM dataLayer conversion');
  assert.equal(adviceConversions[0].hyxi_lead_intent, 'advice');
  assert.equal(adviceConversions[0].hyxi_conversion_ref, adviceSignals[0].conversionRef);
  assert.doesNotMatch(JSON.stringify(adviceConversions[0]), /Browsercontrole|@example\.test|0612345678|1234AB|Teststraat|AURA-/i,
    'GTM conversion payload must not contain contact data or the internal receipt');
  await page.evaluate(reference => window.dispatchEvent(new CustomEvent('hyxi:lead-accepted', {
    detail: { intent: 'advice', conversionRef: reference },
  })), adviceSignals[0].conversionRef);
  assert.equal(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'hyxi_lead_success').length), 1,
    'Retrying the same accepted advice reference must remain deduplicated');
  await expect(page.locator('#lead-dialog')).toHaveAttribute('aria-labelledby', 'success-title');
  await expect(page.locator('#request-id')).toHaveText(receipt.requestId);
  await expect(page.locator('#success-title')).toBeFocused();
  const submitted = response.request().postDataJSON();
  assert.deepEqual(submitted.profile, { solar: 'planned', annualUsage: 4200, goal: 'backup', phase, moduleType: 9, moduleCount: count, offerPhase: phase,
     ...(chosenPack?{catalogVersion:IVO_MASTER_ID,selectedSku:chosenPack.sku,inverterKw:chosenPack.inverterKw,inverterModelReference:chosenPack.inverterModelReference}:{}) });
  assert.equal(submitted.postcode, '1234AB');
  assert.equal(submitted.city, 'Leiden');
  assert.equal(submitted.streetAddress, 'Teststraat 12A');
  assert.equal(submitted.consent, true);
  assert.deepEqual(submitted.attribution, { utm_source: 'browser-qa', utm_medium: 'test' });
  const mail = fixture.calls.at(-1);
  assert.equal(mail.to, 'recipient@example.test');
  assert.equal(mail.replyTo.address, `${label}@example.test`);
  assert.match(mail.text, /Bron: https:\/\/hyxi-aura\.nl/);
  assert.ok(mail.text.includes(receipt.requestId));
  assert.match(mail.text,/Straatnaam \+ huisnummer: Teststraat 12A/);
  assert.ok(mail.text.includes(`${count} × BAT-Q9`));
  assert.ok(mail.text.includes(chosenPack?chosenPack.inverterModelReference:(phase === 'single' ? '1 fase · 5 kW omvormer' : '3 fasen · 10 kW omvormer')));
  assert.equal(await page.locator('#fullName').inputValue(), '');
  const browserStorage = await page.evaluate(() => ({
    local: localStorage.length,
    localKeys: Object.keys(localStorage),
    consent: localStorage.getItem('hyxi_ads_consent_v1'),
    sessionAttribution: sessionStorage.getItem('hyxi_campaign_attribution_v1'),
    values: Object.values(localStorage).concat(Object.values(sessionStorage)).join(' '),
  }));
  assert.deepEqual(browserStorage.localKeys, ['hyxi_ads_consent_v1'], 'Only the explicit ads consent choice may be stored in localStorage');
  assert.equal(browserStorage.consent, 'granted', 'The stored local choice must reflect explicit measurement consent');
  assert.equal(browserStorage.sessionAttribution, null, 'Campaign attribution must not persist in sessionStorage before consent');
  assert.doesNotMatch(browserStorage.values, /Browsercontrole|@example\.test|0612345678|1234AB/, 'Contact data must not enter browser storage');
  assert.ok(!page.url().includes('example.test'), 'Contact data must not appear in the URL');
  await page.screenshot({ path: resolve(resultsDir, `${label}-success.png`) });
  await page.locator('#success-close').click();
  await expect(page.locator('#lead-dialog')).not.toBeVisible();
  await expect(opener).toBeFocused();
  assert.equal(fixture.calls.length, callsBefore + 1);
  assertNoProductionLead();
  record(`${label}: validated dialog → API → accepted SMTP recipient → matching receipt, with focus restored`);
}

async function acceptAdsConsent(page) {
  const button = page.getByRole('button', { name: 'Accepteren', exact: true });
  if (await button.isVisible()) {
    await button.click();
    await expect.poll(() => page.evaluate(() => window.hyxiAdsConsent?.status)).toBe('granted');
  }
}

async function consentJourney(origin) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'nl-NL' });
  const page = await context.newPage();
  const gtmRequests = [];
  await page.route('https://www.googletagmanager.com/**', route => route.abort());
  page.on('request', request => { if (request.url().includes('googletagmanager.com')) gtmRequests.push(request.url()); });
  await page.goto(origin, { waitUntil: 'load' });
  await expect(page.getByRole('button', { name: 'Weigeren', exact: true })).toBeVisible();
  assert.equal(gtmRequests.length, 0, 'First visit without a choice must not request Google Tag Manager');
  const defaults = await page.evaluate(() => window.dataLayer?.find(item => Array.isArray(item) && item[0] === 'consent' && item[1] === 'default')?.[2]);
  assert.deepEqual(defaults, { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });
  await page.getByRole('button', { name: 'Weigeren', exact: true }).click();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('hyxi:lead-accepted', {
    detail: { intent: 'advice', conversionRef: 'hxa_consent_denied_reference_0001' },
  })));
  assert.equal(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'hyxi_lead_success').length), 0,
    'Denied consent must suppress lead conversion dataLayer output');
  assert.equal(gtmRequests.length, 0, 'Refusing measurement must keep Google unloaded');
  await page.getByRole('button', { name: 'Cookievoorkeuren wijzigen', exact: true }).click();
  await page.getByRole('button', { name: 'Accepteren', exact: true }).click();
  await expect.poll(() => gtmRequests.length).toBe(1);
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('hyxi:lead-accepted', {
    detail: { intent: 'advice', conversionRef: 'hxa_consent_granted_reference_0001' },
  })));
  assert.equal(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'hyxi_lead_success').length), 1,
    'Granted consent must publish an accepted lead to the dataLayer');
  await page.getByRole('button', { name: 'Cookievoorkeuren wijzigen', exact: true }).click();
  await page.getByRole('button', { name: 'Weigeren', exact: true }).click();
  assert.equal(await page.evaluate(() => window.hyxiAdsConsent?.status), 'denied', 'Revoking measurement must update consent state');
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('hyxi:lead-accepted', {
    detail: { intent: 'quote', conversionRef: 'hxa_consent_revoked_reference_0001' },
  })));
  assert.equal(await page.evaluate(() => window.dataLayer.filter(item => item?.event === 'hyxi_lead_success').length), 1,
    'Revoked consent must suppress later lead conversion dataLayer output');
  record('Consent Mode v2: denied by default, opt-in loads one GTM container, revoke returns to denied');
  await context.close();
}

try {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined;
  browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  const live = await fixture();
  assertSafeBrowserOrigin(live.origin);
  await consentJourney(live.origin);
  for (const viewport of [{ label: 'desktop', width: 1440, height: 1000 }, { label: 'mobile', width: 390, height: 844 }]) {
    currentCheck = viewport.label;
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'nl-NL', isMobile: viewport.label === 'mobile', hasTouch: viewport.label === 'mobile' });
    context.setDefaultTimeout(10000);
    context.setDefaultNavigationTimeout(30000);
    const page = await context.newPage();
    currentPage = page;
    page.on('pageerror', error => report.browserErrors.push({ viewport: viewport.label, message: error.message }));
    await page.goto(`${live.origin}/?utm_source=browser-qa&utm_medium=test`, { waitUntil: 'load' });
    await page.evaluate(async () => { await document.fonts.ready; });
    await assertImages(page, viewport.label);
    // Premium polish: original product remains, decorative stamps disappear,
    // and TBT/backup facts are available to a real visitor.
    await expect(page.locator('.hero-eyebrow, .hero-scroll, .product-label, .section-number, .operator-proof-icon')).toHaveCount(0);
    await expect(page.locator('.site-footer .footer-presenter .tbt-wordmark')).toHaveAttribute('alt','Thuisbatterij Team');
    await expect(page.locator('.site-header .tbt-wordmark')).toBeVisible();
    await expect(page.locator('.site-footer .footer-presenter .presenter-verb')).toHaveText('presenteert');
    await expect(page.locator('.site-footer .footer-presenter .presenter-product')).toHaveText('HYXI AURA');
    await expect(page.locator('.site-footer .brand-symbol')).toHaveCount(0);
    await expect(page.locator('#backup-usp')).toContainText('Back-up ingebouwd');
    await expect(page.locator('#backup-usp')).toContainText('ATS');
    await expect(page.locator('.feature-strip')).toContainText('Back-up bij stroomuitval');
    await expect(page.locator('.benefit-backup h3')).toContainText('Back-up is');
    await expect(page.locator('.benefit-backup h3')).toContainText('ingebouwd.');
    await expect(page.locator('.benefit-backup')).toContainText('geïntegreerd');
    await expect(page.locator('.benefit-backup .backup-learn-link')).toHaveAttribute('href','/kennis/noodstroom/?utm_source=browser-qa&utm_medium=test');
    await expect(page.locator('.benefit-backup .benefit-footnote')).toContainText('geschikte installatie');
    if (viewport.width <= 700) await assertReadableBenefitCards(page, viewport.label);
    else {
      await expect(page.locator('.benefit-card > .card-icon')).toHaveCount(3);
      await expect(page.locator('.benefit-card > .card-icon').first()).toBeVisible();
    }
    await expect(page.locator('.config-preview .preview-live')).toHaveText('1 fase · 5 kW');
    const footerOwner=await page.locator('.site-footer .footer-presenter .tbt-wordmark').boundingBox();
    const footerLine=await page.locator('.site-footer .footer-presenter .presenter-subline').boundingBox();
    assert.ok(footerLine.y >= footerOwner.y + footerOwner.height - 2, 'Footer HYXI credit must sit below TBT owner');
    assert.ok(footerLine.width <= footerOwner.width + 2, 'Footer credit cannot exceed TBT wordmark width');
    const heroBar = await page.locator('.hero-bottom').boundingBox();
    const heroTrust = await page.locator('.hero-bottom .team-endorsement').boundingBox();
    if (viewport.width >= 701) assert.ok(heroTrust.x > heroBar.x + heroBar.width/2,
      'Desktop hero must retain its right-hand TBT endorsement');
    else assert.ok(Math.abs((heroTrust.x + heroTrust.width/2) - (heroBar.x + heroBar.width/2)) < 10,
      'Mobile hero TBT endorsement remains visually centered');
    await page.locator('.site-footer').screenshot({path:resolve(resultsDir,`${viewport.label}-footer-polish.png`)});
    await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    // Responsive navigation: no stale hashes, no horizontal overflow or inaccessible menu.
    await expect(page.locator('.desktop-nav a')).toHaveCount(5);
    await expect(page.locator('#voordelen')).toHaveCount(1);
    await expect(page.locator('#team')).toHaveCount(1);
    const menuButton=page.locator('#launch-menu-toggle');
    const menu=page.locator('#launch-mobile-nav');
    if(viewport.width<=1100){
      await expect(menuButton).toBeVisible();
      await expect(menu).toBeHidden();
      await menuButton.click();
      await expect(menuButton).toHaveAttribute('aria-expanded','true');
      await expect(menu).toBeVisible();
      await expect(menu.locator('a')).toHaveCount(5);
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await expect(menuButton).toHaveAttribute('aria-expanded','false');
      await expect(menuButton).toBeFocused();
    } else {
      await expect(menuButton).toBeHidden();
      await expect(page.locator('.desktop-nav')).toBeVisible();
    }
    record(`${viewport.label}: new TBT SVG wordmark, accessible five-link menu, footer trust and backup USP`);
    // Product stage is the accessible control; no floating selector remains.
    const heroProduct = page.locator('#hero-product-image');
    const productStage = page.locator('#hero-product-stage');
    await expect(page.locator('.hero-view-switcher')).toHaveCount(0);
    await expect(productStage).toHaveAttribute('role', 'slider');
    await productStage.focus();
    for (const [key, view, src, value] of [
      ['ArrowRight', 'angle', '/images/aura-angle.webp', '2'],
      ['ArrowLeft', 'front', '/images/aura-front.webp', '1'],
      ['ArrowLeft', 'side', '/images/aura-side.webp', '0'],
      ['Home', 'side', '/images/aura-side.webp', '0'],
      ['End', 'angle', '/images/aura-angle.webp', '2'],
      ['ArrowLeft', 'front', '/images/aura-front.webp', '1']
    ]) {
      await productStage.press(key);
      await expect(productStage).toHaveAttribute('data-active-view', view);
      await expect(productStage).toHaveAttribute('aria-valuenow', value);
      await expect(heroProduct).toHaveAttribute('src', src);
      await expect(heroProduct).toHaveAttribute('alt', /HYXI AURA/);
      await expect.poll(() => heroProduct.evaluate(img => img.complete && img.naturalWidth > 0), { timeout: 10000 }).toBe(true);
      await assertNoOverflow(page, viewport.label + '/hero-' + view);
    }
    await productStage.evaluate(node => node.blur());
    record(viewport.label + ': all three HYXI product views accessible from an invisible-zone keyboard slider');
    await assertNoOverflow(page, viewport.label);
    await accessibility(page, `${viewport.label}/initial-page`);
    await page.screenshot({ path: resolve(resultsDir, `${viewport.label}-page.png`), fullPage: true });
    record(`${viewport.label}: no horizontal overflow, no broken visible images, initial WCAG A/AA checks`);
    await scenarios(page, viewport.label);
    await captureExperience(page, viewport.label);
    await configurations(page, viewport.label);
    await contactJourney(page, live, viewport.label, viewport.label === 'desktop' ? 'single' : 'three', viewport.label === 'desktop' ? 2 : 3);
    await context.close();
  }
  // Narrow-phone and tablet guards complement the complete journeys above.
  // The legal pages are tested at these widths too, where wrapping and readable
  // contrast are most likely to regress.
  for (const viewport of [{ label: 'narrow', width: 320, height: 812 }, { label: 'tablet', width: 768, height: 1024 }]) {
    currentCheck = `${viewport.label}-layout-and-legal`;
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: 'reduce', locale: 'nl-NL' });
    context.setDefaultTimeout(10000);
    context.setDefaultNavigationTimeout(30000);
    const page = await context.newPage();
    currentPage = page;
    page.on('pageerror', error => report.browserErrors.push({ viewport: viewport.label, message: error.message }));
    await page.goto(live.origin);
    await assertImages(page, viewport.label);
    await assertNoOverflow(page, viewport.label);
    if(viewport.width <= 1100){
      await expect(page.locator('#launch-menu-toggle')).toBeVisible();
      await page.locator('#launch-menu-toggle').click();
      await expect(page.locator('#launch-mobile-nav a')).toHaveCount(5);
      await assertNoOverflow(page,viewport.label+'/menu-open');
      await page.keyboard.press('Escape');
      await expect(page.locator('#launch-mobile-nav')).toBeHidden();
    }
    if (viewport.width <= 700) await assertReadableBenefitCards(page, viewport.label);
    await setModules(page, 'three', 3);
    if(IVO_PUBLIC_CATALOG)await page.locator('.package-option[data-sku="HYX-AUR-27-100-3"]').click();
    await expect(page.locator('#nominal-capacity')).toHaveText('27,12');
    await assertNoOverflow(page, `${viewport.label}/maximum-stack`);
    if (viewport.width <= 700) {
      const [moduleChoice, preview, slider] = await Promise.all(['.module-fieldset', '.config-preview', '.count-control'].map(selector => page.locator(selector).boundingBox()));
      assert.ok(preview.y >= moduleChoice.y + moduleChoice.height - 1, 'Compact mobile preview follows module choice');
      assert.ok(slider.y >= preview.y + preview.height - 1, 'Slider follows the compact live preview');
      assert.ok(preview.height <= 380, `Mobile preview should remain concise with the now-visible approved all-in price, got ${preview.height}px`);
       await expect(page.locator('#selected-system-price')).toContainText(IVO_PUBLIC_CATALOG?'standaardinstallatie':'Inclusief standaardinstallatie');
    }
    await page.locator('#samenstellen').screenshot({ path: resolve(resultsDir, `${viewport.label}-configurator.png`) });
    for (const legalRoute of ['/privacy/', '/bronnen/', '/offerte/']) {
      await page.goto(`${live.origin}${legalRoute}`);
      await page.evaluate(async () => { await document.fonts.ready; });
      await assertNoOverflow(page, `${viewport.label}${legalRoute}`);
      await accessibility(page, `${viewport.label}${legalRoute}`);
      await page.screenshot({ path: resolve(resultsDir, `${viewport.label}-${legalRoute.split('/')[1]}.png`), fullPage: true });
    }
    record(`${viewport.label}: layout guard, maximum configuration, privacy and source-page overflow/accessibility`);
    await context.close();
  }
  if(IVO_PUBLIC_CATALOG){
    currentCheck='matrix-model-links';
    const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'nl-NL'});
    const matrixPage=await ctx.newPage();currentPage=matrixPage;
    await matrixPage.route('https://www.googletagmanager.com/**',r=>r.abort());
    await matrixPage.goto(live.origin+'/modellen/');
    await expect(matrixPage.locator('.aura-price-matrix tbody tr')).toHaveCount(8);
    await expect(matrixPage.locator('.aura-price-matrix a[data-sku]')).toHaveCount(48);
    await assertNoOverflow(matrixPage,'mobile/matrix-models');
    for(const sku of ['HYX-AUR-54-050-1','HYX-AUR-18-120-3']){
      const p=IVO_CANDIDATES.find(p=>p.sku===sku);
      const href=await matrixPage.locator('a[data-sku="'+sku+'"]').getAttribute('href');
      await matrixPage.goto(new URL(href,live.origin).href);
      await expect(matrixPage.locator('#phase')).toHaveValue(p.phase);
      await expect(matrixPage.locator('#moduleCount')).toHaveValue(String(p.count));
      await expect(matrixPage.locator('#ivoInverter')).toHaveValue(p.sku);
      await expect(matrixPage.locator('#selectionPrice')).toContainText(euro(p.incVatCents));
      await matrixPage.goto(live.origin+'/modellen/');
    }
    await ctx.close();
    record('48-price model matrix and exact quote deep-links for newly added SKUs');
  }
  currentCheck = 'standalone-quote-journey';
  const quoteContext=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'nl-NL'});
  const quotePage=await quoteContext.newPage();
  const assertNoProductionQuote = await installLeadFailClosedGuard(quotePage);
  currentPage=quotePage;
  quotePage.on('pageerror',error=>report.browserErrors.push({viewport:'quote',message:error.message}));
  await quotePage.goto(live.origin+'/offerte/?moduleType=7&moduleCount=6');
  await expect(quotePage.locator('#moduleType')).toHaveValue('9');
  await expect(quotePage.locator('#moduleCount')).toHaveValue(IVO_PUBLIC_CATALOG?'':'1');
  await quotePage.goto(live.origin+'/offerte/?phase=three&moduleType=9&moduleCount=3');
  await quotePage.route('https://www.googletagmanager.com/**', route => route.abort());
  await acceptAdsConsent(quotePage);
  await quotePage.evaluate(() => {window.__acceptedSignals=[];window.addEventListener('hyxi:lead-accepted', e=>window.__acceptedSignals.push(e.detail));});
  await expect(quotePage.locator('#moduleType')).toHaveValue('9');
  await expect(quotePage.locator('#moduleCount')).toHaveValue('3');
  if(IVO_PUBLIC_CATALOG)await quotePage.locator('#ivoInverter').selectOption('HYX-AUR-27-100-3');
   await expect(quotePage.locator('#selectionLabel')).toContainText(IVO_PUBLIC_CATALOG?'27 kWh':'27,12 kWh');
  await quotePage.locator('#solar').selectOption('yes');
  await quotePage.locator('#phase').selectOption('three');
  await quotePage.locator('#annualUsage').fill('3500');
  await expect(quotePage.locator("#offerPhase")).toHaveValue("three");
  await quotePage.locator('#moduleCount').selectOption('2');
   if(IVO_PUBLIC_CATALOG)await quotePage.locator('#ivoInverter').selectOption('HYX-AUR-18-100-3');
  await quotePage.locator('#projectDetails').fill('Fictieve behoefte: passende installatie beoordelen.');
  assert.deepEqual(await quotePage.locator('#quoteForm input').evaluateAll(inputs=>inputs.map(input=>input.id).filter(id=>["fullName","city","streetAddress","postcode","phone","email"].includes(id))), ["fullName","city","streetAddress","postcode","phone","email"], 'Quote field and keyboard order');
  await quotePage.locator('#fullName').fill('Fictieve Browserofferte');
  await quotePage.locator('#city').fill('Utrecht');
  await quotePage.locator('#email').fill('browserofferte@example.test');
  await quotePage.locator('#phone').fill('0612345678');
  await quotePage.locator('#postcode').fill('1234AB');
  await quotePage.locator('#streetAddress').fill('Teststraat 34B');
  await quotePage.locator('#consent').check();
  await assertNoOverflow(quotePage,'mobile/offerte-complete');
  await quotePage.locator('#submitQuote').click();
  await expect(quotePage.locator('#quoteResult')).toBeVisible({timeout:15000});
  const quoteSignals = await quotePage.evaluate(() => window.__acceptedSignals);
  assert.equal(quoteSignals.length, 1, 'Accepted quote fires exactly one first-party event');
  assert.equal(quoteSignals[0].intent, 'quote');
  assert.match(quoteSignals[0].conversionRef, /^hxa_[A-Za-z0-9_-]{20,100}$/);
  const quoteConversions = await quotePage.evaluate(() => window.dataLayer.filter(item => item?.event === 'hyxi_lead_success'));
  assert.equal(quoteConversions.length, 1, 'Accepted quote publishes exactly one GTM dataLayer conversion');
  assert.equal(quoteConversions[0].hyxi_lead_intent, 'quote');
  assert.equal(quoteConversions[0].hyxi_conversion_ref, quoteSignals[0].conversionRef);
  assert.doesNotMatch(JSON.stringify(quoteConversions[0]), /Fictieve|@example\.test|0612345678|1234AB|Teststraat|AURA-/i,
    'GTM quote conversion payload must not contain contact data or the internal receipt');
  await quotePage.evaluate(reference => window.dispatchEvent(new CustomEvent('hyxi:lead-accepted', {
    detail: { intent: 'quote', conversionRef: reference },
  })), quoteSignals[0].conversionRef);
  assert.equal(await quotePage.evaluate(() => window.dataLayer.filter(item => item?.event === 'hyxi_lead_success').length), 1,
    'Retrying the same accepted quote reference must remain deduplicated');
  await expect(quotePage.locator('#quoteReceipt')).toHaveText(/^AURA-[a-f0-9-]{36}$/);
  const sentQuote=live.calls.find(mail=>/Nieuwe HYXI AURA offerteaanvraag/.test(mail.text));
  assert.ok(sentQuote,'A quote must be sent via the existing API and injected SMTP transport');
  assert.match(sentQuote.text,/Straatnaam \+ huisnummer: Teststraat 34B/);
  assert.match(sentQuote.text,/Fictieve behoefte: passende installatie beoordelen/);
  assertNoProductionQuote();
  await accessibility(quotePage,'mobile/offerte-confirmation');
  await quotePage.screenshot({path:resolve(resultsDir,'mobile-offerte-success.png'),fullPage:true});
  record('Standalone quote: responsive form → CSRF API → quote-classified mail → matching receipt');
  await quoteContext.close();
  currentCheck = 'no-webgl-fallback';
  const fallbackContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'nl-NL' });
  fallbackContext.setDefaultTimeout(10000);
  fallbackContext.setDefaultNavigationTimeout(30000);
  await fallbackContext.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (['webgl', 'webgl2', 'experimental-webgl'].includes(type)) return null;
      return originalGetContext.call(this, type, ...args);
    };
  });
  const fallbackPage = await fallbackContext.newPage();
  currentPage = fallbackPage;
  fallbackPage.on('pageerror', error => report.browserErrors.push({ viewport: 'no-webgl', message: error.message }));
  await fallbackPage.goto(live.origin);
  await fallbackPage.locator('#experience-card').scrollIntoViewIfNeeded();
  await expect(fallbackPage.locator('#energy-scene')).toHaveAttribute('data-ready', 'fallback');
  await expect(fallbackPage.locator('#scene-fallback .aura-svg-house')).toBeVisible();
  await expect(fallbackPage.locator('#energy-scene canvas')).toHaveCount(0);
  await scenarios(fallbackPage, 'no-webgl');
  await captureExperience(fallbackPage, 'no-webgl');
  await fallbackPage.screenshot({ path: resolve(resultsDir, 'mobile-no-webgl.png') });
  record('WebGL unavailable: architectural SVG and all six scenarios remain functional');
  await fallbackContext.close();
  currentCheck = 'disabled-mail-fallback';
  const unavailable = await fixture({ enabled: false });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'nl-NL' });
  context.setDefaultTimeout(10000);
  context.setDefaultNavigationTimeout(30000);
  const page = await context.newPage();
  currentPage = page;
  await page.goto(unavailable.origin);
  await page.locator('.site-header [data-open-lead]').click();
  await page.locator('#form-next').click();
  await page.locator('#annualUsage').fill('');
  await page.locator('#form-next').click();
  await expect(page.locator('#form-submit')).toBeDisabled();
  await expect(page.locator('#unavailable-contact')).toBeVisible();
  await expect(page.locator('#form-error')).toContainText('Online aanvragen is op dit moment niet beschikbaar');
  await expect(page.locator('#unavailable-contact a[href^="tel:"]')).toHaveAttribute('href', 'tel:+31858000563');
  assert.equal(new URL(await page.locator('#unavailable-contact a[href^="https:"]').getAttribute('href')).hostname, 'thuisbatterijteam.nl');
  assert.equal(unavailable.calls.length, 0);
  await assertNoOverflow(page, 'disabled-mail-fallback');
  await page.screenshot({ path: resolve(resultsDir, 'mobile-disabled-fallback.png') });
  record('Disabled mail: clear direct-contact fallback, no false receipt and no mail');
  await context.close();
  assert.deepEqual(report.browserErrors, [], 'Unexpected browser exceptions');
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.failedCheck = currentCheck;
  report.error = error.stack || String(error);
  if (currentPage && !currentPage.isClosed()) await currentPage.screenshot({ path: resolve(resultsDir, 'failure.png'), fullPage: true }).catch(() => {});
  console.error(report.error);
  process.exitCode = 1;
} finally {
  for (const item of fixtures) item.releaseDelivery();
  const cleanup = await Promise.allSettled([browser?.close(), ...fixtures.map(item => item.close())]);
  const cleanupErrors = cleanup.filter(item => item.status === 'rejected').map(item => String(item.reason));
  if (cleanupErrors.length) {
    report.cleanupErrors = cleanupErrors;
    report.status = 'failed';
    process.exitCode = 1;
  }
  report.finishedAt = new Date().toISOString();
  await writeFile(resolve(resultsDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Browser report: ${resolve(resultsDir, 'report.json')}`);
}
