# HYXI AURA — Publieke release met technische voorbehouden

Datum: 30 november 2026  
Branch: `release/aura-12-public-conditional-20261130`  
PR: [#71](https://github.com/Michaelwmdegroot/hyxi-aura-nl/pull/71)  
Baseline voor rollback (opnieuw controleren vóór deploy): `b1e40a76bc4b3b7c5cca823a923e5d27ec17d713`

## Wat expliciet door de eigenaar is goedgekeurd
- Twaalf website-SKU's: zes capaciteiten per omvormerfamilie (1 × BAT-Q9 t/m 6 × BAT-Q9).
- 1-fase met 5 kW; 3 fasen met 10 kW; commerciële reeks 9, 18, 27, 36, 45 en **maximaal circa 54 kWh**.
- Alle 12 verkoopprijzen conform master v1.0, **inclusief 21% btw en standaardinstallatie**. Eventueel afwijkend werk bespreken we na een installatiecheck.
- Uitdrukkelijke opdracht om deze website-uitbreiding publiek te lanceren.

## Publieksmodel — niet verwarren met installateurafgifte
Van de twaalf producten zijn **vijf oorspronkelijke opstellingen technisch al het bestaande referentieassortiment**. De **zeven grotere opstellingen staan in de websitecode op `assortmentStatus=new_candidate` en `technicalRelease=pending`**. De eigenaar heeft de assortiments- en prijsgegevens bevestigd, maar er is **geen** schriftelijke aftekening van de exacte fysieke installaties door de installateur/importeur ontvangen.

De publieke site mag alle twaalf tonen met een geprijsde *vrijblijvende aanvraag*, mits:
1. de zeven extra opstellingen zichtbaar duidelijk onder technische beoordeling staan;
2. de intake alleen een advies-/offerte**aanvraag** accepteert, geen automatisch bindende overeenkomst;
3. CRM en salesmail bij elk van die zeven de status **TECHNISCHE HOLD** tonen;
4. de vertegenwoordiger vóór een definitieve offerte/installatie toezegt dat montage, omvormer/controller, gewicht, elektrische aansluiting, back-upgroepen en leverbaarheid zijn geverifieerd;
5. de productielabels/prijsweergave niet suggereren dat 54 kWh bruikbaar is: bij zes modules 54,24 kWh nominaal en 51,6 kWh bruikbaar volgens de V2.1-Preliminary werkbasis.

Deze websitepublicatie is nadrukkelijk geen vervanging van de installateur-checklist in [TECHNISCHE-VRIJGAVE-ZEVEN-PAKKETTEN-2026-11-30.md](TECHNISCHE-VRIJGAVE-ZEVEN-PAKKETTEN-2026-11-30.md). De zeven technische checks blijven **HOLD**.

## Veranderingen in de publieke release
- Eén canoniek productregister en cents-gebaseerde goedgekeurde prijsmaster.
- Twaalf pakketkaarten, gesorteerd in twee fasegroepen, ook zichtbaar zonder JavaScript.
- Interactieve 1–6-moduleschematiek; geen nep-fabrikantfoto's.
- Een modellenvergelijking met 12 rijen, prijs, energie, fase, omvormer en technische status.
- Offertepagina kiest 1–6 modules per fase. De prijs inclusief standaardinstallatie en eventuele meerwerkvoorwaarden is zichtbaar.
- FAQ, relevante kennisgidsen en negen onafhankelijke vergelijkingspagina's herzien voor de nieuwe capaciteitsreeks, met relevante voorwaarden. Consistente SEO (canonicals, meta en matching FAQPage JSON-LD).
- Bestaande CRM/Odoo-leadroute via e-mail, afzonderlijke salesnotificatie, cookie/Consent Mode, Ads/GTM, privacy, Beheer en outbox intact; sales ontvangt exacte SKU, prijs en indien van toepassing technische HOLD.
- Geen gepubliceerde productvoorraad/garantieopbrengst/terugverdientijd, geen Product-Offer structured data voor de technisch niet afgetekende installaties.

## Release- en rollbackcheck
- [ ] Alle vier GitHub CI-controles groen voor de **exacte** commit die gemerged wordt: production/browser/Beheer/Lighthouse, MySQL/outbox, Hostinger-only install/build, 12-SKU/browser/no-JS/staging.
- [ ] Controle dat `main` nog op de baseline staat; geen ongecontroleerde andere release.
- [ ] Merge uitsluitend `PR #71` na CI, niet de staging-only `PR #70`.
- [ ] Hostinger GitHub-autodeploy van `main` op `completed` bevestigen, via een geautoriseerd deploymentkanaal.
- [ ] Read-only live controle van `/`, `/modellen/`, `/offerte/`, `/api/health`, CTA, canonical en mobiel; geen echte synthetische leads naar Odoo of Ads.
- [ ] Bevestig dat 12 pakketkaarten en 1–6 modules zichtbaar zijn, de zeven technisch pending zijn en de prijs inclusief standaardinstallatie verschijnt.
- [ ] Bij afwijking: Hostinger vorige werkende `main`-release terugzetten; geen DB-migratie nodig. **Niet** `NODE_ENV=test` op productie configureren.

Status: **commercieel vrijgegeven, publieke aanvraag onder technische voorbehouden**. Geen schriftelijke productinstallatie-GO voor de zeven nieuwe fysieke combinaties.
