# HYXI AURA — releasebesluit twaalf BAT-Q9-pakketten

Versie 2026-11-30 · leidend master-ID `TBT-HYXI-AURA-PRICE-2026-11-30-v1.0`  
Code: `feature/aura-bat-q9-12-packages-20261130` · [PR #70](https://github.com/Michaelwmdegroot/hyxi-aura-nl/pull/70) · [Issue #69](https://github.com/Michaelwmdegroot/hyxi-aura-nl/issues/69)

## Besluiten en scope

- Eigenaar bevestigde de 12 canonieke website-SKU's én de bijbehorende bedragen (30 november 2026).
- **Alle verkoopprijzen zijn inclusief 21% btw en standaardinstallatie.** Uitzonderlijk installatiewerk is na de schouw apart te bespreken; niet vooraf als vaste meerprijs verzinnen.
- Uitsluitend BAT-Q9, maximaal **6 modules**, commerciële aanduiding **9, 18, 27, 36, 45, 54 kWh**. Bij 6 modules **54,24 kWh nominaal / 51,6 kWh bruikbaar**.
- 1-fase: HYX-H5K-HSA2 / 5 kW; 3 fasen: HYX-H10K-HTA2 / 10 kW. Het omvormervermogen is niet het batterijvermogen en ATS is geen onbeperkte woning-back-up.
- Deze release raakt **niet** `thuisbatterijteam.nl`, Ads, GTM, Consent Mode, Odoo-mailimport, het uitgaande leadadres of bestaande privacy- en duplicaatbeveiliging.

## SKU- en prijsmatrix

Alle bedragen hieronder zijn de **goedgekeurde consumentenprijzen incl. btw en standaardinstallatie**. Geen leverbaarheidsclaim.

| SKU | Fase · omvormer | BAT-Q9 | Commercieel | Nominaal | Bruikbaar | Consumentenprijs | Techniek |
|---|---|---:|---:|---:|---:|---:|---|
| HYX-AUR-09-050-1 | 1 fase · 5 kW | 1 | 9 kWh | 9,04 | 8,6 | € 5.564,79 | Bestaand |
| HYX-AUR-18-050-1 | 1 fase · 5 kW | 2 | 18 kWh | 18,08 | 17,2 | € 7.379,79 | Bestaand |
| HYX-AUR-27-050-1 | 1 fase · 5 kW | 3 | 27 kWh | 27,12 | 25,8 | € 9.436,79 | **HOLD** |
| HYX-AUR-36-050-1 | 1 fase · 5 kW | 4 | 36 kWh | 36,16 | 34,4 | € 11.493,79 | **HOLD** |
| HYX-AUR-45-050-1 | 1 fase · 5 kW | 5 | 45 kWh | 45,20 | 43,0 | € 13.550,79 | **HOLD** |
| HYX-AUR-54-050-1 | 1 fase · 5 kW | 6 | 54 kWh | 54,24 | 51,6 | € 15.607,79 | **HOLD** |
| HYX-AUR-09-100-3 | 3 fasen · 10 kW | 1 | 9 kWh | 9,04 | 8,6 | € 6.169,79 | Bestaand |
| HYX-AUR-18-100-3 | 3 fasen · 10 kW | 2 | 18 kWh | 18,08 | 17,2 | € 7.984,79 | Bestaand |
| HYX-AUR-27-100-3 | 3 fasen · 10 kW | 3 | 27 kWh | 27,12 | 25,8 | € 9.678,79 | Bestaand |
| HYX-AUR-36-100-3 | 3 fasen · 10 kW | 4 | 36 kWh | 36,16 | 34,4 | € 11.735,79 | **HOLD** |
| HYX-AUR-45-100-3 | 3 fasen · 10 kW | 5 | 45 kWh | 45,20 | 43,0 | € 13.792,79 | **HOLD** |
| HYX-AUR-54-100-3 | 3 fasen · 10 kW | 6 | 54 kWh | 54,24 | 51,6 | € 15.849,79 | **HOLD** |

Bron voor nominale/bruikbare waarden: HYXI-V2.1 26 oktober 2026, expliciet **Preliminary**, zoals vastgelegd in de oorspronkelijke master. Geen vermenging met oudere V1.4-documenten.

## Klaar voor release na sign-off

- [x] Centrale 12-SKU productregistratie / exacte EUR-centprijzen / btw + standaardinstallatie
- [x] Homepage: twee geordende fasegroepen, zes capaciteiten elk, statische markup en interactieve modulevisualisatie
- [x] Modellen: statische vergelijkingsmatrix, technische status en prijs
- [x] Offerte: zes capaciteiten per fase; advies/quote bewaren exacte configuratie
- [x] CRM/sales: correcte SKU, prijs en klantnaam + woonplaats in bestaande e-mailroute; geen nieuwe Odoo API
- [x] Beheer: uitsluitend geauthenticeerde lead toont bijbehorende SKU/prijs
- [x] Staging FAQ/schema-FAQ en zeven redactionele routes bijgewerkt; staging **noindex** en geen twaalf SEO-doorways
- [x] Productie blijft standaard vijf: fail-closed in frontend-build, serverstart en backendvalidatie
- [x] CI: unit/browser/accessibility, 1440/768/390/320 px, no-JS, Hostinger-build en MySQL/outbox
- [ ] **Extern/installateur:** per nieuwe SKU einddocumentatie/controller-/omvormercompatibiliteit, mechanische montage, gewicht, aansluit- en back-upgrenzen, BOM en leverbaarheid aftekenen volgens [de uitgebreide technische checklist](TECHNISCHE-VRIJGAVE-ZEVEN-PAKKETTEN-2026-11-30.md)
- [ ] Na schriftelijk technisch GO: productieflags/veilige releasecode aanpassen, indexeerbare definitieve copy/FAQ/structured data gecontroleerd vrijgeven, volledige CI opnieuw en klant-/salesreview
- [ ] Separaat productie-deploy naar `main`, Hostinger `completed` bevestigen, read-only smoke voor homepage/modellen/offerte/Beheer, geen synthetische echte leads

**Huidige beslissing:** technisch voorbereide releasekandidaat, niet uitrollen als definitief zeven extra standaard leverbare installaties. Bestaande vijf op `main` blijven behouden. Een installateur/importeur kan de ontbrekende ondertekening aanleveren zonder ontwikkelwerk opnieuw te starten.

## Terugvalplan

Behoud productie-`main` vóór release (op dit moment `b1e40a76bc4b3b7c5cca823a923e5d27ec17d713`, opnieuw controleren vlak vóór deploy). Geen schema-/outboxmigraties nodig. Bij fout tijdens release: vorige goedgekeurde commit via normale Hostinger-deployprocedure herstellen, frontend en serverinstellingen synchroniseren, read-only status checken. Nooit achteloos op productielabel `NODE_ENV=test` zetten om de staging-gate te omzeilen.
