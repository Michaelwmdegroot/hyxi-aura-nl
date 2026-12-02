# HYXI AURA — 14-productenwebshop / leadgeneratie: implementatie en releaseacceptatie

**Opdracht:** uitvoeringsfase na HYXI AURA website-audit #74  
**Datum:** 30 november 2026  
**Werkbranch:** `feature/ivo-q9-14-variant-pricing-20261130`  
**PR:** [#73](https://github.com/Michaelwmdegroot/hyxi-aura-nl/pull/73) — DRAFT / release HOLD  
**Laatste gevalideerde `main` bij start:** `4352a8d806e4ce6e8d30c00ce249a1fadcc220fe`.

## Contractuele basis

- Opdrachtgever: Ivo's 14 exact geprijsde BAT-Q9-combinaties **vervangen** het huidige 12-SKU-doelassortiment.
- Alle 14 verkoopprijzen zijn inclusief **21% btw en standaardinstallatie**. Afwijkend werk apart na schouw.
- Per systeem maximaal 6 BAT-Q9-modules, circa 54 kWh marketingaanduiding, 54,24 kWh nominaal en 51,6 kWh bruikbaar (leidende voorlopige V2.1-bron).
- In de bronlijst staan alle 14 regels nog op **HOLD** en de Odoo-productcodes op **Nog te koppelen**.
- Geen kostenprijzen, leveranciersmarges, geheime gegevens, verzonnen beschikbaarheid of niet-ondertekende installatiecertificaten in de website.

## Gebouwd op de geïsoleerde reviewbranch

### P0: exacte catalogus, prijs, bestelling-/aanvraagidentiteit

- `src/ivo-assortment-review.mjs`: 14 canonieke combinaties, 5 bestaande SKU's, 9 nieuwe SKU's, 7 oude alleen bij release uit actieve keuze, behoud van historische records. Gebruikt integer-eurocenten en berekent netto btw correct.
- `src/ivo-selection-review.mjs`: prijs en identiteitsverificatie op de **exacte combinatie fase × moduleaantal × omvormermodel/vermogensklasse**. Onjuiste SKU met juist aantal modules wordt geweigerd. Snapshot bevat SKU, omvormer, verkoopprijs, prijsmasterversie en `technicalRelease=pending`.
- `src/ivo-price-gap-matrix.mjs`: 126 theoretische combinaties, 14 exact geprijsd en 112 expliciet ongeprijsd. Bij alleen Ivo's 8 omvormermodellen: 48 kandidaten, 14 prijzen, 34 ontbrekend.
- `src/ivo-configurator-ui.mjs` en `src/app.mjs`: gekozen 14-SKU-modus heeft een derde stap voor het exacte omvormermodel. De bezoeker kan niet ongemerkt de prijs van een anders vermogende omvormer krijgen. In de testpreview worden productkaarten en gespecificeerde verkoopprijzen getoond.
- `offerte/offerte.mjs`: geïsoleerde 14-SKU-quote-preview met gefilterde capaciteit/omvormers, correcte prijs, geen echte offerteinzending.
- `server/validation.mjs`: streng gevalideerde `selectedSku`, `inverterKw`, `inverterModelReference`; alleen in expliciete `NODE_ENV=test` + `AURA_IVO_FOURTEEN_ENABLED=true`. Een productieaanvraag met niet-vrijgegeven SKU-velden wordt geweigerd, niet geprijsd als oude 12-SKU.
- `server/mail.mjs`: in geïsoleerde HTTP-test behouden CRM/Odoo-mailimport en aparte salesnotificatie exacte SKU, omvormermodel, bruto/netto, prijsmasterversie en **TECHNISCHE HOLD**.
- `server/auth/routes.mjs`, `admin/beheer.mjs`: nieuw exact product, omvormer en masterversie zijn beschikbaar in afgeschermde leaddetails; zonder Ivo-SKU blijven historische dossiers aan de oude prijsmaster gekoppeld.

### P1: mobiele UI, inhoud, SEO, toegankelijkheid

- Modellenpagina krijgt navigatie met merklogo, CTA en menu in één mobiele rij, zonder de bestaande interactie-IDs te veranderen.
- `scripts/ivo-stage-html.mjs`: bouwt *alleen onder `NODE_ENV=test` en `VITE_AURA_IVO_FOURTEEN=true`* een geïsoleerde, **noindex** homepage met 14 statische productkaarten, modellenvergelijking, offerte-uitleg en vier relevante kennisroutes. De FAQ/FAQPage JSON-LD wordt op 14 varianten gezet, met technische voorbehouden.
- `tests/ivo-fullsite-browser.mjs`: controleert de totale selectie voor 1440, 390 en 320 pixels: 20 versus 30 kW bij 54 kWh, juiste prijs, phase- en count-limiet, noindex, geen formulierverzending en geen pagina-scriptfouten.
- **De 126 combinaties vormen geen live catalogus.** Alle niet geprijsde varianten blijven buiten de verkoopselectie.

### QA en veiligheid

- `tests/ivo-assortment-review.test.mjs`, `tests/ivo-price-gap-matrix.test.mjs`, `tests/ivo-selection-review.test.mjs`: 14/14 prijs/BTW en identiteitsmapping, 126/112 inventarisatie, nul gefabriceerde bedragen.
- `tests/ivo-request-integration.test.mjs`: 14 HTTP-aanvragen via lokale Express met nep-SMTP: twee juiste berichten, prijs en status per exacte SKU, verkeerde/ontbrekende omvormer weigeren.
- Eigen vijfde GitHub CI-job: `Ivo 14-SKU exact inverter and price (isolated noindex)`; de vier normale jobs blijven de **oude live twaalf-SKU-site** regressietesten.
- Geen echte Odoo-, Google Ads-, GTM-, lead-, privacy-, consent- of productie-DB-mutaties.

## Releasevoorwaarden (HOLD totdat geverifieerd)

- [x] Eigenaar heeft het doelassortiment en inclusief btw + standaardinstallatie bevestigd.
- [x] Nieuwe 14 consumentenprijzen en exact omvormeridentiteit zijn in reviewregister en testinterface gebouwd.
- [x] Normale bestaande 12-SKU-aanvraagflow blijft afzonderlijk beschermd; bij verkeerde SKU geen fallback.
- [ ] Installateur/importeur: per exacte `fase + BAT-Q9-count + omvormermodel` goedkeuren controller, montage, stroomspanning, back-upgroepen, garantie, firmware en huishoudelijke netaansluiting.
- [ ] Inkoop: leverbaarheid van met name 15, 20 en 30-kW-types + eventuele vervangmodellen bevestigen.
- [ ] Odoo/productbeheer: nieuwe website-SKU's koppelen of schriftelijk bevestigen dat het vrije SKU-veld in bestaande mailimport als correct productreferentiekanaal geldt.
- [ ] Commercie: publiek lanceren als definitief leverbaar of uitsluitend **vrijblijvende aanvraag onder technische controle**; geen bindende technische claims.
- [ ] Na deze gates: aparte productierelease-PR, omschakeling van 12 naar 14, volledige **publieke** tests met de nieuwe configurator, indexeerbare definitieve FAQ en bijbehorende sitemap/SEO; Hostinger deployment en read-only live probe, daarna één gecontroleerde Odoo-testlead.

**Productie is bewust ongewijzigd:** `main` blijft op de goedgekeurde oude twaalf-SKU-release totdat de 14-SKU-code inclusief contractueel juiste leaddoorzet naar productie wordt vrijgegeven. Prijsrecords uit Ivo's 14-SKU-lijst zijn niet als oude twaalf-SKU's geherinterpreteerd.

## Bronnen / navolgbaar

- [Issue #74 — Websitebrede QA](https://github.com/Michaelwmdegroot/hyxi-aura-nl/issues/74)
- [Issue #72 — Ivo's nieuwe assortiment](https://github.com/Michaelwmdegroot/hyxi-aura-nl/issues/72)
- [Draft PR #73](https://github.com/Michaelwmdegroot/hyxi-aura-nl/pull/73)
- [Combinatie- en prijsmatrix](IVO-AURA-126-COMBINATIES-EN-PRIJS-GATEN-2026-11-30.md)

De bronmodulewaarden blijven **Preliminary**, geen installateurcertificaat. Alle vrijgavebesluiten moeten per SKU worden gedateerd en ondertekend.
