import './ads-consent.mjs';
import { configuration, decimal, STAGED_PACKAGES } from './configurator-model.mjs';
import {priceForSku,euro} from './assortment-prices.mjs';
import {initIvoConfigurator} from './ivo-configurator-ui.mjs';
// Public discovery is owner-approved; seven new installations remain technical-review only.
import { IVO_PUBLIC_CATALOG } from './catalog-release.mjs';
import { IVO_MASTER_ID } from './ivo-assortment-review.mjs';
const previewIvo = IVO_PUBLIC_CATALOG || import.meta.env.VITE_AURA_IVO_FOURTEEN === 'true';
const previewTwelve = !previewIvo;
import { energyScenario } from './energy-model.mjs';
import { mountFallbackScene } from './fallback-scene.mjs';
import { getCampaignAttribution } from './campaign-attribution.mjs';
import { createConversionReference, publishAcceptedLeadSignal } from './lead-conversion-signal.mjs';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
// Remove any retired secondary quote link that might still exist in an old
// HTML document paired with this newer JS bundle. Primary advice CTA stays.
document.querySelectorAll('.config-quote-link, [data-quote-link]').forEach(link => {
  const paragraph = link.closest('p');
  if (paragraph && paragraph.querySelectorAll('a').length === 1 &&
      paragraph.textContent.trim() === link.textContent.trim()) {
    paragraph.remove();
  } else {
    link.remove();
  }
});
const icon = name => `<svg class="icon" aria-hidden="true"><use href="/icons.svg#${name}"></use></svg>`;
let chosen = configuration();
let ivoConfigurator=null;
// Shared with the request dialog: assign from the active catalog branch below.
let updateConfiguration=()=>{};
let mode = 'solar';
let batteryEnabled = true;
let scene = null;
let sceneStarting = false;
let fallbackScene = mountFallbackScene($('#scene-fallback'));

const stories = {
  solar: {
    index: '01', time: '13:00 · De zon doet het werk',
    on: { title: 'De zon op je dak.\nEnergie voor later.', description: 'Je panelen wekken meer op dan je nu gebruikt. AURA bewaart een deel van dat overschot voor vanavond.', flows: ['Je woning gebruikt eerst de zonnestroom.', 'De batterij slaat het overschot op.', 'Wat niet past, gaat naar het stroomnet.'], battery: 'AURA laadt op', caveat: 'Rekenvoorbeeld met een batterij die nog laadruimte heeft. De getallen zijn geen voorspelling voor jouw woning.' },
    off: { title: 'Overdag over.\nVanavond weer inkopen.', description: 'Zonder batterij gebruik je direct wat je nodig hebt. Het overschot van dit moment gaat terug naar het net.', flows: ['Je woning gebruikt 1,2 kW zonnestroom.', 'Er wordt geen energie bewaard voor later.', 'In dit voorbeeld lever je 3,0 kW terug.'], battery: 'Geen batterijopslag', caveat: 'Direct zonnestroom gebruiken blijft altijd zinvol. De waarde van teruglevering hangt af van je energiecontract.' },
  },
  evening: {
    index: '02', time: '20:00 · Jouw avond begint',
    on: { title: 'De avond aan.\nDe zon nog dichtbij.', description: 'De panelen rusten. Met de energie die je eerder hebt bewaard, helpt AURA je woning van stroom te voorzien.', flows: ['Je zonnepanelen wekken nu niets op.', 'AURA levert in dit voorbeeld 1,8 kW.', 'Pas als het nodig is, vult het net aan.'], battery: 'AURA levert stroom', caveat: 'Voorbeeld met voldoende opgeslagen energie. Bij een lege batterij of een hogere vraag heb je ook netstroom nodig.' },
    off: { title: 'De zon is weg.\nHet net neemt over.', description: 'Zonder opgeslagen zonnestroom komt de stroom voor je avond uit het elektriciteitsnet.', flows: ['De panelen leveren nu geen stroom.', 'Je woning vraagt in dit voorbeeld 1,8 kW.', 'Die stroom haal je volledig uit het net.'], battery: 'Geen batterijopslag', caveat: 'Dit voorbeeld vergelijkt alleen de energiestroom. Het berekent geen kosten, jaarrendement of terugverdientijd.' },
  },
  backup: {
    index: '03', time: '21:00 · Het stroomnet valt uit',
    on: { title: 'Het net valt weg.\nDe basis blijft aan.', description: 'Bij een geschikte back-upinstallatie kan AURA geselecteerde apparaten blijven voeden. Denk aan verlichting, koelkast en wifi.', flows: ['Het systeem ontkoppelt veilig van het net.', 'De batterij voedt de gekozen back-upgroepen.', 'Beschikbare lading en vermogen begrenzen wat kan.'], battery: 'AURA voedt back-up', caveat: 'Illustratie met 0,6 kW aan geselecteerde apparaten. Geen garantie voor je hele woning of een vaste overbruggingstijd.' },
    off: { title: 'Zonder back-up\nblijft het donker.', description: 'Als het net uitvalt en er geen geschikte back-upvoorziening is, worden de apparaten in dit voorbeeld niet meer gevoed.', flows: ['Het elektriciteitsnet is niet beschikbaar.', 'Er is geen batterij die de groepen overneemt.', 'De apparaten wachten tot het net terugkomt.'], battery: 'Geen back-upstroom', caveat: 'Een batterij geeft alleen noodstroom als installatie en instellingen daarop zijn ingericht. Zonnepanelen alleen zijn meestal geen back-up.' },
  },
};

