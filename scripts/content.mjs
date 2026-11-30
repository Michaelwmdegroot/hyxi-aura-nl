import { readFile, writeFile } from 'node:fs/promises';
import { faqs } from '../src/product-data.mjs';
// The production build still renders the currently released five offers.
 // The isolated twelve-package build receives its own consistent FAQ/SEO copy.
const stagedTwelve = process.env.VITE_AURA_TWELVE_PACKAGES === 'true' && process.env.NODE_ENV !== 'production';
const renderFaqs = stagedTwelve ? faqs.map(faq => {
  if (faq.question === 'Is de AURA geschikt voor 1 fase én 3 fasen?') return {
    ...faq, answer: 'De uitgebreide HYXI AURA-keuze bestaat uit twaalf BAT-Q9-configuraties: 1 fase met een 5 kW omvormer of 3 fasen met een 10 kW omvormer, elk met 9, 18, 27, 36, 45 of 54 kWh geadverteerde nominale opslag. De zeven nieuwe configuraties wachten nog op technische installatievrijgave. Aansluiting, back-upgroepen en montage worden per woning gecontroleerd.'
  };
  if (faq.question === 'Kan ik klein beginnen en later uitbreiden?') return {
    ...faq, answer: 'Binnen de BAT-Q9-familie zijn één tot zes modules per omvormer voorzien. Dat is maximaal 54,24 kWh nominaal en 51,6 kWh bruikbaar (afgerond 54 kWh in de pakketnaam). Uitbreiden is alleen mogelijk na controle van controller, omvormer, mechanische montage en de installatie. Zeven grotere pakketten staan nog onder technische beoordeling.'
  };
  if (faq.question === 'Wat kost een HYXI AURA inclusief installatie?') return {
    ...faq, answer: 'Alle twaalf pakketprijzen in de prijsmaster zijn door de eigenaar goedgekeurd inclusief 21% btw en standaardinstallatie. Afwijkende werkzaamheden worden na installatiecheck afzonderlijk besproken. De zeven nieuwe configuraties staan nog onder technische beoordeling; de prijsweergave is daarom een stagingpreview en geen onvoorwaardelijke leverbelofte.'
  };
  return faq;
}) : faqs;
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const faqMarkup = renderFaqs.map(faq => `<details><summary>${escape(faq.question)}</summary><p>${escape(faq.answer)}</p>${faq.sourceUrl ? `<a class="faq-source" href="${escape(faq.sourceUrl)}" target="_blank" rel="noopener">${escape(faq.sourceLabel)}</a>` : ''}</details>`).join('\n');
const structured = {
  '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': 'https://hyxi-aura.nl/#organization', name: 'NIVO Groep Holland B.V.', url: 'https://nivogroepholland.nl/', address: { '@type': 'PostalAddress', streetAddress: 'Lireweg 52', postalCode: '2153 PH', addressLocality: 'Nieuw-Vennep', addressCountry: 'NL' }, contactPoint: { '@type': 'ContactPoint', contactType: 'Advies via Thuisbatterij Team', telephone: '+31858000563', email: 'info@thuisbatterijteam.nl', availableLanguage: 'Dutch' } },
    { '@type': 'WebSite', '@id': 'https://hyxi-aura.nl/#website', url: 'https://hyxi-aura.nl/', name: 'HYXI AURA · Thuisbatterij Team', inLanguage: 'nl-NL', publisher: { '@id': 'https://hyxi-aura.nl/#organization' } },
    { '@type': 'WebPage', '@id': 'https://hyxi-aura.nl/#webpage', url: 'https://hyxi-aura.nl/', name: 'HYXI AURA thuisbatterij | Capaciteit & advies | Thuisbatterij Team', inLanguage: 'nl-NL', isPartOf: { '@id': 'https://hyxi-aura.nl/#website' }, about: { '@type': 'Thing', name: 'HYXI AURA thuisbatterijsysteem', sameAs: 'https://www.hyxipower.com/nl/ProductsDetail/hyxi-aura' }, publisher: { '@id': 'https://hyxi-aura.nl/#organization' } },
    { '@type': 'FAQPage', '@id': 'https://hyxi-aura.nl/#vragen', mainEntity: renderFaqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) },
  ],
};
let html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
html = html.replace(/<!-- FAQ_START -->[\s\S]*?<!-- FAQ_END -->/, `<!-- FAQ_START -->\n${faqMarkup}\n<!-- FAQ_END -->`);
html = html.replace(/<!-- STRUCTURED_DATA_START -->[\s\S]*?<!-- STRUCTURED_DATA_END -->/, `<!-- STRUCTURED_DATA_START -->\n<script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>\n<!-- STRUCTURED_DATA_END -->`);
await writeFile(new URL('../index.html', import.meta.url), html);
console.log('Rendered source-backed FAQ and matching structured data into static HTML.');

if (stagedTwelve) {
  const { renderTwelvePackagePreviewContent } = await import('./staging-assortment-content.mjs');
  await renderTwelvePackagePreviewContent();
}
