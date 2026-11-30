# HYXI AURA — 14-SKU vrijgavematrix en productie-runbook

Datum: 30 november 2026. Scope: PR #73 / issue #74. Status: **technische review gereed; productie HOLD**. Eigenaar akkoord op verdere releasevoorbereiding, niet op het opheffen van technische gates. Bron: `src/ivo-assortment-review.mjs` en Ivo-prijsreview. Laatste eerder bevestigde functionele CI: [5/5 success](https://github.com/Michaelwmdegroot/hyxi-aura-nl/actions/runs/46481867704), commit `1c78b7a`. Deze documentatie is geen nieuwe runtime-test.

## 1. Aftekenmatrix

Alle prijzen incl. 21% btw en standaardinstallatie, afwijkend werk na schouw. 14/14 SKU/model/bedrag komen overeen met de gedocumenteerde Ivo-prijsmaster; geen nieuwe leveranciersdata gecontroleerd. De velden hieronder zijn leeg/open totdat bewijs is ontvangen.

| Website-SKU | Fase | BAT-Q9 | Omvormer | Bruto | Techniek | Leverbaarheid | CRM/SKU-acceptatie | Bewijs + datum + verantwoordelijke |
|---|---:|---:|---|---:|---|---|---|---|
| HYX-AUR-09-050-1 | 1 | 1 | HYX-H5K-HSA2 | € 6.995,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-18-050-1 | 1 | 2 | HYX-H5K-HSA2 | € 8.695,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-09-050-3 | 3 | 1 | HYX-H5K-HTA2 | € 7.195,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-09-100-3 | 3 | 1 | HYX-H10K-HTA2 | € 7.495,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-18-080-3 | 3 | 2 | HYX-H8K-HTA2 | € 9.095,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-18-100-3 | 3 | 2 | HYX-H10K-HTA2 | € 9.195,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-27-100-3 | 3 | 3 | HYX-H10K-HTA2 | € 11.395,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-27-120-3 | 3 | 3 | HYX-H12K-HTA2 | € 11.595,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-36-120-3 | 3 | 4 | HYX-H12K-HTA2 | € 13.895,00 | HOLD | OPEN | OPEN | — |
| HYX-AUR-36-150-3 | 3 | 4 | HYX-H15K-HTA2 | € 14.295,00 | HOLD | OPEN — prioriteit | OPEN | — |
| HYX-AUR-45-150-3 | 3 | 5 | HYX-H15K-HTA2 | € 16.495,00 | HOLD | OPEN — prioriteit | OPEN | — |
| HYX-AUR-45-200-3 | 3 | 5 | HYX-H20K-HTA2 | € 16.795,00 | HOLD | OPEN — prioriteit | OPEN | — |
| HYX-AUR-54-200-3 | 3 | 6 | HYX-H20K-HTA2 | € 18.995,00 | HOLD | OPEN — prioriteit | OPEN | — |
| HYX-AUR-54-300-3 | 3 | 6 | HYX-H30K-HTA2 | € 19.795,00 | HOLD | OPEN — prioriteit | OPEN | — |

Per regel technische GO uitsluitend door verantwoordelijke installateur/importeur: actuele handleiding/revisie, exacte BOM/controller/base/firmware, toegestane combinatie en stapeling, bevestiging/gewicht/ruimte, AC/DC- en netaansluiting, back-upgroepen, garantie, standaardinstallatiegrens. Woninggebonden schouw blijft vereist. Leverbaarheid: inkoop bevestigt exacte modelcode en levertijd, met prioriteit 15/20/30 kW. Geen generieke GO op basis van alleen datasheet of prijs. V2.1 is preliminary; 54,24 kWh nominaal en 51,6 kWh bruikbaar voor zes modules, geen gegarandeerd back-upvermogen.

## 2. Verantwoordelijkheden (voorgesteld, niet toegewezen)

- Ivo/inkoop: leverbaarheid, BOM en commerciële prijsversie bevestigen; standaardinstallatie is reeds door eigenaar bevestigd.
- Installatieverantwoordelijke/importeur: per regel technische aftekening met bewijs.
- Sales/Odoo-beheer: bevestig exacte SKU leesbaar in bestaande e-mailimport en interne productreferentie waar nodig. Geen nieuwe Odoo API verplicht: bestaande mailimport is bewezen; productmapping alleen indien downstream proces die vereist. Geen nieuwe echte test zonder afzonderlijke gecontroleerde toestemming.
- Website-eigenaar: kies expliciet publicatiebeleid (technisch GO of vrijblijvende aanvraag onder technische controle). Dat laatste vereist expliciete toestemming en geen misleidende leverbaarheidsclaim.
- Developer: aparte productie-PR, CI, productieprobe, rollback en documentatie.