function updateScenario() {
  const values = energyScenario(mode, batteryEnabled);
  const story = stories[mode][batteryEnabled ? 'on' : 'off'];
  $('#experience-card').dataset.mode = mode;
  $$('.scenario-button').forEach(button => {
    const active = button.dataset.mode === mode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const title = $('#scenario-title');
  title.replaceChildren();
  story.title.split('\n').forEach((line, index) => { if (index) title.append(document.createElement('br'), document.createTextNode(' ')); title.append(document.createTextNode(line)); });
  $('#scenario-description').textContent = story.description;
  story.flows.forEach((flow, index) => $(`#flow-${index + 1}`).textContent = flow);
  $('#scene-caveat').textContent = story.caveat;
  $('#scene-time').textContent = stories[mode].time;
  $('#battery-label').textContent = story.battery;
  $('#home-label').textContent = mode === 'backup' ? 'Back-upgroepen' : 'Je woning';
  for (const [id, value] of [['solar', values.solar], ['home', values.home], ['battery', Math.abs(values.battery)]]) {
    $(`#scene-${id}`).innerHTML = `${decimal(value, 1)} <em>kW</em>`;
  }
  $('#battery-toggle').setAttribute('aria-pressed', String(batteryEnabled));
  $('#battery-toggle-label').textContent = batteryEnabled ? 'Met AURA' : 'Zonder AURA';
  $('#energy-scene').setAttribute('aria-label', `${story.description} ${story.flows.join(' ')}`);
  scene?.setMode(mode);
  scene?.setBattery(batteryEnabled);
  fallbackScene?.setMode(mode);
  fallbackScene?.setBattery(batteryEnabled);
}

$$('.scenario-button').forEach(button => button.addEventListener('click', () => { mode = button.dataset.mode; updateScenario(); }));
$('#battery-toggle').addEventListener('click', () => { batteryEnabled = !batteryEnabled; updateScenario(); });

async function startScene() {
  if (sceneStarting) return;
  sceneStarting = true;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
    if (!context) { $('#energy-scene').dataset.ready = 'fallback'; return; }
    const { mountEnergyScene } = await import('./energy-scene.mjs');
    scene = await mountEnergyScene($('#energy-scene'), {
      canvas, context,
      onReady() { $('#scene-fallback').hidden = true; $('#energy-scene').dataset.ready = 'true'; },
      onError() { $('#scene-fallback').hidden = false; $('#energy-scene').dataset.ready = 'fallback'; },
    });
    scene?.setMode(mode);
    scene?.setBattery(batteryEnabled);
  } catch {
    // The educational copy and every control work even when WebGL is unavailable.
    $('#energy-scene').dataset.ready = 'fallback';
    $('#scene-fallback').hidden = false;
  }
}
if ('IntersectionObserver' in window) {
  const sceneObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) { startScene(); sceneObserver.disconnect(); }
  }, { rootMargin: '150px' });
  sceneObserver.observe($('#experience-card'));
} else startScene();


// Current public 12-SKU mode and gated 14-SKU review are never active together.
if (!previewIvo) {
if (previewTwelve) {
  document.documentElement.classList.add('aura-twelve-preview');
  const selectedPrice=document.createElement('p');
  selectedPrice.id='selected-system-price';
  selectedPrice.className='staged-price-detail';
  selectedPrice.setAttribute('aria-live','polite');
  $('.config-preview .capacity-result')?.after(selectedPrice);
  const copyOverrides=[
    ['.hero-description','HYXI AURA is een modulair thuisbatterijsysteem met geïntegreerde back-up. Vergelijk twaalf BAT-Q9-configuraties met 9 tot 54 kWh en laat Thuisbatterij Team de installatie beoordelen. Voor zeven nieuwe opstellingen is vooraf een technische beoordeling nodig.'],
    ['.feature-strip div:nth-child(2) small','Twaalf BAT-Q9-configuraties van 9 tot 54 kWh'],
    ['.configurator-section .section-heading>p','Zes capaciteiten per fase: 9 tot 54 kWh. Voor zeven nieuwe combinaties beoordelen we de technische uitvoerbaarheid vóór een definitieve offerte.'],
    ['.package-overview-head>p','Twaalf systemen met BAT-Q9-modules en geïntegreerde back-up. Technische bevestiging vereist voor zeven nieuwe combinaties.']
  ];
  for(const [selector,copy] of copyOverrides){
    const target=$(selector);if(target)target.textContent=copy;
  }
  const snapshot=$('.hero-snapshot');
  if(snapshot){
    const pieces=snapshot.querySelectorAll('span');
    if(pieces[0])pieces[0].textContent='12 systeemconfiguraties';
    if(pieces[1])pieces[1].textContent='9–54 kWh';
  }
  const overview = document.querySelector('.package-options');
  for(const p of STAGED_PACKAGES.filter(p=>p.assortmentStatus==='existing_reference')){
    const button=overview?.querySelector('.package-option[data-phase="'+p.phase+'"][data-count="'+p.count+'"]');
    if(!button)continue;
    const price=document.createElement('small');
    price.className='package-list-price';
    price.textContent=euro(priceForSku(p.sku).incVatCents)+' incl. btw en standaardinstallatie';
    if(!button.querySelector('.package-list-price'))button.append(price);
  }
  for (const p of STAGED_PACKAGES.filter(p => p.assortmentStatus === 'new_candidate')) {
    if(overview?.querySelector('.package-option[data-phase="'+p.phase+'"][data-count="'+p.count+'"]'))continue;
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'package-option';
    item.dataset.phase = p.phase;
    item.dataset.count = String(p.count);
    item.setAttribute('aria-pressed','false');
    const phase = document.createElement('span'); phase.textContent=p.phaseLabel;
    const capacity = document.createElement('strong'); capacity.textContent=p.advertisedKwh+' kWh';
    const details = document.createElement('small'); details.textContent=p.inverterKw+' kW · '+p.count+'× BAT-Q9';
    const price=document.createElement('small');price.className='package-list-price';
    price.textContent=euro(priceForSku(p.sku).incVatCents)+' incl. btw en standaardinstallatie';
    item.append(phase,capacity,details,price); overview?.append(item);
  }
  // Present two predictable six-capacity ranges rather than interleaving legacy and new cards.
  // Existing buttons keep their event handlers and keyboard semantics.
  if(!overview?.querySelector('.package-phase-heading')) for(const phase of ['single','three']){
    const heading=document.createElement('h4');
    heading.className='package-phase-heading';
    heading.textContent=phase==='single'?'1 fase · 5 kW omvormer':'3 fasen · 10 kW omvormer';
    overview?.append(heading);
    for(const p of STAGED_PACKAGES.filter(p=>p.phase===phase).sort((a,b)=>a.count-b.count)){
      const button=overview?.querySelector('.package-option[data-phase="'+p.phase+'"][data-count="'+p.count+'"]');
      if(button)overview.append(button);
    }
  }
  const heading = $('#package-overview-title');
  if (heading) heading.textContent = 'Twaalf configuraties. Eén helder overzicht.';
  const group=overview?.closest('[role="group"]') ?? overview;
  group?.setAttribute('aria-label','Twaalf BAT-Q9-configuraties, waarvan zeven onder technische beoordeling');
  const helper=$('#module-help');
  if (helper) helper.textContent='1 of 3 fasen: 9, 18, 27, 36, 45 of 54 kWh. Zeven nieuwe opstellingen uitsluitend na technische toetsing.';
  const note=document.createElement('p');
  note.className='source-note';
  note.textContent='De twaalf getoonde systeemprijzen zijn door Thuisbatterij Team vastgesteld. Voor zeven nieuwe opstellingen geldt een technische beoordeling vóór bevestiging van de installatie. Alle bedragen zijn inclusief 21% btw en standaardinstallatie. Afwijkend of extra installatiewerk wordt na de schouw afzonderlijk besproken; definitieve geschiktheid en beschikbaarheid worden gecontroleerd.';
  overview?.after(note);
}
updateConfiguration = function updateConfigurationForPublicCatalog() {
  const phase = $('input[name="offer-phase"]:checked').value;
  const slider = $('#module-count');
  slider.max = previewTwelve ? '6' : phase === 'single' ? '2' : '3';
  if (Number(slider.value) > Number(slider.max)) slider.value = slider.max;
  chosen = configuration(phase, Number(slider.value), {includePending:previewTwelve});
  const moduleText = chosen.count + (chosen.count === 1 ? ' module' : ' modules');
  $('#module-count-label').textContent = chosen.advertisedKwh + ' kWh · ' + moduleText;
  slider.setAttribute('aria-valuetext', chosen.advertisedKwh + ' kWh · ' + moduleText);
  slider.style.setProperty('--range-progress', ((chosen.count - 1) * 100 / (Number(slider.max) - 1)) + '%');
  const ticks = Array.from({length: Number(slider.max)}, (_, i) => {
    const mark = document.createElement('span');
    mark.textContent = ((i + 1) * 9) + ' kWh';
    return mark;
  });
  $('#offer-capacity-ticks').replaceChildren(...ticks);
  $('#nominal-capacity').textContent = decimal(chosen.nominal);
  $('#usable-capacity').textContent = decimal(chosen.usable) + ' kWh';
  $('#stack-count').textContent = chosen.count + '× BAT-Q9';
  $('#stack-module-caption').textContent = '9,04 kWh per module';
  $('#offer-preview-label').textContent = chosen.phaseLabel + ' · ' + chosen.inverterKw + ' kW';
  $('#offer-inverter').textContent = chosen.phaseLabel + ' · ' + chosen.inverterKw + ' kW omvormer · back-up inbegrepen';
  $('#capacity-description').textContent = chosen.count === 1 ? 'Een compacte start met ruimte om te groeien.' : 'Meer BAT-Q9-modules voor later gebruik van je zonnestroom.';
  $$('.package-option').forEach(option => {
    const active = option.dataset.phase === chosen.phase && Number(option.dataset.count) === chosen.count;
    option.setAttribute('aria-pressed', String(active));
  });
  const stack = $('#stack-modules');
  while (stack.children.length > chosen.count) stack.lastElementChild.remove();
  while (stack.children.length < chosen.count) {
    const module = document.createElement('div');
    module.className = 'stack-module';
    stack.append(module);
  }
  if(previewTwelve){
    const price=priceForSku(chosen.sku);
    const label=$('#selected-system-price');
    label.textContent='Pakketprijs: '+euro(price.incVatCents)+' incl. 21% btw · '+euro(price.exVatCents)+' excl. btw. Inclusief standaardinstallatie. Eventueel maatwerk na installatiecheck afzonderlijk in overleg.';
  }
  $('#form-configuration').textContent = chosen.phaseLabel + ' · ' + chosen.advertisedKwh + ' kWh' + (previewTwelve ? ' · ' + chosen.sku : '');
}
$$('input[name="offer-phase"]').forEach(input => input.addEventListener('change', updateConfiguration));
$('#module-count').addEventListener('input', updateConfiguration);
$$('.package-option').forEach(option => option.addEventListener('click', () => {
  const phaseInput = $(`input[name="offer-phase"][value="${option.dataset.phase}"]`);
  if (!phaseInput) return;
  phaseInput.checked = true;
  $('#module-count').value = option.dataset.count;
  updateConfiguration();
}));
updateConfiguration();
}
if(previewIvo){
  ivoConfigurator=initIvoConfigurator({publicMode:IVO_PUBLIC_CATALOG,onChange:(product)=>{chosen=product;}});
  // Review only: prevent any advice or quote submission, including keyboard-activated CTAs.
  if(!IVO_PUBLIC_CATALOG) document.addEventListener('click',event=>{
    const opener=event.target?.closest?.('[data-open-lead]');
    if(opener){event.preventDefault();event.stopImmediatePropagation();}
  },true);
}