## 3. Productie-omschakeling (nog niet uitgevoerd)

1. Leg aftekening vast buiten publieke GitHub indien vertrouwelijk; documenteer alleen niet-gevoelige status en bewijsreferenties. Bevries exact 14 SKU's/prijsversie. Behoud 5 bestaande SKU's met nieuwe prijsversie, voeg 9 toe, verwijder 7 alleen uit actieve selectie. Historische aanvragen en oude prijs-snapshots niet herschrijven.
2. Maak afzonderlijke release-PR vanaf actuele main met reviewwijzigingen. Verifieer diff en base; geen merge van de huidige draft als shortcut. Bouw expliciete productiecataloguskeuze met fail-closed defaults; gebruik nooit NODE_ENV=test als productieschakelaar. Frontend en backend moeten atomair dezelfde catalogus/versie gebruiken; geen losse env-switch waardoor prijzen afwijken. Onbekende/vervallen/mismatched SKU geeft gecontroleerde fout en herselectie, geen fallback. Houd rekening met oude open browser-tabs en gecachte assets.
3. Genereer alle publieke kaarten, modellen, offerte, FAQ/JSON-LD, metadata en relevante kennis-/vergelijkingspagina's vanuit dezelfde bron. Verwijder test-noindex uitsluitend voor definitief bedoelde publieke routes; beheer en previews blijven afgeschermd/noindex. 112 ongeprijsde kandidaten niet publiceren als verkoopproducten. Geen onnodige nieuwe URL's.
4. Test alle 14 combinaties voor advies én offerte, juiste bruto/netto, model, versie en SKU in database/CRM-mail/sales/Beheer; ook mismatch/422, ontbrekende keuze, oude tab, idempotency, privacy, consent en outbox. Test legacy records en 7 vervallen SKU's. Gebruik uitsluitend disposable DB en nep-SMTP in CI. Controleer 320/390/768/1440, keyboard/no-JS, horizontale overflow, toegankelijkheid, FAQ/JSON-LD, sitemap, canonicals, Lighthouse. Node 24, npm ci, npm run build, npm test, npm run check en alle toepasselijke CI-jobs groen. Pas bestaande production probe en fixtures aan 14-SKU-expectaties aan.
5. Vóór merge: owner GO, technische/commerciële gates gedocumenteerd, Odoo-acceptatie, PR-head CI groen, actuele main vastleggen als rollbackreferentie. Hostinger auto-deploy op main; geen credentials wijzigen, geen nieuwe migratie zonder bewezen noodzaak, geen Ads/GTM/consentwijziging. Stem releasevenster met sales af; geen extra advertentieverkeer naar nieuwe SKU's vóór verificatie.
6. Na merge/deploy: controleer daadwerkelijk geserveerde commit, read-only publieke probe, 14 kaarten en exacte prijzen, mobiele configurator, /api/health, privacy, sitemap, indexeerbaarheid en Beheer. Alleen indien apart goedgekeurd één herkenbare gecontroleerde end-to-end aanvraag met exacte SKU en zonder advertentieconversie; bevestig ontvangst door Odoo én sales en voorkom duplicaten. Rapporteer eventuele trackingbeperking in plaats van onbewezen claims.
7. Rollback bij prijs-/SKU-afwijking, mislukte intake, privacy/security-incident, onbedoelde indexatie of regressie: stop verdere uitrol, revert releasecommit via main en redeploy vorige werkende versie (geen force-push, geen productie-DB reset). Bewaar reeds ontvangen dossiers en snapshots; controleer outbox en dubbele mails, voer opnieuw read-only checks uit. Geen automatische retry van uncertain mail zonder menselijke ontvangstcontrole. Indien rollback niet onmiddellijk mogelijk: nieuwe configuratie-intake fail-closed en bestaand contactkanaal behouden; eigenaar/sales informeren.
8. Na GO: actualiseer issue #72/#74 en PR, releasebewijs (commit/deployment/CI/probe), GSC sitemap indien nodig, monitor echte aanvragen en conversies zonder campagne-instellingen te wijzigen.

## 4. Bekende documentatieverschillen

Issue #72 bevat oorspronkelijke reviewtekst met inmiddels achterhaalde installatie-inclusie/assortimentsvragen. Eigenaar heeft beide bevestigd; leidend is de huidige prijsmaster en dit runbook. Oud 7-SKU vrijgavedocument beschrijft de eerdere 12-SKU fase en is geen bewijs voor nieuwe 14. Hostinger PR-preview is geen bewijs van 14-SKU testmodus; CI-artifact is het bewijs van de geïsoleerde preview. Technische gate en productie-acceptatie blijven OPEN.