const scrollHandler = () => {
  document.body.classList.toggle('is-scrolled', scrollY > 25);
  $('#mobile-cta').classList.toggle('is-visible', scrollY > 590);
};
window.addEventListener('scroll', scrollHandler, { passive: true });
scrollHandler();
if ('IntersectionObserver' in window) {
  const navigation = $$('.desktop-nav a');
  const navObserver = new IntersectionObserver(entries => {
    const active = entries.find(entry => entry.isIntersecting);
    if (!active) return;
    navigation.forEach(link => { if (link.hash === `#${active.target.id}`) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current'); });
  }, { rootMargin: '-15% 0px -65% 0px' });
  navigation.forEach(link => { const section = $(link.hash); if (section) navObserver.observe(section); });
}

// Contact data stays in this document's memory. Never put it in a URL or storage.
const dialog = $('#lead-dialog');
const form = $('#lead-form');
const errorBox = $('#form-error');
let formStep = 0;
let submitting = false;
let completed = false;
let apiConfig = null;
let apiPending = null;
let idempotencyKey = null;
let conversionRef = null;
let lastBody = null;
let opener = null;

async function loadApiConfig(force = false) {
  if (apiPending && !force) return apiPending;
  apiPending = fetch('/api/config', { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(8000) })
    .then(async response => { if (!response.ok) throw new Error('Config unavailable'); const config = await response.json(); if (typeof config.leadEnabled !== 'boolean' || typeof config.csrfToken !== 'string') throw new Error('Invalid config'); apiConfig = config; return config; })
    .catch(() => { apiConfig = null; return null; })
    .finally(() => { apiPending = null; });
  return apiPending;
}

function showError(message, directContact = false) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  $('#unavailable-contact').hidden = !directContact;
}
function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = '';
  $('#unavailable-contact').hidden = true;
  $$('[aria-invalid]').forEach(field => { field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); });
  $('#annualUsage').setAttribute('aria-describedby', 'usage-hint');
}

function contactAvailability() {
  if (formStep !== 2 || submitting || completed) return;
  const unavailable = apiConfig !== null && !apiConfig.leadEnabled;
  $('#form-submit').disabled = unavailable;
  if (unavailable) {
    showError('Online aanvragen is op dit moment niet beschikbaar. Vraag je AURA-advies rechtstreeks aan bij Thuisbatterij Team of bel ons.', true);
  }
}

function setStep(step) {
  formStep = step;
  clearError();
  $$('.form-step').forEach(section => section.hidden = Number(section.dataset.step) !== step);
  dialog.setAttribute('aria-labelledby', ['lead-title', 'home-step-title', 'contact-step-title'][step]);
  $('#step-label').textContent = `Stap ${step + 1} van 3`;
  $('#lead-progress').style.width = `${(step + 1) / 3 * 100}%`;
  $('#form-back').hidden = step === 0;
  $('#form-next').hidden = step === 2;
  $('#form-submit').hidden = step !== 2;
  $('#form-submit').disabled = false;
  contactAvailability();
  dialog.scrollTop = 0;
  $(`.form-step[data-step="${step}"] h2`).focus({ preventScroll: true });
}

// Mobile Chromium/Safari may expand their layout viewport when a native modal
// contains wide dynamic content. Bound the dialog to the actual display width
// before opening so a 390px phone never receives a 492px modal.
function fitRequestDialog() {
  const screenWidth = Math.min(
    window.innerWidth,
    window.screen?.width || window.innerWidth,
    window.visualViewport?.width || window.innerWidth,
  );
  const props = ['position','left','right','top','bottom','margin','width','max-width'];
  if (screenWidth > 700) {
    for (const name of props) dialog.style.removeProperty(name);
    return;
  }
  const gutter = 11;
  const width = Math.max(1, Math.floor(screenWidth - gutter * 2));
  dialog.style.position = 'fixed';
  dialog.style.left = gutter + 'px';
  dialog.style.right = 'auto';
  dialog.style.top = gutter + 'px';
  dialog.style.bottom = 'auto';
  dialog.style.margin = '0';
  dialog.style.width = width + 'px';
  dialog.style.maxWidth = width + 'px';
}
window.addEventListener('resize', () => {
  if (dialog.open) fitRequestDialog();
});

function openRequest(event) {
  // Preserve browser modified-link behavior and all ordinary non-JavaScript links.
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  opener = event.currentTarget;
  if (dialog.open) return;
  fitRequestDialog();
  dialog.showModal();
  updateConfiguration();
  if(IVO_PUBLIC_CATALOG&&opener.matches('.config-cta')&&!chosen){
    chosen=ivoConfigurator?.current()||null;
    if(chosen)$('#form-configuration').textContent=chosen.phaseLabel+' · '+chosen.advertisedKwh+' kWh · '+chosen.inverterKw+' kW · '+chosen.sku;
  }
  if(IVO_PUBLIC_CATALOG&&!chosen)$('#form-configuration').textContent='Persoonlijk advies zonder pakketkeuze. We bepalen samen de juiste capaciteit en omvormer.';
  const matchingPhase = form.querySelector('input[name="phase"][value="' + (chosen?.phase || 'unknown') + '"]');
  if (matchingPhase) matchingPhase.checked = true;
  if (!completed) {
    setStep(formStep);
    loadApiConfig().then(contactAvailability);
  } else $('#success-title').focus({ preventScroll: true });
}
$$('[data-open-lead]').forEach(link => link.addEventListener('click', openRequest));
function closeDialog() {
  if (submitting) return;
  dialog.close();
  opener?.focus({ preventScroll: true });
}
$('.dialog-close').addEventListener('click', closeDialog);
$('#success-close').addEventListener('click', closeDialog);
dialog.addEventListener('cancel', event => { if (submitting) event.preventDefault(); });
dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeDialog(); } });

function validateUsage() {
  const usage = $('#annualUsage');
  if (usage.value !== '' && (!Number.isInteger(Number(usage.value)) || Number(usage.value) < 500 || Number(usage.value) > 100000)) {
    showError('Vul een jaarverbruik in van 500 tot 100.000 kWh, of laat het veld leeg als je dit niet weet.');
    usage.setAttribute('aria-invalid', 'true'); usage.setAttribute('aria-describedby', 'usage-hint form-error'); usage.focus(); return false;
  }
  return true;
}
$('#form-next').addEventListener('click', () => { clearError(); if (formStep === 1 && !validateUsage()) return; setStep(Math.min(2, formStep + 1)); });
$('#form-back').addEventListener('click', () => { if (!submitting) setStep(Math.max(0, formStep - 1)); });

function payload() {
  const data = new FormData(form);
  const attribution = getCampaignAttribution(window);
  return {
    fullName: String(data.get('fullName') || '').trim(), email: String(data.get('email') || '').trim(),
    phone: String(data.get('phone') || '').trim(), postcode: String(data.get('postcode') || '').replace(/\s/g, '').toUpperCase(),
    city: String(data.get('city') || '').trim(),
    ...(data.has('streetAddress') ? { streetAddress: String(data.get('streetAddress') || '').trim() } : {}),
    consent: data.get('consent') === 'on', website: String(data.get('website') || ''),
    profile: { solar: data.get('solar'), annualUsage: data.get('annualUsage') ? Number(data.get('annualUsage')) : null,
      goal: data.get('goal'), phase: data.get('phase'), moduleType: 9, moduleCount: chosen?.count || 1,
      ...(chosen ? { offerPhase: chosen.phase,
        ...(IVO_PUBLIC_CATALOG?{catalogVersion:IVO_MASTER_ID,selectedSku:chosen.sku,inverterKw:chosen.inverterKw,inverterModelReference:chosen.inverterModelReference}:{})
      } : IVO_PUBLIC_CATALOG ? { adviceUnconfigured: true } : {}) }, attribution,
  };
}

function validateContact() {
  for (const field of $$('.contact-grid input')) {
    field.value = field.value.trim();
    if (!field.checkValidity()) {
      const label = $(`label[for="${field.id}"]`).textContent.replace('*', '').trim().toLowerCase();
      showError(`Controleer je ${label}. ${field.id === 'postcode' ? 'Gebruik een Nederlandse postcode, bijvoorbeeld 1234 AB.' : 'Vul dit veld volledig en correct in.'}`);
      field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', 'form-error'); field.focus(); return false;
    }
  }
  if (!$('#consent').checked) { showError('Geef aan dat Thuisbatterij Team contact mag opnemen over deze aanvraag.'); $('#consent').focus(); return false; }
  return validateUsage();
}

function setSending(value) {
  submitting = value;
  $('#form-submit').disabled = value;
  $('#form-back').disabled = value;
  $('.dialog-close').disabled = value;
  form.setAttribute('aria-busy', String(value));
  $('#form-submit').textContent = value ? 'Je aanvraag wordt verstuurd…' : 'Vraag mijn advies aan';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitting || completed) return;
  if (formStep < 2) { $('#form-next').click(); return; }
  clearError();
  if (!validateContact()) return;
  const body = JSON.stringify(payload());
  if (body !== lastBody || !idempotencyKey) {
    lastBody = body; idempotencyKey = crypto.randomUUID(); conversionRef = createConversionReference(window);
  }
  setSending(true);
  try {
    const config = await loadApiConfig(true);
    if (!config?.leadEnabled) { showError('Je aanvraag is nog niet verstuurd. Online aanvragen is tijdelijk niet beschikbaar. Neem rechtstreeks contact op met Thuisbatterij Team.', true); return; }
    const response = await fetch('/api/leads', { method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': config.csrfToken, 'Idempotency-Key': idempotencyKey },
      body, signal: AbortSignal.timeout(40000) });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.ok || typeof result.requestId !== 'string') {
      if (result?.code === 'REQUEST_CHANGED') {
        idempotencyKey = null;
        conversionRef = null;
      }
      showError(result?.message || 'Je aanvraag is nog niet bevestigd. Probeer het opnieuw of neem rechtstreeks contact op met Thuisbatterij Team.', true);
      if (result?.fields) {
      const first = Object.keys(result.fields).find(name => ['fullName', 'city', 'email', 'phone', 'postcode', 'streetAddress', 'consent'].includes(name));
        if (first) { const field = $(`#${first}`); field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', 'form-error'); field.focus(); }
      }
      return;
    }
    completed = true;
    form.hidden = true;
    $('#success-state').hidden = false;
    dialog.setAttribute('aria-labelledby', 'success-title');
    $('#step-label').textContent = 'Aanvraag ontvangen';
    $('#lead-progress').style.width = '100%';
    $('#request-id').textContent = result.requestId;
    // This signal contains only the intent and an opaque browser-generated
    // reference. No receipt, CRM ID or contact data enters the dataLayer.
    publishAcceptedLeadSignal('advice', window, conversionRef);
    // Clear completed contact data from the form and local retry memory.
    form.reset(); lastBody = null; idempotencyKey = null; conversionRef = null;
    $('#success-title').focus({ preventScroll: true });
    dialog.scrollTop = 0;
  } catch {
    showError('We konden de ontvangst niet bevestigen. Probeer opnieuw; we gebruiken dezelfde aanvraagcode om dubbele verzending te voorkomen. Je kunt ons ook rechtstreeks bellen.', true);
  } finally { setSending(false); contactAvailability(); }
});

window.addEventListener('pagehide', () => { scene?.destroy(); scene = null; fallbackScene?.destroy(); fallbackScene = null; });
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    fallbackScene = mountFallbackScene($('#scene-fallback'));
    $('#scene-fallback').hidden = false;
    fallbackScene.setMode(mode); fallbackScene.setBattery(batteryEnabled);
    sceneStarting = false; startScene();
  }
});
